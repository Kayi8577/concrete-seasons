// Real WebKit check of first launch, appearance, first meeting, reload and migration.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {newCity} from '../src/atlas.js'

const root=resolve('..')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'}
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname.replace(/^\/concrete-seasons\//,'')
  const file=resolve(root,path)
  if(!file.startsWith(root+'/')||!types[extname(file)])throw Error('bad path')
  const body=await readFile(file)
  res.writeHead(200,{'content-type':types[extname(file)]});res.end(body)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await webkit.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(`http://127.0.0.1:${server.address().port}/concrete-seasons/nyc/qa/output/dev.html`)
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 await page.locator('#card[data-dialog="intro"]').waitFor()
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('#starterName').fill('小夏')
 await page.locator('[data-do="intro:name"]').click()
 await page.locator('[data-do="intro:skin:2"]').click()
 await page.locator('[data-do="intro:hair:1"]').click()
 await page.locator('[data-do="intro:coat:2"]').click()
 assert.deepEqual(await page.evaluate(()=>Q.state().ny.intro.appearance),{skin:0,hair:0,coat:0})
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('[data-do="intro:season:2"]').click()
 await page.locator('#birthdayDay').selectOption('17')
 await page.locator('[data-do="intro:birthday"]').click()
 await page.locator('[data-do="intro:pet:dog"]').click()
 await page.locator('#petName').fill('豆豆')
 await page.locator('[data-do="intro:petNext"]').click()
 await page.locator('[data-do="intro:motive:family"]').click()
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('[data-do="intro:finish"]').click()
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.done),true)
 assert.deepEqual(await page.evaluate(()=>Q.state().ny.intro.appearance),{skin:2,hair:1,coat:2})
 assert.deepEqual(await page.evaluate(()=>Q.state().ny.intro.birthday),{season:2,day:17})
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.pet.name),'豆豆')
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.name),'小夏')
 const id=await page.evaluate(()=>Q.engine.targets.find(t=>t.type==='npc'&&t.id!=='cat')?.id)
 assert.ok(id,'a resident should be present on the first morning')
 await page.evaluate(id=>Q.town.visit(id),id)
 assert.match(await page.locator('#card').innerText(),/第一次見面/)
 await page.locator(`[data-do="ny:meetFirst:${id}"]`).first().click()
 assert.equal(await page.evaluate(id=>Q.state().ny.intro.met.includes(id),id),true)
 await page.locator('#card .exit').click()
 await page.locator('#tr [data-do="companion"]').click()
 await page.locator('[data-do="carePet"]').click()
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.pet.bond),1)
 assert.equal(await page.locator('[data-do="carePet"]').isDisabled(),true)
 await page.locator('#card .exit').click()
 await page.locator('#tr [data-do="menu"]').click()
 await page.locator('[data-do="reintro"]').click()
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('#starterName').fill('阿夏')
 await page.locator('[data-do="intro:name"]').click()
 await page.locator('[data-do="intro:skin:1"]').click()
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('[data-do="intro:birthday"]').click()
 await page.locator('[data-do="intro:petNext"]').click()
 await page.locator('[data-do="intro:motive:sound"]').click()
 await page.locator('[data-do="intro:next"]').click()
 await page.locator('[data-do="intro:finish"]').click()
 assert.equal(await page.evaluate(id=>Q.state().ny.intro.met.includes(id),id),true)
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.name),'阿夏')
 await page.reload()
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 assert.equal(await page.locator('#card[data-dialog="intro"]').count(),0)
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.appearance.skin),1)
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.pet.bond),1)
 await page.evaluate(()=>{
  const key='concreteSeasons.rooftopRadio.v1'
  const save=JSON.parse(localStorage.getItem(key))
  delete save.ny.intro
  save.ny.records=['island']
  localStorage.setItem(key,JSON.stringify(save))
 })
 await page.reload()
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 await page.locator('#card[data-dialog="intro"]').waitFor()
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.done),true)
 assert.equal(await page.evaluate(()=>Q.state().ny.intro.details),false)
 await page.locator('[data-do="intro:cancel"]').click()
 await page.evaluate(city=>{
  const key='concreteSeasons.rooftopRadio.v1'
  const save=JSON.parse(localStorage.getItem(key))
  save.ny=city
  localStorage.setItem(key,JSON.stringify(save))
 },(()=>{const city=newCity();delete city.intro;return city})())
 await page.reload()
 await page.locator('#card[data-dialog="intro"]').waitFor()
 assert.deepEqual(errors,[])
 console.log('WebKit iPhone first launch, first meeting, character edit and old save migration: OK')
}finally{await browser.close();server.close()}
