import app from '../index'

describe('Auth routes', () => {
  describe('POST /register', () => {
    it('returns 400 if email is missing', async () => {
      const res = await app.request('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'password123' })
      })
      expect(res.status).toBe(400)
    })

    it('returns 400 if password is missing', async () => {
      const res = await app.request('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@example.com' })
      })
      expect(res.status).toBe(400)
    })
  })

  describe('POST /login', () => {
    it('returns 400 if credentials are missing', async () => {
      const res = await app.request('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      })
      expect(res.status).toBe(400)
    })

    it('returns 401 for invalid credentials', async () => {
      const res = await app.request('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'nobody@example.com', password: 'wrong' })
      })
      expect(res.status).toBe(401)
    })
  })
})