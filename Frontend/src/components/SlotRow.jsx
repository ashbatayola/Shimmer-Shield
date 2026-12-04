// One time slot of the selected day: booked (who/what), blocked or open.
function SlotRow({ time, booking, dayClosed }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-neutral-100 px-3 py-2">
      <b className="w-[70px] shrink-0">{time}</b>

      {booking && (
        <span>
          <b>{booking.customerName}</b>
          <br />
          <small className="text-neutral-500">
            {booking.vehicleType} · {booking.serviceName} · #{booking.bookingId}
          </small>
        </span>
      )}

      {!booking && dayClosed && <span className="font-bold text-brand">Blocked</span>}

      {!booking && !dayClosed && <span className="font-bold text-green-700">Open</span>}
    </div>
  )
}

export default SlotRow