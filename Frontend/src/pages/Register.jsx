import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Button from '../components/Button'
import Card from '../components/Card'
import Field from '../components/Field'
import Message from '../components/Message'
import { request, jsonBody } from '../api'

function Register({ setUser }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // quick checks before calling the server (the backend checks again)
    if (!form.fullName.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in every field.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const user = await request(
        '/api/auth/register',
        jsonBody('POST', {
          fullName: form.fullName,
          email: form.email,
          password: form.password,
        }),
      )
      setUser(user) // the new account is signed in right away
      navigate('/booking')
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
          <p className="mt-4 max-w-md text-base md:text-lg">Create a customer account now!</p>
        </div>

        <div className="flex items-center justify-center p-5 md:justify-end md:p-0">
          <Card className="w-full max-w-md">
            <form onSubmit={handleSubmit}>
              <h2 className="mb-2.5 text-2xl font-bold">Create account</h2>

              <Field
                label="Full name"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
              />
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
                placeholder="At least 8 characters"
              />
              <Field
                label="Confirm password"
                name="confirm"
                type="password"
                value={form.confirm}
                onChange={handleChange}
              />

              <Message text={error} type="no" />

              <Button type="submit" full disabled={loading}>
                {loading ? 'Creating...' : 'Create account'}
              </Button>

              <p className="mt-3 text-center">
                Have an account?{' '}
                <Link to="/login" className="font-bold text-[#1560c0]">
                  Sign in
                </Link>
              </p>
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

export default Register