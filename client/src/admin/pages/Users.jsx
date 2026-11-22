
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    totalUsers: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
  })

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = { page, limit: 10 }

      if (search.trim()) {
        params.search = search.trim()
      }

      const { data } = await api.get('/api/admin/users', { params })

      if (!data.success) {
        throw new Error('Unable to fetch users.')
      }

      setUsers(data.users || [])
      setPagination(
        data.pagination || {
          totalUsers: 0,
          totalPages: 1,
          currentPage: page,
          limit: 10,
        }
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleClearSearch = () => {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  const getInitial = (name) =>
    name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary">
            MANAGEMENT
          </p>
          <h1 className="mt-2 text-2xl font-bold text-secondary sm:text-3xl">
            Users
          </h1>
          <p className="mt-2 text-sm text-muted-text">
            Manage and view all registered users.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xs text-muted-text">Total Users</p>
          <p className="mt-1 text-xl font-bold text-secondary">
            {pagination.totalUsers.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Search */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-text">
              ⌕
            </span>

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-border bg-background py-3 pl-11 pr-4 text-sm text-secondary outline-none transition placeholder:text-muted-text focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Search
            </button>

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-text hover:bg-background"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Users table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">

        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-secondary">
              All Users
            </h2>
            <p className="mt-1 text-xs text-muted-text">
              Registered platform accounts
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-text transition hover:bg-soft-rose hover:text-primary disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-62.5 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-soft-rose border-t-primary" />
              <p className="mt-3 text-sm text-muted-text">
                Loading users...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchUsers}
              className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl">♙</div>
            <h3 className="mt-3 font-semibold text-secondary">
              No users found
            </h3>
            <p className="mt-1 text-sm text-muted-text">
              {search
                ? 'Try searching with a different name or email.'
                : 'No registered users are available yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left">
              <thead className="bg-background text-xs uppercase tracking-wider text-muted-text">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Email Status</th>
                  <th className="px-6 py-4 font-semibold">Joined Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="transition hover:bg-background/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft-rose font-bold text-primary">
                          {getInitial(user.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-secondary">
                            {user.name || 'Unnamed User'}
                          </p>
                          <p className="truncate text-xs text-muted-text">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.role === 'admin'
                            ? 'bg-soft-rose text-primary'
                            : 'bg-background text-muted-text'
                        }`}
                      >
                        {user.role || 'user'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                          user.isEmailVerified
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {user.isEmailVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-muted-text">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && users.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 sm:px-6">
            <p className="text-xs text-muted-text">
              Showing page {pagination.currentPage || page} of{' '}
              {pagination.totalPages || 1}
              {' '}({pagination.totalUsers || 0} users)
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary transition hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="rounded-lg bg-soft-rose px-4 py-2 text-xs font-bold text-primary">
                {page}
              </span>

              <button
                type="button"
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary transition hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Users
