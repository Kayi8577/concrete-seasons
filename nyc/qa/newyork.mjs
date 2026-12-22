// Full production flow using only game controls and the on-disk save.
import {chromium,webkit} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {places,sounds} from '../src/atlas.js'
const mode=process.argv[2]||'desktop'
const mobile=mode!=='desktop',safari=mode==='webkit'
const browser=await (safari?webkit:chromium).launch(safari?{}:{args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:860},hasTouch:mobile})
await mkdir('qa/output',{recursive:true})
p.setDefaultTimeout(18000)
const errors=[]
p.on('pageerror',e=>{errors.push(String(e));console.error(e.message)})
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text())}})
const shot=async title=>{await p.waitForTimeout(340);await p.screenshot({path:'qa/output/flow-'+mode+'-'+title+'.jpg',quality:96})}
const click=async selector=>{let loc=p.locator(selector);await (mobile?loc.tap():loc.click())}
const action=(id,root='#card')=>click(root+' [data-do="'+id+'"]')
const close=()=>click('#card .exit')
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('concreteSeasons.rooftopRadio.v1')))
const until=async id=>{await p.waitForFunction(name=>document.querySelector('#where strong')?.innerText===name&&document.querySelector('#trip').hidden,places[id][0]);assert.equal((await save()).ny.here,id)}
const route=async (id,vehicle,skip=true)=>{
 console.log('Riding',vehicle,'to',id)
 await action('ny:depart:'+id+':'+vehicle)
 if(!['walk','home'].includes(vehicle)){
  await p.waitForSelector('#trip')
  if(skip)await action('ny:skip','#trip')
  else{await p.waitForTimeout(2115);await shot(vehicle)}
 }
 await until(id)
}
const map=async(id,vehicle,skip=true)=>{
 await click('#where')
 await action('select:'+id,'.mapPanel')
 if(id==='island'&&vehicle==='ferry')await shot('map')
 await route(id,vehicle,skip)
}
const spot=async id=>{await click('#goal');await action('ny:spot:'+id)}
const collect=async id=>{
 await action('ny:capture','#bar')
 assert((await save()).ny.records.includes(id))
 await close()
}
try{
 await p.goto(pathToFileURL(resolve('index.html')).href)
 await p.waitForFunction(()=>document.getElementById('load').hidden)
 assert.equal(await p.evaluate(()=>typeof window.Q),'undefined')
 await shot('intro')
 await collect('island')
 await action('ny:spot:tram','#notes')
 await route('manhattan','tram',mobile)
 await collect('manhattan')
 await map('island','ferry')
 if(mobile)await action('ny:spot:ferry','#notes')
 else await spot('ferry')
 await p.waitForSelector('#card [data-do="ny:depart:queens:ferry"]')
 await shot('pier')
 await route('queens','ferry',mobile)
 await click('#rest')
 await action('ny:time:1180')
 await collect('queens')
 await p.reload()
 await until('queens')
 assert.equal((await save()).time,1190)
 assert.equal((await save()).ny.records.length,3)
 await shot('queens')
 await spot('seven')
 await route('times','subway')
 await collect('times')
 if(!mobile){
  await map('park','walk');await collect('park')
  await spot('boat')
  await action('ny:event:boat')
  await p.waitForTimeout(1390);await shot('lake')
  await action('ny:skip','#event')
  await map('bronx','metro');await collect('bronx')
  await map('brooklyn','metro');await collect('brooklyn')
  await map('staten','orange',false);await collect('staten')
  await spot('orangeBoat');await route('manhattan','orange')
  await map('times','walk')
 }
 await spot('press')
 await action('ny:file')
 let state=await save()
 assert.equal(state.ny.filed.length,mobile?4:8)
 const expected=['tramRide','ferryRide','sevenRide',...mobile?[]:['metroRide','orangeRide']]
 for(const stamp of expected)assert(state.ny.done.includes(stamp))
 await action('ny:passport','#bar')
 await shot('passport')
 await close()
 await action('ny:home','#bar');await until('roof')
 await click('#goal')
 await p.waitForFunction(()=>document.getElementById('goal').innerText.includes('米娜'))
 await click('#goal')
 await action('deliver');await action('goal')
 await click('#samples summary');await action('sample:island')
 await shot('mix');await action('broadcast')
 await p.waitForSelector('#card [data-do="replay:0"]')
 assert.deepEqual((await save()).tracks[0].notes,sounds.island)
 await close()
 await map('island','tram')
 assert.equal((await save()).ny.visited.length,mobile?5:9)
 assert.deepEqual(errors,[])
 console.log(mode,'OK', (await save()).ny)
}catch(e){
 await shot('error')
 console.error(await p.locator('body').innerText())
 throw e
}finally{await browser.close()}
