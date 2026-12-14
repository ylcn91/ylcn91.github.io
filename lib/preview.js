import {readerMiddleware} from '../readers/local.js'
import compression from 'compression'
import { pathToFileURL } from 'node:url'
import {createServer} from 'node:http'
import sirv from 'sirv'
const compress=compression({level:5})
const readers=readerMiddleware()
const serve=sirv('_site',{dev:true})
export const server=createServer((req,res)=>{
  const {pathname,search}=new URL(req.url,'http://localhost')
  if (['/alp','/alp/older','/whoami'].includes(pathname)) {
    res.writeHead(308,{Location:pathname+'/'+search})
    return res.end()
  }
  readers(req,res,()=>compress(req,res,()=>serve(req,res)))
})
if(import.meta.url===pathToFileURL(process.argv[1]).href)server.listen(8174,'127.0.0.1',()=>console.log('Blog → http://127.0.0.1:8174/'))

