import Button from './Button'
import Card from './Card'
import SlotRow from './SlotRow'

// constant nani ang time kay mao naa sa backend
const SLOTS = ['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM']

function DayDetails({
  date,
  isPast,
  bookings,
  closure,
  asking,
  setAsking,
  busy,
  onClose,
  onReopen,
}) {
  const title = new Date(date + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Card>
      <h3 className="mb-2.5 text-lg font-bold">{title}</h3>

      {/* day closed: show Reopen */}
      {closure && (
        <div>
          <p className="mb-2.5 font-bold text-brand">CLOSED</p>
          <Button disabled={busy} onClick={() => onReopen(closure.closureId)}>
            Reopen day
          </Button>
        </div>
      )}

      {/* day open, asking for confirmation */}
      {!closure && asking && (
        <div>
          {bookings.length > 0 && (
            <p className="mb-2.5 font-bold text-brand">
              {bookings.length} existing booking(s) on this day are kept. Handle them manually.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy} onClick={onClose}>
              {busy ? 'Closing...' : 'Yes, close this day'}
            </Button>
            <Button variant="light" onClick={() => setAsking(false)}>
              Back
            </Button>
          </div>
        </div>
      )}

      {/* day open, normal view */}
      {!closure && !asking && !isPast && (
        <Button onClick={() => setAsking(true)}>Close shop this day</Button>
      )}

      <div className="mb-1.5 mt-4 text-[11px] font-extrabold uppercase tracking-widest">Slots</div>
      {SLOTS.map((time) => (
        <SlotRow
          key={time}
          time={time}
          dayClosed={Boolean(closure)}
          booking={bookings.find((b) => b.timeSlot === time)}
        />
      ))}
    </Card>
  )
}

export default DayDetails