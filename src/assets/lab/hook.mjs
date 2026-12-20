// Node 22+, Git with "hook run", and a POSIX shell.
// No network. Only the temporary repositories made here are modified.
const stages=['scope','page','heading','schema','contracts','types']
export const cases=[
  ['Clean candidate',{},'pass'],
  ['Outside scope',{skip:true},'skip'],
  ['Bad title in candidate',{bad:true},'fail'],
  ['Missing title check',{noTitle:true},'unproven'],
  ['Wrong rejection reason',{wrong:true},'unproven'],
  ['Heading stage omitted',{noBase:true},'unknown'],
  ['Old hook installed',{old:true},'unknown'],
  ['Missing canonical check',{noCanonical:true},'unproven']
]
export const faults={
  title:{patch:{title:'Flat 12,500,000 TL'},reason:'TITLE_GROUPING'},
  canonical:{patch:{noindex:true},reason:'CANONICAL_NOINDEX'}
}

// This function also runs inside the disposable hook.
function gate(config,page,sequence,emit) {
  if(config.skip)return {status:'skip'}
  for(const stage of sequence){
    if(stage==='heading'&&config.noBase)continue
    emit(stage)
    if(stage!=='contracts')continue
    if(/\d{1,3}(,\d{3})+/.test(page.title)&&!config.noTitle)
      return {status:'fail',stage,reason:config.wrong?'OTHER':'TITLE_GROUPING'}
    if(page.canonical&&page.noindex&&!config.noCanonical)
      return {status:'fail',stage,reason:'CANONICAL_NOINDEX'}
  }
  return {status:'pass'}
}
const candidate=config=>({title:config.bad?faults.title.patch.title:'Flat 12500000 TL',canonical:'https://example.invalid/a',noindex:false})
const complete=(a,b)=>a.join('|')===b.join('|')
function stageVerdict(r){
  if(r.code===0&&r.result.status==='skip')return 'skip'
  if(r.code===0&&r.result.status==='pass'&&complete(r.walked,stages))return 'pass'
  if(r.code===1&&r.result.status==='fail')return 'fail'
  return 'unknown'
}
function classify(original,probe,fault){
  const simple=original.code===0?'pass':'fail'
  const stage=stageVerdict(original)
  let paired=stage
  if(stage==='pass'){
    const hit=probe&&stageVerdict(probe)==='fail'&&probe.result.stage==='contracts'
      &&probe.result.reason===fault.reason&&complete(probe.walked,stages.slice(0,stages.indexOf('contracts')+1))
    paired=hit?'pass':'unproven'
  }
  return {simple,stage,paired}
}
export function simulate(index,which='title'){
  const [,config]=cases[index],fault=faults[which]
  function run(page){
    const walked=[]
    const result=config.old?{}:gate(config,page,stages,name=>walked.push(name))
    return {code:Number(result.status==='fail'),walked,result}
  }
  const original=run(candidate(config))
  const probe=stageVerdict(original)==='pass'?run({...candidate(config),...fault.patch}):null
  return {original,probe,...classify(original,probe,fault)}
}

async function runGit(){
  const {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync}=await import('node:fs')
  const {tmpdir}=await import('node:os')
  const {join}=await import('node:path')
  const {spawnSync}=await import('node:child_process')
  const {default:assert}=await import('node:assert/strict')
  let calls=0
  function check(index,which){
    const [name,config]=cases[index],fault=faults[which]
    const cwd=mkdtempSync(join(tmpdir(),'sabah-'))
    try{
      function git(...args){
        const r=spawnSync('git',args,{cwd,encoding:'utf8',timeout:10000,
          env:{PATH:process.env.PATH,HOME:cwd,GIT_CONFIG_NOSYSTEM:'1',LC_ALL:'C'}})
        if(r.error||r.signal||r.status!==0&&!(args[0]==='hook'&&r.status===1))throw r.error||Error(r.stderr)
        return r
      }
      const write=(file,data,mode=0o644)=>writeFileSync(join(cwd,file),data,{mode})
      git('init','-q')
      git('config','user.name','Fixture')
      git('config','user.email','lab@example.invalid')
      mkdirSync(join(cwd,'hooks'))
      write('hooks/pre-push',config.old?'#!/bin/sh\nexit 0\n':'#!/bin/sh\nexec node gate.mjs\n',0o755)
      git('config','core.hooksPath','hooks')
      write('gate.mjs',`import fs from 'node:fs'
const gate=${gate.toString()}
const result=gate(${JSON.stringify(config)},JSON.parse(fs.readFileSync('page.json')),${JSON.stringify(stages)},x=>console.log('stage:'+x))
console.log('result:'+JSON.stringify(result))
process.exitCode=Number(result.status==='fail')`)
      git('add','.')
      git('commit','-qm','base')
      const read=()=>['hooks/pre-push','gate.mjs'].map(file=>readFileSync(join(cwd,file),'utf8'))
      const identity=read(),base=git('rev-parse','HEAD').stdout
      function run(page,amend){
        write('page.json',JSON.stringify(page))
        git('add','page.json')
        git('commit',...(amend?['--amend','--no-edit','-q']:['-qm','candidate']))
        assert.deepEqual(read(),identity)
        assert.equal(git('rev-parse','HEAD~1').stdout,base)
        assert.equal(git('status','--porcelain').stdout,'')
        const response=git('hook','run','pre-push')
        calls++
        const lines=(response.stdout+'\n'+response.stderr).split('\n')
        const walked=lines.filter(s=>s.startsWith('stage:')).map(s=>s.slice(6))
        const results=lines.filter(s=>s.startsWith('result:'))
        const result=results.length===1?JSON.parse(results[0].slice(7)):{}
        return {walked,result,code:response.status}
      }
      const original=run(candidate(config),false)
      const head=git('rev-parse','HEAD').stdout
      const probe=stageVerdict(original)==='pass'?run({...candidate(config),...fault.patch},true):null
      if(probe)assert.notEqual(git('rev-parse','HEAD').stdout,head)
      const record={original,probe,...classify(original,probe,fault)}
      assert.deepEqual(record,simulate(index,which))
      console.log(name,which,record.simple,record.stage,record.paired,probe?.result.reason??'-')
      return record
    }finally{rmSync(cwd,{recursive:true,force:true})}
  }
  const rows=cases.map((_,i)=>check(i,'title'))
  const scores=['simple','stage','paired'].map(method=>rows.filter((row,i)=>row[method]===cases[i][2]).length)
  assert.deepEqual(scores,[2,5,7])
  assert.equal(calls,12)
  assert.equal(check(7,'canonical').paired,'unproven')
  console.log('Scores:',scores,'Hook invocations including follow-up:',calls)
}
if(typeof process!=='undefined'&&process.argv[1]){
  const {pathToFileURL}=await import('node:url')
  if(import.meta.url===pathToFileURL(process.argv[1]).href)await runGit()
}
