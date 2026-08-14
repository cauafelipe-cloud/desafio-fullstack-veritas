import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8080/tasks'

const columns = [
  {
    id: 'todo',
    title: 'A Fazer',
  },
  {
    id: 'in_progress',
    title: 'Em Progresso',
  },
  {
    id: 'done',
    title: 'Concluídas',
  },
]

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('todo')

  const [editingTask, setEditingTask] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Buscar tarefas da API
  async function loadTasks() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Não foi possível carregar as tarefas.')
      }

      const data = await response.json()
      setTasks(data)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  // Criar tarefa
  async function createTask(event) {
    event.preventDefault()

    if (!title.trim()) {
      setError('O título da tarefa é obrigatório.')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          status,
        }),
      })

      if (!response.ok) {
        throw new Error('Não foi possível criar a tarefa.')
      }

      const newTask = await response.json()

      setTasks((currentTasks) => [...currentTasks, newTask])

      limparFormulario()
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Editar tarefa
  function startEditing(task) {
    setEditingTask(task)

    setTitle(task.title)
    setDescription(task.description || '')
    setStatus(task.status)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Atualizar tarefa
  async function updateTask(event) {
    event.preventDefault()

    if (!title.trim()) {
      setError('O título da tarefa é obrigatório.')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/${editingTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          status,
        }),
      })

      if (!response.ok) {
        throw new Error('Não foi possível atualizar a tarefa.')
      }

      const updatedTask = await response.json()

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task
        )
      )

      limparFormulario()
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Excluir tarefa
  async function deleteTask(id) {
    const confirmed = window.confirm(
      'Tem certeza que deseja excluir esta tarefa?'
    )

    if (!confirmed) {
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Não foi possível excluir a tarefa.')
      }

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== id)
      )
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Mover tarefa para outra coluna
  async function moveTask(task, newStatus) {
    if (task.status === newStatus) {
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          status: newStatus,
        }),
      })

      if (!response.ok) {
        throw new Error('Não foi possível mover a tarefa.')
      }

      const updatedTask = await response.json()

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === updatedTask.id ? updatedTask : item
        )
      )
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Limpar formulário
  function limparFormulario() {
    setTitle('')
    setDescription('')
    setStatus('todo')
    setEditingTask(null)
    setError('')
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Mini Kanban</h1>
        <p>Gerencie suas tarefas de forma simples.</p>
      </header>

      {/* FORMULÁRIO */}
      <section className="task-form-container">
        <h2>
          {editingTask ? 'Editar tarefa' : 'Nova tarefa'}
        </h2>

        <form
          onSubmit={editingTask ? updateTask : createTask}
          className="task-form"
        >
          <input
            type="text"
            placeholder="Título da tarefa"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <textarea
            placeholder="Descrição (opcional)"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="todo">A Fazer</option>
            <option value="in_progress">Em Progresso</option>
            <option value="done">Concluídas</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading
              ? 'Salvando...'
              : editingTask
                ? 'Salvar alterações'
                : 'Adicionar tarefa'}
          </button>

          {editingTask && (
            <button
              type="button"
              className="cancel-button"
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      {/* LOADING */}
      {loading && tasks.length === 0 && (
        <p className="loading">Carregando tarefas...</p>
      )}

      {/* KANBAN */}
      <main className="kanban">
        {columns.map((column) => {
          const columnTasks = tasks.filter(
            (task) => task.status === column.id
          )

          return (
            <section className="column" key={column.id}>
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.map((task) => (
                  <div className="task-card" key={task.id}>
                    <h3>{task.title}</h3>

                    {task.description && (
                      <p>{task.description}</p>
                    )}

                    {/* AÇÕES */}
                    <div className="task-actions">
                      <button
                        onClick={() => startEditing(task)}
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="delete-button"
                      >
                        Excluir
                      </button>
                    </div>

                    {/* MOVER */}
                    <div className="move-actions">
                      {column.id !== 'todo' && (
                        <button
                          onClick={() => moveTask(task, 'todo')}
                        >
                          ← A Fazer
                        </button>
                      )}

                      {column.id !== 'in_progress' && (
                        <button
                          onClick={() =>
                            moveTask(task, 'in_progress')
                          }
                        >
                          → Em Progresso
                        </button>
                      )}

                      {column.id !== 'done' && (
                        <button
                          onClick={() => moveTask(task, 'done')}
                        >
                          → Concluídas
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <p className="empty-column">
                    Nenhuma tarefa
                  </p>
                )}
              </div>
            </section>
          )
        })}
      </main>
    </div>
  )
}

export default App