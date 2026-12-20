import { outputDir } from './publication.js'
import sharp from 'sharp'
import {mkdir, readdir, stat, copyFile, writeFile} from 'node:fs/promises'

// Keep the original paintings in the repository. Publish only responsive WebP files.
export async function paintings() {
  await mkdir('.cache/paint',{recursive:true})
  await mkdir(outputDir+'/alp/paint',{recursive:true})
  const previews=[]
  for (const name of await readdir('alp/img')) {
    if (!name.endsWith('.jpg')) continue
    const source = 'alp/img/'+name
    if(name!=='sierra.jpg'){
      const tiny=await sharp(source).resize(32).webp({quality:47}).toBuffer()
      previews.push(`.art[data-paint="${name.slice(0,-4)}"]{--preview:url(data:image/webp;base64,${tiny.toString('base64')})}`)
    }
    for (const width of (name==='sierra.jpg' ? [800,1800] : [800,1240,1800])) {
      const file = name.slice(0,-4)+'-'+width+'.webp'
      const out = '.cache/paint/'+file
      const cached = await stat(out).catch(()=>null)
      if (!cached || cached.mtimeMs < (await stat(source)).mtimeMs) {
        await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:81}).toFile(out)
      }
      await copyFile(out,outputDir+'/alp/paint/'+file)
    }
  }
  await writeFile(outputDir+'/alp/paint/previews.css',previews.join('\n'))
}
