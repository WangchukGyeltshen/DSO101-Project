export interface User {
  id: string
  email: string
}

export interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: string
  userId: string
}

export interface AuthResponse {
  token: string
  user: User
}