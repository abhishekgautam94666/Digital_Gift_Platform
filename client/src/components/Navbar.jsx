

// import { useState } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import { useAuth } from '../context/AuthContext'

// // Preload commonly visited pages
// const preloadPages = {
//     '/': () => import('../pages/Home'),
//     '/gifts': () => import('../pages/ExploreGifts'),
//     '/about': () => import('../pages/About'),
//     '/how-it-works': () => import('../pages/HowItWorks'),
//     '/account': () => import('../pages/MyAccount'),
//     '/login': () => import('../pages/auth/login'),
//     '/register': () => import('../pages/auth/Register'),
// }

// // Store preload promises to prevent duplicate requests
// const preloadPromises = new Map()

// // Load page JavaScript only once
// const preloadPage = (path) => {
//     if (preloadPromises.has(path)) {
//         return preloadPromises.get(path)
//     }

//     const loadPage = preloadPages[path]

//     if (!loadPage) return

//     const promise = loadPage().catch((error) => {
//         // Allow retry if preloading fails
//         preloadPromises.delete(path)
//         console.error(`Failed to preload ${path}:`, error)
//     })

//     preloadPromises.set(path, promise)

//     return promise
// }

// function Navbar() {
//     const { user, logout, loading } = useAuth()
//     const navigate = useNavigate()

//     const [menuOpen, setMenuOpen] = useState(false)

//     // Logout without blocking navigation
//     const handleLogout = () => {
//         setMenuOpen(false)
//         navigate('/login')

//         logout().catch((error) => {
//             console.error('Logout failed:', error)
//         })
//     }

//     const closeMenu = () => setMenuOpen(false)

//     // Preload page on pointer hover or keyboard focus
//     const getPreloadHandlers = (path) => ({
//         onPointerEnter: () => preloadPage(path),
//         onFocus: () => preloadPage(path),
//     })

//     return (
//         <nav className="relative z-50 bg-background border-b border-border">
//             <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-8 py-4">

//                 {/* Brand Logo */}
//                 <Link
//                     to="/"
//                     onClick={closeMenu}
//                     {...getPreloadHandlers('/')}
//                     className="text-2xl font-bold tracking-tight text-secondary"
//                 >
//                     made<span className="text-primary">with</span>love.
//                 </Link>

//                 {/* Desktop Navigation */}
//                 <div className="hidden md:flex items-center gap-7 text-sm font-medium text-secondary">

//                     <Link
//                         to="/"
//                         {...getPreloadHandlers('/')}
//                         className="hover:text-primary transition"
//                     >
//                         Home
//                     </Link>

//                     <Link
//                         to="/gifts"
//                         {...getPreloadHandlers('/gifts')}
//                         className="hover:text-primary transition"
//                     >
//                         Explore Gifts
//                     </Link>

//                     <Link
//                         to="/about"
//                         {...getPreloadHandlers('/about')}
//                         className="hover:text-primary transition"
//                     >
//                         About
//                     </Link>

//                     <Link
//                         to="/how-it-works"
//                         {...getPreloadHandlers('/how-it-works')}
//                         className="hover:text-primary transition"
//                     >
//                         How It Works
//                     </Link>

//                     <Link
//                         to="/contact"
//                         className="hover:text-primary transition"
//                     >
//                         Contact
//                     </Link>

//                 </div>

//                 {/* Desktop Authentication */}
//                 <div className="hidden md:flex items-center gap-4">
//                     {!loading && (
//                         user ? (
//                             <>
//                                 <Link
//                                     to="/account"
//                                     {...getPreloadHandlers('/account')}
//                                     className="text-sm font-semibold text-secondary hover:text-primary transition"
//                                 >
//                                     My Account
//                                 </Link>

//                                 <button
//                                     type="button"
//                                     onClick={handleLogout}
//                                     className="rounded-full bg-secondary px-5 py-2.5 text-sm text-white transition hover:bg-primary"
//                                 >
//                                     Logout
//                                 </button>
//                             </>
//                         ) : (
//                             <>
//                                 <Link
//                                     to="/login"
//                                     {...getPreloadHandlers('/login')}
//                                     className="text-sm font-semibold text-secondary hover:text-primary transition"
//                                 >
//                                     Login
//                                 </Link>

