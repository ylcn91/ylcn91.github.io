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
