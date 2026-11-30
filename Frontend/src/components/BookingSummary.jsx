import Button from './Button'
import Card from './Card'

// this is the summary sa tanang gi pili nimo
function BookingSummary({ vehicle, serviceName, when, estimate, canConfirm, busy, onConfirm }) {
  return (
    <Card className="md:sticky md:top-4">
      <h3 className="mb-2.5 text-lg font-bold">Your Booking</h3>

      <div className="flex justify-between gap-4 py-2">
        <span>Vehicle</span>
        <b>{vehicle}</b>
      </div>
      <div className="flex justify-between gap-4 py-2">
        <span>Service</span>
        <b className="text-right">{serviceName}</b>
      </div>
      <div className="flex justify-between gap-4 py-2">
        <span>When</span>
        <b className="text-right">{when}</b>
      </div>
      <div className="mb-3 flex items-center justify-between gap-4 py-2">
        <span>Estimate</span>
        <span className="text-2xl font-extrabold text-brand">{estimate}</span>
      </div>

      <Button full disabled={!canConfirm || busy} onClick={onConfirm}>
        {busy ? 'Booking...' : 'Confirm booking'}
      </Button>
    </Card>
  )
}

export default BookingSummary