//                                 <Link
//                                     to="/register"
//                                     {...getPreloadHandlers('/register')}
//                                     className="rounded-full bg-secondary px-5 py-2.5 text-sm text-white transition hover:bg-primary"
//                                 >
//                                     Sign Up
//                                 </Link>
//                             </>
//                         )
//                     )}
//                 </div>

//                 {/* Mobile Hamburger Button */}
//                 <button
//                     type="button"
//                     onClick={() => setMenuOpen((prev) => !prev)}
//                     aria-label={menuOpen ? 'Close menu' : 'Open menu'}
//                     aria-expanded={menuOpen}
//                     className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-secondary hover:bg-soft-rose transition"
//                 >
//                     {menuOpen ? (
//                         <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             width="25"
//                             height="25"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                         >
//                             <path d="M18 6 6 18" />
//                             <path d="m6 6 12 12" />
//                         </svg>
//                     ) : (
//                         <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             width="25"
//                             height="25"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                         >
//                             <path d="M4 6h16" />
//                             <path d="M4 12h16" />
//                             <path d="M4 18h16" />
//                         </svg>
//                     )}
//                 </button>

//             </div>

//             {/* Mobile Menu */}
//             {menuOpen && (
//                 <div className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border shadow-lg px-5 py-5">
//                     <div className="flex flex-col gap-5 text-sm font-medium text-secondary">

//                         <Link
//                             to="/"
//                             onClick={closeMenu}
//                             {...getPreloadHandlers('/')}
//                             className="hover:text-primary"
//                         >
//                             Home
//                         </Link>

//                         <Link
//                             to="/gifts"
//                             onClick={closeMenu}
//                             {...getPreloadHandlers('/gifts')}
//                             className="hover:text-primary"
//                         >
//                             Explore Gifts
//                         </Link>

//                         <Link
//                             to="/about"
//                             onClick={closeMenu}
//                             {...getPreloadHandlers('/about')}
//                             className="hover:text-primary"
//                         >
//                             About
//                         </Link>

//                         <Link
//                             to="/how-it-works"
//                             onClick={closeMenu}
//                             {...getPreloadHandlers('/how-it-works')}
//                             className="hover:text-primary"
//                         >
//                             How It Works
//                         </Link>

//                         <Link
//                             to="/contact"
//                             onClick={closeMenu}
//                             className="hover:text-primary"
//                         >
//                             Contact
//                         </Link>

//                         {!loading && (
//                             <div className="border-t border-border pt-4 flex flex-col gap-4">

//                                 {user ? (
//                                     <>
//                                         <Link
//                                             to="/account"
//                                             onClick={closeMenu}
//                                             {...getPreloadHandlers('/account')}
//                                             className="hover:text-primary"
//                                         >
//                                             My Account
//                                         </Link>

//                                         <button
//                                             type="button"
//                                             onClick={handleLogout}
//                                             className="w-full rounded-full bg-secondary px-5 py-3 text-white hover:bg-primary transition"
//                                         >
//                                             Logout
//                                         </button>
//                                     </>
//                                 ) : (
//                                     <>
//                                         <Link
//                                             to="/login"
//                                             onClick={closeMenu}
//                                             {...getPreloadHandlers('/login')}
//                                             className="hover:text-primary"
//                                         >
//                                             Login
//                                         </Link>

//                                         <Link
//                                             to="/register"
//                                             onClick={closeMenu}
//                                             {...getPreloadHandlers('/register')}
//                                             className="w-full text-center rounded-full bg-secondary px-5 py-3 text-white hover:bg-primary transition"
//                                         >
//                                             Sign Up
//                                         </Link>
//                                     </>
//                                 )}

//                             </div>
//                         )}

//                     </div>
//                 </div>
//             )}

//         </nav>
//     )
// }

// export default Navbar


import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Preload commonly visited pages
const preloadPages = {
    '/': () => import('../pages/Home'),
    '/gifts': () => import('../pages/ExploreGifts'),
    '/about': () => import('../pages/About'),
    '/how-it-works': () => import('../pages/HowItWorks'),
    '/account': () => import('../pages/MyAccount'),
    '/login': () => import('../pages/auth/login'),
    '/register': () => import('../pages/auth/Register'),
}

