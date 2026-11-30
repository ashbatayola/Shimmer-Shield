import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Button from '../components/Button'
import Card from '../components/Card'
import DamageItem from '../components/DamageItem'
import Field from '../components/Field'
import Message from '../components/Message'
import PageHead from '../components/PageHead'
import SectionLabel from '../components/SectionLabel'
import TextArea from '../components/TextArea'
import { request, jsonBody } from '../api'

// empty form, gamit pag reset after add
const EMPTY_FORM = { damageLabel: '', damagePhoto: '', description: '' }

function Inspection({ user }) {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState(null) // null = still loading
  const [bookingId, setBookingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [draft, setDraft] = useState([]) // damages added pero wala pa na save
  const [saved, setSaved] = useState([]) // damages na naa na sa backend
  const [reload, setReload] = useState(0) // add 1 to load the saved damages again
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // customers do not belong here
  useEffect(() => {
    if (user && user.role !== 'STAFF') navigate('/booking')
  }, [user, navigate])

  // load the confirmed bookings (the vehicles waiting for inspection)
  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/bookings?status=CONFIRMED')
        if (!ignore) {
          setBookings(data)
          if (data.length > 0) setBookingId(data[0].bookingId)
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

  // load the saved damages of the chosen booking
  useEffect(() => {
    if (bookingId === null) return
    let ignore = false

    async function load() {
      try {
        const data = await request('/api/damage-records?bookingId=' + bookingId)
        if (!ignore) setSaved(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [bookingId, reload])

  if (!user || user.role !== 'STAFF') return null

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // new vehicle chosen: the unsaved list belongs to the old one, so clear it
  function handleBooking(e) {
    setBookingId(Number(e.target.value))
    setDraft([])
    setForm(EMPTY_FORM)
    setMessage('')
    setError('')
  }

  // add to the unsaved list (nothing goes to the backend yet)
  function handleAdd() {
    setMessage('')
    setError('')

    if (!form.damageLabel.trim()) {
      setError('Add a damage label first.')
      return
    }

    setDraft([...draft, form])
    setForm(EMPTY_FORM)
  }

  function handleRemove(index) {
    setDraft(draft.filter((d, i) => i !== index))
  }

  // send every unsaved damage to the backend, one by one
  async function handleSave() {
    setMessage('')
    setError('')

    if (draft.length === 0) {
      setMessage('No damage added. This vehicle is recorded with no existing damage.')
      return
    }

    setBusy(true)
    let count = 0 // how many were saved already
    try {
      for (const d of draft) {
        await request(
          '/api/damage-records',
          jsonBody('POST', {
            bookingId: bookingId,
            damagePhoto: d.damagePhoto,
            damageLabel: d.damageLabel,
            description: d.description,
          }),
        )
        count++
      }
      setMessage('Booking #' + bookingId + ' damage record saved. The customer can now view it.')
    } catch (err) {
      setError(err.message)
    }
    // keep only the ones na wala ma save, para walay duplicate if mu try balik
    setDraft(draft.slice(count))
    setReload(reload + 1)
    setBusy(false)
  }

  // ignore saved damages that belong to another booking
  const savedHere = saved.filter((d) => d.bookingId === bookingId)

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead
        title="Pre-Service Inspection"
        subtitle="Record existing damage before work begins. Customers can view but not edit."
      />

      <Message text={error} type="no" />
      <Message text={message} type="ok" />

      {bookings === null && !error && <p>Loading bookings...</p>}
      {bookings !== null && bookings.length === 0 && (
        <Card>No confirmed bookings waiting for inspection.</Card>
      )}

      {bookings !== null && bookings.length > 0 && (
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Card>
            <SectionLabel>Vehicle</SectionLabel>
            <select
              value={bookingId}
              onChange={handleBooking}
              className="mb-3 w-full rounded-lg border border-neutral-400 bg-white p-2.5 text-neutral-900"
            >
              {bookings.map((b) => (
                <option key={b.bookingId} value={b.bookingId}>
                  #{b.bookingId} · {b.customerName} · {b.vehicleType} · {b.bookingDate}
                </option>
              ))}
            </select>

            <Field
              label="Damage photo (link)"
              name="damagePhoto"
              type="text"
              value={form.damagePhoto}
              onChange={handleChange}
              placeholder="https://..."
            />
            <Field
              label="Damage label"
              name="damageLabel"
              type="text"
              value={form.damageLabel}
              onChange={handleChange}
              placeholder="e.g. Scratch on rear bumper"
            />
            <TextArea
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Where it is and how big it is."
            />

            <Button onClick={handleAdd}>Add to record</Button>
          </Card>

          <Card>
            <h3 className="mb-2.5 text-lg font-bold">Damage record</h3>

            {savedHere.length === 0 && draft.length === 0 && (
              <p className="mb-3">No damage added yet.</p>
            )}

            {savedHere.length > 0 && <SectionLabel>Saved</SectionLabel>}
            {savedHere.map((d) => (
              <DamageItem
                key={d.damageId}
                photo={d.damagePhoto}
                label={d.damageLabel}
                description={d.description}
              />
            ))}

            {draft.length > 0 && <SectionLabel>Not saved yet</SectionLabel>}
            {draft.map((d, index) => (
              <DamageItem
                key={'draft-' + index}
                photo={d.damagePhoto}
                label={d.damageLabel}
                description={d.description}
                onRemove={() => handleRemove(index)}
              />
            ))}

            <div className="mt-3">
              <Button full disabled={busy} onClick={handleSave}>
                {busy ? 'Saving...' : 'Save damage record'}
              </Button>
            </div>
            <small className="mt-2 block text-neutral-600">
              Leave it empty if the vehicle has no existing damage.
            </small>
          </Card>
        </div>
      )}
    </main>
  )
}

export default Inspection