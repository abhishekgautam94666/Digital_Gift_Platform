
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout, loading } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="flex items-center justify-between px-6 md:px-16 py-5 border-b border-border">

      {/* Brand Logo */}
      <Link to="/" className="text-2xl font-bold tracking-tight">
        made<span className="text-primary">with</span>love.
      </Link>

      {/* Navigation Links */}
      <div className="hidden md:flex gap-9 text-sm font-medium">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>

        <Link to="/gifts" className="hover:text-primary">
          Explore Gifts
        </Link>

        <Link to="/about" className="hover:text-primary">
          About
        </Link>

        <Link to="/how-it-works" className="hover:text-primary">
          How It Works
        </Link>
      </div>

      {/* Authentication Buttons */}
      <div className="flex items-center gap-3">
        {!loading && (
          user ? (
            <>
              <Link
                to="/account"
                className="text-sm font-semibold text-secondary hover:text-primary transition"
              >
                My Account
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-full bg-secondary px-5 py-2.5 text-sm text-white transition hover:bg-primary"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-secondary hover:text-primary transition"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-secondary px-5 py-2.5 text-sm text-white transition hover:bg-primary"
              >
                Sign Up
              </Link>
            </>
          )
        )}
      </div>

    </nav>
  )
}

export default Navbar
