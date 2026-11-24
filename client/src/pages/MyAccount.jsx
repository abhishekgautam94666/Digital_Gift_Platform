
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function MyAccount() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const [activeSection, setActiveSection] = useState('dashboard')

    // User-specific cache key
    const userCacheId = user?._id || user?.id || user?.email

    // Fetch and cache My Gifts
    const {
        data: gifts = [],
        isLoading: 
        giftsLoading,
        error: giftsQueryError,
        refetch: fetchMyGifts,
    } = useQuery({
        queryKey: ['my-gifts', userCacheId],
        queryFn: async () => {
            const { data } = await api.get('/api/gifts/my-gifts')
            return data.gifts || []
        },
        enabled: activeSection === 'gifts' && Boolean(userCacheId),
    })

    // Fetch and cache My Orders
    const {
        data: orders = [],
        isLoading: ordersLoading,
        error: ordersQueryError,
        refetch: fetchMyOrders,
    } = useQuery({
        queryKey: ['my-orders', userCacheId],
        queryFn: async () => {
            const { data } = await api.get('/api/payments/my-orders')
            return data.orders || []
        },
        enabled: activeSection === 'orders' && Boolean(userCacheId),
    })

    // Error messages
    const giftsError = giftsQueryError
        ? giftsQueryError.response?.data?.message ||
        'Unable to fetch your gifts.'
        : ''

    const ordersError = ordersQueryError
        ? ordersQueryError.response?.data?.message ||
        'Unable to fetch your orders.'
        : ''


    const [copiedId, setCopiedId] = useState('')
    const [copyError, setCopyError] = useState('')

    // --------------------------------
    // Gift link generator
    // --------------------------------

    const getGiftLink = (gift) => {
        if (!gift?.shareToken) return null

        let previewPath = gift.previewPath

        if (!previewPath) {
            if (gift.templateId === 'birthday-memory-03') {
                previewPath = '/birthday-3'
            } else if (gift.templateId?.startsWith('anniversary')) {
                previewPath = '/anniversary'
            } else {
                previewPath = '/birthday'
            }
        }

        return `${window.location.origin}${previewPath}/${gift.shareToken}`
    }

    // --------------------------------
    // Check gift expiry
    // --------------------------------

    const getGiftExpiry = (gift) => {
        if (!gift?.expiresAt) return null

        const date = new Date(gift.expiresAt)

        if (Number.isNaN(date.getTime())) return null

        return date
    }

    const isGiftActive = (gift) => {
        const expiryDate = getGiftExpiry(gift)

        return Boolean(
            gift?.shareToken &&
            expiryDate &&
            expiryDate.getTime() > Date.now() &&
            gift?.giftStatus !== 'expired'
        )
    }

    // --------------------------------
    // Copy gift link
    // --------------------------------

    const handleCopyLink = async (gift, id) => {
        const giftLink = getGiftLink(gift)

        if (!giftLink) {
            setCopyError('Gift link is not available.')
            return
        }

        if (!isGiftActive(gift)) {
            setCopyError('This gift link has expired.')
            return
        }

        try {
            await navigator.clipboard.writeText(giftLink)

            setCopiedId(id)
            setCopyError('')

            setTimeout(() => {
                setCopiedId('')
            }, 2500)
        } catch (error) {
            console.error('Copy Link Error:', error)
            setCopyError('Unable to copy link. Please copy it manually.')
        }
    }

    // --------------------------------
    // Fetch My Gifts
    // --------------------------------


    // --------------------------------
    // Fetch My Orders
    // --------------------------------


    // --------------------------------
    // Load section data
    // --------------------------------


    // --------------------------------
    // Retry Payment
    // --------------------------------

    const handleRetryPayment = (gift) => {
        let previewPath = gift.previewPath

        if (!previewPath) {
            if (gift.templateId === 'birthday-memory-03') {
                previewPath = '/birthday-3'
            } else if (gift.templateId?.startsWith('anniversary')) {
                previewPath = '/anniversary'
            } else {
                previewPath = '/birthday'
            }
        }

        navigate('/checkout', {
            state: {
                gift: {
                    ...gift,
                    previewPath,
                },
            },
        })
    }

    // --------------------------------
    // Logout
    // --------------------------------

    const handleLogout = async () => {
        await logout()

        queryClient.removeQueries({
            queryKey: ['my-gifts', userCacheId],
            exact: true,
        })

        queryClient.removeQueries({
            queryKey: ['my-orders', userCacheId],
            exact: true,
        })

        navigate('/login')
    }

    // --------------------------------
    // Payment status styles
    // --------------------------------

    const getPaymentStatusStyle = (status) => {
        switch (status) {
            case 'paid':
                return 'bg-green-100 text-green-700'

            case 'failed':
                return 'bg-red-100 text-red-600'

            default:
                return 'bg-yellow-100 text-yellow-700'
        }
    }

    const formatAmount = (amount, currency = 'INR') => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency,
        }).format((amount || 0) / 100)
    }

    // --------------------------------
    // Reusable Gift Actions
    // --------------------------------

    const renderGiftActions = (gift, id) => {
        if (!isGiftActive(gift)) {
            return (
                <div className="rounded-xl bg-red-50 p-3 text-center text-sm font-medium text-red-600">
                    This gift link has expired or is unavailable.
                </div>
            )
        }

        const giftLink = getGiftLink(gift)

        if (!giftLink) return null

        return (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                    href={giftLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                    <span>↗</span>
                    View Gift
                </a>

                <button
                    type="button"
                    onClick={() => handleCopyLink(gift, id)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-primary px-4 py-3 text-sm font-semibold text-primary transition hover:bg-soft-rose"
                >
                    <span>{copiedId === id ? '✓' : '📋'}</span>
                    {copiedId === id ? 'Copied!' : 'Copy Link'}
                </button>
            </div>
        )
    }

    // --------------------------------
    // Dashboard Menu
    // --------------------------------

    const menuItems = [
        {
            title: 'My Gifts',
            description: 'View, share and manage your created gifts.',
            icon: '🎁',
            count: gifts.length,
            action: () => setActiveSection('gifts'),
        },
        {
            title: 'My Orders',
            description: 'View your purchases and payment history.',
            icon: '📦',
            count: orders.length,
            action: () => setActiveSection('orders'),
        },
        {
            title: 'Account Settings',
            description: 'View your account information.',
            icon: '⚙️',
            action: () => setActiveSection('settings'),
        },
    ]

    // --------------------------------
    // Main UI
    // --------------------------------

    return (
        <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
            <div className="mx-auto max-w-6xl">

                {/* Header */}

                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold tracking-wider text-primary">
                        MY ACCOUNT
                    </p>

                    <h1 className="text-2xl font-bold text-secondary sm:text-4xl">
                        Welcome back, {user?.name || 'User'}!
                    </h1>

                    <p className="mt-2 text-sm text-muted-text sm:text-base">
                        Manage your gifts, orders and account.
                    </p>
                </div>

                {/* Profile Card */}

                <div className="mb-8 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">

                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-soft-rose text-2xl font-bold text-primary sm:h-20 sm:w-20 sm:text-3xl">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>

                        <div className="min-w-0 flex-1 text-center sm:text-left">
                            <h2 className="wrap-break-word text-xl font-semibold text-secondary">
                                {user?.name || 'User'}
                            </h2>

                            <p className="mt-1 break-all text-sm text-muted-text">
                                {user?.email}
                            </p>

                            <span className="mt-3 inline-block rounded-full bg-soft-rose px-3 py-1 text-xs font-semibold text-primary">
                                Verified Account
                            </span>
                        </div>

                        {activeSection !== 'dashboard' && (
                            <button
                                type="button"
                                onClick={() => setActiveSection('dashboard')}
                                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-secondary transition hover:bg-soft-rose"
                            >
                                Back to Dashboard
                            </button>
                        )}
                    </div>
                </div>

                {/* Copy Feedback */}

                {(copiedId || copyError) && (
                    <div className={`mb-5 rounded-xl p-3 text-center text-sm font-medium ${copyError
                        ? 'bg-red-50 text-red-600'
                        : 'bg-green-50 text-green-700'
                        }`}>
                        {copyError || 'Gift link copied successfully!'}
                    </div>
                )}

                {/* Dashboard */}

                {activeSection === 'dashboard' && (
                    <>
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-secondary">
                                Your Dashboard
                            </h2>

                            <p className="mt-1 text-sm text-muted-text">
                                Choose what you want to manage.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {menuItems.map((item) => (
                                <button
                                    key={item.title}
                                    type="button"
                                    onClick={item.action}
                                    className="group w-full rounded-2xl border border-border bg-surface p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-rose text-3xl">
                                            {item.icon}
                                        </div>

                                        {item.count !== undefined && (
                                            <span className="rounded-full bg-soft-rose px-3 py-1 text-sm font-semibold text-primary">
                                                {item.count}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-lg font-bold text-secondary">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-muted-text">
                                        {item.description}
                                    </p>

                                    <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">
                                        Explore
                                        <span className="transition group-hover:translate-x-1">
                                            →
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {/* ================================= */}
                {/* MY GIFTS SECTION */}
                {/* ================================= */}

                {activeSection === 'gifts' && (
                    <section>
                        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-secondary">
                                    My Gifts 🎁
                                </h2>

                                <p className="mt-1 text-sm text-muted-text">
                                    All your created and personalized gifts.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate('/gifts')}
                                className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
                            >
                                + Create New Gift
                            </button>
                        </div>

                        {giftsLoading ? (
                            <div className="rounded-2xl border border-border bg-surface p-12 text-center">
                                <p className="text-muted-text">
                                    Loading your gifts...
                                </p>
                            </div>
                        ) : giftsError ? (
                            <div className="rounded-2xl border border-red-200 bg-surface p-8 text-center">
                                <p className="text-sm text-red-500">
                                    {giftsError}
                                </p>

                                <button
                                    type="button"
                                    onClick={fetchMyGifts}
                                    className="mt-4 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : gifts.length === 0 ? (
                            <div className="rounded-2xl border border-border bg-surface p-10 text-center">
                                <div className="mb-4 text-5xl">🎁</div>

                                <h3 className="text-xl font-semibold text-secondary">
                                    No gifts yet
                                </h3>

                                <p className="mt-2 text-sm text-muted-text">
                                    Create your first personalized gift.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => navigate('/gifts')}
                                    className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                                >
                                    Explore Gifts
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {gifts.map((gift) => {
                                    const expiryDate = getGiftExpiry(gift)
                                    const active = isGiftActive(gift)

                                    return (
                                        <div
                                            key={gift._id}
                                            className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
                                        >
                                            <div className="mb-5 flex items-center justify-between gap-3">
                                                <span className="text-3xl">🎁</span>

                                                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${active
                                                    ? 'bg-green-100 text-green-700'
                                                    : gift.paymentStatus === 'failed'
                                                        ? 'bg-red-100 text-red-600'
                                                        : gift.giftStatus === 'expired' || (expiryDate && !active)
                                                            ? 'bg-red-100 text-red-600'
                                                            : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {active
                                                        ? 'Active'
                                                        : gift.giftStatus === 'expired' || (expiryDate && !active)
                                                            ? 'Expired'
                                                            : gift.paymentStatus || 'Pending'}
                                                </span>
                                            </div>

                                            <h3 className="wrap-break-word text-lg font-bold text-secondary">
                                                {gift.templateId || 'Personalized Gift'}
                                            </h3>

                                            <div className="mt-3 space-y-2">
                                                <p className="wrap-break-word text-sm text-muted-text">
                                                    Recipient: {gift.recipientName || 'N/A'}
                                                </p>

                                                <p className="wrap-break-word text-sm text-muted-text">
                                                    From: {gift.yourName || 'N/A'}
                                                </p>

                                                <p className="text-sm text-muted-text">
                                                    Created: {gift.createdAt
                                                        ? new Date(gift.createdAt).toLocaleDateString('en-IN')
                                                        : 'N/A'}
                                                </p>

                                                {expiryDate && (
                                                    <p className="text-sm text-muted-text">
                                                        Expires: {expiryDate.toLocaleDateString('en-IN')}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="mt-5 border-t border-border pt-4">
                                                {gift.paymentStatus === 'failed' ||
                                                    gift.paymentStatus === 'pending' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRetryPayment(gift)}
                                                        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                                                    >
                                                        Retry Payment
                                                    </button>
                                                ) : (
                                                    renderGiftActions(gift, gift._id)
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </section>
                )}

                {/* ================================= */}
                {/* MY ORDERS SECTION */}
                {/* ================================= */}

                {activeSection === 'orders' && (
                    <section>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-secondary">
                                My Orders 📦
                            </h2>

                            <p className="mt-1 text-sm text-muted-text">
                                Your complete purchase and payment history.
                            </p>
                        </div>

                        {ordersLoading ? (
                            <div className="rounded-2xl border border-border bg-surface p-12 text-center">
                                <p className="text-muted-text">
                                    Loading your orders...
                                </p>
                            </div>
                        ) : ordersError ? (
                            <div className="rounded-2xl border border-red-200 bg-surface p-8 text-center">
                                <p className="text-sm text-red-500">
                                    {ordersError}
                                </p>

                                <button
                                    type="button"
                                    onClick={fetchMyOrders}
                                    className="mt-4 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="rounded-2xl border border-border bg-surface p-10 text-center">
                                <div className="mb-4 text-5xl">📦</div>

                                <h3 className="text-xl font-semibold text-secondary">
                                    No orders yet
                                </h3>

                                <p className="mt-2 text-sm text-muted-text">
                                    Your purchases will appear here.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => navigate('/gifts')}
                                    className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                                >
                                    Explore Gifts
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Order Summary */}

                                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-border bg-surface p-5">
                                        <p className="text-sm text-muted-text">
                                            Total Orders
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold text-secondary">
                                            {orders.length}
                                        </h3>
                                    </div>

                                    <div className="rounded-2xl border border-border bg-surface p-5">
                                        <p className="text-sm text-muted-text">
                                            Successful Payments
                                        </p>

                                        <h3 className="mt-2 text-3xl font-bold text-green-600">
                                            {orders.filter(order => order.status === 'paid').length}
                                        </h3>
                                    </div>
                                </div>

                                {/* Orders List */}

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    {orders.map((order) => {
                                        const gift = order.giftId

                                        const expiryDate = getGiftExpiry(gift)
                                        const active = isGiftActive(gift)

                                        const giftLink = getGiftLink(gift)

                                        return (
                                            <div
                                                key={order._id}
                                                className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
                                            >
                                                {/* Order Header */}

                                                <div className="mb-5 flex items-center justify-between gap-3">
                                                    <span className="text-3xl">📦</span>

                                                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStatusStyle(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </div>

                                                {/* Product Details */}

                                                <h3 className="wrap-break-word text-lg font-bold text-secondary">
                                                    {gift?.templateId || 'Gift Order'}
                                                </h3>

                                                <div className="mt-3 space-y-2">
                                                    <p className="wrap-break-word text-sm text-muted-text">
                                                        Recipient: {gift?.recipientName || 'N/A'}
                                                    </p>

                                                    <p className="wrap-break-word text-sm text-muted-text">
                                                        From: {gift?.yourName || 'N/A'}
                                                    </p>
                                                </div>

                                                {/* Payment Information */}

                                                <div className="mt-5 space-y-3 border-t border-border pt-4">
                                                    <div className="flex items-center justify-between gap-3">
                                                        <span className="text-sm text-muted-text">
                                                            Order ID
                                                        </span>

                                                        <span className="max-w-[65%] break-all text-right text-xs font-medium text-secondary">
                                                            {order.razorpayOrderId || order._id}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-3">
                                                        <span className="text-sm text-muted-text">
                                                            Amount
                                                        </span>

                                                        <span className="text-right text-sm font-bold text-secondary">
                                                            {formatAmount(order.amount, order.currency)}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-3">
                                                        <span className="text-sm text-muted-text">
                                                            Order Date
                                                        </span>

                                                        <span className="text-right text-sm text-secondary">
                                                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                                        </span>
                                                    </div>

                                                    {order.razorpayPaymentId && (
                                                        <div className="flex items-start justify-between gap-3">
                                                            <span className="shrink-0 text-sm text-muted-text">
                                                                Payment ID
                                                            </span>

                                                            <span className="max-w-[65%] break-all text-right text-xs text-secondary">
                                                                {order.razorpayPaymentId}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {expiryDate && (
                                                        <div className="flex items-center justify-between gap-3">
                                                            <span className="text-sm text-muted-text">
                                                                Gift Expires
                                                            </span>

                                                            <span className="text-right text-sm text-secondary">
                                                                {expiryDate.toLocaleDateString('en-IN')}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Order Actions */}

                                                {order.status === 'paid' && gift && (
                                                    <div className="mt-5 border-t border-border pt-4">
                                                        {active && giftLink ? (
                                                            renderGiftActions(gift, order._id)
                                                        ) : (
                                                            <div className="rounded-xl bg-red-50 p-3 text-center text-sm font-medium text-red-600">
                                                                This gift link has expired or is unavailable.
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {(order.status === 'failed' ||
                                                    order.status === 'created') && (
                                                        <div className="mt-5 border-t border-border pt-4">
                                                            <p className="text-center text-xs text-muted-text">
                                                                {order.status === 'failed'
                                                                    ? 'This payment was not successful.'
                                                                    : 'Payment is awaiting confirmation.'}
                                                            </p>
                                                        </div>
                                                    )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </>
                        )}
                    </section>
                )}

                {/* ================================= */}
                {/* ACCOUNT SETTINGS */}
                {/* ================================= */}

                {activeSection === 'settings' && (
                    <section>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-secondary">
                                Account Settings ⚙️
                            </h2>

                            <p className="mt-1 text-sm text-muted-text">
                                Your account information.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                            <div className="space-y-5">
                                <div>
                                    <p className="text-sm text-muted-text">
                                        Full Name
                                    </p>

                                    <p className="mt-1 wrap-break-word font-semibold text-secondary">
                                        {user?.name || 'Not available'}
                                    </p>
                                </div>

                                <div className="border-t border-border pt-5">
                                    <p className="text-sm text-muted-text">
                                        Email Address
                                    </p>

                                    <p className="mt-1 break-all font-semibold text-secondary">
                                        {user?.email || 'Not available'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Logout */}

                <div className="mt-10 rounded-2xl border border-border bg-surface p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="font-semibold text-secondary">
                                Logout from your account
                            </h3>

                            <p className="mt-1 text-sm text-muted-text">
                                You can log in again anytime.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-xl border border-primary px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                        >
                            Logout
                        </button>
                    </div>
                </div>

            </div>
        </main>
    )
}

export default MyAccount



