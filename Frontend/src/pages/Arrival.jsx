import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Card from '../components/Card'
import DamageItem from '../components/DamageItem'
import Message from '../components/Message'
import PageHead from '../components/PageHead'
import { request } from '../api'

function Arrival({ user }) {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState(null) // null = still loading
  const [records, setRecords] = useState([])
  const [error, setError] = useState('')

  // staff do not view this page
  useEffect(() => {
    if (user && user.role !== 'CUSTOMER') navigate('/overview')
  }, [user, navigate])

  // load the bookings of this customer (cancelled ones are skipped)
  useEffect(() => {
    if (!user || user.role !== 'CUSTOMER') return
    let ignore = false

    async function load() {
      try {
        const data = await request(
          '/api/bookings?customerId=' + user.userId + '&status=CONFIRMED',
        )
        if (!ignore) setBookings(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [user])

  // load the damage records, then each booking picks its own below
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/damage-records')
        if (!ignore) setRecords(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [])

  if (!user || user.role !== 'CUSTOMER') return null

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead
        title="Condition on Arrival"
        subtitle="Photos and notes the shop recorded before work began. View only."
      />

      <Message text={error} type="no" />

      {bookings === null && !error && <p>Loading...</p>}
      {bookings !== null && bookings.length === 0 && <Card>No bookings yet.</Card>}

      {(bookings || []).map((b) => {
        // damages of this booking only
        const damages = records.filter((d) => d.bookingId === b.bookingId)

        return (
          <Card key={b.bookingId} className="mb-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                {b.vehicleType} · {b.serviceName}
              </h3>
              <span className="rounded-full bg-[#ffdd57] px-2.5 py-1 text-[11px] font-extrabold">
                CODE #{b.bookingId}
              </span>
            </div>

            {damages.length === 0 && <p>No existing damage recorded.</p>}
            {damages.map((d, index) => (
              <DamageItem
                key={d.damageId}
                number={'0' + (index + 1)}
                photo={d.damagePhoto}
                label={d.damageLabel}
                description={d.description}
              />
            ))}
          </Card>
        )
      })}
    </main>
  )
}

export default Arrival