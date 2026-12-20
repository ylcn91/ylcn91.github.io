import assert from 'node:assert/strict'
import { existsSync,readFileSync,readdirSync } from 'node:fs'
import { load } from 'cheerio'

const base = 'https://doksanbir.blog'
const legacy = JSON.parse(readFileSync('test/legacy.json'))
const pages = new Map()
const failures = []
const check = (ok,message) => { if (!ok) failures.push(message) }
let links = 0, anchors = 0
const read = path => readFileSync('_site'+path,'utf8')
function resolve(path) {
  if (path.endsWith('/')) return path+'index.html'
  if (!existsSync('_site'+path)) return path+'.html'
  return path
}
function page(path) {
  if (!pages.has(path)) pages.set(path,load(read(path)))
  return pages.get(path)
}
const html = readdirSync('_site',{recursive:true}).filter(f=>f.endsWith('.html'))
for (const file of html) {
  const url = '/'+file.replace(/index\.html$/,'')
  const $ = page('/'+file)
  if(!['/about.html','/alp/older/'].includes(url)){
    check($('h1').length===1,url+' h1')
    check($('meta[name="description"]').attr('content')?.length>20,url+' description')
    check($('link[rel="canonical"]').attr('href')===base+(url==='/archive.html'?'/archive':url),url+' canonical')
    const cover = $('meta[property="og:image"]').attr('content')
    check(cover && existsSync('_site'+new URL(cover).pathname),url+' social image')
  }
  check(!$('a[href="/archive.html"]').length,url+' use the canonical archive link')
  if ($('article .prose').length) {
    const schema = JSON.parse($('script[type="application/ld+json"]').text())
    assert.equal(schema['@type'],'BlogPosting')
    assert.equal(schema.mainEntityOfPage, $('link[rel=canonical]').attr('href'))
    assert.equal(schema.url, $('meta[property="og:url"]').attr('content'))
    assert.equal(schema.headline, $('h1').text())
    assert.equal(schema.description, $('meta[name=description]').attr('content'))
    assert.equal(schema.datePublished.slice(0,10), $('.lead time').attr('datetime'))
    assert.equal(schema.author['@id'],base+'/whoami/#author')
    for (const image of [schema.image].flat()) assert(existsSync('_site'+new URL(image).pathname),image)
    assert.equal($('.lead a[href="/archive"]').text().trim(),'All writing')
  }
  const ids = $('[id]').toArray().map(n=>n.attribs.id)
  check(ids.length===new Set(ids).size,url+' duplicate IDs')
  for(const n of $('a[href],img[src],script[src],link[href]').toArray()) {
    const target = new URL(n.attribs.href ?? n.attribs.src,base+url)
    if (target.origin!==base) continue
    links++
    const path = resolve(decodeURIComponent(target.pathname))
    if (!existsSync('_site'+path)){failures.push(url+' missing '+path);continue}
    if (target.hash) {
      const id = decodeURIComponent(target.hash.slice(1))
      check(page(path)('[id]').toArray().some(el=>el.attribs.id===id),url+' missing #'+id)
    }
  }
  for (const img of $('img').toArray()) check('alt' in img.attribs,url+' img alt')
}
const models=JSON.parse(readFileSync('src/_data/models.json'))
const articlesByPath=Object.fromEntries(Object.keys(models).map(slug=>['/'+slug+'.html',[]]))
for (const [path,ids] of Object.entries({...articlesByPath,...legacy})) {
  const $=page(resolve(path))
  if (path!=='/whoami/') {
    assert.equal($('.model[data-model] canvas').length,1,path+' interactive model')
    assert.equal($('.model button[data-next][data-back]').length,1,path+' model controls')
    assert.equal($('.model-poster').length,1,path+' fallback')
    assert.match($('.lead .meta').text(),/\d+ min read/,path)
    const meta=JSON.parse($('script[type="application/ld+json"]').text())
    check(meta.url===base+path && meta.headline===$('h1').text(),path+' structured data')
  }
  const targets = new Set($('[id]').toArray().map(el=>el.attribs.id))
  for (const id of new Set(ids)) {
    check(targets.has(id),path+' lost #'+id)
    anchors++
  }
  const content=$(path==='/whoami/'?'.profile':'.prose').text()
  check(!/\]\(https?:|{:target/.test(content),path+' raw Markdown')
  check(content.length>1000,path+' missing text')
}
for (const path of ['/index.html','/archive.html']){
  const $=page(path)
  for(const el of $('.row').toArray())assert.match($(el).find('small').text(),/^\d+ min$/)
}
const profile=page('/whoami/index.html')
assert.equal(JSON.parse(profile('script[type="application/ld+json"]').text()).mainEntity['@id'],base+'/whoami/#author')
assert.equal(profile('.profile h1').length,1)
assert.equal(profile('.chapter-nav a').length,5)
assert.equal(page('/index.html')('.intro a[href="/alp/"]').length,0)
assert.equal(page('/index.html')('.machine .screen-link[href="/alp/"]').length,1)
assert.equal(page('/index.html')('.bar a[href="/alp/"]').length,1)
assert.equal(profile('.portrait .bio > p').length,1)
assert.equal(profile('.portrait .coast canvas').length,1)
assert.equal(profile('.bio-now a[href="/alp/"]').length,1)
assert.equal(profile('.bio-now .contact a').length,3)
assert.equal(profile('.coast picture img').length,1)
const studyImages=profile('.coast picture source, .coast picture img').toArray()
assert.equal(studyImages.length,3)
for (const img of studyImages) {
  const candidates=(img.attribs.srcset||img.attribs.src).split(',')
  for(const candidate of candidates){
    const [src]=candidate.trim().split(/\s+/)
    assert(src.startsWith('/assets/') && existsSync('_site'+src),src)
  }
}
assert.equal(profile('.coast button').length,0)
assert.equal(profile('.portrait .run-basic[hidden][aria-label]').length,1)
assert.equal(studyImages[0].attribs.media,'(max-width: 700px)')
assert.equal(studyImages[0].attribs.srcset.split(',').length,2)
assert.equal(profile('[data-model]').length,0)
assert.equal(profile('#publications .publication-meta').filter((i,el)=>profile(el).text().includes('Conference abstract')).length,3)
assert.doesNotMatch(profile('#publications .publication-meta').text(),/PDF\s+\d+\s+MB/i)
assert.match(profile('#publications .publication-meta').text(),/ODSIE · p\. 74/)
assert.equal(profile('.contribution').length,6)
assert.equal(profile('.position').length,4)
const sources=profile('#publications a').toArray().map(a=>a.attribs.href)
assert.equal(new Set(sources).size,7)
assert.equal(sources.filter(link=>link.startsWith('https://doi.org/')).length,3)
assert.equal(sources.filter(link=>link.includes('pdf#page=')).length,3)
assert(sources.includes('https://arxiv.org/abs/2609.15236'))
assert.equal(profile('a[href^="https://github.com/ylcn91/"]').length,2)
assert.equal(page('/llm-powered.html')('.prose table').length,0)
const illustrations = {
  'the-ide-is-becoming-a-multiplayer-game':['branch','requests'],
  'what-happens-when-you-manage-20-ai-agents':['slots','receipts'],
  'i-gave-my-company-a-brain-then-i-tested-it':['challenge','evidence'],
  'the-caption-was-right-the-voice-was-wrong':['tape','relay'],
  'auto-mation':['volume','watch'],
  'the-agent-said-done-what-did-we-verify':['job-scope','approvals','attempts'],
  'exit-zero-evidence-missing':['stages','rejection','scores'],
  'your-agent-is-busy-is-it-making-progress':['treadmill','facts','late'],
  'two-agents-agree-both-are-wrong':['copies','sources','trade'],
  'the-test-that-won-on-thursday-lost-on-friday':['probe','course','detour'],
  'my-agent-forgot-what-it-just-read':['evict','room','third'],
  'both-facts-were-true-never-at-the-same-time':['crossing','counters','revision']
}
for(const [slug,names] of Object.entries(illustrations)){
  const $=page('/'+slug+'.html')
  assert.equal($('script[src="/assets/plates.js"]').length,1)
  assert.equal($('link[href="/assets/plates.css"]').length,1)
  assert.deepEqual($('.prose .plate').map((_,el)=>el.attribs['data-plate']).get(),names)
  if(names.length===3){
    const extra={'both-facts-were-true-never-at-the-same-time':'delivery','two-agents-agree-both-are-wrong':'retries'}[slug]
    assert.equal($('.prose [data-lab]').length,extra?2:1)
    if(extra)assert.equal($('.prose [data-lab]').last().attr('data-lab'),extra)
    assert.equal($('.prose a[download][href^="/assets/lab/"]').length,1)
    assert.equal($('.lead a.link').text().trim(),'All writing')
    assert.equal($('.latest.next h2').text(),'Keep reading')
    assert.equal($('.latest.next .row').length,2)
    assert.doesNotMatch($.html(), /sabah[ -]lab/i)
    assert.equal($('.latest.next .row[href="/'+slug+'.html"]').length,0)
    assert.equal($('script[src="/assets/lab/bench.js"]').length,1)
  }
  for(const name of names){
    const figure=$('#figure-'+name)
    assert.ok(figure.find('svg.engraving [data-track]').length)
    assert.equal(figure.find('button, input, .transport').length,0)
    assert.equal(figure.find('svg.engraving + figcaption').length,1)
    assert.equal(figure.find('svg.engraving').attr('aria-describedby'),figure.find('figcaption').attr('id'))
    assert.ok(figure.find('figcaption').text().length>24)
  }
}
const posts = readdirSync('src/posts').filter(n=>n.endsWith('.md'))
const today = new Date().toISOString().slice(0,10)
const expected = posts.filter(name=>{
  const front = readFileSync('src/posts/'+name,'utf8').split('---')[1]
  const date = front.match(/^date: (\d{4}-\d{2}-\d{2})/m)?.[1] ?? name.slice(0,10)
  const visible = !/^draft: true$/m.test(front) && date <= today
  const slug = name.slice(11,-3)
  assert.equal(existsSync('_site/'+slug+'.html'),visible,slug+' publication')
  assert.equal(existsSync('_site/media/'+slug+'.png'),visible,slug+' card')
  for(const file of ['/archive.html','/feed.xml','/sitemap.xml']){
    assert.equal(read(file).includes('/'+slug+'.html'),visible,slug+' in '+file)
  }
  if(!visible) assert(!read('/index.html').includes('/'+slug+'.html'),slug+' on front page')
  return visible
}).length
const xml = name => load(read(name),{xmlMode:true})
const feed = xml('/feed.xml')
const sitemap = xml('/sitemap.xml')
assert.equal(feed('entry').length,expected)
assert.equal(page('/archive.html')('.row').length,expected)
assert.equal(sitemap('loc').length,expected+5)
for (const node of sitemap('loc').toArray()){
  const path = new URL(sitemap(node).text()).pathname
  check(existsSync('_site'+resolve(path)),path+' sitemap')
}
for (const entry of feed('entry').toArray()) {
  const href=feed(entry).find('link').attr('href')
  check(feed(entry).find('id').text()===href.replace(/\.html$/,''),href+' Atom id')
  check(feed(entry).find('content').text().length>1000,href+' Atom body')
}
assert.equal(page('/index.html')('.brand img').length,0)
const sharedAgent=page('/one-agent-for-the-whole-company.html')
assert.equal(sharedAgent('.prose img[src^="/assets/images/one-agent/"]').length,5)
assert.equal(sharedAgent('script[src^="/assets/one-agent.js"]').length,1)
assert.equal(sharedAgent('dialog, .prose .zoom').length,0)
assert.equal(page('/forty-tool-calls-in-one-program.html')('dialog').length,1)
assert.equal(page('/alp/index.html')('#gallery,#collection,.paint-nav').length,0)
const demo = page('/alp/index.html')('#demo')
assert.equal(demo.find('.ptabs button').length,2)
assert.equal(demo.find('details summary').text().trim(),'What Alp used')
assert.equal(demo.find('.graph,.typing,.compose,[data-speed]').length,0)
assert.equal(demo.find('.choose select').length,1)
assert.equal(page('/alp/index.html')('.hero-art picture img').length,1)
assert.equal(page('/index.html')('.machine canvas').length,1)
assert.equal(page('/index.html')('.featured a').length,3)
const front=page('/index.html')
assert.equal(front('link[rel="icon"]').attr('href'),'/favicon.svg?v=91')
assert.match(read('/favicon.svg'),/<title>91\.<\/title>/)
const articles=front('.featured a, .latest .row').toArray().map(a=>a.attribs.href)
assert.equal(articles.length,9)
assert.equal(new Set(articles).size,9,'Distinct front-page stories')
for(const link of front('.featured a, .latest .row').toArray()){
  const slug=link.attribs.href.slice(1,-5)
  assert.equal(front(link).find('img').length,models[slug]?1:0,slug+' homepage artwork')
}
for(const name of ['basic','receipt','aerostat','qa','review','watch','chat','console','office','radar','enterprise','store','debt','relay','memory','microphone','tester','inspector','runner','scholar']){
  const model=readFileSync('_site/assets/objects/'+name+'.glb')
  assert.equal(model.subarray(0,4).toString(),'glTF',name)
  assert.equal(model.readUInt32LE(8),model.length,name)
  assert(model.length<2_000_000,name+' model weight')
}
assert.equal(page('/beliefs-with-receipts.html')('.prose h2[id]').length,16)
const archive=page('/archive.html')
for(const el of archive('.row').toArray()){
  const slug=el.attribs.href.slice(1,-5)
  assert.equal(archive(el).hasClass('text-only'),!models[slug],slug+' row layout')
  assert.equal(archive(el).find('img').length,models[slug]?1:0,slug+' thumbnail')
}
const thoughts=page('/index.html')('.latest + #thoughts')
assert.equal(thoughts.find('button.typewriter canvas').length,1)
assert.equal(thoughts.find('.typewriter img[loading="lazy"]').attr('src'),'/assets/typewriter.webp')
assert(existsSync('_site/motion/typewriter.js'))
assert.equal(thoughts.find('ol li').length,4)
assert.match(thoughts.text(),/also the murderer/)
assert.match(thoughts.text(),/wizard, magician/)
assert.equal(page('/alp/index.html')('[data-paint]').length,12)
assert.equal(page('/alp/index.html')('canvas#valley').length,1)
assert.equal(page('/alp/index.html')('#still, .landscape-controls, [aria-label="Pause landscape"], [aria-label="Play landscape"]').length,0)
assert(!sitemap('loc').text().includes('older/'))
assert(!existsSync('_site/example2-archive.html'))
assert.deepEqual(failures,[])
console.log(`Passed: ${html.length} pages, ${links} internal references, ${anchors} legacy fragments, ${expected} essays, Atom and sitemap.`)
