import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '../page'

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() })
}))

jest.mock('@/lib/api', () => ({ loginUser: jest.fn() }))
jest.mock('@/lib/auth', () => ({
  saveToken: jest.fn(),
  saveUser: jest.fn()
}))

const { loginUser: mockLogin } = require('@/lib/api') as {
  loginUser: jest.Mock
}

beforeEach(() => mockLogin.mockClear())

describe('LoginPage', () => {
  it('renders email and password fields', () => {
    render(<LoginPage />)
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Your password')).toBeInTheDocument()
  })

  it('renders the login button', () => {
    render(<LoginPage />)
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument()
  })

  it('shows an error when login fails', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'))
    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'wrong@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Your password'), {
      target: { value: 'wrongpass' }
    })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })

  it('calls loginUser with email and password', async () => {
    mockLogin.mockResolvedValueOnce({
      token: 'tok',
      user: { id: '1', email: 'test@test.com' }
    })
    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'test@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Your password'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@test.com', 'password123')
    })
  })
})