// Registration is optional. Only a tool call loads the local article index.
// Neither the query nor a caller-supplied URL is ever sent to a server.
const words = text => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  .map(word=>word.length>4 && !word.endsWith('ss') ? word.replace(/s$/,'') : word)
const stop = new Set('a an and are as at by can do did does for from how i in is it of on or the to was were what when where which who why with you your they that this have has their there my across about into after before through'.split(' '))

function rank(query, items, describe, minMatches=1) {
  if (typeof query !== 'string' || query.length>240) throw new Error('Expected a query of up to 240 characters.')
  const terms = [...new Set(words(query).filter(w=>!stop.has(w)))]
  if (!terms.length) return []
  // Distinctive terms such as “subdomain” should outrank a common word
  // like “test”, including when the term only occurs in the source heading.
  const docs=items.map(item=>{
    const [title,body]=describe(item)
    return {item,head:new Set(words(title)),rest:new Set(words(body))}
  })
  const weights=terms.map(w=>{
    const count=docs.filter(d=>d.head.has(w)||d.rest.has(w)).length
    return Math.log((1+docs.length)/(1+count))+1
  })
  // Reject vague overlaps such as two common words in a long question.
  const required=minMatches===1 ? 1 : Math.min(terms.length,Math.max(minMatches,Math.ceil(terms.length*0.5)))
  return docs.map(({item,head,rest})=>{
    const hits=terms.filter(w=>head.has(w)||rest.has(w))
    if(hits.length<required)return {score:0,item}
    const score=terms.reduce((sum,w,i)=>sum+weights[i]*(head.has(w)?2:rest.has(w)?1:0),0)
    return {score,item}
  }).filter(hit=>hit.score>0).sort((a,b)=>b.score-a.score).map(hit=>hit.item)
}

const querySchema={
  type:'object',additionalProperties:false,required:['query'],
  properties:{query:{type:'string',minLength:1,maxLength:240,description:'Question or English search terms.'}}
}
const readSchema={
  type:'object',additionalProperties:false,required:['slug'],
  properties:{
    slug:{type:'string',description:'Exact slug returned by search_posts or find_answers.'},
    section:{type:'string',description:'Optional section ID from the same result.'}
  }
}
async function local(path,signal) {
  const response=await fetch(path,{mode:'same-origin',redirect:'error',credentials:'omit',signal})
  if(!response.ok) throw new Error('Blog resource unavailable.')
  return response
}

export function createTools() {
  let index
  async function articles(signal) {
    signal?.throwIfAborted()
    if(!index) index=await (await local('/articles.json',signal)).json()
    return index
  }
  const search={
    name:'search_posts',
    description:'Find up to five posts on doksanbir.blog by topic. Returns canonical links, dates, slugs and section IDs.',
    inputSchema:querySchema,
    async execute({query},{signal}={}){
      const posts=await articles(signal)
      const hits=rank(query,posts,p=>[p.title,[p.description,...p.sections.map(s=>s.title),...p.questions.map(q=>q.prompt)].join(' ')])
      return JSON.stringify(hits.slice(0,5).map(({questions,...metadata})=>metadata))
    }
  }
  const answers={
    name:'find_answers',
    description:'Look up related editorial answers on engineering and AI. Each result includes the original question and a source section. Returns an empty list if nothing matches.',
    inputSchema:querySchema,
    async execute({query},{signal}={}){
      const posts=await articles(signal)
      const items=posts.flatMap(p=>p.questions.map(q=>({
        ...q,slug:p.slug,date:p.date,source:p.url+'#'+q.section,
        heading:p.sections.find(s=>s.id===q.section)?.title
      })))
      return JSON.stringify(rank(query,items,q=>[q.prompt,q.heading+' '+q.answer],2).slice(0,3))
    }
  }
  const read={
    name:'read_post',
    description:'Read one indexed blog article or section as Markdown with author, publication date and a citation URL.',
    inputSchema:readSchema,
    async execute({slug,section},{signal}={}){
      const posts=await articles(signal)
      const post=posts.find(p=>p.slug===slug)
      if(!post || !/^[a-z0-9-]+$/.test(slug)) throw new Error('Unknown article. Use search_posts first.')
      if(section!==undefined && !post.sections.some(s=>s.id===section)) throw new Error('Unknown section.')
      let text=await (await local('/'+post.slug+'.md',signal)).text()
      if(section){
        const marker='<!-- section: '+section+' -->'
        const start=text.indexOf(marker)
        if(start<0) throw new Error('Section unavailable. Refresh the article index.')
        text=text.slice(start+marker.length).split('\n<!-- section: ',1)[0].trim()
      }
      return JSON.stringify({title:post.title,author:post.author,date:post.date,source:post.url+(section?'#'+section:''),text})
    }
  }
  return [search,answers,read]
}

// The community draft and Chrome's experimental builds expose different shapes.
export async function registerBlogTools(win) {
  const manager=win.toolManager
  const api=[manager,win.document?.modelContext,win.navigator?.modelContext]
    .find(candidate=>typeof candidate?.registerTool==='function')
  if(!api)return
  for(const {name,description,inputSchema,execute} of createTools()){
    const tool=api===manager
      ? {name,naturalLanguageProperties:{description,inputSchema},execute}
      : {name,description,inputSchema,annotations:{readOnlyHint:true},execute}
    await api.registerTool(tool)
  }
}

if(typeof window!=='undefined' && window.isSecureContext){
  registerBlogTools(window).catch(error=>console.warn('WebMCP registration unavailable',error.name))
}
