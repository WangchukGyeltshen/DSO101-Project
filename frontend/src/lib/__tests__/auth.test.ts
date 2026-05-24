  import {
  saveToken,
  getToken,
  removeToken,
  saveUser,
  getUser,
  isLoggedIn
} from '../auth'

// localStorage is available in jsdom test environment
beforeEach(() => {
  localStorage.clear()
})

describe('auth helpers', () => {
  describe('saveToken / getToken', () => {
    it('saves and retrieves a token', () => {
      saveToken('my-token-123')
      expect(getToken()).toBe('my-token-123')
    })

    it('returns null when no token is stored', () => {
      expect(getToken()).toBeNull()
    })
  })

  describe('removeToken', () => {
    it('clears the token and user from storage', () => {
      saveToken('tok')
      saveUser({ id: '1', email: 'a@b.com' })
      removeToken()
      expect(getToken()).toBeNull()
      expect(getUser()).toBeNull()
    })
  })

  describe('saveUser / getUser', () => {
    it('saves and retrieves a user', () => {
      const user = { id: 'u1', email: 'test@test.com' }
      saveUser(user)
      expect(getUser()).toEqual(user)
    })

    it('returns null when no user is stored', () => {
      expect(getUser()).toBeNull()
    })
  })

  describe('isLoggedIn', () => {
    it('returns false when no token exists', () => {
      expect(isLoggedIn()).toBe(false)
    })

    it('returns true when a token exists', () => {
      saveToken('some-token')
      expect(isLoggedIn()).toBe(true)
    })
  })
})