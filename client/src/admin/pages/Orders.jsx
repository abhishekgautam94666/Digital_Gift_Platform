
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0)

const formatDate = (date) => {
  if (!date) return '—'

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const statusStyles = {
  paid: 'bg-green-50 text-green-700',
  failed: 'bg-red-50 text-red-700',
  created: 'bg-amber-50 text-amber-700',
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    totalOrders: 0,
    totalPages: 1,
    currentPage: 1,
  })

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = {
        page,
        limit: 10,
      }

      if (search.trim()) params.search = search.trim()
      if (status) params.status = status

      const { data } = await api.get('/api/admin/orders', { params })

      if (!data.success) {
        throw new Error('Unable to fetch orders.')
      }

      setOrders(data.orders || [])

      setPagination(
        data.pagination || {
          totalOrders: 0,
          totalPages: 1,
          currentPage: page,
        }
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load orders. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleClear = () => {
    setSearchInput('')
    setSearch('')
    setStatus('')
    setPage(1)
  }

  const handleStatusChange = (value) => {
    setStatus(value)
    setPage(1)
  }

  const getStatusStyle = (value) =>
    statusStyles[value] || 'bg-background text-muted-text'

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary">
            MANAGEMENT
          </p>

          <h1 className="mt-2 text-2xl font-bold text-secondary sm:text-3xl">
            Orders
          </h1>

          <p className="mt-2 text-sm text-muted-text">
            Track customer orders and payment activity.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xs text-muted-text">Total Orders</p>
          <p className="mt-1 text-xl font-bold text-secondary">
            {pagination.totalOrders?.toLocaleString('en-IN') || 0}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 lg:flex-row"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search customer, email, gift or Razorpay ID..."
            className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none placeholder:text-muted-text focus:border-primary focus:ring-2 focus:ring-primary/10"
          />

          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
          >
            <option value="">All Payment Status</option>
            <option value="paid">Paid</option>
            <option value="created">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Search
            </button>

            {(search || status) && (
              <button
                type="button"
                onClick={handleClear}
                className="rounded-xl border border-border px-4 py-3 text-sm font-semibold text-muted-text hover:bg-background"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Orders table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-secondary">
              All Orders
            </h2>
            <p className="mt-1 text-xs text-muted-text">
              Customer payment records
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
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
                Loading orders...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchOrders}
              className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl">▤</div>
            <h3 className="mt-3 font-semibold text-secondary">
              No orders found
            </h3>
            <p className="mt-1 text-sm text-muted-text">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-237.5 text-left">
              <thead className="bg-background text-xs uppercase tracking-wider text-muted-text">
                <tr>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Gift Details</th>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition hover:bg-background/70"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-secondary">
                        {order.userId?.name || 'Unknown User'}
                      </p>
                      <p className="mt-1 text-xs text-muted-text">
                        {order.userId?.email || '—'}
                      </p>
                    </td>

                    {/* Gift */}
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-secondary">
                        {order.giftId
                          ? `${order.giftId.yourName} → ${order.giftId.recipientName}`
                          : 'Gift unavailable'}
                      </p>
                      <p className="mt-1 text-xs text-muted-text">
                        {order.giftId?.templateId || '—'}
                      </p>
                    </td>

                    {/* Razorpay order ID */}
                    <td className="px-6 py-4">
                      <p
                        title={order.razorpayOrderId}
                        className="max-w-37.5
                         truncate text-xs font-medium text-secondary"
                      >
                        {order.razorpayOrderId || '—'}
                      </p>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 text-sm font-semibold text-secondary">
                      {formatCurrency(
                        order.amountInRupees ?? order.amount / 100
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(order.status)}`}
                      >
                        {order.status === 'created'
                          ? 'Pending'
                          : order.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-sm text-muted-text">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && orders.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 sm:px-6">
            <p className="text-xs text-muted-text">
              Page {pagination.currentPage || page} of{' '}
              {pagination.totalPages || 1}
              {' '} · {pagination.totalOrders || 0} orders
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

export default Orders
