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

// Initial empty form state used to reset inputs after submission.
const EMPTY_FORM = { damageLabel: '', description: '' }

function Inspection({ user }) {
  const navigate = useNavigate()

  const [bookings, setBookings] = useState(null) // null = still loading
  const [bookingId, setBookingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [photo, setPhoto] = useState(null) // the chosen photo file
  const [fileKey, setFileKey] = useState(0) // change it to clear the file picker
  const [draft, setDraft] = useState([]) // damages added pero wala pa na save
  const [saved, setSaved] = useState([]) // damages na naa na sa backend
  const [reload, setReload] = useState(0) // add 1 to load the saved damages again
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Not for Customers. Only Staff can see this page, so redirect if not.
  useEffect(() => {
    if (user && user.role !== 'STAFF') navigate('/booking')
  }, [user, navigate])

   // Load confirmed bookings on page load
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

  // Load saved damages for the selected booking (if any) and show any errors. Also reload after saving new damages.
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

   // Hide page until user is confirmed as a staff member.
  if (!user || user.role !== 'STAFF') return null

  // Update the form state when an input changes
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Update the photo state when a file is chosen
  function handlePhoto(e) {
    setPhoto(e.target.files[0] || null)
  }

  // Update the selected booking and reset the form, photo, and draft damages when a new booking is chosen
  function handleBooking(e) {
    setBookingId(Number(e.target.value))
    setDraft([])
    setForm(EMPTY_FORM)
    setPhoto(null)
    setFileKey(fileKey + 1)
    setMessage('')
    setError('')
  }

  // Add the current form and photo to the draft damages list, then reset the form and photo states. Show an error if the damage label is empty.
  function handleAdd() {
    setMessage('')
    setError('')

    if (!form.damageLabel.trim()) {
      setError('Add a damage label first.')
      return
    }

    // preview is a temporary link so we can show the photo before it is uploaded
    const preview = photo ? URL.createObjectURL(photo) : ''
    setDraft([...draft, { ...form, photo: photo, preview: preview }])

    setForm(EMPTY_FORM)
    setPhoto(null)
    setFileKey(fileKey + 1)
  }
  // Remove a draft damage from the list by its index
  function handleRemove(index) {
    setDraft(draft.filter((d, i) => i !== index))
  }

  // Upload photos, save draft damages with URLs, surface status/errors, and keep unsaved drafts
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
        let photoUrl = ''

        // 1. upload the photo first if there is one, and get the URL
        if (d.photo) {
          const formData = new FormData()
          formData.append('file', d.photo)
          const uploaded = await request('/api/uploads', { method: 'POST', body: formData })
          photoUrl = uploaded.url
        }

         // 2. save the damage record with the photo URL (or empty string if no photo)
        await request(
          '/api/damage-records',
          jsonBody('POST', {
            bookingId: bookingId,
            damagePhoto: photoUrl,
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
    // Remove the saved damages from the draft list, reload the saved damages, and reset the busy state.    setDraft(draft.slice(count))
    setReload(reload + 1)
    setBusy(false)
  }

  // Filter saved damage records for the selected vehicle.
  const savedHere = saved.filter((d) => d.bookingId === bookingId)

  return (
    // Centered page container with horizontal padding.
    <main className="mx-auto max-w-[1100px] px-4 pb-8">
      <PageHead
        title="Pre-Service Inspection"
        subtitle="Record existing damage before work begins. Customers can view but not edit."
      />
       {/* Show error message if any, otherwise show success message. */}
      <Message text={error} type="no" />
      <Message text={message} type="ok" />

      {bookings === null && !error && <p>Loading bookings...</p>}
      {bookings !== null && bookings.length === 0 && (
        <Card>No confirmed bookings waiting for inspection.</Card>
      )}

      {bookings !== null && bookings.length > 0 && (    // Show the booking selection, form, and damage record only if there are confirmed bookings
        <div className="grid items-start gap-4 md:grid-cols-2">
          {/*Left column: booking selection and form to add new damages*/}
          <Card>
            <SectionLabel>Vehicle</SectionLabel>
             {/*Vehicle selector: triggers handleBooking on selection */}
            <select
              value={bookingId}
              onChange={handleBooking}
              className="mb-3 w-full rounded-lg border border-neutral-400 bg-white p-2.5 text-neutral-900"
            >
              {/* Options for each confirmed booking */}
              {bookings.map((b) => (
                <option key={b.bookingId} value={b.bookingId}>
                  #{b.bookingId} · {b.customerName} · {b.vehicleType} · {b.bookingDate}
                </option>
              ))}
            </select>
             {/* Photo picker. accept="image/*" allows pictures only. The key
                changes after each add, which clears the picker. */}

            <div className="mb-3">
              <label
                htmlFor="damagePhoto"
                className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-widest"
              >
                Damage photo
              </label>
              <input
                key={fileKey}
                id="damagePhoto"
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="w-full cursor-pointer text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand file:px-6 file:py-2.5 file:font-bold file:text-white"
              />
            </div>
             {/* Controlled damage label input synced with form state */}

            <Field
              label="Damage label"
              name="damageLabel"
              type="text"
              value={form.damageLabel}
              onChange={handleChange}
              placeholder="e.g. Scratch on rear bumper"
            />
            {/* Controlled damage description input synced with form state */}
            <TextArea
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Where it is and how big it is."
            />
             {/* Add to record button */}
            <Button onClick={handleAdd}>Add to record</Button>
          </Card>
          {/*Right column: saved and unsaved damage records, with save button */}
          <Card>
            <h3 className="mb-2.5 text-lg font-bold">Damage record</h3>
            {/*Show a message if there are no saved or unsaved damages yet. Otherwise, show the saved and unsaved damages in separate sections.*/}
            {savedHere.length === 0 && draft.length === 0 && (
              <p className="mb-3">No damage added yet.</p>
            )}
            {/*Show saved damages if any, and unsaved draft damages if any, with a save button at the bottom.*/}
            {savedHere.length > 0 && <SectionLabel>Saved</SectionLabel>}
            {savedHere.map((d) => (
              <DamageItem
                key={d.damageId}
                photo={d.damagePhoto}
                label={d.damageLabel}
                description={d.description}
              />
            ))}
            {/*Show saved damages if any, and unsaved draft damages if any, with a save button at the bottom.*/}
            {draft.length > 0 && <SectionLabel>Not saved yet</SectionLabel>}
            {draft.map((d, index) => (
              <DamageItem
                key={'draft-' + index}
                photo={d.preview}
                label={d.damageLabel}
                description={d.description}
                onRemove={() => handleRemove(index)}
              />
            ))}
            {/*Save button: disabled if busy, shows "Saving..." while saving.*/}
            <div className="mt-3">
              <Button full disabled={busy} onClick={handleSave}>
                {busy ? 'Saving...' : 'Save damage record'}
              </Button>
            </div>
            {/*Note about leaving the damage record empty if there is no existing damage.*/}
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