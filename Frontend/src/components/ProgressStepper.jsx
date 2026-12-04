function ProgressStepper({ stages = [], current = -1 }) { 
  //calls two props stages and current stage, -1 not started yet 
  return (
    <ol className="my-5 flex justify-between"> {/* draws the ordered list of stages */}
      {stages.map((s, i) => { //i - the stages
        let dot = 'bg-[#e5e5e8]' // not yet - grey
        if (i < current) dot = 'bg-brand' // done - red
        if (i === current) dot = 'bg-[#111] ring-[5px] ring-blush' // current - black

        //displays one step per stage with a dot and the label 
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