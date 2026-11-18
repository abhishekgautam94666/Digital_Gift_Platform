
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function MyAccount() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [showMyGifts, setShowMyGifts] = useState(false)
  const [gifts, setGifts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }


  const handleRetryPayment = (gift) => {
    const previewPath = gift.templateId?.startsWith('anniversary')
      ? '/anniversary'
      : '/birthday'

    navigate('/checkout', {
      state: {
        gift: {
          ...gift,
          previewPath,
        },
      },
    })
  }


  const fetchMyGifts = async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await api.get('/api/gifts/my-gifts')

      setGifts(data.gifts || [])
    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to fetch your gifts.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (showMyGifts) {
      fetchMyGifts()
    }
  }, [showMyGifts])

  const menuItems = [
    {
      title: 'My Gifts',
      description: 'View and manage your created gifts',
      icon: '🎁',
      action: () => setShowMyGifts(true),
    },
    {
      title: 'My Orders',
      description: 'Check your purchases and order history',
      icon: '📦',
      action: () => { },
    },
    {
      title: 'Account Settings',
      description: 'Manage your personal information',
      icon: '⚙️',
      action: () => { },
    },
  ]

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-primary">
            MY ACCOUNT
          </p>

          <h1 className="text-3xl font-bold text-secondary sm:text-4xl">
            Welcome back, {user?.name || 'User'}!
          </h1>

          <p className="mt-2 text-muted-text">
            Manage your account and your special gifts.
          </p>
        </div>

        {/* Profile Card */}
        <div className="mb-8 rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-soft-rose text-3xl font-bold text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-semibold text-secondary">
                {user?.name || 'User'}
              </h2>

              <p className="mt-1 text-sm text-muted-text">
                {user?.email}
              </p>

              <span className="mt-3 inline-block rounded-full bg-soft-rose px-3 py-1 text-xs font-medium text-primary">
                Verified Account
              </span>
            </div>
          </div>
        </div>

        {/* My Gifts Section */}
        {showMyGifts ? (
          <div className="mb-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-secondary">
                  My Gifts 🎁
                </h2>
                <p className="mt-1 text-sm text-muted-text">
                  All your created gifts in one place.
                </p>
              </div>

              <button
                onClick={() => setShowMyGifts(false)}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-soft-rose"
              >
                Back
              </button>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-border bg-surface p-10 text-center">
                <p className="text-muted-text">Loading your gifts...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-surface p-8 text-center">
                <p className="text-red-500">{error}</p>

                <button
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
                  No gifts found
                </h3>

                <p className="mt-2 text-sm text-muted-text">
                  You haven't created any gifts yet.
                </p>

                <button
                  onClick={() => navigate('/gifts')}
                  className="mt-6 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  Explore Gifts
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {gifts.map((gift) => (
                  <div
                    key={gift._id}
                    className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-3xl">🎁</span>

                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${gift.giftStatus === 'active'
                        ? 'bg-green-100 text-green-700'
                        : gift.giftStatus === 'expired'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-yellow-100 text-yellow-700'
                        }`}>
                        {gift.giftStatus}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-secondary">
                      {gift.recipientName}
                    </h3>

                    <p className="mt-1 text-sm text-muted-text">
                      Template: {gift.templateId}
                    </p>

                    <p className="mt-3 text-sm text-muted-text">
                      Created: {new Date(gift.createdAt).toLocaleDateString()}
                    </p>

                    <p className="mt-1 text-sm text-muted-text">
                      Payment: {gift.paymentStatus}
                    </p>

                    {['failed', 'pending'].includes(gift.paymentStatus) && (
                      <button
                        type="button"
                        onClick={() => handleRetryPayment(gift)}
                        className="mt-5 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
                      >
                        Retry Payment
                      </button>
                    )}

                    {gift.expiresAt && (
                      <p className="mt-1 text-sm text-muted-text">
                        Expires: {new Date(gift.expiresAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Dashboard Cards */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-surface p-6 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-soft-rose text-2xl">
                  {item.icon}
                </div>

                <h3 className="font-semibold text-secondary">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-muted-text">
                  {item.description}
                </p>

                <button
                  onClick={item.action}
                  className="mt-5 text-sm font-semibold text-primary hover:text-primary-dark"
                >
                  Explore →
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Logout */}
        <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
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
