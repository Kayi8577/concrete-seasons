// Exercise the shipping files with a real browser and service worker.
// Run from nyc/ via node qa/bridge.mjs. All saves live in a new test profile.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve,extname,sep} from 'node:path'

const sourceRoot=fileURLToPath(new URL('../../',import.meta.url))
const root=process.argv[2]||sourceRoot
const output=resolve(sourceRoot,'nyc/qa/output')
await mkdir(output,{recursive:true})
let stallLaunch=false
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'}
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname.replace(/^\/concrete-seasons\//,'')
  const file=resolve(root,path.endsWith('/')?path+'index.html':path||'index.html')
  if(!file.startsWith(root)||file.includes(sep+'.git')||!types[extname(file)])throw Error()
  if(stallLaunch&&(file===resolve(root,'index.html')||file===resolve(root,'nyc/index.html')))await new Promise(resolve=>setTimeout(resolve,5000))
  const body=await readFile(file)
  res.writeHead(200,{'content-type':types[extname(file)]});res.end(body)
 }catch{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/concrete-seasons/'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=metal']})
const errors=[]
const slot='concreteSeasons_slot0',solo='concreteSeasons.rooftopRadio.v1'
function listen(p){
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)})
 p.on('console',m=>{if(m.type()==='error')console.error('console',m.text().slice(0,245))})
}
const farm=(p,key=slot)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
const shot=(p,name)=>p.screenshot({path:resolve(output,'bridge-'+name+'.jpg'),quality:90})
async function finishIntro(f){
 if(!await f.locator('#card[data-dialog="intro"]').count())return
 await f.locator('[data-do="intro:next"]').click()
 await f.locator('#starterName').fill('Harper')
 await f.locator('[data-do="intro:look:1"]').click()
 await f.locator('[data-do="intro:name"]').click()
 await f.locator('[data-do="intro:motive:sound"]').click()
 await f.locator('[data-do="intro:next"]').click()
 await f.locator('[data-do="intro:finish"]').click()
}
async function city(p,fromFarm=false){
 if(fromFarm)await p.locator('#btn-menu').click()
 await p.locator(fromFarm?'#menu-city':'#city-start').click()
 await p.locator('#city-window[open]').waitFor()
 const f=p.frameLocator('#city-window iframe')
 await f.locator('#load[hidden]').waitFor({state:'attached'})
 await p.locator('#city-loading[hidden]').waitFor({state:'attached'})
 await finishIntro(f)
 return f
}
async function leave(p,f,viaMenu=false){
 if(viaMenu)await f.locator('#tr [data-do=menu]').click()
 await f.locator((viaMenu?'#card':'#tr')+' [data-do=exitCity]').click()
 await p.locator('#city-window').waitFor({state:'hidden'})
}
async function record(f){
 await f.locator('#bar [data-do="ny:capture"]').click()
 await f.locator('#card .exit').click()
}
async function meet(p){
 for(let i=0;i<10 && await p.locator('#dialogue').isVisible();i++)await p.locator('#dlg-text').click()
}
try {
 const ctx=await browser.newContext({viewport:{width:1240,height:826}})
 const p=await ctx.newPage();listen(p)
 await p.goto(url)
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 assert(await p.evaluate(async()=>!!await caches.match('./nyc/index.html')))
 await p.locator('#offline-status[data-ready="true"]').waitFor()
 await shot(p,'title')
 // Create an unlinked trip then start a classic farm using only the controls.
 let f=await city(p)
 await record(f);await leave(p,f)
 assert.deepEqual((await farm(p,solo)).ny.records,['island'])
 assert.equal(await farm(p),null)
 console.log('Solo round-trip OK')
 await p.locator('.slot-card').first().click()
 await p.locator('#cc-name').fill('Harper')
 await p.locator('#cc-start').click();await meet(p)
 const old=await farm(p)
 assert.equal(old.player.money,400)
 await p.locator('#btn-menu').click()
 await p.locator('#menu-mainmenu').click()
 await p.locator('#screen-menu.active').waitFor()
 // v40 uses this shape, with no embedded 3D data.
 delete old.newYork
 old.flags.firstHarvest=true;old.time.seasonIndex=2;old.time.day=16
 old.player.money=813;old.farm.plots={};old.inv.radish_seed=19
 await p.evaluate(({slot,old})=>localStorage.setItem(slot,JSON.stringify(old)),{slot,old})
 await p.reload();await p.locator('#city-profile').selectOption('0')
 await shot(p,'linked-title')
 f=await city(p)
 assert.match(await f.locator('#clock').innerText(),/秋/)
 await record(f)
 await f.locator('#where').click()
 await f.locator('[data-do="select:manhattan"]').first().click()
 await f.locator('[data-do="ny:depart:manhattan:tram"]').click()
 await f.locator('#trip [data-do="ny:skip"]').click()
 await f.locator('#where strong').filter({hasText:'曼哈頓東城'}).waitFor()
 await record(f)
 await leave(p,f,true)
 const first=await farm(p)
 assert.equal(first.player.money,843)
 assert.deepEqual(first.newYork.ny.records,['island','manhattan'])
 assert.equal(first.newYork.bag.tomato,1)
 assert.deepEqual(first.newYork.ny.visited,['island','manhattan'])
 assert.equal(first.inv.radish_seed,19)
 assert.equal(first.newYork.ny.here,'manhattan')
 assert.equal(first.discoveries.filter(d=>d.id.startsWith('radio-')).length,2)
 assert.equal((await farm(p,slot+'_bak')).newYork.ny.records.length,1)
 assert.deepEqual((await farm(p,solo)).ny.records,['island'])
 console.log('Old save, round-trip, ride, rewards and rolling backup OK')
 await p.locator('.slot-card').first().click();await meet(p)
 await p.locator('#btn-menu').click()
 await shot(p,'farm-menu')
 await p.locator('#panel-menu .panel-close').click()
 f=await city(p,true)
 const before=await p.evaluate(()=>CS.game.state().time.minutes)
 await record(f)
 await p.waitForTimeout(830)
 assert.equal(await p.evaluate(()=>CS.game.state().time.minutes),before)
 await leave(p,f)
 assert.equal((await farm(p)).player.money,843)
 assert.match(await p.locator('#hud-money').textContent(),/843/)
 assert.equal(await p.evaluate(()=>CS.game.state().newYork.ny.here),'manhattan')
 console.log('Paused farm, in-game resume, no replay credit OK')
 // Export and restore into slot 2. Changing that copy must not change slot 1.
 await p.locator('#btn-menu').click()
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#menu-export').click()])
 const bytes=await readFile(await download.path())
 assert.deepEqual(JSON.parse(bytes).newYork,first.newYork)
 await p.locator('#menu-mainmenu').click()
 await p.locator('#screen-menu.active').waitFor()
 await p.locator('#import-file').setInputFiles({name:'return.json',mimeType:'application/json',buffer:bytes})
 await p.locator('#city-profile option[value="1"]').waitFor({state:'attached'})
 await p.locator('#city-profile').selectOption('1')
 f=await city(p)
 await f.locator('#tr [data-do=menu]').click()
 await f.locator('[data-do=reset]').click()
 await f.locator('[data-do=erase]').click()
 await finishIntro(f)
 await record(f)
 await leave(p,f)
 assert.equal((await farm(p,'concreteSeasons_slot1')).player.money,843)
 assert.deepEqual((await farm(p,'concreteSeasons_slot1')).newYork.ny.records,['island'])
 assert.deepEqual((await farm(p)).newYork.ny.records,['island','manhattan'])
 console.log('Farm JSON export, slot isolation, city reset receipt retention OK')
 f=await city(p)
 await f.locator('#bar [data-do="ny:home"]').click()
 await f.locator('#goal').click()
 await f.locator('#goal').filter({hasText:'米娜'}).click()
 await f.locator('#card [data-do=deliver]').click()
 await f.locator('#card [data-do=goal]').click()
 await f.locator('#card [data-do=broadcast]').click()
 await f.locator('#card [data-do="replay:0"]').waitFor()
 await shot(p,'broadcast')
 await f.locator('#card .exit').click()
 await leave(p,f)
 const second=await farm(p,'concreteSeasons_slot1')
 assert.equal(second.player.money,873)
 assert.equal(second.newYork.tracks.length,1)
 assert.ok(second.discoveries.some(d=>d.id==='radio-show-0'))
 console.log('First show, $30 seasonal credit and postcard OK')
 await p.locator('#import-file').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))})
 await p.locator('#city-profile option[value="2"]').waitFor({state:'attached'})
 await p.locator('#city-profile').selectOption('2')
 await p.locator('#city-copy-input').check()
 f=await city(p)
 await leave(p,f)
 const copy=await farm(p,'concreteSeasons_slot2')
 assert.equal(copy.player.money,828)
 assert.deepEqual(copy.newYork.ny.records,['island'])
 assert.deepEqual((await farm(p,solo)).ny.records,['island'])
 console.log('Optional solo trip copy into a third farm OK')
 // Four nights outside the city should deliver a letter and a missed call once.
 const linkedKey='concreteSeasons_slot2'
 copy.newYork.ny.visits={ricook:{nights:0,choice:1}}
 copy.time.day+=4
 await p.evaluate(({linkedKey,copy})=>localStorage.setItem(linkedKey,JSON.stringify(copy)),{linkedKey,copy})
 await p.reload()
 for(let i=0;i<2;i++){
  await p.locator('#city-profile').selectOption('2')
  f=await city(p)
  await f.locator('#people').click()
  await f.locator('[data-do="ny:mail"]').click()
  await f.locator('[data-do="ny:mailFrom:ricook"]').click()
  assert.match(await f.locator('#card').innerText(),/未接來電/)
  await f.locator('#card .exit').click()
  await leave(p,f)
  const now=(await farm(p,linkedKey)).newYork.ny
  assert.equal(now.cityDay,copy.newYork.ny.cityDay+4)
  assert.equal(now.correspondence.ricook.departed,copy.newYork.ny.cityDay)
 }
 console.log('Linked farm advances correspondence only once')
 await p.evaluate(k=>localStorage.setItem(k,'broken json'),slot)
 await p.reload()
 assert.ok((await farm(p)).newYork.ny.records.length)
 await ctx.setOffline(true)
 await p.reload()
 await p.locator('#city-profile').selectOption('0')
 f=await city(p)
 await f.locator('#where strong').waitFor()
 await shot(p,'offline')
 await leave(p,f)
 assert.ok(await p.locator('#city-start').isVisible())
 console.log('Corrupt-save restoration and offline PWA OK')
 await ctx.close()
 // A weak connection can leave fetches hanging without reporting "offline".
 // A warm install must still launch both games from local assets immediately.
 const signal=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const sp=await signal.newPage();listen(sp)
 await sp.goto(url)
 await sp.locator('#offline-status[data-ready="true"]').waitFor()
 stallLaunch=true
 const rootStart=Date.now()
 await sp.reload()
 await sp.locator('#offline-status[data-ready="true"]').waitFor()
 assert(Date.now()-rootStart<4500,'weak signal delayed cached title screen')
 const cityStart=Date.now()
 await city(sp)
 assert(Date.now()-cityStart<4500,'weak signal delayed cached New York chapter')
 stallLaunch=false
 await signal.close()
 console.log('Warm install starts from cache during a stalled connection OK')
 const direct=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const dp=await direct.newPage();listen(dp)
 await dp.goto(url+'nyc/')
 await dp.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await dp.waitForFunction(()=>document.querySelector('#install-status')?.dataset.ready==='true')
 assert.equal(await dp.evaluate(async()=> (await (await fetch('manifest.webmanifest')).json()).start_url),'./index.html')
 assert(await dp.evaluate(async()=>!!await caches.match(new URL('nyc/nyc-icon.png',new URL('..',location.href)).href)))
 assert(await dp.evaluate(async()=>!!await caches.match(new URL('index.html',location.href).href)))
 await direct.setOffline(true)
 await dp.reload()
 await dp.locator('#load[hidden]').waitFor({state:'attached'})
 await direct.close()
 console.log('Direct New York link installs and reopens offline OK')
 for(const width of [390,320]){
  const mobile=await browser.newContext({viewport:{width,height:width===390?844:640},hasTouch:true,isMobile:true})
  const m=await mobile.newPage();listen(m)
  await m.goto(width===390?url:pathToFileURL(resolve(root,'index.html')).href)
  assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'title fits '+width+'px')
  await shot(m,'title-'+width)
  const v=await city(m)
  await m.waitForTimeout(400);await shot(m,'trip-'+width)
  await record(v);await leave(m,v,true)
  assert.deepEqual((await farm(m,solo)).ny.records,['island'])
  await m.goto(pathToFileURL(resolve(root,'nyc/index.html')).href)
  await m.locator('#load[hidden]').waitFor({state:'attached'})
  assert.equal(await m.locator('.cityBack').count(),0)
  await mobile.close()
  console.log('Mobile',width,'and standalone file OK')
 }
 const safari=await webkit.launch()
 try{
  const ios=await safari.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const ip=await ios.newPage();listen(ip)
  await ip.goto(url)
  await ip.locator('#offline-status[data-ready="true"]').waitFor({timeout:30000})
  if(await ip.locator('#offline-keep').isVisible()){
   await ip.locator('#offline-keep').tap()
   assert.match(await ip.locator('#offline-storage').innerText(),/持久儲存|定期匯出/)
  }
  await ios.setOffline(true)
  await ip.reload()
  await ip.locator('#offline-status[data-ready="true"]').waitFor()
  const ic=await city(ip)
  await ic.locator('#where strong').waitFor()
  await ios.close()
  console.log('WebKit phone-sized offline Home Screen path OK')
  const directIos=await safari.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const directPage=await directIos.newPage();listen(directPage)
  await directPage.goto(url+'nyc/')
  await directPage.waitForFunction(()=>document.querySelector('#install-status')?.dataset.ready==='true',{timeout:30000})
  await directPage.screenshot({path:resolve(output,'bridge-direct-nyc.jpg'),quality:90})
  await directIos.setOffline(true)
  await directPage.reload()
  await directPage.locator('#load[hidden]').waitFor({state:'attached'})
  assert.match(await directPage.locator('#where').innerText(),/羅斯福島/)
  await directIos.close()
  console.log('WebKit direct New York Home Screen path OK')
 }finally{await safari.close()}
 assert.deepEqual(errors,[])
} finally {await browser.close();server.close()}
