import app from '../../index'
import { prisma } from '../../__mocks__/prisma'
import { signToken } from '../../lib/jwt'

// A valid token for a fake user
const token = signToken({ userId: 'user-123', email: 'test@test.com' })
const authHeader = { Authorization: `Bearer ${token}` }

beforeEach(() => {
  jest.clearAllMocks()
})

// ─────────────────────────────────────────
// Auth guard
// ─────────────────────────────────────────
describe('Auth guard on /protected/tasks', () => {
  it('returns 401 with no token', async () => {
    const res = await app.request('/protected/tasks')
    expect(res.status).toBe(401)
  })

  it('returns 401 with a malformed token', async () => {
    const res = await app.request('/protected/tasks', {
      headers: { Authorization: 'Bearer not-a-real-token' }
    })
    expect(res.status).toBe(401)
  })
})

// ─────────────────────────────────────────
// GET /protected/tasks
// ─────────────────────────────────────────
describe('GET /protected/tasks', () => {
  it('returns empty array when user has no tasks', async () => {
    ;(prisma.task.findMany as jest.Mock).mockResolvedValue([])

    const res = await app.request('/protected/tasks', {
      headers: authHeader
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { tasks: Array<{ id: string }> }
    expect(body.tasks).toEqual([])
  })

  it('returns tasks belonging to the authenticated user', async () => {
    const fakeTasks = [
      {
        id: 'task-1',
        title: 'Buy groceries',
        completed: false,
        userId: 'user-123',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-2',
        title: 'Write tests',
        completed: true,
        userId: 'user-123',
        createdAt: new Date().toISOString()
      }
    ]
    ;(prisma.task.findMany as jest.Mock).mockResolvedValue(fakeTasks)

    const res = await app.request('/protected/tasks', {
      headers: authHeader
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { tasks: Array<{ title: string }> }
    expect(body.tasks).toHaveLength(2)
    expect(body.tasks[0].title).toBe('Buy groceries')
  })
})

// ─────────────────────────────────────────
// POST /protected/tasks
// ─────────────────────────────────────────
describe('POST /protected/tasks', () => {
  it('returns 400 when title is empty', async () => {
    const res = await app.request('/protected/tasks', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '' })
    })
    expect(res.status).toBe(400)
  })

  it('creates a task and returns 201', async () => {
    const created = {
      id: 'task-new',
      title: 'New task',
      completed: false,
      userId: 'user-123',
      createdAt: new Date().toISOString()
    }
    ;(prisma.task.create as jest.Mock).mockResolvedValue(created)

    const res = await app.request('/protected/tasks', {
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New task' })
    })
    expect(res.status).toBe(201)
    const body = (await res.json()) as { task: { title: string } }
    expect(body.task.title).toBe('New task')
  })
})

// ─────────────────────────────────────────
// PATCH /protected/tasks/:id
// ─────────────────────────────────────────
describe('PATCH /protected/tasks/:id', () => {
  it('returns 404 when task does not exist', async () => {
    ;(prisma.task.findFirst as jest.Mock).mockResolvedValue(null)

    const res = await app.request('/protected/tasks/bad-id', {
      method: 'PATCH',
      headers: authHeader
    })
    expect(res.status).toBe(404)
  })

  it('toggles task completion', async () => {
    const existing = {
      id: 'task-1',
      title: 'Buy groceries',
      completed: false,
      userId: 'user-123'
    }
    ;(prisma.task.findFirst as jest.Mock).mockResolvedValue(existing)
    ;(prisma.task.update as jest.Mock).mockResolvedValue({
      ...existing,
      completed: true
    })

    const res = await app.request('/protected/tasks/task-1', {
      method: 'PATCH',
      headers: authHeader
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { task: { completed: boolean } }
    expect(body.task.completed).toBe(true)
  })
})

// ─────────────────────────────────────────
// DELETE /protected/tasks/:id
// ─────────────────────────────────────────
describe('DELETE /protected/tasks/:id', () => {
  it('returns 404 when task does not exist', async () => {
    ;(prisma.task.findFirst as jest.Mock).mockResolvedValue(null)

    const res = await app.request('/protected/tasks/bad-id', {
      method: 'DELETE',
      headers: authHeader
    })
    expect(res.status).toBe(404)
  })

  it('deletes the task and returns success message', async () => {
    ;(prisma.task.findFirst as jest.Mock).mockResolvedValue({
      id: 'task-1',
      userId: 'user-123'
    })
    ;(prisma.task.delete as jest.Mock).mockResolvedValue({})

    const res = await app.request('/protected/tasks/task-1', {
      method: 'DELETE',
      headers: authHeader
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { message: string }
    expect(body.message).toBe('Task deleted')
  })
})