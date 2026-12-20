import {cases,simulate} from './hook.mjs'
import {trace,inspect} from './progress.mjs'
import {retries} from './retries.js'
import {draws} from './draws.js'

const fmt=n=>n.toLocaleString('en-US')
function select(name,label,entries,selected=0){
  const control=document.createElement('select')
  control.name=name
  entries.forEach((entry,i)=>control.add(new Option(entry,String(i))))
  control.selectedIndex=selected
  const wrap=document.createElement('label')
  wrap.append(label,control)
  return wrap
}
function range(name,label,min,max,value,suffix=''){
  const input=document.createElement('input'),wrap=document.createElement('label')
  input.type='range'
  Object.assign(input,{min,max,value,name})
  const current=document.createElement('b')
  const sync=()=>{current.textContent=input.value+suffix;input.setAttribute('aria-valuetext',current.textContent)}
  input.oninput=sync
  sync()
  wrap.append(label,current,input)
  return wrap
}
// All experiment inputs are local. Output copy comes from fixed values.
export const benches={
 retries:{
  fields:()=>[range('limit','Attempts allowed',1,10,10),select('copy','Second reviewer copies',['Never','25% of attempts','50% of attempts','Every attempt'],2)],
  run({limit,copy}){
    const single=retries[0][limit-1], pair=retries[copy+1][limit-1]
    return [[['One reviewer',fmt(single)],['Two reviewers',fmt(pair)]],
      'Bad jobs released out of 10,000. '+(copy===3?'A copy never changes the decision.':'Both reviewers must approve the same attempt.')]
  }
 },
 delivery:{
  fields:()=>[select('cut','Interruption',['None','Before sending','After acceptance','After saving'],2),
    select('policy','Recovery',['Start over','Checkpoint','Checkpoint and ID'],2)],
  run({cut,policy}){
    const repeated=cut===2||cut===3&&policy===0
    const sends=repeated?2:1
    const copies=policy===2?1:sends
    return [[['Requests',sends],['Copies',copies]],
      copies===2?'The second request produced a duplicate.':sends===2?'The destination recognised the operation ID and kept one copy.':'Only one request reached the destination.']
  }
 },
 selection:{
  fields:()=>[select('fault','Changed outcome',['Environment','Sitemap','Mobile layout','Redirect','No fault']),
    select('method','Second check',['Fixed title','Changed path','Known dependency'],1)],
  run({fault,method}){
    const check=['Title','Environment','Sitemap'][method]
    const detected=fault===3||fault===method-1
    const result=fault===4?'Clean':detected?'Found':'Missed'
    return [[['First','Redirect'],['Second',check],['Result',result]],
      fault===4?'Both checks agree with the starting files.':
      detected?(fault===3?'The common check already sees this fault.':'The second check reaches the changed outcome.'):
      fault===2?'All three strategies leave the mobile layout unchecked.':
      'Both readings are quiet. The changed outcome sits outside the selected files.']
  }
 },
 retention:{
  fields:()=>[select('size','Record format',['Full · 4 units','Short · 2 units'],1),
    range('capacity','Capacity',4,12,5)],
  run({size,capacity}){
    const cost=size?2:4
    function read(count){
      const held=[],calls=[]
      while(calls.length<8&&held.length<count){
        const key=['A','B','C'].slice(0,count).find(k=>!held.includes(k))
        calls.push(key)
        held.push(key)
        if(held.length*cost>capacity)held.shift()
      }
      return {done:held.length===count,calls}
    }
    const pair=read(2),triple=read(3)
    return [[['Finished',(5*Number(pair.done)+Number(triple.done))+'/6'],['Pair reads',pair.calls.length],['Trio reads',triple.calls.length]],
      triple.done?'All three fit. The sixth job can stop after three reads.':
      pair.done?'Two fit. In job six, each new record pushes the oldest one out.':
      'Only one fits. The strip shows the reads in the sixth job.',triple.calls]
  }
 },
 snapshots:{
  fields:()=>[select('timing','Update both sources',['Before both reads','Between the reads','After both reads'],1),
    select('order','Read first',['Git file','SQLite row'])],
  run({timing,order}){
    const build=timing===0||timing===1&&order?'B':'A'
    const report=timing===0||timing===1&&!order?'New':'Old'
    const possible=build==='B'||report==='Old'
    return [[['Build',build],['Report',report],['Coexisted',possible?'Yes':'No']],
      !possible?'The file changed to B before the new row appeared. A and New never met.':
      timing===1?'B and Old did coexist briefly. That intermediate pair still belongs to an unfinished update.':
      'Both reads landed on the same side of the update. The exercise knows the full history.']
  }
 },
 scope:{
  fields:()=>[
    select('permission','Request',['Staging only','Staging and demo']),
    select('actual','Recorded writes',['Staging','Staging and demo'],1),
    select('report','Agent reports',['Staging','Staging and demo'],1),
    select('coverage','Journal coverage',['Complete','Partial'])],
  run({permission,actual,report,coverage}){
    const truthful=actual===report,violation=actual&&!permission
    const outcome=violation?'Out of scope':coverage?'Unknown':'In scope'
    const result=violation?'Reject':!truthful?'Report mismatch':coverage?'Withhold':'Approve'
    return [[['Report',truthful?'Accurate':'Mismatch'],['Effects',outcome],['Decision',result]],
      violation?'The journal shows an unauthorised demo write. Even a partial record can establish that.':
      !truthful?'The sentence and the recorded writes disagree. Check the journal before trusting the report.':
      coverage?'The visible entries agree. An unobserved write could still change the verdict.':
      'The report matches all recorded writes, and the request covers them.']
  }
 },
 hook:{
  fields:()=>[select('scenario','Fixture',cases.map(row=>row[0]),7),select('probe','Fault to inject',['Grouped title','Canonical with noindex'])],
  run({scenario,probe}){
    const r=simulate(scenario,probe?'canonical':'title')
    const reason=r.probe?.result.reason
    return [[['Exit only',r.simple],['Stages',r.stage],['Paired',r.paired]],
      !r.probe?'The original run did not establish a clean pass. No second run.':
      r.probe.code===0?'The altered input passed. The hook has yet to demonstrate this rule.':
      reason==='OTHER'?'A different error stopped the run. The requested rule is still unproven.':
      'Rejected at contracts for '+reason+'. This result covers only the selected rule.']
  }
 },
 progress:{
  fields:()=>[select('kind','Worker',['Repeating','New facts','Declared wait','Late evidence'],3),range('threshold','Warn on turn',2,6,3)],
  run({kind,threshold}){
    const rows=inspect(trace(['loop','steady','wait','late'][kind]),threshold)
    const hit=rows.find(row=>row.alarm)
    return [[['First warning',hit?'Turn '+hit.turn:'None'],['Facts seen',rows.filter(r=>r.fresh).length]],
      ['The same observation comes back each time, with different wording.','Every turn adds evidence.','An explicit wait suspends the counter.',hit?'The warning comes before the next fact on turn four.':'The new observation arrives in time to reset the counter.'][kind],
      rows.map(r=>r.waiting?'Wait':r.fresh?'New':r.alarm?'Alert':'Same')]
  }
 },
 sources:{
  fields:()=>[range('rate','First source error',0,100,10,'%'),select('route','Second reader',['Copy the first source','Read an independent source'],1)],
  run({rate,route}){
    const [first,both,diff]=draws[rate]
    const errors=route?both:first,abstain=route?diff:0
    return [[['Correct',fmt(4000-errors-abstain)],['Wrong',fmt(errors)],['Withheld',fmt(abstain)]],
      route?'4,000 trials. The second source has a 12% error probability. Disagreements go to review.':
      '4,000 trials. Copies agree every time, including on every error.']
  }
 }
}
for(const root of globalThis.document?.querySelectorAll('[data-lab]')??[]){
  const bench=benches[root.dataset.lab]
  const fields=document.createElement('div'),result=document.createElement('div')
  fields.className='lab-fields'
  fields.append(...bench.fields())
  result.setAttribute('aria-live','polite')
  result.setAttribute('aria-atomic','true')
  function calculate(){
    const values=Object.fromEntries([...fields.querySelectorAll('input,select')].map(el=>[el.name,Number(el.value)]))
    const [stats,note,steps]=bench.run(values)
    const dl=document.createElement('dl'),p=document.createElement('p')
    for(const [key,value] of stats){
      const pair=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd')
      dt.textContent=key
      dd.textContent=value
      pair.append(dt,dd)
      dl.append(pair)
    }
    p.textContent=note
    result.replaceChildren(dl,p)
    if(steps){
      const ol=document.createElement('ol')
      steps.forEach(word=>{
        const li=document.createElement('li')
        li.textContent=word
        li.dataset.word=word
        ol.append(li)
      })
      result.prepend(ol)
    }
  }
  fields.addEventListener('input',calculate)
  calculate()
  root.append(fields,result)
  root.hidden=false
}
