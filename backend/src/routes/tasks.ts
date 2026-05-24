import { Hono } from 'hono'
import { prisma } from '../lib/prisma'
import { authMiddleware } from '../middleware/auth'

type Variables = { user: { userId: string; email: string } }

const tasks = new Hono<{ Variables: Variables }>()

tasks.use('*', authMiddleware)

// GET all tasks for the logged-in user
tasks.get('/', async (c) => {
  const { userId } = c.get('user')

  const userTasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  })

  return c.json({ tasks: userTasks })
})

// POST create a new task
tasks.post('/', async (c) => {
  const { userId } = c.get('user')
  const body = await c.req.json()
  const { title } = body

  if (!title || title.trim() === '') {
    return c.json({ error: 'Title is required' }, 400)
  }

  const task = await prisma.task.create({
    data: { title: title.trim(), userId }
  })

  return c.json({ task }, 201)
})

// PATCH toggle task completion
tasks.patch('/:id', async (c) => {
  const { userId } = c.get('user')
  const id = c.req.param('id')

  const existing = await prisma.task.findFirst({ where: { id, userId } })
  if (!existing) {
    return c.json({ error: 'Task not found' }, 404)
  }

  const task = await prisma.task.update({
    where: { id },
    data: { completed: !existing.completed }
  })

  return c.json({ task })
})

// DELETE a task
tasks.delete('/:id', async (c) => {
  const { userId } = c.get('user')
  const id = c.req.param('id')

  const existing = await prisma.task.findFirst({ where: { id, userId } })
  if (!existing) {
    return c.json({ error: 'Task not found' }, 404)
  }

  await prisma.task.delete({ where: { id } })

  return c.json({ message: 'Task deleted' })
})

export default tasks