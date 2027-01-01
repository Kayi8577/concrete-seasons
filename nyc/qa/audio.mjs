// Exercise the actual iPhone sound control and Web Audio wake path in WebKit.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {fresh} from '../src/story.js'
import {ensureCity} from '../src/atlas.js'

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
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const browser=await webkit.launch()
try{
 const saved=fresh()
 ensureCity(saved)
 saved.ny.intro={...saved.ny.intro,done:true,details:true,name:'Ada',motive:'sound',birthday:{season:0,day:7}}
 saved.time=620
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(data=>{if(!localStorage.getItem('concreteSeasons.rooftopRadio.v1'))localStorage.setItem('concreteSeasons.rooftopRadio.v1',data)},JSON.stringify(saved))
 await page.goto(`http://127.0.0.1:${server.address().port}/concrete-seasons/nyc/qa/output/dev.html`)
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 assert.equal(await page.evaluate(()=>Q.sound.enabled),false)
 assert.equal(await page.locator('#frequency').getAttribute('aria-pressed'),'false')
 await page.locator('#frequency').tap()
 await page.waitForFunction(()=>Q.sound.enabled&&Q.sound.ctx?.state==='running')
 await page.evaluate(()=>{Q.state().ny.here='island';Q.refresh()})
 assert.equal(await page.evaluate(()=>Q.sound.cue),'district/island')
 assert.ok(await page.evaluate(()=>Q.sound.cueAudio?.source.buffer.length>100000))
 await page.locator('#frequency').tap()
 assert.equal(await page.evaluate(()=>Q.sound.enabled),false)
 await page.locator('#frequency').tap()
 await page.waitForFunction(()=>Q.sound.enabled&&Q.sound.ctx?.state==='running')
 await page.evaluate(()=>Q.sound.ctx.suspend())
 assert.equal(await page.evaluate(()=>Q.sound.ctx.state),'suspended')
 await page.locator('#where').tap()
 await page.waitForFunction(()=>Q.sound.ctx.state==='running')
 assert.deepEqual(errors,[])
 console.log('WebKit iPhone sound button, district cue, mute and resume: OK')
}finally{await browser.close();server.close()}
