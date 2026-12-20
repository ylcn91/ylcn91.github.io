import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const read=path=>readFileSync(path,'utf8')
const root='_site/'
const index=JSON.parse(read(root+'articles.json'))
const stop=new Set('a an and are as at by can could do did does for from had has have how i if in into is it of on or than that the their then they this to was were what when where which who why with would you your an article author post example like'.split(' '))
function tokens(s) {
  const terms=s.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]
  return terms.filter(word=>!stop.has(word)).map(word=>word.length<5?word:word.replace(/ies$/,'y').replace(/ing$|ed$|(?<!s)s$/,''))
}
function counts(list) {
  const map=new Map()
  for(const v of list)map.set(v,1+(map.get(v)??0))
  return map
}

// Build the retrieval corpus from the article alone, never from the prompts or reference answers.
// Treat each H2 as one source. Score overlapping windows so a long tutorial
// does not bury a short exercise. A title match counts as a partial occurrence.
const passages=[]
for(const {slug} of index){
  const [intro,...parts]=read(root+slug+'.md').split('<!-- section: ')
  const title=intro.split('\n')[0]
  for(const part of parts){
    const boundary=part.indexOf(' -->\n')
    assert(boundary>0,slug)
    const id=part.slice(0,boundary)
    const body=part.slice(boundary+5)
    const heading=body.split('\n')[0]
    const terms=tokens(body.replace(/https?:\/\/[^\s)]+/g,''))
    for(let i=0;i<terms.length;i+=160){
      const chunk=terms.slice(i,i+210)
      passages.push({slug,id,tf:counts(chunk),size:chunk.length,headers:new Set(tokens(title+' '+heading))})
    }
  }
}
const df=counts(passages.flatMap(p=>[...p.tf.keys()]))
const mean=passages.reduce((n,p)=>n+p.size,0)/passages.length
// BM25 with k1=1.2, b=0.6. Deduplicate ranked windows before scoring.
function retrieve(query){
  const terms=[...new Set(tokens(query))]
  const scores=passages.map(p=>{
    let score=0
    for(const t of terms){
      const n=df.get(t)??0
      if(!n)continue
      const frequency=(p.tf.get(t)??0)+(p.headers.has(t)?0.7:0)
      if(!frequency)continue
      score+=Math.log(1+(passages.length-n+0.5)/(n+0.5))*(frequency*2.2)/(frequency+1.2*(0.4+0.6*p.size/mean))
    }
    return {slug:p.slug,id:p.id,score}
  })
  return scores.filter(p=>p.score>0).sort((x,y)=>y.score-x.score)
}

const rows=[]
for(const {slug, questions} of index){
  for(const q of questions){
    const hits=retrieve(q.prompt)
    const sections=[...new Set(hits.map(p=>p.slug+'#'+p.id))]
    const articles=[...new Set(hits.map(p=>p.slug))]
    const articleRank=articles.indexOf(slug)+1||null
    const sectionRank=sections.indexOf(slug+'#'+q.section)+1||null
    rows.push({slug,prompt:q.prompt,section:q.section,first:sections[0],articleRank,sectionRank})
  }
}
const summary={articles:index.length,queries:rows.length}
for(const k of ['articleRank','sectionRank'])for(const n of [1,3,5])summary[k+n]=rows.filter(row=>row[k]&&row[k]<=n).length
console.log(summary)
mkdirSync('.cache',{recursive:true})
writeFileSync('.cache/aeo-results.json',JSON.stringify({summary,rows},null,2)+'\n')
assert(summary.sectionRank3>=200,'Fewer than 200 queries returned their source section in the first three results.')
