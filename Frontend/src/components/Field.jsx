// gamit sa login and register.
function Field({ label, name, type, value, onChange, placeholder }) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-widest">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-neutral-400 bg-white p-2.5 text-neutral-900"
      />
    </div>
  )
}

export default Field