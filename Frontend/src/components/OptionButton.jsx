// to choose from vehicle, service, date or time slot
// if gi select higlighted and button if gray na kay no longer clickable na
function OptionButton({ selected, disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        'w-full cursor-pointer rounded-xl border-2 p-2.5 text-left font-bold text-neutral-900 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-200 disabled:opacity-50 ' +
        (selected ? 'border-brand bg-[#fff3f3]' : 'border-neutral-200 bg-neutral-50')
      }
    >
      {children}
    </button>
  )
}

export default OptionButton