const styles = {
  red: 'bg-brand text-white',
  dark: 'bg-[#15161a] text-white',
  light: 'border border-neutral-400 bg-white text-neutral-900',
}

function Button({ variant = 'red', full, type = 'button', disabled, onClick, label, children }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={
        'cursor-pointer rounded-lg px-4 py-2.5 font-bold disabled:cursor-not-allowed disabled:opacity-40 ' +
        styles[variant] +
        (full ? ' w-full' : '')
      }
    >
      {children}
    </button>
  )
}

export default Button