import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Calendar from '../components/Calendar'
import Card from '../components/Card'
import DayDetails from '../components/DayDetails'
import Message from '../components/Message'
import PageHead from '../components/PageHead'
import { request, jsonBody } from '../api'

function pad(n) {
  return String(n).padStart(2, '0')
}
// Date object -> "yyyy-MM-dd" (the format the backend uses)
function toIso(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

function Overview({ user }) {
  const navigate = useNavigate()

  const today = toIso(new Date())
  const now = new Date()

  // the month shown in the calendar (month is 1-12)
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [selected, setSelected] = useState(today)

  const [bookings, setBookings] = useState([])
  const [closures, setClosures] = useState([])
  const [reload, setReload] = useState(0) // add 1 to load everything again
  const [asking, setAsking] = useState(false) // "are you sure you want to close?"
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // first and last day of the shown month, used to ask the backend for closures
  const firstDay = year + '-' + pad(month) + '-01'
  const lastDay = year + '-' + pad(month) + '-' + pad(new Date(year, month, 0).getDate())

  // customers do not belong here
  useEffect(() => {
    if (user && user.role !== 'STAFF') navigate('/booking')
  }, [user, navigate])

  // load every CONFIRMED booking (cancelled ones already freed their slot)
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/bookings?status=CONFIRMED')
        if (!ignore) setBookings(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [reload])

  // load the closed days of the shown month
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/shop-closures?from=' + firstDay + '&to=' + lastDay)
        if (!ignore) setClosures(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [firstDay, lastDay, reload])

  if (!user || user.role !== 'STAFF') return null

  // change month, then select the first day of that month (or today if it is the current month)
  function goToMonth(newYear, newMonth) {
    setYear(newYear)
    setMonth(newMonth)
    const isThisMonth = newYear === now.getFullYear() && newMonth === now.getMonth() + 1
    setSelected(isThisMonth ? today : newYear + '-' + pad(newMonth) + '-01')
    setAsking(false)
    setMessage('')
    setError('')
  }

  function handlePrev() {
    if (month === 1) goToMonth(year - 1, 12)
    else goToMonth(year, month - 1)
  }

  function handleNext() {
    if (month === 12) goToMonth(year + 1, 1)
    else goToMonth(year, month + 1)
  }

  function handleSelect(date) {
    setSelected(date)
    setAsking(false)
    setMessage('')
    setError('')
  }

  // close the selected day (blocks NEW bookings only)
  async function handleClose() {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await request(
        '/api/shop-closures',
        jsonBody('POST', { staffId: user.userId, closureDate: selected }),
      )
      setMessage('The shop is now closed on ' + selected + '.')
    } catch (err) {
      setError(err.message)
    }
    setAsking(false)
    setReload(reload + 1)
    setBusy(false)
  }

  // reopen a closed day (delete the closure)
  async function handleReopen(closureId) {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await request('/api/shop-closures/' + closureId, { method: 'DELETE' })
      setMessage('The shop is open again on ' + selected + '.')
    } catch (err) {
      setError(err.message)
    }
    setReload(reload + 1)
    setBusy(false)
  }

  const dayBookings = bookings.filter((b) => b.bookingDate === selected)
  const dayClosure = closures.find((c) => c.closureDate === selected) || null
  const monthBookings = bookings.filter(
    (b) => b.bookingDate >= firstDay && b.bookingDate <= lastDay,
  )
  const todayBookings = bookings.filter((b) => b.bookingDate === today)

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead
        title="Booking Overview"
        subtitle="See every booking on the calendar and close or reopen the shop for a day."
      />

      <Message text={error} type="no" />
      <Message text={message} type="ok" />

      <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-4">
        <Card>
          <div className="text-[11px] font-extrabold uppercase tracking-widest">Today</div>
          <div className="text-2xl font-extrabold text-brand">{todayBookings.length}</div>
          <small className="text-neutral-600">booking(s)</small>
        </Card>
        <Card>
          <div className="text-[11px] font-extrabold uppercase tracking-widest">This month</div>
          <div className="text-2xl font-extrabold text-brand">{monthBookings.length}</div>
          <small className="text-neutral-600">booking(s)</small>
        </Card>
        <Card>
          <div className="text-[11px] font-extrabold uppercase tracking-widest">Closed days</div>
          <div className="text-2xl font-extrabold text-brand">{closures.length}</div>
          <small className="text-neutral-600">this month</small>
        </Card>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-[1fr_360px]">
        <Calendar
          year={year}
          month={month}
          bookings={bookings}
          closures={closures}
          selected={selected}
          onSelect={handleSelect}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <DayDetails
          date={selected}
          isPast={selected < today}
          bookings={dayBookings}
          closure={dayClosure}
          asking={asking}
          setAsking={setAsking}
          busy={busy}
          onClose={handleClose}
          onReopen={handleReopen}
        />
      </div>
    </main>
  )
}

export default Overview