
import { useEffect, useState } from 'react'
import api from '../../services/api'

const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 2,
    }).format(amount || 0)
}

const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const statusStyles = {
    paid: 'bg-green-50 text-green-700 border-green-200',
    created: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
}

const statusLabels = {
    paid: 'Paid',
    created: 'Pending',
    failed: 'Failed',
}

function Payments() {
    const [payments, setPayments] = useState([])
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPayments: 0,
    })

    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [fromDate, setFromDate] = useState('')
    const [toDate, setToDate] = useState('')

    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchPayments = async () => {
        try {
            setLoading(true)
            setError('')

            const params = {
                page,
                limit: 10,
                search: search.trim(),
            }

            if (status) {
                params.status = status
            }

            if (fromDate) {
                params.fromDate = fromDate
            }

            if (toDate) {
                params.toDate = toDate
            }

            const { data } = await api.get('/api/admin/payments', {
                params,
            })

            setPayments(data.payments || [])
            setPagination(data.pagination || {
                currentPage: 1,
                totalPages: 1,
                totalPayments: 0,
            })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load payments. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchPayments()
        }, 400)

        return () => clearTimeout(timer)
    }, [page, search, status, fromDate, toDate])

    const clearFilters = () => {
        setSearch('')
        setStatus('')
        setFromDate('')
        setToDate('')
        setPage(1)
    }

    const getPaymentAmount = (payment) => {
        return payment.amountInRupees ?? (payment.amount || 0) / 100
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-secondary">
                        Payments
                    </h1>
                    <p className="mt-1 text-sm text-muted-text">
                        Manage and monitor all customer payments.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchPayments}
                    disabled={loading}
                    className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-secondary transition hover:bg-soft-rose disabled:opacity-50"
                >
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Total Payments */}
            <div className="rounded-2xl border border-border bg-surface p-5">
                <p className="text-sm font-medium text-muted-text">
                    Total Payments
                </p>
                <h2 className="mt-2 text-3xl font-bold text-secondary">
                    {pagination.totalPayments || 0}
                </h2>
                <p className="mt-1 text-xs text-muted-text">
                    Total payment records
                </p>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-border bg-surface p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">

                    <div className="lg:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            Search Payments
                        </label>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                setPage(1)
                            }}
                            placeholder="Customer, email or Razorpay ID..."
                            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            Payment Status
                        </label>
                        <select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value)
                                setPage(1)
                            }}
                            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                        >
                            <option value="">All Statuses</option>
                            <option value="paid">Paid</option>
                            <option value="created">Pending</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            From Date
                        </label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => {
                                setFromDate(e.target.value)
                                setPage(1)
                            }}
                            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            To Date
                        </label>
                        <input
                            type="date"
                            min={fromDate || undefined}
                            value={toDate}
                            onChange={(e) => {
                                setToDate(e.target.value)
                                setPage(1)
                            }}
                            className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                        />
                    </div>
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="text-sm font-semibold text-primary hover:text-primary-dark"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Payments Table */}
            <div className="overflow-hidden rounded-2xl border border-border bg-surface">

                <div className="border-b border-border p-5">
                    <h2 className="font-semibold text-secondary">
                        Payment History
                    </h2>
                    <p className="mt-1 text-xs text-muted-text">
                        Showing {payments.length} of {pagination.totalPayments || 0} payments
                    </p>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-sm text-muted-text">
                        Loading payments...
                    </div>
                ) : payments.length === 0 ? (
                    <div className="p-12 text-center">
                        <h3 className="font-semibold text-secondary">
                            No payments found
                        </h3>
                        <p className="mt-1 text-sm text-muted-text">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-262.5 text-left">
                            <thead className="bg-background text-xs uppercase tracking-wide text-muted-text">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Customer</th>
                                    <th className="px-5 py-4 font-semibold">Gift</th>
                                    <th className="px-5 py-4 font-semibold">Amount</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 font-semibold">Payment ID</th>
                                    <th className="px-5 py-4 font-semibold">Date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {payments.map((payment) => (
                                    <tr
                                        key={payment._id}
                                        className="transition hover:bg-background/70"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-secondary">
                                                {payment.userId?.name || 'Unknown'}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-text">
                                                {payment.userId?.email || '-'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-secondary">
                                                {payment.giftId?.yourName || '-'}
                                                {payment.giftId?.recipientName
                                                    ? ` → ${payment.giftId.recipientName}`
                                                    : ''}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-text">
                                                {payment.giftId?.templateId || 'Gift details unavailable'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-secondary">
                                                {formatCurrency(
                                                    getPaymentAmount(payment),
                                                    payment.currency || 'INR'
                                                )}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[payment.status] ||
                                                'border-border bg-background text-muted-text'
                                                }`}>
                                                {statusLabels[payment.status] || payment.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="max-w-45 truncate text-xs text-secondary" title={payment.razorpayPaymentId || payment.razorpayOrderId}>
                                                {payment.razorpayPaymentId || payment.razorpayOrderId || '-'}
                                            </p>
                                            <p className="mt-1 text-[11px] text-muted-text">
                                                {payment.razorpayPaymentId ? 'Payment ID' : 'Order ID'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-xs text-muted-text">
                                            {formatDate(payment.createdAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && payments.length > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-border p-5 sm:flex-row">
                        <p className="text-sm text-muted-text">
                            Page {pagination.currentPage || page} of {pagination.totalPages || 1}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary transition hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={page >= (pagination.totalPages || 1)}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary transition hover:bg-soft-rose disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Payments
