import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Card from '../components/Card'
import Message from '../components/Message'
import PageHead from '../components/PageHead'
import ProgressStepper from '../components/ProgressStepper'
import { request } from '../api'

// same order as the backend's ProgressStage; value - the exact text BE stores
// label text shown in the progress bar
// "log" is the line shown in the history
const STAGES = [
  { value: 'RECEIVED', label: 'Received', log: 'Vehicle received' },
  { value: 'PREP_AND_WASH', label: 'Prep & wash', log: 'Prep & wash started' },
  { value: 'DETAILING_COATING', label: 'Detailing / coating', log: 'Detailing / coating started' },
  { value: 'CURING', label: 'Curing', log: 'Curing started' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for pickup', log: 'Ready for pickup' },
]

const VEHICLES = { CAR: 'Car', MOTORCYCLE: 'Motorcycle' }

const REFRESH_MS = 20000 // check for new progress every 20 seconds

// iso is date string "Wed, Dec 2" from "2026-12-02"
function formatDate(iso) {
  return new Date(iso + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// "Dec 2, 10:30 AM" from the time the backend saved
function formatTime(value) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function Tracking({ user }) {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState(null) 
  //holds customer booking, null = still loading
  const [updates, setUpdates] = useState({}) // { bookingId: [progress updates] }
  const [error, setError] = useState('') //holds the error message, empty '' no error
  const [reload, setReload] = useState(0) 
   // triggers the page to ask the be for laest progress on customers V

  // staff do not view this page. this is for cutomer logged in
  useEffect(() => {
    if (user && user.role !== 'CUSTOMER') navigate('/overview')
  }, [user, navigate])

  //when the page load, this fetches customers booking, progress of each booking
  //store the result 
  useEffect(() => {
    if (!user || user.role !== 'CUSTOMER') return
    let ignore = false

    async function load() {
      try {
        const list = await request(
          '/api/bookings?customerId=' + user.userId + '&status=CONFIRMED',
        )
        const all = await Promise.all(
          list.map((b) => request('/api/progress-updates?bookingId=' + b.bookingId)),
        )
        if (ignore) return

        const map = {}
        list.forEach((b, i) => {
          map[b.bookingId] = all[i]
        })
        setBookings(list)
        setUpdates(map)
        setError('')
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [user, reload])

  // auto refresh - live updates, no longer requires cutomer to refresh to see new progress
  useEffect(() => {
    const id = setInterval(() => setReload((n) => n + 1), REFRESH_MS)
    return () => clearInterval(id)
  }, [])

  //This is a safety check so nothing shows for a user who shouldn't be here
  if (!user || user.role !== 'CUSTOMER') return null

  // the main page content. title and error mess is there is 
  //loading = while waiting, no booking = list comes back empty
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead title="Track my Vehicle" subtitle="Live stage updates from the shop." />

      <Message text={error} type="no" />

      {bookings === null && !error && <p className="text-white">Loading...</p>}
      {bookings !== null && bookings.length === 0 && (
        <Card>No bookings yet. Book a service first.</Card>
      )}

      {(bookings || []).map((b) => {
        // looks all the updates per booking and takes the latest satge
        const list = updates[b.bookingId] || []
        let current = -1
        list.forEach((u) => {
          const index = STAGES.findIndex((s) => s.value === u.stage)
          if (index > current) current = index
        })

        // history, copies the updates but are sorted with the newstest stage first
        const history = [...list].sort(
          (a, c) =>
            STAGES.findIndex((s) => s.value === c.stage) -
            STAGES.findIndex((s) => s.value === a.stage),
        )

        //The badge changes color and text depending on where the vehicle is
        let badgeText = 'In progress'
        let badgeStyle = 'bg-[#111] text-[#ffdd57]'
        if (current === -1) {
          badgeText = 'Confirmed · not started'
          badgeStyle = 'bg-[#fdeed2] text-[#a8710b]'
        } else if (current === STAGES.length - 1) {
          badgeText = 'Ready for pickup'
          badgeStyle = 'bg-[#dff3e6] text-[#145c32]'
        }

        //Each booking gets a card with its details and badge. If work has started, 
        //we show the progress bar and a history of every stage with its time
        return (
          <Card key={b.bookingId} className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                {b.serviceName} · {VEHICLES[b.vehicleType] || b.vehicleType} ·{' '}
                {formatDate(b.bookingDate)} · {b.timeSlot}
              </h3>
              <span className={'rounded-full px-2.5 py-1 text-[11px] font-extrabold ' + badgeStyle}>
                {badgeText}
              </span>
            </div>
            <small className="text-neutral-600">CODE #{b.bookingId}</small>

            {current === -1 ? (
              <p className="mt-3">
                Your slot is confirmed. The shop has not started this job yet.
              </p>
            ) : (
              <>
                <ProgressStepper stages={STAGES} current={current} />
                {history.map((u) => (
                  <div key={u.updateId}>
                    • <b>{STAGES.find((s) => s.value === u.stage).log}</b>{' '}
                    <small className="inline text-neutral-600">{formatTime(u.updatedAt)}</small>
                  </div>
                ))}
              </>
            )}
          </Card>
        )
      })}
    </main>
  )
}

export default Tracking