import assert from 'node:assert/strict'
import {benches} from '../src/assets/lab/bench.js'
import {cases, simulate} from '../src/assets/lab/hook.mjs'
import {tally,stalls} from '../src/assets/lab/progress.mjs'
import {draws} from '../src/assets/lab/draws.js'

const verdicts=[]
for(const actual of [0,1])for(const permission of [0,1]){
  for(const report of [0,1])for(const coverage of [0,1]){
    const [stats]=benches.scope.run({actual,permission,report,coverage})
    verdicts.push(stats[2][1])
    if(actual&&!permission)assert.equal(stats[2][1],'Reject')
  }
}
assert.equal(verdicts.filter(x=>x==='Approve').length,3)
assert.equal(verdicts.filter(x=>x==='Withhold').length,3)

const scores=['simple','stage','paired'].map(method=>
  cases.filter((row,i)=>simulate(i)[method]===row[2]).length)
assert.deepEqual(scores,[2,5,7])
assert.equal(simulate(7,'canonical').paired,'unproven')
assert.deepEqual(tally().map(row=>row.warnings),[60,0,0,60])
assert.deepEqual(tally(4).map(row=>row.warnings),[60,0,0,0])
assert.deepEqual(draws[10],[412,50,777])
assert.deepEqual(draws[45],[1797,211,1840])
for(const rate of draws.keys())for(const route of [0,1]){
  const [stats]=benches.sources.run({rate,route})
  const counts=stats.map(([,n])=>Number(n.replaceAll(',','')))
  assert.ok(counts.every(n=>n>=0))
  assert.equal(counts.reduce((a,b)=>a+b),4000)
}

const stats=(id,params)=>benches[id].run(params)[0].map(([,v])=>v)
for(const [fault,expected] of ['010','001','000','111','000'].entries()){
  for(let method=0;method<3;method++){
    const value=stats('selection',{fault,method})[2]
    assert.equal(value,fault===4?'Clean':expected[method]==='1'?'Found':'Missed')
  }
}
for(let capacity=4;capacity<=12;capacity++)for(const size of [0,1]){
  const slots=Math.floor(capacity/(size?2:4))
  assert.deepEqual(stats('retention',{capacity,size}),[slots>=3?'6/6':slots===2?'5/6':'0/6',slots>=2?2:8,slots>=3?3:8])
}
for(const order of [0,1]){
  assert.deepEqual(stats('snapshots',{timing:0,order}),['B','New','Yes'])
  assert.deepEqual(stats('snapshots',{timing:1,order}),order?['B','Old','Yes']:['A','New','No'])
  assert.deepEqual(stats('snapshots',{timing:2,order}),['A','Old','Yes'])
}
assert.deepEqual(stalls().map(r=>r.slice(1)),[
  [0,4,6],[0,5,7],[0,0,0],[0,4,0],[4,4,6],[0,4,0]
])
for(const [copy,n] of ['216','1,317','2,308','3,963'].entries()){
  assert.deepEqual(stats('retries',{limit:10,copy}),['3,963',n])
}
assert.deepEqual(stats('retries',{limit:1,copy:0}),['504','23'])
for(let limit=1;limit<=10;limit++){
  const [one,two]=stats('retries',{limit,copy:3})
  assert.equal(one,two)
}
for(let cut=0;cut<4;cut++)for(let policy=0;policy<3;policy++){
  const copies=[[1,1,1],[1,1,1],[2,2,1],[2,1,1]][cut][policy]
  assert.deepEqual(stats('delivery',{cut,policy}),[cut===2?2:copies,copies])
}
console.log('All nine interactive experiments passed.')
