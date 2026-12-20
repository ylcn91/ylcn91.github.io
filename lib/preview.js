import { outputDir } from './publication.js'
import compression from 'compression'
import { pathToFileURL } from 'node:url'
import {createServer} from 'node:http'
import sirv from 'sirv'
const compress=compression({level:5})
const serve=sirv(outputDir,{dev:true})
export const server=createServer((req,res)=>{
  const {pathname,search}=new URL(req.url,'http://localhost')
  if (['/alp','/alp/older','/whoami','/questions'].includes(pathname)) {
    res.writeHead(308,{Location:pathname+'/'+search})
    return res.end()
  }
  compress(req,res,()=>serve(req,res))
})
if(import.meta.url===pathToFileURL(process.argv[1]).href)server.listen(8174,'127.0.0.1',()=>console.log('Blog → http://127.0.0.1:8174/'))

