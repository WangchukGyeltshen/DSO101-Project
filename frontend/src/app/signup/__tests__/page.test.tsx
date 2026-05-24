import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import SignupPage from '../page'

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() })
}))

jest.mock('@/lib/api', () => ({
  registerUser: jest.fn().mockResolvedValue({
    token: 'fake-token',
    user: { id: '1', email: 'test@test.com' }
  })
}))

jest.mock('@/lib/auth', () => ({
  saveToken: jest.fn(),
  saveUser: jest.fn()
}))

describe('SignupPage', () => {
  it('renders the form', () => {
    render(<SignupPage />)
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('shows error when API fails', async () => {
    const { registerUser } = require('@/lib/api')
    registerUser.mockRejectedValueOnce(new Error('Email already in use'))

    render(<SignupPage />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'test@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText('Email already in use')).toBeInTheDocument()
    })
  })
})