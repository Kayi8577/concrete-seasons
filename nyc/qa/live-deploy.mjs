// Run after GitHub Pages reports the release commit as built.
import assert from 'node:assert/strict'
import {webkit} from 'playwright'

const url=process.argv[2]||'https://kayi8577.github.io/concrete-seasons/'
const browser=await webkit.launch()
try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const page=await context.newPage()
 page.setDefaultTimeout(45000)
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.locator('#offline-status[data-ready="true"]').waitFor()
 assert(await page.evaluate(async()=>!!await caches.match(new URL('nyc/index.html',location.href).href)))
 await context.setOffline(true)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.locator('#offline-status[data-ready="true"]').waitFor()
 await page.locator('#city-start').tap()
 await page.locator('#city-window[open]').waitFor()
 await page.frameLocator('#city-window iframe').locator('#load[hidden]').waitFor({state:'attached'})
 assert.deepEqual(errors,[])
 console.log('Live iPhone-sized WebKit: cached title, offline reload, 3D city launch OK')
 await context.close()
}finally{await browser.close()}
