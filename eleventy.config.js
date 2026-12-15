import sharp from 'sharp'
import { globSync } from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {readerMiddleware} from './readers/local.js'
import { compileScenes } from './lib/scenes.js'
import { paintings } from './lib/paintings.js'
import MarkdownIt from 'markdown-it'
import anchor from 'markdown-it-anchor'
import hljs from 'highlight.js'
import { load } from 'cheerio'
import { illustrate } from './lib/plates/index.js'
import { makeAssets } from './lib/assets.js'

const markdown = new MarkdownIt({
  html: true,
  highlight(source, language) {
    return hljs.getLanguage(language)
      ? hljs.highlight(source, { language, ignoreIllegals: true }).value : ''
  }
}).use(anchor, {
  slugify: s => s.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu,'').replace(/ /g,'-'),
  tabIndex: false
})

// Reserve image space before decode and keep long essays cheap to open.
const dimensions = new Map()
for(const file of globSync('src/assets/images/**/*.{png,webp,svg}')){
  const {width,height}=await sharp(file).metadata()
  dimensions.set(file.slice(3),{width,height})
}
const image = markdown.renderer.rules.image
markdown.renderer.rules.image = (tokens, index, ...args) => {
  const tag=tokens[index]
  const size=dimensions.get(tag.attrGet('src'))
  if(size){
    tag.attrSet('width', String(size.width))
    tag.attrSet('height', String(size.height))
  }
  tag.attrSet('loading','lazy')
  tag.attrSet('decoding','async')
  return image(tokens,index,...args)
}

function headings(content) {
  const $ = load(content, null, false)
  return $('h2, h3').toArray().filter(h => h.name === 'h2' || $('h2').first().text().startsWith('Part 1:'))
    .map(h => ({ id:h.attribs.id, text:$(h).text(), sub:h.name === 'h3' }))
}
const dates = new Intl.DateTimeFormat('en-GB', { day:'2-digit', month:'short', year:'numeric', timeZone:'UTC' })
export default function(config) {
  const endpoint=process.env.READERS_API_URL || ''
  if(endpoint){
    const url=new URL(endpoint)
    if(url.protocol!=='https:' || url.origin+'/api/readers'!==endpoint)throw new Error('READERS_API_URL must be an HTTPS URL ending in /api/readers')
  }
  config.addGlobalData('readersAPI',endpoint)
  config.setServerOptions({middleware:[readerMiddleware()]})
  config.on('eleventy.after',async ({results})=>{
    const paths=results.filter(item=>item.inputPath.includes('/posts/')).map(item=>item.url).sort()
    await mkdir('.cache',{recursive:true})
    await writeFile('.cache/reader-paths.json',JSON.stringify(paths))
  })
  config.setLibrary('md', markdown)
  config.addLayoutAlias('post','article.njk')
  config.addCollection('writing', c => c.getFilteredByGlob('src/posts/*.md').reverse())
  config.addFilter('prettyDate', date => dates.format(date))
  config.addFilter('iso', date => date.toISOString().slice(0,10))
  config.addFilter('year', date => date.getUTCFullYear())
  config.addFilter('headings', headings)
  config.addFilter('illustrate', illustrate)
  config.addFilter('profileIntro', html => {
    const $ = load(html, null, false)
    const lead = $('p').first().remove()
    return { lead: $.html(lead), rest: $.html() }
  })
  config.addFilter('articleSchema', (page,title,description,site) => JSON.stringify({
    '@context':'https://schema.org', '@type':'BlogPosting',
    headline:title, description, datePublished:page.date, url:site.url+page.url,
    author:{'@type':'Person',name:site.author,url:site.url+'/whoami/'},
    image:site.url+'/media/'+page.fileSlug+'.png'
  }).replaceAll('<','\\u003c'))
  config.addFilter('postFor', (posts, slug) => posts.find(p => p.fileSlug === slug))
  config.addFilter('byYear', posts => Object.entries(Object.groupBy(posts,p => p.date.getUTCFullYear())).reverse())
  config.addFilter('more', (posts, page) => {
    const trail = [
      'the-verification-crisis','three-agents-on-one-devbox','the-agents-joined-the-chat',
      'one-agent-for-the-whole-company','forty-tool-calls-in-one-program','too-good-to-be-true',
      'beliefs-with-receipts','the-ide-is-becoming-a-multiplayer-game',
      'what-happens-when-you-manage-20-ai-agents','i-gave-my-company-a-brain-then-i-tested-it',
      'the-caption-was-right-the-voice-was-wrong','auto-mation'
    ]
    const index = trail.indexOf(page.fileSlug)
    if (index >= 0) return [1,2].map(i => posts.find(p=>p.fileSlug===trail[(index+i)%trail.length]))
    return posts.filter(p => p.url !== page.url).sort((a,b) => Math.abs(a.date-page.date)-Math.abs(b.date-page.date)).slice(0,2)
  })
  config.addFilter('atomBody', html => {
    const $ = load(html, null, false)
    $('a[href], img[src]').each((_,node) => {
      const key = node.name === 'a' ? 'href' : 'src'
      node.attribs[key] = new URL(node.attribs[key], 'https://doksanbir.blog/').href
    })
    return $.html()
  })
  for (const p of ['CNAME','alp/index.html','alp/chat.js','alp/chat.css','alp/experiment.css','alp/experiment.js','alp/older','alp/shots','alp/logos','src/assets','src/robots.txt']) config.addPassthroughCopy(p)
  for (const [pkg,name,suffix] of [
    ['@fontsource-variable','ibm-plex-sans','wght-normal'],
    ['@fontsource-variable','ibm-plex-sans','wght-italic'],
    ['@fontsource','ibm-plex-mono','400-normal']
  ]) {
    const path = `node_modules/${pkg}/${name}`
    config.addPassthroughCopy({[path+'/LICENSE']:'fonts/'+name+'-LICENSE.txt'})
    for (const lang of ['latin','latin-ext']) {
      const file = `${name}-${lang}-${suffix}.woff2`
      config.addPassthroughCopy({[path+'/files/'+file]:'fonts/'+file})
    }
  }
  config.addPassthroughCopy({'node_modules/lenis/dist/lenis.min.js':'alp/lenis.min.js','node_modules/lenis/LICENSE':'alp/lenis-LICENSE.txt'})
  const face='@fontsource-variable/newsreader'
  config.addPassthroughCopy({['node_modules/'+face+'/LICENSE']:'fonts/newsreader-LICENSE.txt'})
  for(const style of ['normal','italic'])for(const subset of ['latin','latin-ext']){
    const name='newsreader-'+subset+'-standard-'+style+'.woff2'
    config.addPassthroughCopy({['node_modules/'+face+'/files/'+name]:'fonts/'+name})
  }
  config.addWatchTarget('lib')
  config.addWatchTarget('scenes')
  config.on('eleventy.after',compileScenes)
  config.on('eleventy.after',makeAssets)
  config.on('eleventy.after',paintings)
  return {dir:{input:'src',output:'_site'},markdownTemplateEngine:false,templateFormats:['md','njk']}
}
