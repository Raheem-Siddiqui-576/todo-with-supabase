import { useState, useEffect } from 'react'
import { supabase } from './config/supabase-config'

function App() {
  const [todo, setTodo] = useState('')
  const [todos, setTodos] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [selectedTodos, setSelectedTodos] = useState([])

  useEffect(() => {
    getTodos()
  }, [])

  async function getTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.log('Error:', error)
    } else {
      setTodos(data)
    }
  }

  async function addTodo() {
    if (todo === '') {
      alert('Kuch likho bhai!')
      return
    }

    const { error } = await supabase
      .from('todos')
      .insert([{ task: todo, is_complete: false }])

    if (error) {
      alert('Error: ' + error.message)
    } else {
      setTodo('')
      getTodos()
    }
  }

  function startEdit(id, task) {
    setEditingId(id)
    setEditingText(task)
  }

  async function saveEdit(id) {
    if (editingText === '') {
      alert('Todo kuch likho!')
      return
    }

    const { error } = await supabase
      .from('todos')
      .update({ task: editingText })
      .eq('id', id)

    if (error) {
      alert('Edit error: ' + error.message)
    } else {
      setEditingId(null)
      setEditingText('')
      getTodos()
    }
  }

  async function deleteTodo(id) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Delete error: ' + error.message)
    } else {
      getTodos()
    }
  }

  // Bulk delete - selected todos ko delete karo
  async function deleteSelected() {
    if (selectedTodos.length === 0) {
      alert('Koi todo select karo pehle!')
      return
    }

    const confirm = window.confirm(`Kya aap ${selectedTodos.length} todos delete karna chahte ho?`)
    if (!confirm) return

    const { error } = await supabase
      .from('todos')
      .delete()
      .in('id', selectedTodos)

    if (error) {
      alert('Bulk delete error: ' + error.message)
    } else {
      setSelectedTodos([]) 
      getTodos()
    }
  }

  async function toggleComplete(id, currentStatus) {
    const { error } = await supabase
      .from('todos')
      .update({ is_complete: !currentStatus })
      .eq('id', id)

    if (error) {
      alert('Update error: ' + error.message)
    } else {
      getTodos()
    }
  }

  function toggleSelect(id) {
    if (selectedTodos.includes(id)) {
      setSelectedTodos(selectedTodos.filter(todoId => todoId !== id))
    } else {
      setSelectedTodos([...selectedTodos, id])
    }
  }

  function selectAll() {
    if (selectedTodos.length === todos.length) {
      setSelectedTodos([])
    } else {
      setSelectedTodos(todos.map(todo => todo.id)) 
    }
  }

  return (
    <div style={{ 
      maxWidth: '600px', 
      margin: '50px auto', 
      padding: '20px',
      fontFamily: 'Arial'
    }}>
      <h1 style={{ textAlign: 'center' }}>📝 My Todo App</h1>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Enter todo..."
          value={todo}
          onChange={(e) => setTodo(e.target.value)}
          style={{
            flex: 1,
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #ddd',
            borderRadius: '5px'
          }}
        />
        <button
          onClick={addTodo}
          style={{
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Add
        </button>
      </div>

      {/* Bulk Actions Bar */}
      {todos.length > 0 && (
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          marginBottom: '20px',
          padding: '10px',
          backgroundColor: '#f0f0f0',
          borderRadius: '5px',
          alignItems: 'center'
        }}>
          <button
            onClick={selectAll}
            style={{
              padding: '8px 15px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            {selectedTodos.length === todos.length ? 'Deselect All' : 'Select All'}
          </button>
          
          <button
            onClick={deleteSelected}
            style={{
              padding: '8px 15px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Delete Selected ({selectedTodos.length})
          </button>
          
          {selectedTodos.length > 0 && (
            <span style={{ fontSize: '14px', color: '#666' }}>
              {selectedTodos.length} item(s) selected
            </span>
          )}
        </div>
      )}

      {todos.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>No todos yet. Add one above! ✨</p>
      ) : (
        todos.map((todo) => (
          <div
            key={todo.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px',
              marginBottom: '10px',
              backgroundColor: selectedTodos.includes(todo.id) ? '#e3f2fd' : '#f9f9f9',
              borderRadius: '5px',
              gap: '10px',
              border: selectedTodos.includes(todo.id) ? '1px solid #2196f3' : '1px solid transparent'
            }}
          >
            <input
              type="checkbox"
              checked={selectedTodos.includes(todo.id)}
              onChange={() => toggleSelect(todo.id)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
            
            <input
              type="checkbox"
              checked={todo.is_complete}
              onChange={() => toggleComplete(todo.id, todo.is_complete)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
            
            {editingId === todo.id ? (
              <>
                <input
                  type="text"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    fontSize: '16px',
                    border: '1px solid #007bff',
                    borderRadius: '5px'
                  }}
                />
                <button
                  onClick={() => saveEdit(todo.id)}
                  style={{
                    padding: '5px 12px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Save
                </button>
              </>
            ) : (
              <>
                <span
                  style={{
                    flex: 1,
                    textDecoration: todo.is_complete ? 'line-through' : 'none',
                    fontSize: '16px'
                  }}
                >
                  {todo.task}
                </span>
                <button
                  onClick={() => startEdit(todo.id, todo.task)}
                  style={{
                    padding: '5px 12px',
                    backgroundColor: '#ffc107',
                    color: 'black',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    marginRight: '5px'
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={{
                    padding: '5px 12px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        ))
      )}
    </div>
  )
}

export default App