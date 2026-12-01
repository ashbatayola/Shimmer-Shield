import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Button from '../components/Button'
import Card from '../components/Card'
import Field from '../components/Field'
import Message from '../components/Message'
import { request, jsonBody } from '../api'

function Login({ setUser }) {
  const navigate = useNavigate()

  // one state object for all inputs (matched by the input's name)
  const [form, setForm] = useState({ email: '', password: '' })
  const [role, setRole] = useState('CUSTOMER')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.email.trim() || !form.password) {
      setError('Enter your email and password.')
      return
    }

    setLoading(true)
    try {
      const user = await request(
        '/api/auth/login',
        jsonBody('POST', { email: form.email, password: form.password, role: role }),
      )
      setUser(user)
      navigate(user.role === 'STAFF' ? '/overview' : '/booking')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col md:grid md:grid-cols-2 md:items-center md:gap-12 md:px-10">
        <div className="px-5 pt-5 text-neutral-300 md:px-0 md:py-8">
          <img src="/logo.svg" alt="Shimmer & Shield" className="mb-5 w-36 md:mb-10 md:w-56" />
          <h2 className="font-display text-5xl font-normal italic leading-[1.05] tracking-wide md:text-7xl">
            Book it,
            <br />
            Document it,
            <br />
            <span className="text-[#ff1f26]">Track it!</span>
          </h2>
          <p className="mt-4 max-w-md text-base md:text-lg">Reserve a slot online, see your vehicle&apos;s condition on arrival, and follow every stage until pickup.</p>
        </div>

        <div className="flex items-center justify-center p-5 md:justify-end md:p-0">
          <Card className="w-full max-w-md">
            <form onSubmit={handleSubmit}>
              <h2 className="mb-2.5 text-2xl font-bold">Sign in</h2>

              <div className="mb-4 mt-2.5 flex rounded-xl bg-[#f1f1f4] p-1">
                <button
                  type="button"
                  onClick={() => setRole('CUSTOMER')}
                  className={
                    'flex-1 cursor-pointer rounded-lg p-2.5 font-bold ' +
                    (role === 'CUSTOMER' ? 'bg-black text-white' : 'text-neutral-800')
                  }
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('STAFF')}
                  className={
                    'flex-1 cursor-pointer rounded-lg p-2.5 font-bold ' +
                    (role === 'STAFF' ? 'bg-black text-white' : 'text-neutral-800')
                  }
                >
                  Staff
                </button>
              </div>

              <Field
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
              <Field
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
              />

              <Message text={error} type="no" />

              <Button type="submit" full disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>

              {role === 'CUSTOMER' && (
                <p className="mt-3 text-center">
                  New here?{' '}
                  <Link to="/register" className="font-bold text-[#1560c0]">
                    Create an account
                  </Link>
                </p>
              )}
            </form>
          </Card>
        </div>
      </div>

      <div className="bg-[#ff1f26] px-5 py-4 text-center font-display text-base font-normal italic tracking-wide text-white md:py-5 md:text-2xl lg:text-3xl">
        Mandaue Branch · Hernan Cortes St., Brgy. Subangdaku, Mandaue City, Cebu
      </div>
    </div>
  )
}

export default Login