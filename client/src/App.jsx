
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import ExploreGifts from './pages/ExploreGifts'
import GiftDetails from './pages/GiftDetails'
import CustomizeGift from './pages/CustomizeGift'
import MyAccount from './pages/MyAccount'
import "./App.css"
import BirthdaySurprise from './templates/birthday/BirthdaySurprise'


function AppLayout() {
  const location = useLocation()
  const isBirthdayPage = location.pathname === '/birthday-preview'

  return (

    <div className="min-h-screen bg-background text-secondary">

      {!isBirthdayPage && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/birthday-preview" element={<BirthdaySurprise />} />

        <Route path="/gifts" element={<ExploreGifts />} />

        <Route path="/gift/:id" element={<GiftDetails />} />

        <Route path="/customize/:id" element={<CustomizeGift />} />

        <Route path="/account" element={<MyAccount />} />

      </Routes>

      {!isBirthdayPage && <Footer />}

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
