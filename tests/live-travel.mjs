// Opt in only. Uses the real DarShana services and consumes Gemini quota.
// CHROME_BIN=/usr/bin/chromium LANDMARK_JPEG=/path/to/public-taj-mahal.jpg node tests/live-travel.mjs --live
// Set LANDSCAPE_JPEG to a public non-monument JPEG for negative recognition too.
// Use --only=chat,planner,scan,location,travel,voice for a subset. --local tests the
// local production build on port 5173 with the same real backend.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from 'vite'
import {randomUUID} from 'node:crypto'

const live=process.argv.includes('--live')
if(!live&&!process.argv.includes('--local'))throw Error('Select --local or --live. Both use real services.')
const only=process.argv.find(k=>k.startsWith('--only='))?.slice(7).split(',')
const origin=live?'https://darshana-traveler-app.vercel.app':'http://127.0.0.1:5173'
const backend='https://darshana-traveler-backend.onrender.com'
const server=live?null:await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.setDefaultTimeout(60000)
const button=name=>page.getByRole('button',{name,exact:true})
const visit=path=>page.goto(origin+'/#/'+path,{waitUntil:'domcontentloaded'})
const login=page.locator('div.fixed.inset-0').filter({hasText:'Instant Demo Login'}).first()
await page.addLocatorHandler(login,async()=>login.locator('button:has(svg.lucide-x)').first().click())
// All test data comes from the site or its real APIs. Do not contact a payment
// service, make any reservation, or allow unrelated analytics requests.
await page.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin===origin&&req.method()==='GET')return route.continue()
  if(url.origin===backend&&/^\/api\/(ai\/(chat|scan|translate)|planner\/generate|location\/(start|view|refresh|stop)|guides|festivals\/alerts|eco(\/sync|\/leaderboard)?|language\/list)$/.test(url.pathname))return route.continue()
  if(['api.open-meteo.com','geocoding-api.open-meteo.com'].includes(url.hostname)&&req.method()==='GET')return route.continue()
  return route.abort()
})
const getResponse=async(path,action)=>{
  const start=Date.now()
  const [response]=await Promise.all([page.waitForResponse(r=>r.url().split('?')[0]===backend+'/api/'+path&&r.request().method()!=='OPTIONS'),action()])
  const data=await response.json()
  console.log(path,response.status(),data.source||'',Date.now()-start,'ms')
  assert.equal(response.status(),200)
  if(/^(ai\/(chat|scan)|planner)/.test(path))assert.equal(data.source,'gemini')
  return data
}
let ran=0
async function check(name,run){
  if(only&&!only.includes(name))return
  ran++
  console.log('Checking',name)
  try{await page.goto('about:blank');await run();console.log(name,'PASS')}
  catch(error){process.exitCode=1;console.error(name,'FAIL',error.message.replace(/Bearer [^\s]+/g,'[private]').replace(/track\/[a-f0-9]+/g,'track/[private]').slice(0,1300))}
}
try{
  await check('chat',async()=>{
    await visit('home')
    await button('Open Sarthi AI Assistant').click()
    const ask=async(field,text)=>{
      const reply=await getResponse('ai/chat',async()=>{await field.fill(text);await field.press('Enter')})
      const log=page.getByRole('log',{name:'Sarthi messages'})
      const answer=reply.text.replace(/[*#]/g,'').trim().split(/\s+/).find(w=>/^[a-zA-Z]{6,}$/.test(w))
      if(answer)await log.getByText(answer,{exact:false}).last().waitFor({timeout:10000})
      return reply.text
    }
    const widget=page.getByPlaceholder('Ask Sarthi about routes, food, safety...')
    assert.match(await ask(widget,'Name two heritage sites in Lucknow including Bara Imambara, in two sentences.'),/Imambara|Imambada/i)
    assert.match(await ask(widget,'aur wahan ka local khana? 2 dishes batao'),/kabab|kebab|biryani|chaat|kulfi|nihari|jalebi|tunday|malai|चाट|कबाब/i)
    await visit('cities')
    await button('Open Sarthi AI Assistant').waitFor({timeout:12000})
    await visit('assistant')
    const full=page.getByPlaceholder('Ask Sarthi about routes, monuments, culture, safety...')
    const question='जयपुर में हवा महल कहाँ है? हिंदी में एक वाक्य में बताएं।'
    assert.match(await ask(full,question),/[\u0900-\u097F]/)
    await button('Save '+question).click()
    await page.getByRole('link',{name:'Open saved '+question}).click()
    await page.locator('article p').filter({hasText:/[\u0900-\u097F]/}).first().waitFor()
  })
  await check('planner',async()=>{
    const date=new Date(Date.now()+14*86400000).toISOString().slice(0,10)
    const plan=await getResponse('planner/generate',()=>visit('planner?from=Delhi&to=Jaipur&date='+date))
    await page.getByText('Gemini suggestions',{exact:true}).waitFor()
    assert.equal(plan.hiddenGems.length,3)
    for(const it of [...plan.hiddenGems,...plan.seasonalFoods,...plan.festivals])await page.getByText(it.name||it.title,{exact:true}).first().waitFor({timeout:9000})
    await page.getByLabel('Trip length').selectOption('3')
    await page.locator('summary').filter({hasText:'Day 3'}).first().waitFor()
    await button('Save Delhi → Jaipur').click()
    const [pdf]=await Promise.all([page.waitForEvent('download'),button('Download Itinerary PDF').click()])
    assert.equal((await readFile(await pdf.path())).subarray(0,5).toString(),'%PDF-')
    if(process.env.ITINERARY_OUTPUT)await pdf.saveAs(process.env.ITINERARY_OUTPUT)
    console.log('Stops',plan.hiddenGems.map(it=>it.title).join(' / '),'PDF',pdf.suggestedFilename())
  })
  await check('scan',async()=>{
    assert.ok(process.env.LANDMARK_JPEG,'Set LANDMARK_JPEG to a public Taj Mahal JPEG')
    const file=await readFile(process.env.LANDMARK_JPEG)
    assert.equal(file.readUInt16BE(),0xffd8)
    await visit('ar-guide')
    const input=page.locator('input[type=file]:not([capture])')
    const scan=await getResponse('ai/scan',()=>input.setInputFiles({name:'landmark.jpg',mimeType:'image/jpeg',buffer:file}))
    const data=JSON.parse(scan.text)
    assert.match(data.name,/Taj Mahal/i)
    await page.getByText('Live AI Vision Identified',{exact:true}).waitFor()
    await page.getByRole('heading',{name:data.name,exact:true}).waitFor()
    await button('Key Insights').click()
    await page.getByText(data.funFacts[0],{exact:true}).first().waitFor()
    await button('Nearby Sights').click()
    await page.getByText(data.nearbySpots[0],{exact:true}).first().waitFor()
    await button('Save '+data.name).click()
    console.log('Photo identified',data.name,data.location,data.confidence)
    await button('Scan Another Landmark').click()
    if(process.env.LANDSCAPE_JPEG){
      const buffer=await readFile(process.env.LANDSCAPE_JPEG)
      assert.equal(buffer.readUInt16BE(),0xffd8)
      const landscape=await getResponse('ai/scan',()=>input.setInputFiles({name:'view.jpg',mimeType:'image/jpeg',buffer}))
      assert.equal(JSON.parse(landscape.text).confidence,'low')
      await page.getByText('Could Not Identify This Monument',{exact:true}).waitFor()
      await button('Try Another Photo').click()
      console.log('Non-monument correctly rejected')
    }
  })
  await check('travel',async()=>{
    const guides=await getResponse('guides',()=>visit('guides'))
    await page.getByLabel('Verified only').check()
    const verified=guides.filter(g=>g.verified).length
    await page.getByText(new RegExp('^'+verified+' match(es)?$')).waitFor()
    const events=await getResponse('festivals/alerts',()=>visit('festival-alerts'))
    assert.ok(events.alerts.length)
    const item=events.alerts.find(f=>f.date>=new Date().toISOString().slice(0,10))||events.alerts[0]
    await page.getByLabel('Search festival alerts').fill(item.name)
    await button('Save '+item.name).first().click()
    await page.getByRole('link',{name:'Open saved '+item.name}).first().click()
    await page.locator('article').filter({hasText:item.name}).first().waitFor()
    const [copy]=await Promise.all([page.waitForEvent('download'),button('Download offline copy').click()])
    assert.ok((await readFile(await copy.path(),'utf8')).includes(item.name))
    console.log('Published guides',verified,'festival records',events.alerts.length,'saved',item.name)
    const board=await getResponse('eco/leaderboard',()=>visit('rewards'))
    assert.ok(Array.isArray(board.top))
    await page.getByLabel('Show rewards within my points balance').check()
  })
  await check('location',async()=>{
    await visit('saved')
    const guest='guest_'+randomUUID()
    const post=(action,data)=>page.evaluate(async({guest,backend,action,data})=>{
      const r=await fetch(backend+'/api/location/'+action,{method:'POST',
        headers:{Authorization:'Bearer '+guest,'Content-Type':'application/json'},
        body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
      return {status:r.status,data:await r.json()}
    },{guest,backend,action,data})
    // Public Taj Mahal and India Gate coordinates from the DarShana map.
    // The private test link stays in this browser and is revoked in finally.
    const start=await post('start',{lat:27.1751,lng:78.0421})
    assert.equal(start.status,200)
    const {token}=start.data
    assert.ok(token)
    try{
      await getResponse('location/view',()=>visit('track/'+token))
      const pin=page.getByRole('link',{name:'View last pin in Google Maps'})
      assert.match(await pin.getAttribute('href'),/27\.1751,78\.0421/)
      const refreshed=await post('refresh',{token,lat:28.6129,lng:77.2295})
      assert.equal(refreshed.status,200)
      await page.locator('a[href*="28.6129,77.2295"]').waitFor({timeout:25000})
    }finally{assert.equal((await post('stop',{token})).status,200)}
    assert.equal((await post('view',{token})).status,410)
    await page.getByText(/expired or sharing has stopped/i).waitFor({timeout:22000})
    assert.equal(await page.getByRole('link',{name:'View last pin in Google Maps'}).count(),0)
    await visit('safety')
    await button('GPS Compass').click()
    console.log('Share, refresh and revocation verified. Hardware',await page.evaluate(async()=>({
      camera:(await navigator.mediaDevices.enumerateDevices()).some(d=>d.kind==='videoinput'),
      gps:(await navigator.permissions.query({name:'geolocation'})).state,
      voices:window.speechSynthesis?.getVoices().length||0
    })))
  })
  await check('voice',async()=>{
    const cdp=await page.context().newCDPSession(page)
    await cdp.send('WebAudio.enable')
    const sources=[]
    cdp.on('WebAudio.audioNodeCreated',({node})=>{
      if(node.nodeType.includes('BufferSource'))sources.push(node.contextId)
    })
    const listen=async(language,where)=>{
      const n=sources.length
      const native=await page.evaluate(()=>window.speechSynthesis?.getVoices().length||0)
      await where.getByRole('button',{name:'Listen',exact:true}).last().click()
      const stop=where.getByRole('button',{name:'Stop',exact:true}).last()
      await stop.waitFor({timeout:4000})
      const start=Date.now()
      while(sources.length===n&&Date.now()-start<59000&&await stop.isVisible()){
        if(native&&await page.evaluate(()=>window.speechSynthesis.speaking))break
        await page.waitForTimeout(120)
      }
      assert.equal(await page.getByText('Voice unavailable on this device.').count(),0)
      if(sources.length>n){
        const contextId=sources.at(-1)
        const data=async()=>(await cdp.send('WebAudio.getRealtimeData',{contextId})).realtimeData.currentTime
        const first=await data()
        await page.waitForTimeout(360)
        assert.ok(await data()>first)
        console.log(language,'AudioBufferSource running')
      }else{
        assert.ok(native&&await page.evaluate(()=>window.speechSynthesis.speaking))
        console.log(language,'Native playback')
      }
      await stop.click()
      await stop.waitFor({state:'hidden'})
    }
    await visit('ar-guide')
    await button('India Gate (National Memorial)').first().click()
    await listen('English',page)
    await visit('assistant')
    const question='आगरा का ताज महल किस नदी के किनारे है? हिंदी में दो छोटे वाक्य लिखें।'
    const reply=await getResponse('ai/chat',async()=>{
      const field=page.getByPlaceholder('Ask Sarthi about routes, monuments, culture, safety...')
      await field.fill(question)
      await field.press('Enter')
    })
    assert.match(reply.text,/यमुना/)
    await button('Save '+question).waitFor()
    await listen('Hindi',page.getByRole('log',{name:'Sarthi messages'}))
    await cdp.detach()
  })
  assert.ok(ran>0)
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  if(server)await new Promise(resolve=>server.httpServer.close(resolve))
}
