import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import Button from './Button'

function navClass({ isActive }) {
  return (
    'border-b-4 px-3.5 pb-2.5 pt-3.5 font-bold whitespace-nowrap ' +
    (isActive ? 'border-[#f4424f]' : 'border-transparent')
  )
}

function Layout({ user, setUser }) {
  const navigate = useNavigate()

  // if not signed in pa mo go sa login page
  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  if (!user) return null

  function handleSignOut() {
    setUser(null)
    navigate('/login')
  }

  const isStaff = user.role === 'STAFF'

  return (
    <div>
      <header className="flex flex-wrap items-center gap-2 bg-blush px-3 py-2 sm:gap-4 sm:px-6">
        <img src="/logo.svg" alt="Shimmer & Shield" className="h-12 w-auto" />

        {/* on phones the nav drops to its own row (order-3) */}
        <nav className="order-3 flex w-full gap-1.5 overflow-x-auto sm:order-none sm:w-auto sm:flex-1">
          {isStaff ? (
            <>
              <NavLink to="/overview" className={navClass}>
                Booking Overview
              </NavLink>
              <NavLink to="/inspection" className={navClass}>
                Pre-Service Inspection
              </NavLink>
              <NavLink to="/jobs" className={navClass}>
                Job Board
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/booking" className={navClass}>
                Services &amp; Booking
              </NavLink>
              <NavLink to="/arrival" className={navClass}>
                Condition on Arrival
              </NavLink>
              <NavLink to="/tracking" className={navClass}>
                Track my Vehicle
              </NavLink>
            </>
          )}
        </nav>

        <div className="ml-auto flex flex-wrap items-center gap-2.5 sm:ml-0">
          <b>{user.fullName}</b>
          <span className="rounded-full bg-[#ffdd57] px-2.5 py-1 text-[11px] font-extrabold">
            {user.role}
          </span>
          <Button variant="dark" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      </header>

      <Outlet />
    </div>
  )
}

export default Layout