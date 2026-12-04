//red or green banner. appears only when there's error or success message. 
const styles = {
  ok: 'bg-green-100 text-green-900',
  no: 'bg-red-100 text-red-900',
}

function Message({ text, type }) {
  if (!text) return null
  return <p className={'mb-3 rounded-xl px-4 py-3 font-semibold ' + styles[type]}>{text}</p>
}

export default Message