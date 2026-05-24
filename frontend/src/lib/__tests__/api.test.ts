import { registerUser, loginUser, getTasks, createTask } from '../api'

// Mock fetch globally
const mockFetch = jest.fn()
global.fetch = mockFetch

// Mock the auth module so getToken doesn't hit localStorage
jest.mock('../auth', () => ({
  getToken: jest.fn().mockReturnValue('fake-token')
}))

beforeEach(() => {
  mockFetch.mockClear()
})

function mockResponse(data: unknown, status = 200) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  })
}

describe('API client', () => {
  describe('registerUser', () => {
    it('calls /register with email and password', async () => {
      mockResponse({ token: 'tok', user: { id: '1', email: 'a@b.com' } })
      await registerUser('a@b.com', 'pass123')
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/register'),
        expect.objectContaining({ method: 'POST' })
      )
    })

    it('throws when the response is not ok', async () => {
      mockResponse({ error: 'Email already in use' }, 409)
      await expect(registerUser('a@b.com', 'pass')).rejects.toThrow(
        'Email already in use'
      )
    })
  })

  describe('loginUser', () => {
    it('calls /login and returns auth data', async () => {
      mockResponse({ token: 'tok', user: { id: '1', email: 'a@b.com' } })
      const result = await loginUser('a@b.com', 'pass123')
      expect(result.token).toBe('tok')
    })

    it('throws on invalid credentials', async () => {
      mockResponse({ error: 'Invalid credentials' }, 401)
      await expect(loginUser('a@b.com', 'wrong')).rejects.toThrow(
        'Invalid credentials'
      )
    })
  })

  describe('getTasks', () => {
    it('sends Authorization header with token', async () => {
      mockResponse({ tasks: [] })
      await getTasks()
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/protected/tasks'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer fake-token'
          })
        })
      )
    })
  })

  describe('createTask', () => {
    it('sends title in request body', async () => {
      mockResponse({ task: { id: '1', title: 'Test', completed: false } })
      await createTask('Test task')
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/protected/tasks'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ title: 'Test task' })
        })
      )
    })
  })
})