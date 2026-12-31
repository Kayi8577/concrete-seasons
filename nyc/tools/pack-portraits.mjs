// Offline asset import. Give the folder of approved <resident>.png C sheets.
// Files use the same permanent resident IDs as the bilingual story catalog.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
import voices from '../src/voices.json' with {type:'json'}

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../src/portraits')
const [folder,...ids]=process.argv.slice(2)
if(!folder)throw Error('Usage: node tools/pack-portraits.mjs path/to/source-sheets [ids...]')
const moods=['calm','happy','worried','sad','surprised','shy']
const browser=await chromium.launch()
try{
 const page=await browser.newPage()
 for(const id of ids.length?ids:Object.keys(voices)){
  if(!Object.hasOwn(voices,id))throw Error('Unknown resident '+id)
  const source=await readFile(join(folder,id+'.png'))
  const frames=await page.evaluate(async url=>{
   const img=new Image()
   img.src=url
   await img.decode()
   const W=img.naturalWidth,H=img.naturalHeight
   if(Math.abs(W/H-1.5)>.05)throw Error('Expected a 3 by 2 C portrait sheet, got '+W+'x'+H)
   const canvas=document.createElement('canvas')
   canvas.width=W;canvas.height=H
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(img,0,0)
   const data=ctx.getImageData(0,0,W,H).data
   // Find paper gutters near the expected grid. Minimize ink crossed,
   // then prefer the nearest split to the original grid.
   function paper(i){
    return data[i*4+3]===0||data[i*4]>=232&&data[i*4+1]>=227&&data[i*4+2]>=218
   }
   function split(start,end,stride,offset,center){
    let best=Infinity,result=center
    for(let a=Math.round(center-W*.025);a<=center+W*.025;a++){
     let score=Math.abs(a-center)*.01
     for(let b=start;b<end;b+=2)if(!paper(a*stride+b*offset))score++
     if(score<best){result=a;best=score}
    }
    return result
   }
   const canvasOut=document.createElement('canvas')
   canvasOut.width=canvasOut.height=320
   const dst=canvasOut.getContext('2d')
   dst.imageSmoothingQuality='high'
   const ys=[0,split(0,W,W,1,H/2),H],result=[]
   for(let row=0;row<2;row++){
    const y=ys[row],h=ys[row+1]-y
    const xs=[0,split(y,y+h,1,W,W/3),split(y,y+h,1,W,2*W/3),W]
    for(let col=0;col<3;col++){
     const x=xs[col],w=xs[col+1]-x
     const cell=ctx.getImageData(x,y,w,h)
     const rgba=cell.data,stack=new Uint32Array(w*h)
     let count=0
     function visit(i){
      if(!rgba[i*4+3]||!paper(x+i%w+(y+Math.floor(i/w))*W))return
      rgba[i*4+3]=0
      stack[count++]=i
     }
     for(let i=0;i<w;i++){visit(i);visit(i+w*(h-1))}
     for(let i=0;i<h;i++){visit(w*i);visit(w*i+w-1)}
     while(count){
      const i=stack[--count]
      if(i%w)visit(i-1)
      if(i%w<w-1)visit(i+1)
      if(i>=w)visit(i-w)
      if(i<w*(h-1))visit(i+w)
     }
     // Poses can enclose blank paper between an arm and a face, inside a
     // braid or behind a cup. Only key sizeable, neutral white patches.
     // The ivory washes and tiny eye highlights belong to the painting.
     const tested=new Uint8Array(w*h)
     function blank(i){
      const p=i*4
      if(!rgba[p+3]||tested[i])return
      tested[i]=1
      if(rgba[p]>=240&&rgba[p+1]>=239&&rgba[p+2]>=237)stack[count++]=i
     }
     for(let seed=0;seed<w*h;seed++){
      count=0
      blank(seed)
      if(!count)continue
      let white=0
      for(let j=0;j<count;j++){
       const i=stack[j],p=i*4
       if(Math.min(rgba[p],rgba[p+1],rgba[p+2])>=249)white++
       if(i%w)blank(i-1)
       if(i%w<w-1)blank(i+1)
       if(i>=w)blank(i-w)
       if(i<w*(h-1))blank(i+w)
      }
      if(count>w*h*.0006&&white>count*.68){
       for(let j=0;j<count;j++)rgba[stack[j]*4+3]=0
      }
     }
     count=0
     // Paper grain and stray pixels from adjacent cells are not part of
     // the silhouette. Keep separate props too, such as Lucia's airborne dough.
     const keep=new Set(),seen=new Uint8Array(w*h)
     let main=0,largest=0,tag=0
     const component=new Uint32Array(w*h)
     function connect(i){
      if(!rgba[i*4+3]||seen[i])return
      seen[i]=1;component[i]=tag;stack[count++]=i
     }
     for(let i=0;i<w*h;i++){
      if(!rgba[i*4+3]||seen[i])continue
      tag++
      let area=0,clipped=false
      connect(i)
      while(count){
       const j=stack[--count]
       area++
       if(j%w===0||j%w===w-1||j<w||j>=w*(h-1))clipped=true
       if(j%w)connect(j-1)
       if(j%w<w-1)connect(j+1)
       if(j>=w)connect(j-w)
       if(j<w*(h-1))connect(j+w)
      }
      if(!clipped&&area>w*h*.0015)keep.add(tag)
      if(area>largest){largest=area;main=tag}
     }
     if(largest<w*h*.23||largest>w*h*.91)throw Error('Check silhouette at '+row+','+col)
     let left=w,right=0,top=h,bottom=0
     for(let i=0;i<w*h;i++){
      if(component[i]!==main&&!keep.has(component[i])){rgba[i*4+3]=0;continue}
      const px=i%w,py=Math.floor(i/w)
      left=Math.min(left,px);right=Math.max(right,px)
      top=Math.min(top,py);bottom=Math.max(bottom,py)
     }
     ctx.putImageData(cell,x,y)
     const width=right+1-left,height=bottom+1-top
     const scale=304/Math.max(width,height)
     dst.clearRect(0,0,320,320)
     dst.drawImage(canvas,x+left,y+top,width,height,(320-width*scale)/2,312-height*scale,width*scale,height*scale)
     result.push(canvasOut.toDataURL('image/png').split(',')[1])
    }
   }
   return result
  },'data:image/png;base64,'+source.toString('base64'))
  await mkdir(join(root,id),{recursive:true})
  for(const [i,encoded] of frames.entries()){
   const data=execFileSync('cwebp',['-quiet','-q','92','-m','5','-alpha_q','100','-o','-','--','-'],{input:Buffer.from(encoded,'base64')})
   if(data.length<4000)throw Error('Check '+id+' '+moods[i])
   await writeFile(join(root,id,moods[i]+'.webp'),data)
  }
  console.log(id)
 }
}finally{await browser.close()}
