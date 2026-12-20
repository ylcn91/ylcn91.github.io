import { outputDir } from './publication.js'
import {build} from 'esbuild'

export async function compileScenes(){
  await build({
    entryPoints:['scenes/desk.js','scenes/coast.js','scenes/article.js','scenes/valley.js','scenes/typewriter.js'],outdir:outputDir+'/motion',
    bundle:true, loader:{'.glsl':'text'}, minify:true, format:'esm', splitting:true, target:'es2022'
  })
}
