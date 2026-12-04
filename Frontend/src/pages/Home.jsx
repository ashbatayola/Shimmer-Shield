import { useEffect } from 'react'
import { useNavigate } from 'react-router'

function Home({ user }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (user && user.role === 'STAFF') {
      navigate('/overview', { replace: true })
    } else if (user) {
      navigate('/booking', { replace: true })
    }
  }, [user, navigate])

  return null
}

export default Home