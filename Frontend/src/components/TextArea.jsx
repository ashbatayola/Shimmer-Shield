// same as Field pero para taas nga text (description)
function TextArea({ label, name, value, onChange, placeholder }) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-widest">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows="3"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-neutral-400 bg-white p-2.5 text-neutral-900"
      />
    </div>
  )
}

export default TextArea