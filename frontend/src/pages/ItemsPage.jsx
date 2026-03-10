import { useState, useEffect } from 'react'
import { fetchItems, createItem, deleteItem } from '../api'

export default function ItemsPage() {
  const [items, setItems]   = useState([])
  const [title, setTitle]   = useState('')
  const [desc, setDesc]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState(null)

  const loadItems = async () => {
    try {
      setLoading(true)
      const { data } = await fetchItems()
      setItems(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadItems() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    try {
      await createItem({ title, description: desc })
      setTitle('')
      setDesc('')
      loadItems()
    } catch (e) {
      setError(e.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteItem(id)
      loadItems()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="page">
      <h1>Items</h1>

      {/* Create form */}
      <form className="form-card" onSubmit={handleCreate}>
        <h2>Add Item</h2>
        <input
          placeholder="Title *"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />
        <input
          placeholder="Description (optional)"
          value={desc}
          onChange={e => setDesc(e.target.value)}
        />
        <button type="submit">Create</button>
      </form>

      {/* Error */}
      {error && <p className="error">⚠ {error}</p>}

      {/* List */}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <ul className="card-list">
          {items.length === 0 && <li>No items yet.</li>}
          {items.map(item => (
            <li key={item.id} className="card">
              <div>
                <strong>{item.title}</strong>
                {item.description && <p>{item.description}</p>}
                <span className={`badge ${item.is_active ? 'active' : 'inactive'}`}>
                  {item.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <button className="btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
