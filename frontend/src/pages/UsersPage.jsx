import { useState, useEffect } from 'react'
import { fetchUsers, createUser, deleteUser } from '../api'

export default function UsersPage() {
  const [users, setUsers]       = useState([])
  const [username, setUsername] = useState('')
  const [email, setEmail]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const loadUsers = async () => {
    try {
      setLoading(true)
      const { data } = await fetchUsers()
      setUsers(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadUsers() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await createUser({ username, email })
      setUsername('')
      setEmail('')
      loadUsers()
    } catch (e) {
      setError(e.response?.data?.detail ?? e.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteUser(id)
      loadUsers()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="page">
      <h1>Users</h1>

      <form className="form-card" onSubmit={handleCreate}>
        <h2>Add User</h2>
        <input
          placeholder="Username *"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email *"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <button type="submit">Create</button>
      </form>

      {error && <p className="error">⚠ {error}</p>}

      {loading ? (
        <p>Loading…</p>
      ) : (
        <ul className="card-list">
          {users.length === 0 && <li>No users yet.</li>}
          {users.map(user => (
            <li key={user.id} className="card">
              <div>
                <strong>{user.username}</strong>
                <p>{user.email}</p>
              </div>
              <button className="btn-danger" onClick={() => handleDelete(user.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
