import {openSync} from 'fontkit'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import sharp from 'sharp'
const mark='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#24241e"/><path d="M5 6h5l4 8 4-8h5l-7 12v8h-5v-8z" fill="#f8f6ef"/><path d="M21 21h5v5h-5z" fill="#e3491e"/></svg>'
import {load} from 'cheerio'
const dir='_site/media'
// Render local font outlines so CI and personal machines use the same type.
const sans=openSync('node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2')
const heading=openSync('node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-normal.woff2').getVariation({wght:440,opsz:52})
const mono=openSync('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')
function outline(font,text,x,y,px,width) {
  const {glyphs,positions,advanceWidth}=font.layout(text)
  const scale=Math.min(px/font.unitsPerEm,width/advanceWidth)
  let cursor=0
  const paths=glyphs.map((glyph,i)=>{
    const {xOffset,yOffset,xAdvance}=positions[i]
    const path=`<path transform="translate(${cursor+xOffset} ${yOffset})" d="${glyph.path.toSVG()}"/>`
    cursor+=xAdvance
    return path
  })
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}
function social(title,hasObject) {
  const rows=['']
  for(const word of title.split(' ')) {
    const candidate=(rows.at(-1)+' '+word).trim()
    if(rows.at(-1) && heading.layout(candidate).advanceWidth*60/heading.unitsPerEm>680)rows.push(word)
    else rows[rows.length-1]=candidate
  }
  const size=Math.min(64,310/rows.length)
  const lines=rows.map((s,i)=>outline(heading,s,70,318+(i-(rows.length-1)/2)*size*1.14,size,680)).join('')
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#f8f6ef"/>
    <g fill="#24241e">${lines}${outline(sans,'Yalçın Doksanbir',70,551,32,680)}</g>
    <g fill="#b63815">${outline(mono,'doksanbir.blog',70,85,26,680)}</g>
    <g transform="translate(818 205) scale(6)">${hasObject?'':mark.replace('viewBox','width="32" height="32" viewBox')}</g>
  </svg>`)
}
export async function makeAssets({results}){
  await mkdir(dir,{recursive:true})
  await writeFile('_site/favicon.svg',mark)
  await sharp('src/assets/workstation.webp').resize(720).webp({quality:84}).toFile('_site/assets/desk-720.webp')
  const covers = new Map([['alp','Alp']])
  const objects = JSON.parse(await readFile('src/_data/models.json','utf8'))
  for (const item of results.filter(i=>i.outputPath.endsWith('.html'))) {
    const $=load(item.content ?? await readFile(item.outputPath,'utf8'))
    const cover=$('meta[property="og:image"]').attr('content')
    if (cover && item.url!='/404.html') covers.set(cover.split('/').pop().slice(0,-4),$('meta[property="og:title"]').attr('content'))
  }
  for (const [slug,title] of covers) {
    const image=objects[slug]? 'models/'+objects[slug][0] : slug==='home'?'workstation':null
    const cover=sharp(social(title,!!image))
    if(image){
      const input=await sharp('src/assets/'+image+'.webp').resize({width:405}).png().toBuffer()
      cover.composite([{input,left:768,top:171,blend:'darken'}])
    }
    await cover.png({palette:true}).toFile(`${dir}/${slug}.png`)
  }
}

