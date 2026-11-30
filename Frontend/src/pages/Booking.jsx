import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import BookingSummary from '../components/BookingSummary'
import Card from '../components/Card'
import Message from '../components/Message'
import OptionButton from '../components/OptionButton'
import PageHead from '../components/PageHead'
import SectionLabel from '../components/SectionLabel'
import { request, jsonBody } from '../api'

const VEHICLES = [
  { value: 'CAR', label: 'Car' },
  { value: 'MOTORCYCLE', label: 'Motorcycle' },
]

// what the backend's slot status looks like on screen
const SLOT_TEXT = { OPEN: 'Open', TAKEN: 'Taken', CLOSED: 'Closed' }

function pad(n) {
  return String(n).padStart(2, '0')
}
// Date object -> "yyyy-MM-dd" (the format the backend uses)
function toIso(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}
// "yyyy-MM-dd" -> readable text
function formatDate(iso, options) {
  return new Date(iso + 'T00:00').toLocaleDateString('en-US', options)
}

function Booking({ user }) {
  const navigate = useNavigate()

  const [vehicleType, setVehicleType] = useState('CAR')
  const [services, setServices] = useState(null) // null = still loading
  const [serviceId, setServiceId] = useState(null)
  const [date, setDate] = useState(() => toIso(new Date()))
  const [timeSlot, setTimeSlot] = useState(null)
  const [availability, setAvailability] = useState(null)
  const [closedDates, setClosedDates] = useState([])
  const [reload, setReload] = useState(0) // add 1 to load the slots again
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // the next 7 days (the backend only accepts bookings inside this window)
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    days.push(toIso(d))
  }
  const firstDay = days[0]
  const lastDay = days[6]

  // staff do not book here
  useEffect(() => {
    if (user && user.role !== 'CUSTOMER') navigate('/overview')
  }, [user, navigate])

  // load the service catalog once
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/services')
        if (!ignore) {
          setServices(data)
          if (data.length > 0) setServiceId(data[0].serviceId)
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [])

  // load the closed days of the next 7 days (so those dates are greyed out)
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/shop-closures?from=' + firstDay + '&to=' + lastDay)
        if (!ignore) setClosedDates(data.map((c) => c.closureDate))
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [firstDay, lastDay, reload])

  // load the slots (OPEN / TAKEN / CLOSED) of the chosen date
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/bookings/availability?date=' + date)
        if (!ignore) setAvailability(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [date, reload])

  if (!user || user.role !== 'CUSTOMER') return null

  function handleDate(newDate) {
    setDate(newDate)
    setTimeSlot(null)
    setMessage('')
    setError('')
  }

  async function handleConfirm() {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const created = await request(
        '/api/bookings',
        jsonBody('POST', {
          customerId: user.userId,
          serviceId: serviceId,
          vehicleType: vehicleType,
          bookingDate: date,
          timeSlot: timeSlot,
          estimateTotal: service.price,
        }),
      )
      setMessage(
        'Booking confirmed: #' +
          created.bookingId +
          ' · ' +
          created.serviceName +
          ' · ' +
          formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' }) +
          ' at ' +
          created.timeSlot +
          '.',
      )
    } catch (err) {
      // e.g. "Sorry, that slot was just taken" -> the reload below shows it as Taken
      setError(err.message)
    }
    setTimeSlot(null)
    setReload(reload + 1)
    setBusy(false)
  }

  const service = services ? services.find((s) => s.serviceId === serviceId) : null
  const vehicle = VEHICLES.find((v) => v.value === vehicleType)
  // ignore slots that belong to a date we are no longer on
  const slots = availability && availability.date === date ? availability.slots : null

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead
        title="Services & Booking"
        subtitle="Pick a service and an open slot. It is confirmed instantly."
      />

      <Message text={error} type="no" />
      <Message text={message} type="ok" />

      <div className="grid items-start gap-4 md:grid-cols-[1fr_320px]">
        <Card>
          <SectionLabel>Vehicle type</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {VEHICLES.map((v) => (
              <OptionButton
                key={v.value}
                selected={vehicleType === v.value}
                onClick={() => setVehicleType(v.value)}
              >
                {v.label}
              </OptionButton>
            ))}
          </div>

          <SectionLabel>Service catalog</SectionLabel>
          {services === null && !error && <p>Loading services...</p>}
          {services !== null && services.length === 0 && (
            <p>Services are not available right now. Please try again later.</p>
          )}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {(services || []).map((s) => (
              <OptionButton
                key={s.serviceId}
                selected={serviceId === s.serviceId}
                onClick={() => setServiceId(s.serviceId)}
              >
                {s.serviceName}
                <small className="block text-xs font-normal text-neutral-500">{s.description}</small>
                <span className="font-extrabold text-brand">
                  ₱{Number(s.price).toLocaleString()}
                </span>
              </OptionButton>
            ))}
          </div>

          <SectionLabel>Date (next 7 days)</SectionLabel>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {days.map((d) => (
              <OptionButton
                key={d}
                selected={date === d}
                disabled={closedDates.includes(d)}
                onClick={() => handleDate(d)}
              >
                {formatDate(d, { weekday: 'short' })}
                <small className="block text-xs font-normal text-neutral-500">
                  {formatDate(d, { month: 'short', day: 'numeric' })}
                  {closedDates.includes(d) && ' · Closed'}
                </small>
              </OptionButton>
            ))}
          </div>

          <SectionLabel>Time slot</SectionLabel>
          {slots === null && !error && <p>Loading slots...</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {(slots || []).map((s) => (
              <OptionButton
                key={s.timeSlot}
                selected={timeSlot === s.timeSlot}
                disabled={s.status !== 'OPEN'}
                onClick={() => setTimeSlot(s.timeSlot)}
              >
                {s.timeSlot}
                <small
                  className={
                    'block text-xs font-normal ' +
                    (s.status === 'OPEN' ? 'text-green-700' : 'text-brand')
                  }
                >
                  {SLOT_TEXT[s.status]}
                </small>
              </OptionButton>
            ))}
          </div>
        </Card>

        <BookingSummary
          vehicle={vehicle.label}
          serviceName={service ? service.serviceName : 'Pick a service'}
          when={
            timeSlot
              ? formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' }) +
                ' · ' +
                timeSlot
              : 'Pick a slot'
          }
          estimate={service ? '₱' + Number(service.price).toLocaleString() : '—'}
          canConfirm={service !== null && timeSlot !== null}
          busy={busy}
          onConfirm={handleConfirm}
        />
      </div>
    </main>
  )
}

export default Booking