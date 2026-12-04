import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Booking from './pages/Booking'
import Overview from './pages/Overview'
import Inspection from './pages/Inspection'
import JobBoard from './pages/JobBoard'
import Arrival from './pages/Arrival'
import Tracking from './pages/Tracking'
import NotFound from './pages/NotFound'

function App() {
  // lazy initialization: mo save sa user kaisa, nig refresh kay signed in japon
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })

  // side effect: save the user pag it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  return (
    <Routes>
      {/* pages without the header */}
      <Route path="/login" element={<Login setUser={setUser} />} />
      <Route path="/register" element={<Register setUser={setUser} />} />

      {/* pages inside the layout (header + Outlet) */}
      <Route element={<Layout user={user} setUser={setUser} />}>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/booking" element={<Booking user={user} />} />
        <Route path="/arrival" element={<Arrival user={user} />} />
        <Route path="/tracking" element={<Tracking user={user} />} />
        <Route path="/overview" element={<Overview user={user} />} />
        <Route path="/inspection" element={<Inspection user={user} />} />
        <Route path="/jobs" element={<JobBoard user={user} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App