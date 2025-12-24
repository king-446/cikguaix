const request = require('supertest')
const app = require('../index')

describe('Generate Question API (mock mode)', () => {
  beforeAll(() => {
    process.env.USE_MOCK = 'true'
  })

  test('POST /api/generate-question returns mock payload', async () => {
    const res = await request(app)
      .post('/api/generate-question')
      .send({ topic: 'addition', difficulty: 'easy' })
      .set('Accept', 'application/json')

    expect(res.statusCode).toBe(200)
    expect(res.body).toHaveProperty('question')
    expect(res.body).toHaveProperty('steps')
    expect(Array.isArray(res.body.steps)).toBe(true)
    expect(res.body).toHaveProperty('answer')
  })
})
