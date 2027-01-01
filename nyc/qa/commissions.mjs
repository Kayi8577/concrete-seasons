// iPhone-sized WebKit exercise of a resident request through the shipping UI.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import {fresh} from '../src/story.js'
import {stamp,ensureCity} from '../src/atlas.js'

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
 saved.ny.cityDay=4
 saved.ny.intro={...saved.ny.intro,done:true,details:true,name:'Ada',motive:'sound',met:['riseller','rivendor']}
 stamp(saved.ny,'riseller');stamp(saved.ny,'rivendor')
 saved.ny.friends={riseller:3,rivendor:2}
 saved.time=600
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(data=>{if(!localStorage.getItem('concreteSeasons.rooftopRadio.v1'))localStorage.setItem('concreteSeasons.rooftopRadio.v1',data)},JSON.stringify(saved))
 await page.goto(`http://127.0.0.1:${server.address().port}/concrete-seasons/nyc/qa/output/dev.html`)
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 assert.equal(await page.locator('#card[data-dialog="intro"]').count(),0)
 const seek=async id=>{
  await page.evaluate(id=>Q.command('ny:find:'+id),id)
  await page.waitForFunction(id=>Q.engine.targets.some(t=>t.id===id&&t.activity)&&!Q.engine.moving,id,{timeout:20000})
 }
 await seek('riseller')
 await page.evaluate(()=>Q.town.visit('riseller'))
 await page.locator('[data-do="ny:commissionOffer:island"]').click()
 assert.match(await page.locator('#card').innerText(),/雨後的碼頭告示/)
 assert.equal(await page.evaluate(()=>Q.sound.cue),'story/hopeful')
 await page.locator('[data-do="ny:commissionAccept:island"]').click()
 assert.equal(await page.evaluate(()=>Q.state().ny.commissions['ny.commission.island'].status),'accepted')
 await page.locator('[data-do="ny:commissionGo:island"]').click()
 await page.waitForFunction(()=>!Q.engine.moving,null,{timeout:20000})
 await page.evaluate(()=>Q.town.visit('rivendor'))
 await page.locator('[data-do="ny:commissionHelper:island"]').click()
 assert.equal(await page.evaluate(()=>Q.state().ny.commissions['ny.commission.island'].step),1)
 await page.locator('[data-do="ny:commissionGo:island"]').click()
 await page.waitForFunction(()=>!Q.engine.moving,null,{timeout:20000})
 await page.evaluate(()=>Q.town.visit('riseller'))
 await page.locator('[data-do="ny:commissionFinish:island"]').click()
 assert.equal(await page.evaluate(()=>Q.state().ny.commissions['ny.commission.island'].status),'done')
 assert.equal(await page.evaluate(()=>Q.sound.cue),'story/warm')
 await page.reload()
 await page.locator('#load[hidden]').waitFor({state:'attached'})
 assert.equal(await page.evaluate(()=>Q.state().ny.commissions['ny.commission.island'].status),'done')
 assert.deepEqual(errors,[])
 console.log('WebKit iPhone resident offer, helper, report, reward and reload: OK')
}finally{await browser.close();server.close()}
