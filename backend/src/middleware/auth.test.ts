import app from '../index'

describe('Auth middleware', () => {
  it('returns 401 with no token', async () => {
    const res = await app.request('/protected/tasks')
    expect(res.status).toBe(401)
  })

  it('returns 401 with a bad token', async () => {
    const res = await app.request('/protected/tasks', {
      headers: { Authorization: 'Bearer badtoken' }
    })
    expect(res.status).toBe(401)
  })
})