require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { createClient } = require('./openaiClient');
const TTLCache = require('./cache');

// Global error handlers to keep server alive and log issues
process.on('uncaughtException', (err) => {
  console.error('uncaughtException', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('unhandledRejection', reason);
});

const app = express();
const port = process.env.PORT || 4000;
const cache = new TTLCache();

app.use(cors());
app.use(bodyParser.json());

function buildPrompt(topic, difficulty) {
  return `You are an expert Malaysian primary school math tutor. Produce a single JSON object with these fields: question (string), difficulty (one of easy/medium/hard), topic (string), answer (string), steps (array of step strings).

Generate one ${difficulty} question for topic "${topic}" appropriate for Primary 3-4 in Malaysia (KSSR/KSSM). Do not include any extra commentary outside the JSON.`;
}

app.get('/health', async (req, res) => {
  const useMock = process.env.USE_MOCK === 'true';
  const hasKey = !!process.env.OPENAI_API_KEY;
  const status = { ok: true, mock: useMock };

  if (useMock) {
    status.openai = { status: 'mock' };
    return res.json(status);
  }

  if (!hasKey) {
    status.openai = { status: 'no_key' };
    return res.json(status);
  }

  try {
    const client = createClient();
    // quick small call to validate credentials (may still fail if quota exhausted)
    await client.responses.create({ model: 'gpt-4o-mini', input: 'Say ok', max_output_tokens: 1 });
    status.openai = { status: 'ok' };
  } catch (err) {
    status.openai = { status: 'error', error: String(err.message || err) };
  }

  res.json(status);
});

app.post('/api/generate-question', async (req, res) => {
  try {
    const { topic = 'addition', difficulty = 'easy' } = req.body || {};
    const key = `${topic}:${difficulty}`;
    const cached = cache.get(key);
    if (cached) return res.json({ cached: true, ...cached });

    const useMock = process.env.USE_MOCK === 'true';

    const fallbackMock = () => {
      const mock = {
        question: `Fallback ${difficulty} question for ${topic}: What is 8 + 5?`,
        difficulty,
        topic,
        answer: '13',
        steps: ['Add 8 and 5 to get 13'],
        fallback: true
      };
      cache.set(key, mock, 120);
      return mock;
    };

    if (useMock) {
      return res.json({ cached: false, ...fallbackMock() });
    }

    try {
      const client = createClient();
      const prompt = buildPrompt(topic, difficulty);

      // Use Responses API
      const response = await client.responses.create({
        model: 'gpt-4o-mini',
        input: prompt,
        max_output_tokens: 800
      });

      // Attempt to extract a JSON object from the response
      let text = '';
      if (response.output && response.output.length) {
        for (const item of response.output) {
          if (item.content && item.content.length) {
            for (const c of item.content) {
              if (c.type === 'output_text') text += c.text || '';
              else if (c.type === 'message' && c.text) text += c.text;
            }
          }
        }
      }

      let parsed = null;
      try {
        parsed = JSON.parse(text.trim());
      } catch (err) {
        // Fallback: try to find first {..} substring
        const firstBrace = text.indexOf('{');
        const lastBrace = text.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
          const substr = text.substring(firstBrace, lastBrace + 1);
          parsed = JSON.parse(substr);
        } else {
          throw new Error('Could not parse model output as JSON');
        }
      }

      const result = {
        question: parsed.question || parsed.prompt || text,
        difficulty: parsed.difficulty || difficulty,
        topic: parsed.topic || topic,
        answer: parsed.answer || parsed.solution || parsed.answer_text || null,
        steps: parsed.steps || parsed.solution_steps || []
      };

      cache.set(key, result, 120); // cache 2 minutes
      res.json({ cached: false, ...result });
    } catch (apiErr) {
      console.error('OpenAI error; falling back to mock:', apiErr);
      const mock = fallbackMock();
      res.json({ cached: false, ...mock, error: String(apiErr.message || apiErr) });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

app.get('/', (req, res) => res.send('Cikgu AIx backend - question generator'));

app.listen(port, () => console.log(`Server listening on port ${port}`));
