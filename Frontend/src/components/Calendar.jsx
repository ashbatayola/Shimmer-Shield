import Button from './Button'
import Card from './Card'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function pad(n) {
  return String(n).padStart(2, '0')
}

function Calendar({ year, month, bookings, closures, selected, onSelect, onPrev, onNext }) {
  const title = new Date(year, month - 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const daysInMonth = new Date(year, month, 0).getDate()
  // getDay(): Sunday = 0. mon ang start sa week 
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7

  // list of the days ni
  const days = []
  for (let i = 0; i < blanks; i++) {
    days.push(null)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(d)
  }

  return (
    <Card>
      <div className="mb-2.5 flex items-center justify-between">
        <Button variant="light" onClick={onPrev} label="Previous month">
          ‹
        </Button>
        <h3 className="text-lg font-bold">{title}</h3>
        <Button variant="light" onClick={onNext} label="Next month">
          ›
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {WEEKDAYS.map((w) => (
          <b key={w} className="text-center text-[11px]">
            {w}
          </b>
        ))}

        {days.map((d, index) => {
          if (d === null) return <div key={'blank-' + index}></div>

          const date = year + '-' + pad(month) + '-' + pad(d)
          const count = bookings.filter((b) => b.bookingDate === date).length
          const isClosed = closures.some((c) => c.closureDate === date)

          // full class names so Tailwind can find them
          const bg = isClosed ? 'bg-red-200' : 'bg-neutral-100'
          const border = date === selected ? 'border-brand' : 'border-transparent'
          const smallColor = isClosed ? 'text-brand' : 'text-neutral-500'

          return (
            <button
              key={date}
              onClick={() => onSelect(date)}
              className={
                'min-h-12 cursor-pointer rounded-lg border-2 p-1 text-left text-xs font-bold text-neutral-900 sm:min-h-16 sm:p-1.5 sm:text-[13px] ' +
                bg +
                ' ' +
                border
              }
            >
              {d}
              {isClosed && (
                <small className={'block text-[10px] font-semibold sm:text-xs ' + smallColor}>
                  Closed
                </small>
              )}
              {!isClosed && count > 0 && (
                <small className={'block text-[10px] font-semibold sm:text-xs ' + smallColor}>
                  {count}
                  <span className="hidden sm:inline"> booked</span>
                </small>
              )}
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export default Calendar