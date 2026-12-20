import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {load} from 'cheerio'
import {outputDir,preview} from '../lib/publication.js'

const read = file=>readFileSync(outputDir+'/'+file,'utf8')
const posts = JSON.parse(read('articles.json'))
const feed = load(read('feed.xml'),{xml:true})
const index = read('llms.txt')
const urls = feed('entry link').map((_,el)=>el.attribs.href).get()
assert.equal(read('llms.md'),index)
assert.match(index,/^# Code Beyond Logic\n\n> /)
assert.match(read('robots.txt'),/^Sitemap: https:\/\/doksanbir\.blog\/sitemap\.xml$/m)
assert.deepEqual(posts.map(p=>p.url).sort(),urls.sort())
assert.equal((index.match(/\.md\): /g)||[]).length,posts.length)
for(const post of posts){
  assert.match(post.slug,/^[a-z0-9-]+$/)
  assert.equal(post.url,'https://doksanbir.blog/'+post.slug+'.html')
  assert.equal(post.markdown,'https://doksanbir.blog/'+post.slug+'.md')
  assert(index.includes(']('+post.markdown+')'))
  const text=read(post.slug+'.md')
  assert(text.startsWith('# '+post.title+'\n'))
  assert(text.includes(post.date)&&text.includes(post.url)&&text.includes(post.author))
  assert(text.length>1000)
  assert.doesNotMatch(text,/<script\b|<canvas\b|data-plate=|^draft: true$/im)
  const $=load(read(post.slug+'.html'))
  assert.equal($('link[rel="alternate"][type="text/markdown"]').attr('href'),'/'+post.slug+'.md')
  assert.equal($('link[rel=describedby]').attr('href'),'/llms.txt')
  assert.equal($('meta[name=robots][content=noindex]').length,Number(preview))
  for(const {id} of post.sections)assert($('[id]').toArray().some(el=>el.attribs.id===id))
}
if(!preview){
  for(const post of JSON.parse(readFileSync('.cache/preview/articles.json','utf8'))){
    if(urls.includes(post.url))continue
    assert(!existsSync('_site/'+post.slug+'.md'))
    for(const file of ['index.html','archive.html','feed.xml','sitemap.xml','llms.txt','articles.json'])
      assert(!read(file).includes(post.slug+'.'),post.slug+' leaked through '+file)
  }
}
console.log(outputDir+': '+posts.length+' Markdown articles match HTML and Atom.')

assert(!existsSync(outputDir+'/questions/index.html'))
const promptSet = new Set()
const sourceQuestions=JSON.parse(readFileSync('src/_data/questions.json','utf8'))
for(const post of posts){
  const article=load(read(post.slug+'.html'))
  const samples=sourceQuestions[post.slug] ?? []
  const text=read(post.slug+'.md')
  assert.deepEqual(post.questions,samples.map(({prompt,answer,section})=>({prompt,answer,section})))
  for(const {prompt,answer,section,evidence} of samples){
    const key=prompt.toLowerCase().replace(/[^a-z0-9]/g,'')
    assert(!promptSet.has(key),prompt)
    promptSet.add(key)
    const url=post.url+'#'+section
    assert.equal(article('.prose h2[id="'+section+'"]').length,1,url)
    const passage=text.split('<!-- section: '+section+' -->')[1]?.split('<!-- section: ')[0]
    assert(prompt.endsWith('?') && prompt.length<=240 && answer.length>30,prompt)
    assert(evidence.length>=15 && passage?.includes(evidence),url+' missing evidence for '+prompt)
  }
  if(article('.model').length===0){
    assert.equal(article('script[src="/motion/article.js"]').length,0)
    for(const table of article('.prose table').toArray())assert(article(table).find('caption').text(),post.slug)
    for(const f of article('figure.plate').toArray()){
      const caption=article(f).find('figcaption').text()
      assert(caption.length>30)
      assert(read(post.slug+'.md').includes(caption))
    }
  }
}
if(preview)for(const slug of Object.keys(sourceQuestions))assert(posts.some(post=>post.slug===slug),slug)
assert(promptSet.size>=200,'At least 200 unique reader questions must have a source.')
console.log(outputDir+': '+promptSet.size+' answers point to visible source sections.')
