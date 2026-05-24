'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getTasks, createTask, toggleTask, deleteTask } from '@/lib/api'
import { isLoggedIn, getUser, removeToken } from '@/lib/auth'
import TaskCard from '@/components/TaskCard'
import type { Task } from '@/types'

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const user = getUser()

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/login')
      return
    }
    fetchTasks()
  }, [])

  async function fetchTasks() {
    try {
      const data = await getTasks()
      setTasks(data.tasks)
    } catch {
      setError('Failed to load tasks. Please log in again.')
      removeToken()
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    setAdding(true)
    try {
      const data = await createTask(newTitle.trim())
      setTasks((prev) => [data.task, ...prev])
      setNewTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task')
    } finally {
      setAdding(false)
    }
  }

  async function handleToggle(id: string) {
    try {
      const data = await toggleTask(id)
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? data.task : t))
      )
    } catch {
      setError('Failed to update task')
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      setError('Failed to delete task')
    }
  }

  function handleLogout() {
    removeToken()
    router.push('/login')
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading tasks...</p>
      </main>
    )
  }

  const completed = tasks.filter((t) => t.completed).length

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {user?.email} · {completed}/{tasks.length} completed
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
            <button
              onClick={() => setError('')}
              className="ml-2 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Add task form */}
        <form onSubmit={handleAdd} className="flex gap-2 mb-6">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={adding || !newTitle.trim()}
            className="px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {adding ? 'Adding...' : 'Add'}
          </button>
        </form>

        {/* Task list */}
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-sm">No tasks yet. Add one above.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}