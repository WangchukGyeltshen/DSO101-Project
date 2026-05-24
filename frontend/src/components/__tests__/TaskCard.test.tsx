import { render, screen, fireEvent } from '@testing-library/react'
import TaskCard from '../TaskCard'
import type { Task } from '@/types'

const task: Task = {
  id: '1',
  title: 'Write tests',
  completed: false,
  createdAt: new Date().toISOString(),
  userId: 'u1'
}

describe('TaskCard', () => {
  it('renders the task title', () => {
    render(<TaskCard task={task} onToggle={jest.fn()} onDelete={jest.fn()} />)
    expect(screen.getByText('Write tests')).toBeInTheDocument()
  })

  it('calls onToggle when checkbox is clicked', () => {
    const onToggle = jest.fn()
    render(<TaskCard task={task} onToggle={onToggle} onDelete={jest.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('1')
  })

  it('calls onDelete when delete is clicked', () => {
    const onDelete = jest.fn()
    render(<TaskCard task={task} onToggle={jest.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('shows strikethrough when task is completed', () => {
    const completed = { ...task, completed: true }
    render(<TaskCard task={completed} onToggle={jest.fn()} onDelete={jest.fn()} />)
    expect(screen.getByText('Write tests')).toHaveClass('line-through')
  })
})