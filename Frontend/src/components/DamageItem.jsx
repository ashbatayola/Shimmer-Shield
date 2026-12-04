import Button from './Button'

// one damage: photo, label and description. onRemove is optional (only for the unsaved list)
function DamageItem({ number, photo, label, description, onRemove }) {
  return (
    <div className="mb-2 flex items-start gap-3 rounded-xl bg-neutral-100 p-2.5">
      {number && <b>{number}</b>}

      <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-300 text-xs text-neutral-500">
        {photo ? <img src={photo} alt={label} className="h-full w-full object-cover" /> : 'No photo'}
      </div>

      <div className="flex-1">
        <b>{label}</b>
        <br />
        <small className="text-neutral-600">{description}</small>
      </div>

      {onRemove && (
        <Button variant="light" onClick={onRemove} label="Remove damage">
          ✕
        </Button>
      )}
    </div>
  )
}

export default DamageItem