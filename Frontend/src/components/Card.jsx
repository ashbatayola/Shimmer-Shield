//grey rounded box mga gina. className adds extra classes.
function Card({ className = '', children }) {
  return <div className={'rounded-2xl bg-neutral-300 p-4 sm:p-5 ' + className}>{children}</div>
}

export default Card