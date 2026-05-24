import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TasksPage from '../page'

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() })
}))

jest.mock('@/lib/api', () => ({
  getTasks: jest.fn(),
  createTask: jest.fn(),
  toggleTask: jest.fn(),
  deleteTask: jest.fn()
}))

jest.mock('@/lib/auth', () => ({
  isLoggedIn: jest.fn().mockReturnValue(true),
  getUser: jest.fn().mockReturnValue({ id: '1', email: 'test@test.com' }),
  removeToken: jest.fn()
}))

const {
  getTasks: mockGetTasks,
  createTask: mockCreateTask,
  toggleTask: mockToggleTask,
  deleteTask: mockDeleteTask
} = require('@/lib/api') as {
  getTasks: jest.Mock
  createTask: jest.Mock
  toggleTask: jest.Mock
  deleteTask: jest.Mock
}

const fakeTasks = [
  {
    id: 'task-1',
    title: 'Buy groceries',
    completed: false,
    userId: '1',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Walk the dog',
    completed: true,
    userId: '1',
    createdAt: new Date().toISOString()
  }
]

beforeEach(() => {
  jest.clearAllMocks()
  mockGetTasks.mockResolvedValue({ tasks: fakeTasks })
})

describe('TasksPage', () => {
  it('shows loading state initially', () => {
    render(<TasksPage />)
    expect(screen.getByText('Loading tasks...')).toBeInTheDocument()
  })

  it('renders tasks after loading', async () => {
    render(<TasksPage />)
    await waitFor(() => {
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
      expect(screen.getByText('Walk the dog')).toBeInTheDocument()
    })
  })

  it('shows the correct completion count', async () => {
    render(<TasksPage />)
    await waitFor(() => {
      expect(screen.getByText(/1\/2 completed/)).toBeInTheDocument()
    })
  })

  it('adds a new task', async () => {
    const newTask = {
      id: 'task-3',
      title: 'New task',
      completed: false,
      userId: '1',
      createdAt: new Date().toISOString()
    }
    mockCreateTask.mockResolvedValueOnce({ task: newTask })

    render(<TasksPage />)
    await waitFor(() => screen.getByText('Buy groceries'))

    fireEvent.change(screen.getByPlaceholderText('Add a new task...'), {
      target: { value: 'New task' }
    })
    fireEvent.click(screen.getByRole('button', { name: /add/i }))

    await waitFor(() => {
      expect(screen.getByText('New task')).toBeInTheDocument()
    })
  })

  it('deletes a task', async () => {
    mockDeleteTask.mockResolvedValueOnce({})
    render(<TasksPage />)

    await waitFor(() => screen.getAllByText('Delete'))
    fireEvent.click(screen.getAllByText('Delete')[0])

    await waitFor(() => {
      expect(mockDeleteTask).toHaveBeenCalledWith('task-1')
    })
  })
})