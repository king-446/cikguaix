const { OpenAI } = require('openai');

function createClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not set in env');
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

module.exports = { createClient };
