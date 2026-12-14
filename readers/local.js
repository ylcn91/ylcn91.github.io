import {mkdirSync,readFileSync} from 'node:fs'
import {Readable} from 'node:stream'
import {handle,insert,totals} from './api.js'

export function readerMiddleware(filename='.local-data/readers.db'){
  let store
  return async function readers(req,res,next){
    if(req.url.split('?')[0]!=='/api/readers')return next()
    const host=req.headers.host
    if(!/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host)){
      res.writeHead(403).end()
      return
    }
    try {
      const {DatabaseSync}=await import('node:sqlite')
      if(!store){
        if(filename.startsWith('.local-data/'))mkdirSync('.local-data',{recursive:true})
        const db=new DatabaseSync(filename)
        db.exec('PRAGMA busy_timeout=4000;')
        db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'))
        const record=db.prepare(insert), read=db.prepare(totals)
        store={record:(...args)=>record.run(...args),read:()=>read.all()}
      }
      const paths=JSON.parse(readFileSync('.cache/reader-paths.json','utf8'))
      const origin='http://'+host
      const input={method:req.method,headers:req.headers}
      if(req.method==='POST'){
        input.body=Readable.toWeb(req)
        input.duplex='half'
      }
      const result=await handle(new Request(origin+req.url,input),origin,paths,store)
      res.writeHead(result.status,Object.fromEntries(result.headers))
      res.end(await result.text())
    }catch(error){
      console.error('Local reader counter unavailable:',error.message)
      if(!res.headersSent)res.writeHead(503)
      res.end()
    }
  }
}
