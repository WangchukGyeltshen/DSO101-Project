import app from '../../index'
import { signToken } from '../../lib/jwt'
import { prisma } from '../../__mocks__/prisma'

beforeEach(() => jest.clearAllMocks())

describe('JWT auth middleware', () => {
  it('blocks requests with no Authorization header', async () => {
    const res = await app.request('/protected/tasks')
    expect(res.status).toBe(401)
    const body = (await res.json()) as { error: string }
    expect(body.error).toContain('Missing')
  })

  it('blocks requests with wrong header format', async () => {
    const res = await app.request('/protected/tasks', {
      headers: { Authorization: 'Token abc123' } // wrong scheme
    })
    expect(res.status).toBe(401)
  })

  it('blocks requests with expired or invalid tokens', async () => {
    const res = await app.request('/protected/tasks', {
      headers: { Authorization: 'Bearer completely.invalid.token' }
    })
    expect(res.status).toBe(401)
    const body = (await res.json()) as { error: string }
    expect(body.error).toContain('Invalid')
  })

  it('allows requests with a valid token', async () => {
    const token = signToken({ userId: 'user-123', email: 'test@test.com' })
    ;(prisma.task.findMany as jest.Mock).mockResolvedValue([])

    const res = await app.request('/protected/tasks', {
      headers: { Authorization: `Bearer ${token}` }
    })
    expect(res.status).toBe(200)
  })
})