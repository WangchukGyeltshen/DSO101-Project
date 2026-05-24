import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import auth from './routes/auth'
import tasks from './routes/tasks'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: 'http://localhost:3000',
  credentials: true,
  allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// Health check
app.get('/', (c) => c.json({ status: 'ok', message: 'Server running' }))

// Routes
app.route('/', auth)
app.route('/protected/tasks', tasks)

// 404 fallback
app.notFound((c) => c.json({ error: 'Route not found' }, 404))

const port = Number(process.env.PORT) || 3001
if (process.env.NODE_ENV !== 'test') {
  serve({ fetch: app.fetch, port })
  console.log(`Server running on http://localhost:${port}`)
}

export default app