
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const statusStyles = {
  active: 'bg-green-50 text-green-700',
  expired: 'bg-red-50 text-red-700',
  draft: 'bg-amber-50 text-amber-700',
  paid: 'bg-green-50 text-green-700',
  pending: 'bg-amber-50 text-amber-700',
  failed: 'bg-red-50 text-red-700',
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] || 'bg-background text-muted-text'
      }`}
    >
      {status || 'Unknown'}
    </span>
  )
}

function Gifts() {
  const [gifts, setGifts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [giftStatus, setGiftStatus] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    totalGifts: 0,
    totalPages: 1,
    currentPage: 1,
  })

  const fetchGifts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = { page, limit: 10 }

      if (search.trim()) params.search = search.trim()
      if (giftStatus) params.giftStatus = giftStatus
      if (paymentStatus) params.paymentStatus = paymentStatus

      const { data } = await api.get('/api/admin/gifts', { params })

      if (!data.success) {
        throw new Error('Unable to fetch gifts.')
      }

      setGifts(data.gifts || [])
      setPagination(
        data.pagination || {
          totalGifts: 0,
          totalPages: 1,
          currentPage: page,
        }
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load gifts. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, giftStatus, paymentStatus])

  useEffect(() => {
    fetchGifts()
  }, [fetchGifts])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleClear = () => {
    setSearchInput('')
    setSearch('')
    setGiftStatus('')
    setPaymentStatus('')
    setPage(1)
  }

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
            Gifts
          </h1>
          <p className="mt-2 text-sm text-muted-text">
            Manage customer-created personalized gifts.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xs text-muted-text">Total Gifts</p>
          <p className="mt-1 text-xl font-bold text-secondary">
            {(pagination.totalGifts || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <form onSubmit={handleSearch} className="space-y-3">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search customer, recipient or template..."
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none placeholder:text-muted-text focus:border-primary focus:ring-2 focus:ring-primary/10"
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={giftStatus}
              onChange={(e) => {
                setGiftStatus(e.target.value)
                setPage(1)
              }}
              className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
            >
              <option value="">All Gift Status</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value)
                setPage(1)
              }}
              className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
            >
              <option value="">All Payment Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
            </select>

            <button
              type="submit"
              className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Search
            </button>

            {(search || giftStatus || paymentStatus) && (
              <button
                type="button"
                onClick={handleClear}
                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-text hover:bg-background"
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Gifts table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-secondary">All Gifts</h2>
            <p className="mt-1 text-xs text-muted-text">
              Customer gift records
            </p>
          </div>

          <button
            type="button"
            onClick={fetchGifts}
            disabled={loading}
            className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-text hover:bg-soft-rose hover:text-primary disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-62.5 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-soft-rose border-t-primary" />
              <p className="mt-3 text-sm text-muted-text">
                Loading gifts...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchGifts}
              className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : gifts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl">🎁</div>
            <h3 className="mt-3 font-semibold text-secondary">
              No gifts found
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
                  <th className="px-6 py-4 font-semibold">Gift For</th>
                  <th className="px-6 py-4 font-semibold">Template</th>
                  <th className="px-6 py-4 font-semibold">Payment</th>
                  <th className="px-6 py-4 font-semibold">Gift Status</th>
                  <th className="px-6 py-4 font-semibold">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {gifts.map((gift) => (
                  <tr key={gift._id} className="transition hover:bg-background/70">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-secondary">
                        {gift.userId?.name || 'Unknown User'}
                      </p>
                      <p className="mt-1 text-xs text-muted-text">
                        {gift.userId?.email || '—'}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-secondary">
                        {gift.yourName || '—'} → {gift.recipientName || '—'}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-secondary">
                        {gift.templateId || '—'}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={gift.paymentStatus} />
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={gift.giftStatus} />
                    </td>

                    <td className="px-6 py-4 text-sm text-muted-text">
                      {formatDate(gift.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && gifts.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 sm:px-6">
            <p className="text-xs text-muted-text">
              Page {pagination.currentPage || page} of{' '}
              {pagination.totalPages || 1}
              {' '} · {pagination.totalGifts || 0} gifts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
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
                className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-secondary hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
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

export default Gifts
