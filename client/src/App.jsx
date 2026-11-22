
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  Navigate,
  Outlet,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import ExploreGifts from './pages/ExploreGifts'
import GiftDetails from './pages/GiftDetails'
import CustomizeGift from './pages/CustomizeGift'
import MyAccount from './pages/MyAccount'
import { useAuth } from './context/AuthContext'
import './App.css'

import BirthdaySurprise from './templates/birthday/BirthdaySurprise'
import AnniversarySurprise from './templates/anniversary/anniversary-01/AnniversarySurprise'
import GiftCheckout from './pages/GiftCheckout'
import About from './pages/About'
import HowItWorks from './pages/HowItWorks'

import Register from './pages/auth/Register'
import VerifyEmail from './pages/auth/verifyEmail'
import Login from './pages/auth/login'
import ForgotPassword from './pages/auth/ForgotPassword'
import VerifyResetOtp from './pages/auth/VerifyResetOtp'
import ResetPassword from './pages/auth/ResetPassword'
import BirthdayMemoryBook from './templates/birthday/BirthdayMemoryBook'

// Admin imports
import AdminLogin from './admin/pages/AdminLogin'
import AdminLayout from './admin/components/AdminLayout'
import AdminProtectedRoute from './admin/components/AdminProtectedRoute'
import Dashboard from './admin/pages/Dashboard'
import Users from './admin/pages/Users'
import Orders from './admin/pages/Orders'
import Gifts from './admin/pages/Gifts'
import Templates from './admin/pages/Templates'
import Payments from './admin/pages/Payments'
import Analytics from './admin/pages/Analytics'
import Settings from './admin/pages/Settings'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="text-center py-10">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function AppLayout() {
  const location = useLocation()

  const isAdminPage = location.pathname.startsWith('/admin')

  const isBirthdayPage =
    location.pathname === '/birthday-preview' ||
    location.pathname.startsWith('/birthday/')

  const isAnniversaryPage =
    location.pathname === '/anniversary-preview' ||
    location.pathname.startsWith('/anniversary/')

  const isBirthdayMemoryPage =
    location.pathname === '/birthday-3-preview' ||
    location.pathname.startsWith('/birthday-3/')

  const hideCustomerLayout =
    isAdminPage ||
    isBirthdayPage ||
    isBirthdayMemoryPage ||
    isAnniversaryPage

  return (
    <div className="min-h-screen bg-background text-secondary">

      {!hideCustomerLayout && <Navbar />}

      <Routes>
        {/* Customer Routes */}

        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/login" element={<Login />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-reset-otp" element={<VerifyResetOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/birthday-preview" element={<BirthdaySurprise />} />
        <Route
          path="/birthday/:shareToken"
          element={<BirthdaySurprise />}
        />

        <Route
          path="/anniversary-preview"
          element={<AnniversarySurprise />}
        />
        <Route
          path="/anniversary/:shareToken"
          element={<AnniversarySurprise />}
        />

        <Route
          path="/birthday-3-preview"
          element={<BirthdayMemoryBook />}
        />
        <Route
          path="/birthday-3/:shareToken"
          element={<BirthdayMemoryBook />}
        />

        <Route path="/checkout" element={<GiftCheckout />} />
        <Route path="/gifts" element={<ExploreGifts />} />
        <Route path="/gift/:id" element={<GiftDetails />} />
        <Route path="/customize/:id" element={<CustomizeGift />} />
        <Route path="/about" element={<About />} />
        <Route path="/how-it-works" element={<HowItWorks />} />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <MyAccount />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route
            index
            element={<Navigate to="/admin/dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="users"
            element={<Users />}
          />

          <Route
            path="orders"
            element={<Orders />}
          />

          <Route
            path="gifts"
            element={<Gifts />}
          />

          <Route
            path="templates"
            element={<Templates />}
          />

          <Route
            path="payments"
            element={<Payments />}
          />

          <Route
            path="analytics"
            element={<Analytics />}
          />

          <Route
            path="settings"
            element={<Settings />}
          />
        </Route>


      </Routes>

      {!hideCustomerLayout && <Footer />}

    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
