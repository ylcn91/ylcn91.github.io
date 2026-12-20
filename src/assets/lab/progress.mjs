// A small reconstruction using explicit trace families.
// Import in a browser, or run with Node. All times are simulated turns.
export function trace(kind, variant=0) {
  const topic='job-'+variant
  return Array.from({length:6},(_,i)=>({
    text:'Inspecting '+topic+' (round '+(i+1)+')',
    fact:topic+'-'+(kind==='steady'?i:kind==='late'&&i>=3?i-2:0),
    waiting:kind==='wait'&&i>0
  }))
}

export function inspect(rows, limit=3) {
  const facts=new Set()
  let last, repeat=0, stagnant=0
  return rows.map(({text,fact,waiting},i)=>{
    repeat=text===last?repeat+1:1
    last=text
    const fresh=!facts.has(fact)
    facts.add(fact)
    // Count turns since the most recent discovery, including that turn.
    stagnant=waiting?0:fresh?1:stagnant+1
    return {turn:i+1, fresh, waiting, stale:stagnant, textAlarm:repeat>=limit, alarm:stagnant>=limit}
  })
}

export function tally(limit=3) {
  return ['loop','steady','wait','late'].map(kind=>{
    let baseline=0, warnings=0
    for(let i=0;i<60;i++){
      const rows=inspect(trace(kind,i),limit)
      if(rows.some(r=>r.textAlarm))baseline++
      if(rows.some(r=>r.alarm))warnings++
    }
    return {kind,baseline,warnings}
  })
}

// Later six-stream comparison. This limit counts events AFTER a discovery.
export function stalls(){
  const streams=[
    ['padding loop','read',Array(8).fill('A')],
    ['pair loop','read',[...'ABABABAB']],
    ['new page','read',[...'01234567']],
    ['wait then new','poll',Array.from({length:8},(_,n)=>n<5?'waiting':'ready')],
    ['stable loop','read',Array(8).fill('A')],
    ['late ready','poll',Array.from({length:8},(_,n)=>n<4?'waiting':String(n))]
  ]
  return streams.map(([name,tool,events])=>{
    function stop(ignoreTime,threshold){
      const seen=new Set()
      let last=0
      for(const [i,result] of events.entries()){
        const time=name==='stable loop'?0:i
        const key=JSON.stringify(ignoreTime?[tool,result]:[time,tool,result])
        if(!seen.has(key)){last=i;seen.add(key)}
        if(i-last>=threshold)return i+1
      }
      return 0
    }
    return [name,stop(false,3),stop(true,3),stop(true,5)]
  })
}

if(typeof process!=='undefined' && process.argv[1]){
  const {pathToFileURL}=await import('node:url')
  if(import.meta.url===pathToFileURL(process.argv[1]).href){
    for(const limit of [3,4])console.log({limit,counts:tally(limit)})
    console.table(stalls())
  }
}
