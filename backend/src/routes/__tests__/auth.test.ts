import app from '../../index'
import { prisma } from '../../__mocks__/prisma'
import bcrypt from 'bcryptjs'

// Reset all mocks between tests
beforeEach(() => {
  jest.clearAllMocks()
})

// ─────────────────────────────────────────
// POST /register
// ─────────────────────────────────────────
describe('POST /register', () => {
  it('returns 400 when email is missing', async () => {
    const res = await app.request('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'password123' })
    })
    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string }
    expect(body.error).toBe('Email and password are required')
  })

  it('returns 400 when password is missing', async () => {
    const res = await app.request('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com' })
    })
    expect(res.status).toBe(400)
  })

  it('returns 400 when password is too short', async () => {
    const res = await app.request('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: '123' })
    })
    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string }
    expect(body.error).toContain('6 characters')
  })

  it('returns 409 when email is already taken', async () => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'existing-id',
      email: 'test@test.com'
    })

    const res = await app.request('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'password123'
      })
    })
    expect(res.status).toBe(409)
    const body = (await res.json()) as { error: string }
    expect(body.error).toBe('Email already in use')
  })

  it('returns 201 and a token on success', async () => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
    ;(prisma.user.create as jest.Mock).mockResolvedValue({
      id: 'new-user-id',
      email: 'new@test.com',
      password: 'hashed'
    })

    const res = await app.request('/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@test.com',
        password: 'password123'
      })
    })
    expect(res.status).toBe(201)
    const body = (await res.json()) as {
      token: string
      user: { id: string; email: string; password?: string }
    }
    expect(body.token).toBeDefined()
    expect(body.user.email).toBe('new@test.com')
    expect(body.user.password).toBeUndefined() // never expose password
  })
})

// ─────────────────────────────────────────
// POST /login
// ─────────────────────────────────────────
describe('POST /login', () => {
  it('returns 400 when body is empty', async () => {
    const res = await app.request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })
    expect(res.status).toBe(400)
  })

  it('returns 401 when user does not exist', async () => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)

    const res = await app.request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nobody@test.com',
        password: 'password123'
      })
    })
    expect(res.status).toBe(401)
  })

  it('returns 401 when password is wrong', async () => {
    const hashed = await bcrypt.hash('correctpassword', 10)
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-id',
      email: 'test@test.com',
      password: hashed
    })

    const res = await app.request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'wrongpassword'
      })
    })
    expect(res.status).toBe(401)
  })

  it('returns 200 and a token on success', async () => {
    const hashed = await bcrypt.hash('password123', 10)
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-id',
      email: 'test@test.com',
      password: hashed
    })

    const res = await app.request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@test.com',
        password: 'password123'
      })
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      token: string
      user: { id: string; email: string }
    }
    expect(body.token).toBeDefined()
    expect(body.user.email).toBe('test@test.com')
  })
})  