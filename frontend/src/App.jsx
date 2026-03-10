import { Routes, Route, Link } from 'react-router-dom'
import ItemsPage from './pages/ItemsPage'
import UsersPage from './pages/UsersPage'
import './App.css'

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <span className="brand">FastAPI + React</span>
        <Link to="/">Items</Link>
        <Link to="/users">Users</Link>
        <a href="/api/docs" target="_blank" rel="noreferrer">API Docs ↗</a>
      </nav>

      <main className="content">
        <Routes>
          <Route path="/" element={<ItemsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="*" element={<h2>404 – Page not found</h2>} />
        </Routes>
      </main>
    </div>
  )
}

export default App
