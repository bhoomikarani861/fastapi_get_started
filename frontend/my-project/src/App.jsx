import { useState, useEffect } from 'react'

function App() {
  const [todos, setTodos] = useState([])
  const [newTodoTitle, setNewTodoTitle] = useState('')
  const [newTodoDescription, setNewTodoDescription] = useState('')
  const [newTodoPriority, setNewTodoPriority] = useState('Medium')
  const [filter, setFilter] = useState('All') // 'All', 'Active', 'Completed'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/todos`)
      if (!response.ok) throw new Error('Failed to fetch todos')
      const data = await response.json()
      setTodos(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTodo = async (e) => {
    e.preventDefault()
    if (!newTodoTitle.trim()) return

    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          title: newTodoTitle,
          description: newTodoDescription,
          priority: newTodoPriority
        }),
      })
      if (!response.ok) throw new Error('Failed to create todo')
      const newTodo = await response.json()
      setTodos([...todos, newTodo])
      setNewTodoTitle('')
      setNewTodoDescription('')
      setNewTodoPriority('Medium')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleToggleCompletion = async (todo) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${todo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !todo.completed }),
      })
      if (!response.ok) throw new Error('Failed to update todo')
      const updatedTodo = await response.json()
      setTodos(todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)))
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete todo')
      setTodos(todos.filter((t) => t.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'Active') return !todo.completed;
    if (filter === 'Completed') return todo.completed;
    return true; // 'All'
  });

  return (
    <div className="app-container">
      <main className="todo-app">
        <header>
          <h1>Tasks</h1>
          <p>Manage your daily to-dos</p>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleCreateTodo} className="todo-form">
          <div className="form-group">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="todo-input"
              required
            />
          </div>
          <div className="form-row">
            <input
              type="text"
              value={newTodoDescription}
              onChange={(e) => setNewTodoDescription(e.target.value)}
              placeholder="Description (optional)"
              className="todo-input description-input"
            />
            <select 
              value={newTodoPriority} 
              onChange={(e) => setNewTodoPriority(e.target.value)}
              className="priority-select"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            <button type="submit" className="add-btn">Add</button>
          </div>
        </form>

        <div className="filters">
          <button className={`filter-btn ${filter === 'All' ? 'active' : ''}`} onClick={() => setFilter('All')}>All</button>
          <button className={`filter-btn ${filter === 'Active' ? 'active' : ''}`} onClick={() => setFilter('Active')}>Active</button>
          <button className={`filter-btn ${filter === 'Completed' ? 'active' : ''}`} onClick={() => setFilter('Completed')}>Completed</button>
        </div>

        <div className="todo-list">
          {loading ? (
            <p className="loading">Loading tasks...</p>
          ) : filteredTodos.length === 0 ? (
            <p className="empty-state">No tasks found. Enjoy your day!</p>
          ) : (
            filteredTodos.map((todo) => (
              <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleCompletion(todo)}
                  />
                  <span className="checkmark"></span>
                </label>
                <div className="todo-content">
                  <div className="todo-header">
                    <span className="todo-title">{todo.title}</span>
                    <span className={`priority-badge priority-${todo.priority.toLowerCase()}`}>{todo.priority}</span>
                  </div>
                  {todo.description && <p className="todo-description">{todo.description}</p>}
                </div>
                <button
                  onClick={() => handleDeleteTodo(todo.id)}
                  className="delete-btn"
                  title="Delete Task"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}

export default App
