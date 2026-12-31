import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const read=file=>readFile(file,'utf8')
const dev=process.argv.includes('--dev')
if(dev)await mkdir('qa/output',{recursive:true})
const {outputFiles:[bundle]}=await build({entryPoints:['src/main.js'],bundle:true,minify:!dev,format:'iife',target:'es2020',write:false,legalComments:'inline',loader:{'.webp':'dataurl'},define:{__QA__:String(dev)}})
const readCSS=await read("src/style.css")
const doc=(await read('src/shell.html')).replace('/*STYLE*/',()=>readCSS).replace('/*APP*/',()=>bundle.text.replace(/[ \t]+$/gm,"").replaceAll('</script', '<\\/script'))
await writeFile(dev?'qa/output/dev.html':'index.html',doc+'\n<!-- '+(await read('node_modules/three/LICENSE'))+' -->\n')