// Prevent duplicate preload requests
const preloadPromises = new Map()

const preloadPage = (path) => {
    if (preloadPromises.has(path)) {
        return preloadPromises.get(path)
    }

    const loadPage = preloadPages[path]

    if (!loadPage) return

    const promise = loadPage().catch((error) => {
        preloadPromises.delete(path)
        console.error(`Failed to preload ${path}:`, error)
    })

    preloadPromises.set(path, promise)

    return promise
}

// Navigation links
const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Explore Gifts', path: '/gifts' },
    { label: 'About', path: '/about' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'Contact', path: '/contact' },
]

function Navbar() {
    const { user, logout, getCurrentUser, loading } = useAuth()
    const navigate = useNavigate()

    const [menuOpen, setMenuOpen] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    const closeMenu = () => setMenuOpen(false)

    // Logout safely through backend
    const handleLogout = async () => {
        if (isLoggingOut) return

        setIsLoggingOut(true)
        closeMenu()

        try {
            await logout()

            navigate('/login', { replace: true })
        } catch (error) {
            console.error('Logout failed:', error)

            // Restore actual session state if logout API fails
            try {
                await getCurrentUser()
            } catch (refreshError) {
                console.error('Session refresh failed:', refreshError)
            }
        } finally {
            setIsLoggingOut(false)
        }
    }

    // Preload pages on hover or keyboard focus
    const getPreloadHandlers = (path) => ({
        onPointerEnter: () => preloadPage(path),
        onFocus: () => preloadPage(path),
    })

    // Reusable navigation links
    const renderNavLinks = (mobile = false) =>
        navLinks.map(({ label, path }) => (
            <Link
                key={path}
                to={path}
                onClick={mobile ? closeMenu : undefined}
                {...getPreloadHandlers(path)}
                className="hover:text-primary transition"
            >
                {label}
            </Link>
        ))

    // Reusable authentication links
    const renderAuthLinks = (mobile = false) => {
        if (loading) return null

        if (user) {
            return (
                <>
                    <Link
                        to="/account"
                        onClick={mobile ? closeMenu : undefined}
                        {...getPreloadHandlers('/account')}
                        className="text-sm font-semibold text-secondary hover:text-primary transition"
                    >
                        My Account
                    </Link>

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className={`rounded-full bg-secondary px-5 ${mobile ? 'py-3 w-full' : 'py-2.5'
                            } text-sm text-white transition hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed`}
                    >
                        {isLoggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                </>
            )
        }

        return (
            <>

                <Link
                    to="/login"
                    onClick={mobile ? closeMenu : undefined}
                    {...getPreloadHandlers('/login')}
                    className="rounded-full bg-secondary px-5 py-2.5 text-sm text-white transition hover:bg-primary"
                >
                    Login
                </Link>
            </>
        )
    }

    return (
        <nav className="relative z-50 bg-background border-b border-border">
            <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-8 py-4">

                {/* Brand Logo */}
                <Link
                    to="/"
                    onClick={closeMenu}
                    {...getPreloadHandlers('/')}
                    className="text-2xl font-bold tracking-tight text-secondary"
                >
                    made<span className="text-primary">with</span>love.
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-7 text-sm font-medium text-secondary">
                    {renderNavLinks()}
                </div>

                {/* Desktop Authentication */}
                <div className="hidden md:flex items-center gap-4">
                    {renderAuthLinks()}
                </div>

                {/* Mobile Hamburger Button */}
                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-secondary hover:bg-soft-rose transition"
                >
                    {menuOpen ? (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    ) : (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M4 6h16" />
                            <path d="M4 12h16" />
                            <path d="M4 18h16" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div
                    id="mobile-navigation"
                    className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border shadow-lg px-5 py-5"
                >
                    <div className="flex flex-col gap-5 text-sm font-medium text-secondary">

                        {/* Mobile Navigation Links */}
                        {renderNavLinks(true)}

                        {/* Mobile Authentication */}
                        {!loading && (
                            <div className="border-t border-border pt-4 flex flex-col gap-4">
                                {renderAuthLinks(true)}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    )
}

export default Navbar
