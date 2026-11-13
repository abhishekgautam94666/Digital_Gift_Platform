
import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 md:px-16 py-5 border-b border-border">

      {/* Brand Logo */}
      <Link to="/" className="text-2xl font-bold tracking-tight">
        made<span className="text-primary">with</span>love.
      </Link>

      {/* Navigation Links */}
      <div className="hidden md:flex gap-9 text-sm font-medium">
        <Link to="/" className="hover:text-primary">Home</Link>

        <Link to="/gifts" className="hover:text-primary">
          Explore Gifts
        </Link>

        <Link to="/gifts" className="hover:text-primary">
          Popular
        </Link>

        <Link to="/#how" className="hover:text-primary">
          How it works
        </Link>
      </div>

      {/* Account Button */}
      <Link
        to="/account"
        className="bg-secondary text-white px-5 py-2.5 rounded-full text-sm hover:bg-primary transition"
      >
        My Account
      </Link>

    </nav>
  )
}

export default Navbar
