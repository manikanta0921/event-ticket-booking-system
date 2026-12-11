import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-blue-600">Event Tickets</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-gray-700 hover:text-blue-600">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="text-gray-700 hover:text-blue-600">My Bookings</Link>
              {user?.role === 'admin' && <Link to="/admin" className="text-gray-700 hover:text-blue-600">Admin</Link>}
              <span className="text-gray-500">{user?.email || user?.sub}</span>
              <button onClick={handleLogout} className="rounded-md bg-gray-200 px-3 py-1 hover:bg-gray-300">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-blue-600">Login</Link>
              <Link to="/register" className="rounded-md bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}