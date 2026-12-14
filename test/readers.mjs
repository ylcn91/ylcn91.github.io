import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readerMiddleware} from '../readers/local.js'
import {DatabaseSync} from 'node:sqlite'

const paths=JSON.parse(readFileSync('.cache/reader-paths.json','utf8'))
assert(paths.includes('/too-good-to-be-true.html'))
const [one,two]=paths
const server=createServer(readerMiddleware(':memory:'))
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const api=origin+'/api/readers'
const hash=s=>createHash('sha256').update(s).digest('hex')
const sample=(path,user)=>({path,article:hash(user+path),blog:hash(user+'/')})
async function submit(data,code=200,caller=origin){
  const res=await fetch(api,{method:'POST',headers:{origin:caller,'content-type':'application/json'},body:JSON.stringify(data)})
  assert.equal(res.status,code)
  if(res.ok)return res.json()
}
try{
  const initial=await (await fetch(api)).json()
  assert.equal(Object.keys(initial).length,paths.length+1)
  assert(Object.values(initial).every(v=>v===0))
  await submit(sample('/whoami/','a'),400)
  await submit(sample(one,'a'),403,'https://example.org')
  await submit({path:one,article:'bad'},400)
  await submit({path:'x'.repeat(800)},413)
  const [counts]=await Promise.all(Array.from({length:5},()=>submit(sample(one,'a'))))
  assert.equal(counts[one],1)
  assert.equal(counts['/'],1)
  const again=await submit(sample(two,'a'))
  assert.equal(again['/'],1)
  assert.equal(again[two],1)
  const next=await submit(sample(one,'b'))
  assert.equal(next[one],2)
  assert.equal(next[two],1)
  assert.equal(next['/'],2)
  assert.deepEqual(await (await fetch(api)).json(),next)
} finally {server.close()}

// Exercise the Worker adapter against a local SQLite implementation of the D1 calls.
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('readers/schema.sql','utf8'))
const env={BLOG_ORIGIN:'https://doksanbir.blog', DB:{prepare:sql=>({
  bind:(...values)=>({run:async()=>db.prepare(sql).run(...values)}),
  all:async()=>({results:db.prepare(sql).all()})
})}}
const {default:worker}=await import('../readers/worker.js')
const options=await worker.fetch(new Request(api,{method:'OPTIONS',headers:{origin:env.BLOG_ORIGIN}}),env)
assert.equal(options.status,204)
assert.equal(options.headers.get('access-control-allow-origin'),env.BLOG_ORIGIN)
const result=await worker.fetch(new Request(api,{
  method:'POST',headers:{origin:env.BLOG_ORIGIN,'content-type':'application/json'},body:JSON.stringify(sample(two,'w'))
}),env)
assert.equal((await result.json())[two],1)
db.close()
console.log('Reader tests passed: distinct browsers and posts, duplicate events, origin checks, worker adapter.')

