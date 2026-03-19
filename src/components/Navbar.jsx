import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-violet-600 text-white'
        : 'text-gray-400 hover:text-white hover:bg-gray-700'
    }`

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <span className="text-2xl">📈</span>
        <span className="text-white font-bold text-lg">TradingJournal</span>
      </div>
      <div className="flex items-center gap-1">
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/add" className={linkClass}>+ Add Trade</NavLink>
        <NavLink to="/history" className={linkClass}>History</NavLink>
        <NavLink to="/evaluate" className={linkClass}>Evaluasi</NavLink>
        <button
          onClick={() => setDark(d => !d)}
          className="ml-3 p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
        >
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
    </nav>
  )
}
