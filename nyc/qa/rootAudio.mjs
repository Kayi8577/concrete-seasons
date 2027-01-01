// The Harbor Point chapter must recover Web Audio after iPhone app suspension.
import {webkit} from 'playwright'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'

const root=resolve('..')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'}
const server=createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://localhost').pathname.replace(/^\/concrete-seasons\//,'')||'index.html'
  const file=resolve(root,name)
  if(!file.startsWith(root+'/')||!types[extname(file)])throw Error('bad path')
  const body=await readFile(file)
  res.writeHead(200,{'content-type':types[extname(file)]});res.end(body)
 }catch{res.writeHead(404);res.end()}
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const browser=await webkit.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.addInitScript(()=>{
  const Native=window.AudioContext||window.webkitAudioContext
  window.AudioContext=function(...args){
   const ctx=new Native(...args)
   window.__rootAudioContext=ctx
   return ctx
  }
 })
 await page.goto(`http://127.0.0.1:${server.address().port}/concrete-seasons/`)
 await page.locator('.slot-card').first().tap()
 await page.waitForFunction(()=>window.__rootAudioContext?.state==='running')
 await page.evaluate(()=>window.__rootAudioContext.suspend())
 assert.equal(await page.evaluate(()=>window.__rootAudioContext.state),'suspended')
 await page.locator('#cc-name').tap()
 await page.waitForFunction(()=>window.__rootAudioContext.state==='running')
 assert.deepEqual(errors,[])
 console.log('WebKit iPhone Harbor Point audio starts and resumes after suspension: OK')
}finally{await browser.close();server.close()}
