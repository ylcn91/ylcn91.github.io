import {handle,insert,totals} from './api.js'
import paths from '../.cache/reader-paths.json' with { type:'json' }

export default {
  async fetch(request,env){
    return handle(request,env.BLOG_ORIGIN,paths,{
      record: (...args)=>env.DB.prepare(insert).bind(...args).run(),
      read: async()=> (await env.DB.prepare(totals).all()).results
    })
  }
}
