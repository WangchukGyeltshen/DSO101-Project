import { render, screen, fireEvent } from '@testing-library/react'
import TaskCard from '../TaskCard'
import type { Task } from '@/types'

const baseTask: Task = {
  id: 'task-1',
  title: 'Write unit tests',
  completed: false,
  createdAt: new Date().toISOString(),
  userId: 'user-1'
}

describe('TaskCard', () => {
  it('renders the task title', () => {
    render(<TaskCard task={baseTask} onToggle={jest.fn()} onDelete={jest.fn()} />)
    expect(screen.getByText('Write unit tests')).toBeInTheDocument()
  })

  it('renders an unchecked checkbox for incomplete task', () => {
    render(<TaskCard task={baseTask} onToggle={jest.fn()} onDelete={jest.fn()} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('renders a checked checkbox for completed task', () => {
    render(
      <TaskCard
        task={{ ...baseTask, completed: true }}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    )
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('applies line-through style when completed', () => {
    render(
      <TaskCard
        task={{ ...baseTask, completed: true }}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    )
    expect(screen.getByText('Write unit tests')).toHaveClass('line-through')
  })

  it('calls onToggle with task id when checkbox is clicked', () => {
    const onToggle = jest.fn()
    render(<TaskCard task={baseTask} onToggle={onToggle} onDelete={jest.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onToggle).toHaveBeenCalledWith('task-1')
  })

  it('calls onDelete with task id when delete is clicked', () => {
    const onDelete = jest.fn()
    render(<TaskCard task={baseTask} onToggle={jest.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledWith('task-1')
  })
})