
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navigation = [
  {
    title: 'OVERVIEW',
    items: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: '▦' },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { name: 'Users', path: '/admin/users', icon: '♙' },
      { name: 'Orders', path: '/admin/orders', icon: '▤' },
      { name: 'Gifts', path: '/admin/gifts', icon: '◇' },
      { name: 'Templates', path: '/admin/templates', icon: '▧' },
    ],
  },
  {
    title: 'BUSINESS',
    items: [
      { name: 'Payments', path: '/admin/payments', icon: '₹' },
      { name: 'Analytics', path: '/admin/analytics', icon: '▥' },
    ],
  },
  {
    title: 'PREFERENCES',
    items: [
      { name: 'Settings', path: '/admin/settings', icon: '⚙' },
    ],
  },
]

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Admin logout failed:', error)
    }
  }

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="min-h-screen bg-background text-secondary">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-secondary/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-65 flex-col border-r border-border bg-surface transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-19 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xl font-bold text-white">
              G
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-secondary">
                Gift<span className="text-primary">Studio</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-muted-text">
                Admin Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close menu"
            className="rounded-lg p-2 text-muted-text hover:bg-soft-rose lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.7px] text-muted-text">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-soft-rose text-primary'
                          : 'text-muted-text hover:bg-background hover:text-secondary'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg ${
                            isActive
                              ? 'bg-primary text-white'
                              : 'bg-background text-muted-text group-hover:bg-soft-rose group-hover:text-primary'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span>{item.name}</span>
                        {isActive && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar bottom */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-xl bg-background p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft-rose font-bold text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-secondary">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-xs text-muted-text">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:pl-65">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-19 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-border p-2 text-secondary hover:bg-soft-rose lg:hidden"
            >
              ☰
            </button>

            <div>
              <p className="text-sm font-semibold text-secondary">
                Welcome back, {user?.name?.split(' ')[0] || 'Admin'}
              </p>
              <p className="hidden text-xs text-muted-text sm:block">
                Manage your Digital Gift Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-secondary">
                {user?.email || 'Admin Account'}
              </p>
              <p className="text-[11px] text-muted-text">Administrator</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-text transition hover:border-primary hover:bg-soft-rose hover:text-primary sm:px-4 sm:text-sm"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
