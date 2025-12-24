import React, { useState, useRef, useEffect } from 'react'

export default function App() {
  const [topic, setTopic] = useState('addition')
  const [difficulty, setDifficulty] = useState('easy')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    canvas.width = 600
    canvas.height = 300
    const ctx = canvas.getContext('2d')
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#111827'
    ctxRef.current = ctx
  }, [])

  function start(e) {
    drawing.current = true
    const rect = canvasRef.current.getBoundingClientRect()
    ctxRef.current.beginPath()
    ctxRef.current.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }
  function move(e) {
    if (!drawing.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    ctxRef.current.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctxRef.current.stroke()
  }
  function stop() {
    drawing.current = false
  }
  function clearCanvas() {
    const canvas = canvasRef.current
    const ctx = ctxRef.current
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  async function generate() {
    setLoading(true)
    setResult(null)
    try {
      const resp = await fetch('http://localhost:4000/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty })
      })
      const data = await resp.json()
      setResult(data)
    } catch (err) {
      setResult({ error: String(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 20 }}>
      <h1>Cikgu AIx - Math Demo</h1>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ flex: 1 }}>
          <label>Topic</label>
          <input value={topic} onChange={(e) => setTopic(e.target.value)} />

          <label>Difficulty</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <div style={{ marginTop: 12 }}>
            <button onClick={generate} disabled={loading}>{loading ? 'Generating...' : 'Generate Question'}</button>
          </div>

          <div style={{ marginTop: 12 }}>
            {result && result.error && <pre style={{ color: 'red' }}>{result.error}</pre>}
            {result && !result.error && (
              <div>
                <h3>Question</h3>
                <p>{result.question}</p>
                <h4>Steps</h4>
                <ol>
                  {(result.steps || []).map((s, i) => <li key={i}>{s}</li>)}
                </ol>
                <p><strong>Answer:</strong> {result.answer}</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ width: 640 }}>
          <h3>Whiteboard</h3>
          <canvas
            ref={canvasRef}
            style={{ border: '1px solid #ddd', background: '#fff' }}
            onMouseDown={start}
            onMouseMove={move}
            onMouseUp={stop}
            onMouseLeave={stop}
          />
          <div style={{ marginTop: 8 }}>
            <button onClick={clearCanvas}>Clear</button>
          </div>
        </div>
      </div>
    </div>
  )
}
