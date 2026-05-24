import { getToken } from './auth'
import type { AuthResponse, Task } from '@/types'

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }

  return res.json()
}

// Auth
export async function registerUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  return request<AuthResponse>('/register', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  return request<AuthResponse>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
}

// Tasks
export async function getTasks(): Promise<{ tasks: Task[] }> {
  return request<{ tasks: Task[] }>('/protected/tasks')
}

export async function createTask(
  title: string
): Promise<{ task: Task }> {
  return request<{ task: Task }>('/protected/tasks', {
    method: 'POST',
    body: JSON.stringify({ title })
  })
}

export async function toggleTask(id: string): Promise<{ task: Task }> {
  return request<{ task: Task }>(`/protected/tasks/${id}`, {
    method: 'PATCH'
  })
}

export async function deleteTask(id: string): Promise<void> {
  return request<void>(`/protected/tasks/${id}`, { method: 'DELETE' })
}