import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerBlogTools, createTools} from '../src/assets/webmcp.js'

await registerBlogTools({})
for(const mode of ['document','navigator','toolManager']){
  const tools=[]
  const api={registerTool:tool=>tools.push(tool)}
  await registerBlogTools(mode==='toolManager'?{toolManager:api}:{[mode]:{modelContext:api}})
  assert.deepEqual(tools.map(t=>t.name),['search_posts','find_answers','read_post'])
  for(const tool of tools){
    const descriptor=tool.naturalLanguageProperties ?? tool
    assert.equal(descriptor.inputSchema.type,'object')
    if(mode!=='toolManager')assert.equal(tool.annotations.readOnlyHint,true)
  }
}

const realFetch=globalThis.fetch
try {
  for(const root of ['_site','.cache/preview']){
    let calls=0
    globalThis.fetch=async(path,options)=>{
      calls++
      assert.match(path,/^\/(articles\.json|[a-z0-9-]+\.md)$/)
      assert.equal(options.mode,'same-origin')
      assert.equal(options.credentials,'omit')
      return new Response(readFileSync(root+path))
    }
    const [search,answers,read]=createTools()
    const posts=JSON.parse(readFileSync(root+'/articles.json'))
    const first=JSON.parse(await search.execute({query:'company brain'}))[0]
    assert.equal(first.slug,'i-gave-my-company-a-brain-then-i-tested-it')
    assert.deepEqual(JSON.parse(await answers.execute({query:'xqtrialabsent'})),[])
    await assert.rejects(read.execute({slug:'../../../private'}),/Unknown article/)
    await assert.rejects(read.execute({slug:first.slug,section:'no-such-section'}),/Unknown section/)
    await assert.rejects(search.execute({query:'x'.repeat(241)}),/Expected a query/)
    await assert.rejects(search.execute({query:'qa'},{signal:AbortSignal.abort()}),{name:'AbortError'})
    assert.equal(calls,1)
    let checks=0
    for(const post of posts){
      const md=readFileSync(root+'/'+post.slug+'.md','utf8')
      for (const s of post.sections) assert(md.includes('<!-- section: '+s.id+' -->'),s.id)
      for(const q of post.questions){
        const [result]=JSON.parse(await answers.execute({query:q.prompt}))
        assert.equal(result.answer,q.answer)
        assert.equal(result.source,post.url+'#'+q.section)
        const excerpt=JSON.parse(await read.execute({slug:result.slug,section:result.section}))
        assert.equal(excerpt.source,result.source)
        assert.match(excerpt.text,/^## /)
        assert(!excerpt.text.includes('<!-- section: '))
        checks++
      }
    }
    console.log(root+': '+checks+' prompt, answer and source lookups passed.')
  }
}finally{globalThis.fetch=realFetch}
