
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

const initialPlatform = {
  giftExpiryDays: 30,
  maxPhotosPerGift: 4,
  currency: 'INR',
  maintenanceMode: false,
  supportEmail: '',
}

const initialPassword = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

function Settings() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [platformLoading, setPlatformLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    isEmailVerified: false,
    createdAt: '',
  })

  const [platform, setPlatform] = useState(initialPlatform)
  const [password, setPassword] = useState(initialPassword)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const showSuccess = (message) => {
    setError('')
    setSuccess(message)
  }

  const showError = (err) => {
    setSuccess('')
    setError(
      err.response?.data?.message ||
      'Something went wrong. Please try again.'
    )
  }

  const fetchSettings = async () => {
    try {
      setLoading(true)
      setError('')

      const [profileRes, platformRes] = await Promise.all([
        api.get('/api/admin/settings/profile'),
        api.get('/api/admin/settings/platform'),
      ])

      const adminProfile = profileRes.data.profile
      const platformSettings = platformRes.data.settings

      setProfile({
        name: adminProfile.name || '',
        email: adminProfile.email || '',
        isEmailVerified: adminProfile.isEmailVerified || false,
        createdAt: adminProfile.createdAt || '',
      })

      setPlatform({
        giftExpiryDays: platformSettings.giftExpiryDays ?? 30,
        maxPhotosPerGift: platformSettings.maxPhotosPerGift ?? 4,
        currency: platformSettings.currency || 'INR',
        maintenanceMode: platformSettings.maintenanceMode ?? false,
        supportEmail: platformSettings.supportEmail || '',
      })
    } catch (err) {
      showError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleProfileSave = async (e) => {
    e.preventDefault()

    try {
      setProfileLoading(true)
      setError('')
      setSuccess('')

      const { data } = await api.patch(
        '/api/admin/settings/profile',
        { name: profile.name.trim() }
      )

      setProfile((prev) => ({
        ...prev,
        name: data.profile.name,
      }))

      showSuccess(data.message || 'Profile updated successfully.')
    } catch (err) {
      showError(err)
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()

    if (password.newPassword !== password.confirmPassword) {
      setError('New password and confirm password do not match.')
      setSuccess('')
      return
    }

    if (password.newPassword.length < 8) {
      setError('Password must be at least 8 characters long.')
      setSuccess('')
      return
    }

    try {
      setPasswordLoading(true)
      setError('')
      setSuccess('')

      const { data } = await api.patch(
        '/api/admin/settings/change-password',
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        }
      )

      setPassword(initialPassword)
      showSuccess(
        data.message || 'Password changed. Please login again.'
      )
    } catch (err) {
      showError(err)
    } finally {
      setPasswordLoading(false)
    }
  }

  const handlePlatformSave = async (e) => {
    e.preventDefault()

    try {
      setPlatformLoading(true)
      setError('')
      setSuccess('')

      const payload = {
        giftExpiryDays: Number(platform.giftExpiryDays),
        maxPhotosPerGift: Number(platform.maxPhotosPerGift),
        currency: platform.currency,
        maintenanceMode: platform.maintenanceMode,
        supportEmail: platform.supportEmail.trim(),
      }

      const { data } = await api.patch(
        '/api/admin/settings/platform',
        payload
      )

      const updated = data.settings

      setPlatform({
        giftExpiryDays: updated.giftExpiryDays,
        maxPhotosPerGift: updated.maxPhotosPerGift,
        currency: updated.currency,
        maintenanceMode: updated.maintenanceMode,
        supportEmail: updated.supportEmail || '',
      })

      showSuccess(data.message || 'Platform settings updated successfully.')
    } catch (err) {
      showError(err)
    } finally {
      setPlatformLoading(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10'

  const labelClass = 'text-sm font-semibold text-secondary'

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-muted-text">
            Loading settings...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-primary">
            ADMIN PANEL
          </p>
          <h1 className="mt-1 text-2xl font-bold text-secondary sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 text-sm text-muted-text">
            Manage your account, security and platform configuration.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-secondary transition hover:border-primary hover:text-primary"
        >
          Refresh Settings
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
          {success.toLowerCase().includes('login again') && (
            <button
              type="button"
              onClick={() => window.location.assign('/admin/login')}
              className="ml-3 font-bold underline"
            >
              Login again
            </button>
          )}
        </div>
      )}

      {/* Profile */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-secondary">
            Admin Profile
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Update your administrator account information.
          </p>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                minLength={2}
                maxLength={50}
                required
                className={inputClass}
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                value={profile.email}
                readOnly
                className={`${inputClass} cursor-not-allowed opacity-70`}
              />
              <p className="mt-1 text-xs text-muted-text">
                Email address cannot be changed here.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted-text">Email verification:</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                profile.isEmailVerified
                  ? 'bg-green-50 text-green-700'
                  : 'bg-yellow-50 text-yellow-700'
              }`}
            >
              {profile.isEmailVerified ? 'Verified' : 'Not Verified'}
            </span>
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {profileLoading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-secondary">
            Security
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Change your administrator account password.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>Current Password</label>
              <input
                type="password"
                autoComplete="current-password"
                value={password.currentPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    currentPassword: e.target.value,
                  })
                }
                required
                className={inputClass}
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label className={labelClass}>New Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={password.newPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    newPassword: e.target.value,
                  })
                }
                minLength={8}
                maxLength={72}
                required
                className={inputClass}
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className={labelClass}>Confirm New Password</label>
              <input
                type="password"
                autoComplete="new-password"
                value={password.confirmPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    confirmPassword: e.target.value,
                  })
                }
                minLength={8}
                maxLength={72}
                required
                className={inputClass}
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <p className="text-xs text-muted-text">
            Use at least 8 characters with uppercase, lowercase, number
            and special character.
          </p>

          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passwordLoading ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </section>

      {/* Platform Settings */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-secondary">
            Platform Settings
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Configure gift expiry, photo limits and support details.
          </p>
        </div>

        <form onSubmit={handlePlatformSave} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Gift Expiry (Days)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={platform.giftExpiryDays}
                onChange={(e) =>
                  setPlatform({
                    ...platform,
                    giftExpiryDays: e.target.value,
                  })
                }
                required
                className={inputClass}
              />
              <p className="mt-1 text-xs text-muted-text">
                Number of days before a paid gift link expires.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Maximum Photos Per Gift
              </label>
              <select
                value={platform.maxPhotosPerGift}
                onChange={(e) =>
                  setPlatform({
                    ...platform,
                    maxPhotosPerGift: e.target.value,
                  })
                }
                className={inputClass}
              >
                {[1, 2, 3, 4].map((number) => (
                  <option key={number} value={number}>
                    {number} {number === 1 ? 'Photo' : 'Photos'}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted-text">
                Customers can upload fewer photos than this limit.
              </p>
            </div>

            <div>
              <label className={labelClass}>Currency</label>
              <input
                type="text"
                value={platform.currency}
                readOnly
                className={`${inputClass} cursor-not-allowed opacity-70`}
              />
              <p className="mt-1 text-xs text-muted-text">
                Currently, only INR is supported.
              </p>
            </div>

            <div>
              <label className={labelClass}>Support Email</label>
              <input
                type="email"
                value={platform.supportEmail}
                onChange={(e) =>
                  setPlatform({
                    ...platform,
                    supportEmail: e.target.value,
                  })
                }
                maxLength={254}
                className={inputClass}
                placeholder="support@example.com"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-semibold text-secondary">
                Maintenance Mode
              </h3>
              <p className="mt-1 text-xs text-muted-text">
                Temporarily restrict customer activities on the platform.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3">
              <span className="text-sm font-medium text-secondary">
                {platform.maintenanceMode ? 'Enabled' : 'Disabled'}
              </span>

              <input
                type="checkbox"
                checked={platform.maintenanceMode}
                onChange={(e) =>
                  setPlatform({
                    ...platform,
                    maintenanceMode: e.target.checked,
                  })
                }
                className="h-5 w-5 cursor-pointer accent-primary"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={platformLoading}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {platformLoading ? 'Saving...' : 'Save Platform Settings'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default Settings
