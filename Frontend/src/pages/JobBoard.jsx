import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Button from '../components/Button'
import Card from '../components/Card'
import Message from '../components/Message'
import PageHead from '../components/PageHead'
import ProgressStepper from '../components/ProgressStepper'
import { request, jsonBody } from '../api'

// The stage list is the same as the customer page expect log cause staff dont see the history
const STAGES = [
  { value: 'RECEIVED', label: 'Received' },
  { value: 'PREP_AND_WASH', label: 'Prep & wash' },
  { value: 'DETAILING_COATING', label: 'Detailing / coating' },
  { value: 'CURING', label: 'Curing' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for pickup' },
]

const VEHICLES = { CAR: 'Car', MOTORCYCLE: 'Motorcycle' }

// "Wed, Dec 2" from "2026-12-02"
function formatDate(iso) {
  return new Date(iso + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function JobBoard({ user }) {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState(null) // all bookings, null = still loading
  const [updates, setUpdates] = useState([]) // every progress update of every booking
  const [reload, setReload] = useState(0) // loads everything again
  const [busyId, setBusyId] = useState(null) 
  // booking that is being moved right now. stops staff from clicking twice
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // check sa role, staff should be here, customers should not
  useEffect(() => {
    if (user && user.role !== 'STAFF') navigate('/booking')
  }, [user, navigate])

  // when the page opens, it askes the BE for all the updates and booking and stores them
  useEffect(() => {
    if (!user || user.role !== 'STAFF') return
    let ignore = false

    async function load() {
      try {
        const list = await request('/api/bookings?status=CONFIRMED')
        const all = await request('/api/progress-updates')
        if (!ignore) {
          setBookings(list)
          setUpdates(all)
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [user, reload]) //if staff click a button, it runs again and fetches latest data 

  //the safety check 
  if (!user || user.role !== 'STAFF') return null

  // move the vehicle to its next stage
  async function handleMove(booking, next) { //runs when staff press the button
    setBusyId(booking.bookingId) 
    setMessage('')
    setError('')
    try {
      await request( //sends new progress update to BE
        '/api/progress-updates',
        jsonBody('POST', {
          bookingId: booking.bookingId,
          updatedBy: user.userId,
          stage: next.value,
        }),
      )
      setMessage('#' + booking.bookingId + ' moved to ' + next.label + '.')
    } catch (err) {
      setError(err.message)
    }
    setReload(reload + 1)
    setBusyId(null)
  }

  // each bookings go thru the progress updates
  const jobs = (bookings || []).map((b) => {
    let current = -1
    updates.forEach((u) => {
      if (u.bookingId !== b.bookingId) return
      const index = STAGES.findIndex((s) => s.value === u.stage)
      if (index > current) current = index
    })
    return { booking: b, current: current }
  })

  // puts unfinished jobs at the top and finished ones at the bottom
  jobs.sort((a, b) => {
    const aDone = a.current === STAGES.length - 1 ? 1 : 0
    const bDone = b.current === STAGES.length - 1 ? 1 : 0
    if (aDone !== bDone) return aDone - bDone
    if (a.booking.bookingDate !== b.booking.bookingDate) {
      return a.booking.bookingDate.localeCompare(b.booking.bookingDate)
    }
    return a.booking.bookingId - b.booking.bookingId
  })

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead title="Job Board" subtitle="Move each vehicle through the shop stages." />

      <Message text={error} type="no" />
      <Message text={message} type="ok" />

      {bookings === null && !error && <p className="text-white">Loading...</p>}
      {bookings !== null && bookings.length === 0 && <Card>No confirmed bookings yet.</Card>}


      //if there is no next stage, the job is done
      {jobs.map(({ booking: b, current }) => {
        const next = STAGES[current + 1] //the next stage after the current one 

        let badgeText = 'IN PROGRESS'
        let badgeStyle = 'bg-[#111] text-[#ffdd57]'
        if (current === -1) {
          badgeText = 'WAITING'
          badgeStyle = 'bg-[#fdeed2] text-[#a8710b]'
        } else if (!next) {
          badgeText = 'DONE'
        }
        
        //each job gets a card that shows its details and progress bar
        return (
          <Card key={b.bookingId} className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b>
                #{b.bookingId} · {b.customerName} · {VEHICLES[b.vehicleType] || b.vehicleType} ·{' '}
                {b.serviceName}
              </b>
              <span className={'rounded-full px-2.5 py-1 text-[11px] font-extrabold ' + badgeStyle}>
                {badgeText}
              </span>
            </div>
            <small className="block text-neutral-600">
              {formatDate(b.bookingDate)} · {b.timeSlot}
            </small>

            <ProgressStepper stages={STAGES} current={current} />

            {next && (
              <Button disabled={busyId !== null} onClick={() => handleMove(b, next)}>
                {busyId === b.bookingId ? 'Moving...' : 'Move to ' + next.label}
              </Button>
            )}
          </Card>
        )
      })}
    </main>
  )
}

export default JobBoard