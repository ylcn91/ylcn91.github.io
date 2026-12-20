import assert from 'node:assert/strict'
import { once } from 'node:events'
import { server } from '../lib/preview.js'
server.listen(0,'127.0.0.1')
await once(server,'listening')
try {
  const base='http://127.0.0.1:'+server.address().port
  for(const path of ['/alp','/alp/older','/whoami','/questions']){
    const first=await fetch(base+path+'?preview=1',{redirect:'manual'})
    assert.equal(first.status,308)
    assert.equal(first.headers.get('location'),path+'/?preview=1')
    const final=await fetch(base+path)
    assert.equal(final.status,200)
    assert.equal(final.url,base+path+'/')
  }
  const canonical = await fetch(base+'/archive')
  assert.equal(canonical.status,200)
  assert.equal(await canonical.text(),await (await fetch(base+'/archive.html')).text())
  for(const path of ['/motion/desk.js','/motion/valley.js','/alp/experiment.css','/alp/experiment.js','/alp/chat.js','/alp/chat.css','/alp/paint/sierra-800.webp','/assets/workstation.webp']){
    const res=await fetch(base+path)
    assert.equal(res.status,200,path)
    assert((await res.arrayBuffer()).byteLength>200,path)
  }
  console.log('Local redirects and motion assets passed.')
} finally {
  server.close()
}
