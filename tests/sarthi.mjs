// Guest journeys for the floating Sarthi and the full assistant.
// Only the separate production check contacts Render.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {preview} from 'vite'

// --live checks availability. --require-gemini also rejects silent guide fallback.
const requireGemini=process.argv.includes('--require-gemini')
const live=process.argv.includes('--live')||requireGemini
const server=live?null:await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const origin=live?'https://darshana-traveler-app.vercel.app':'http://127.0.0.1:5173'
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,channel:process.env.BROWSER_CHANNEL||undefined})
try{
 const page=await browser.newPage({viewport:{width:360,height:740},reducedMotion:'reduce'})
 // Exercise guide failover even on Chrome hosts with Gemini Nano installed.
 if(!live)await page.addInitScript(()=>{
   Object.defineProperty(window,'LanguageModel',{configurable:true,value:{
     availability:()=>new Promise(()=>{})
   }})
 })
 page.setDefaultTimeout(30000)
 const errors=[],requests=[],results=[],sources=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.url().endsWith('/api/ai/chat')&&r.request().method()==='POST')results.push(r.status())})
 await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url())
   if(url.origin===origin)return route.continue()
   if(url.hostname!=='darshana-traveler-backend.onrender.com')return route.abort()
   let json={}
   if(url.pathname==='/api/ai/chat'){
     const payload=req.postDataJSON()
     requests.push(payload)
     if(live)return route.continue()
     if(payload.message==='network failure')return route.abort()
     if(payload.message==='Trip to Tawang')json={text:'Tawang Monastery test reply',source:'gemini'}
     else if(payload.message==='paused'){await new Promise(r=>setTimeout(r,1400));json={text:'stale response'}}
     else return route.fulfill({status:503,json:{message:'Test outage'},headers:{'Access-Control-Allow-Origin':origin}})
   }
   if(url.pathname==='/api/eco/sync')json={points:0,lifetimePoints:0,streak:0,activities:[],redeemedRewards:[]}
   return route.fulfill({json,headers:{'Access-Control-Allow-Origin':origin}})
 })
 const log=page.getByRole('log',{name:'Sarthi messages'})
 async function ask(input,text,pattern){
   const n=await log.locator(':scope > div').count()
   const response=live?page.waitForResponse(r=>r.url().endsWith('/api/ai/chat')&&r.request().method()==='POST'):null
   await input.fill(text)
   await input.press('Enter')
   if(response){
     const data=await (await response).json()
     sources.push(data.source)
     assert.ok(data.text?.trim())
   }
   try{await log.getByText(pattern).last().waitFor()}
   catch(error){
     console.error('Test chat',JSON.stringify({sent:requests.length,results,errors,visible:(await log.innerText()).slice(-550)}))
     throw error
   }
   await page.getByText('Sarthi is thinking...').first().waitFor({state:'hidden'})
   assert.ok(await log.locator(':scope > div').count()>n)
 }
 await page.goto(origin+'/#/',{waitUntil:'domcontentloaded',timeout:60000})
 await page.waitForFunction(()=>document.querySelector('main')?.innerText.trim().length>30)
 await page.getByRole('button',{name:'Open Sarthi AI Assistant'}).click()
 const widget=page.getByPlaceholder('Ask Sarthi about routes, food, safety...')
 await widget.waitFor()
 const box=await widget.boundingBox()
 assert.ok(box.x>=0&&box.x+box.width<=360)
 await ask(widget,'Plan two days in Lucknow',/Imambara|Residency|Rumi Darwaza/i)
 await ask(widget,'aur khana?',/kebab|kabab|chaat|kulfi/i)
 assert.equal(requests[1].lang,'hinglish')
 assert.deepEqual(requests[1].history.map(x=>x.role),['user','model'])
 if(!live){
   await widget.fill('paused')
   await widget.press('Enter')
   await page.getByText('Sarthi is thinking...').first().waitFor()
   await page.getByTitle('Reset conversation').click()
   await page.waitForTimeout(1600)
   assert.doesNotMatch(await log.innerText(),/stale response|paused/)
   await page.getByText('Famous Indian Street Food',{exact:false}).first().click()
   await log.getByText(/vada pav/i).first().waitFor()
 }
 console.log('Mobile widget, language and conversation passed')
 await page.setViewportSize({width:1280,height:840})
 await page.goto(origin+'/#/assistant',{waitUntil:'domcontentloaded'})
 const full=page.getByPlaceholder('Ask Sarthi about routes, monuments, culture, safety...')
 await full.waitFor()
 await ask(full,'Mumbai to Pune distance',/1[456][0-9]\s*(km|kilomet(er|re)s?)/i)
 await ask(full,'जयपुर में 2 दिन',/दिन 2|दूसरे दिन|हवा महल|आमेर/)
 assert.equal(requests.at(-1).lang,'hi')
 if(!live){
   await ask(full,'Trip to Tawang',/Tawang Monastery test reply/)
   await ask(full,'Emergency number in India',/112/)
 }else{
   assert.equal(requests.length,4)
   assert.deepEqual(results,[200,200,200,200])
   console.log('Live chat providers',sources)
   if(requireGemini)assert.deepEqual(sources,Array(4).fill('gemini'))
 }
 assert.deepEqual(errors,[])
 console.log('Full assistant and Hindi passed',live?results:'outage and provider fixtures')
}finally{
 await browser.close()
 if(server)await new Promise(resolve=>server.httpServer.close(resolve))
}
