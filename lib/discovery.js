import {readFile, writeFile} from 'node:fs/promises'
import {load} from 'cheerio'
import TurndownService from 'turndown'
import {tables} from 'turndown-plugin-gfm'
import {outputDir} from './publication.js'

const converter = new TurndownService({headingStyle:'atx', codeBlockStyle:'fenced', bulletListMarker:'-'})
converter.use(tables)
// Preserve canonical anchors. A literal "##" in a code example is not a section.
converter.addRule('section', {
  filter:'h2',
  replacement:(title,node)=>'\n\n<!-- section: '+node.getAttribute('id')+' -->\n## '+title+'\n\n'
})

// Convert the same semantic HTML people read, including tables and figure
// captions. Never copy unpublished source files or front matter to the site.
function markdown($, article) {
  const prose = $('.prose')
  prose.find('script, style, svg, canvas, button, [hidden], a[id]:empty').remove()
  prose.find('caption').each((_,caption)=>{
    $(caption).closest('table').before($('<p>').text($(caption).text()))
    $(caption).remove()
  })
  prose.find('figcaption').each((_,caption)=>$(caption).replaceWith($('<p>').text($(caption).text())))
  for (const el of prose.find('a[href], img[src]').toArray()) {
    const attr = el.name==='a' ? 'href' : 'src'
    $(el).attr(attr, new URL(el.attribs[attr],article.url).href)
  }
  return [
    '# '+article.title,
    article.author+' · '+article.date+' · [Original article]('+article.url+')',
    '> '+article.description,
    converter.turndown(prose.html())
  ].join('\n\n')+'\n'
}

export async function discovery({results}) {
  const posts = []
  const questions = JSON.parse(await readFile('src/_data/questions.json','utf8'))
  for (const item of results) {
    if (!item.inputPath?.includes('src/posts/') || !item.outputPath?.endsWith('.html')) continue
    const $ = load(item.content ?? await readFile(item.outputPath,'utf8'))
    const meta = JSON.parse($('script[type="application/ld+json"]').text())
    const slug = item.url.slice(1,-5)
    const post = {
      slug, questions:questions[slug] ?? [],
      title:meta.headline, url:meta.url, markdown:meta.url.replace(/\.html$/,'.md'),
      author:meta.author.name, date:meta.datePublished.slice(0,10), description:meta.description,
      sections:$('.prose h2[id]').map((_,el)=>({id:el.attribs.id,title:$(el).text()})).get()
    }
    await writeFile(outputDir+'/'+slug+'.md',markdown($,post))
    posts.push(post)
  }
  posts.sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug))
  const site = JSON.parse(await readFile('src/_data/site.json','utf8'))
  const lines = [
    '# '+site.title,
    '',
    '> '+site.description,
    '',
    'Each article includes the author, date and original HTML address. Cite the original article and keep the scope of each measurement with its result.',
    '',
    '## Site',
    '',
    '- [About '+site.author+']('+site.url+'/whoami/)',
    '- [Engineering questions and sources]('+site.url+'/questions/)',
    '- [Writing archive]('+site.url+'/archive)',
    '- [Atom feed]('+site.url+'/feed.xml)',
    '- [Article index with section IDs]('+site.url+'/articles.json)',
    '',
    '## Articles',
    '',
    ...posts.map(p=>'- ['+p.title.replace(/([\[\]])/g,'\\$1')+']('+p.markdown+'): '+p.date+' — '+p.description.replace(/\s+/g,' '))
  ]
  const index = lines.join('\n')+'\n'
  await Promise.all([
    writeFile(outputDir+'/llms.txt',index),
    writeFile(outputDir+'/llms.md',index),
    writeFile(outputDir+'/articles.json',JSON.stringify(posts)+'\n')
  ])
}
