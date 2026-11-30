function ProgressStepper({ stages = [], current = -1 }) {
  return (
    <ol className="my-5 flex justify-between">
      {stages.map((s, i) => {
        let dot = 'bg-[#e5e5e8]' // not yet
        if (i < current) dot = 'bg-brand' // done
        if (i === current) dot = 'bg-[#111] ring-[5px] ring-blush' // current

        return (
          <li
            key={s.value}
            className={'flex-1 text-center text-xs ' + (i === current ? 'font-extrabold' : '')}
          >
            <span className={'mx-auto mb-1.5 block h-[22px] w-[22px] rounded-full ' + dot} />
            {s.label}
          </li>
        )
      })}
    </ol>
  )
}

export default ProgressStepper