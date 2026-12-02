
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from 'react-router-dom'

import { lazy, Suspense } from 'react'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { useAuth } from './context/AuthContext'
import './App.css'

// Customer pages - Lazy Loading
const Home = lazy(() => import('./pages/Home'))
const ExploreGifts = lazy(() => import('./pages/ExploreGifts'))
const GiftDetails = lazy(() => import('./pages/GiftDetails'))
const CustomizeGift = lazy(() => import('./pages/CustomizeGift'))
const MyAccount = lazy(() => import('./pages/MyAccount'))
const GiftCheckout = lazy(() => import('./pages/GiftCheckout'))
const About = lazy(() => import('./pages/About'))
const HowItWorks = lazy(() => import('./pages/HowItWorks'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'))
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'))

// Gift templates - Lazy Loading
const BirthdaySurprise = lazy(
  () => import('./templates/birthday/BirthdaySurprise')
)

const AnniversarySurprise = lazy(
  () => import('./templates/anniversary/anniversary-01/AnniversarySurprise')
)

const SorryPlease = lazy(
  () => import('./templates/sorry/SorryPlease')
)
//sory fraden
const SorryGarden = lazy(
  () => import('./templates/sorry-garden/SorryGarden')
)

// Miss You Template - Lazy Loading
const MissYou = lazy(
  () => import('./templates/miss-you/MissYou')
)

// Proposal (Ek Sawaal) Template - Lazy Loading
const EkSawaal = lazy(
  () => import('./templates/Proposal/EkSawaal')
)

// Panda Miss You Template - Lazy Loading
const PandaMissYou = lazy(
  () => import('./templates/panda-miss-you/PandaMissYou')
)

// Love Letter Template - Lazy Loading
const LoveLetter = lazy(
  () => import('./templates/love-letter/LoveLetter')
)

// New Birthday Surprise template
const BirthdaySurpriseTemplate = lazy(
  () => import('./templates/birthday-surprise/Birthday')
)
const BirthdayMemoryBook = lazy(
  () => import('./templates/birthday/BirthdayMemoryBook')
)

// Authentication pages - Lazy Loading
const Register = lazy(() => import('./pages/auth/Register'))
const VerifyEmail = lazy(() => import('./pages/auth/verifyEmail'))
const Login = lazy(() => import('./pages/auth/login'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const VerifyResetOtp = lazy(() => import('./pages/auth/VerifyResetOtp'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))

// Admin pages and components - Lazy Loading
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'))
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'))
const Dashboard = lazy(() => import('./admin/pages/Dashboard'))
const Users = lazy(() => import('./admin/pages/Users'))
const Orders = lazy(() => import('./admin/pages/Orders'))
const Gifts = lazy(() => import('./admin/pages/Gifts'))
const Templates = lazy(() => import('./admin/pages/Templates'))
const Payments = lazy(() => import('./admin/pages/Payments'))
const Analytics = lazy(() => import('./admin/pages/Analytics'))
const Settings = lazy(() => import('./admin/pages/Settings'))
const ContactUs = lazy(() => import('./pages/ContactUs'))

import AdminProtectedRoute from './admin/components/AdminProtectedRoute'

// Protected customer route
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

// Loading fallback
function PageLoader() {
  return (
    <div className="w-full flex justify-center py-8">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-text">Loading...</p>
      </div>
    </div>
  )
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

  const isSorryPage =
    location.pathname === '/sorry-preview' ||
    location.pathname.startsWith('/sorry/')

  const isSorryGardenPage =
    location.pathname === '/sorry-garden-preview' ||
    location.pathname.startsWith('/sorry-garden/')

  const isMissYouPage =
    location.pathname === '/miss-you-preview' ||
    location.pathname.startsWith('/miss-you/')

  const isProposalPage =
    location.pathname === '/proposal-preview' ||
    location.pathname.startsWith('/proposal/')

  const isPandaMissYouPage =
    location.pathname === '/panda-miss-you-preview' ||
    location.pathname.startsWith('/panda-miss-you/')

  const isLoveLetterPage =
    location.pathname === '/love-letter-preview' ||
    location.pathname.startsWith('/love-letter/')

  const isBirthdaySurprisePage =
    location.pathname === '/birthday-surprise-preview' ||
    location.pathname.startsWith('/birthday-surprise/')

  const isBirthdayMemoryPage =
    location.pathname === '/birthday-3-preview' ||
    location.pathname.startsWith('/birthday-3/')



  const hideCustomerLayout =
    isAdminPage ||
    isBirthdayPage ||
    isBirthdayMemoryPage ||
    isAnniversaryPage ||
    isSorryPage ||
    isSorryGardenPage ||
    isMissYouPage ||
    isProposalPage ||
    isPandaMissYouPage ||
    isLoveLetterPage ||
    isBirthdaySurprisePage

  return (
    <div className="min-h-screen bg-background text-secondary">

      {!hideCustomerLayout && <Navbar />}

      <Suspense fallback={<PageLoader />}>
        <Routes>

          {/* Customer Routes */}

          <Route path="/" element={<Home />} />

          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/login" element={<Login />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-reset-otp" element={<VerifyResetOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Birthday Templates */}

          <Route
            path="/birthday-preview"
            element={<BirthdaySurprise />}
          />

          <Route
            path="/birthday/:shareToken"
            element={<BirthdaySurprise />}
          />

          {/* Anniversary Templates */}

          <Route
            path="/anniversary-preview"
            element={<AnniversarySurprise />}
          />

          <Route
            path="/anniversary/:shareToken"
            element={<AnniversarySurprise />}
          />

          {/* Sorry Please Template */}

          <Route
            path="/sorry-preview"
            element={<SorryPlease />}
          />

          <Route
            path="/sorry/:shareToken"
            element={<SorryPlease />}
          />

          {/* Sorry Garden Template */}

          <Route
            path="/sorry-garden-preview"
            element={<SorryGarden />}
          />

          <Route
            path="/sorry-garden/:shareToken"
            element={<SorryGarden />}
          />

          {/* Miss You Template */}

          <Route
            path="/miss-you-preview"
            element={<MissYou />}
          />

          <Route
            path="/miss-you/:shareToken"
            element={<MissYou />}
          />

          {/* Proposal (Ek Sawaal) Template */}

          <Route
            path="/proposal-preview"
            element={<EkSawaal />}
          />

          <Route
            path="/proposal/:shareToken"
            element={<EkSawaal />}
          />

          {/* Panda Miss You Template */}

          <Route
            path="/panda-miss-you-preview"
            element={<PandaMissYou />}
          />

          <Route
            path="/panda-miss-you/:shareToken"
            element={<PandaMissYou />}
          />

          {/* Love Letter Template */}

          <Route
            path="/love-letter-preview"
            element={<LoveLetter />}
          />

          <Route
            path="/love-letter/:shareToken"
            element={<LoveLetter />}
          />

          <Route
            path="/birthday-surprise-preview"
            element={<BirthdaySurpriseTemplate />}
          />

          <Route
            path="/birthday-surprise/:shareToken"
            element={<BirthdaySurpriseTemplate />}
          />

          {/* Birthday Memory Book */}

          <Route
            path="/birthday-3-preview"
            element={<BirthdayMemoryBook />}
          />

          <Route
            path="/birthday-3/:shareToken"
            element={<BirthdayMemoryBook />}
          />

          {/* Gift Routes */}

          <Route path="/checkout" element={<GiftCheckout />} />
          <Route path="/gifts" element={<ExploreGifts />} />
          <Route path="/gift/:id" element={<GiftDetails />} />
          <Route path="/customize/:id" element={<CustomizeGift />} />

          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/contact" element={<ContactUs />} />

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

            <Route path="dashboard" element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="orders" element={<Orders />} />
            <Route path="gifts" element={<Gifts />} />
            <Route path="templates" element={<Templates />} />
            <Route path="payments" element={<Payments />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>

        </Routes>
      </Suspense>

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
