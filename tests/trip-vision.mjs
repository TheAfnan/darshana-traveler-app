// Run with --live and LANDMARK_JPEG pointing to a public Taj Mahal test photo.
// No real camera, personal account, payment or booking is used.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from 'vite'

const live=process.argv.includes('--live')
const photo=live?await readFile(process.env.LANDMARK_JPEG):null
const site=live?'https://darshana-traveler-app.vercel.app':'http://127.0.0.1:5173'
const server=live?null:await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,channel:process.env.BROWSER_CHANNEL||undefined})
const example=city=>({
  source:'gemini',tagline:'A walk through '+city,
  currentMonthHighlight:{title:city+' by day',badge:'Gemini itinerary',description:'Morning through evening',whereToExperience:city,whySpecial:'Local markets'},
  hiddenGems:[1,2,3].map(i=>({title:city+' stop '+i,description:'Details',category:'Heritage',location:city,bestTimeToVisit:'Morning'})),
  festivals:[{name:'Local celebration',dates:'Autumn',description:'Procession',insiderTip:'Check dates'}],
  seasonalFoods:['Samosa','Chaat'].map(name=>({name,famousSpot:'Market',priceRange:'Check menu',description:'Snack'}))
})
const taj={name:'Taj Mahal',location:'Agra',confidence:'high',history:'Mughal tomb',era:'17th century',builtBy:'Shah Jahan',architectureStyle:'Mughal',funFacts:['White marble'],nearbySpots:['Agra Fort']}
try{
  const page=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'reduce'})
  page.setDefaultTimeout(live?65000:25000)
  const errors=[],calls=[]
  page.on('pageerror',err=>errors.push(err.message))
  // The delayed guest sign-in prompt can appear between itinerary updates.
  const login=page.locator('div.fixed.inset-0').filter({hasText:'Instant Demo Login'}).first()
  await page.addLocatorHandler(login,async()=>login.locator('button:has(svg.lucide-x)').first().click())
  await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin===site)return route.continue()
    if(url.origin!=='https://darshana-traveler-backend.onrender.com')return route.abort()
    let json={}
    if(['/api/planner/generate','/api/ai/scan'].includes(url.pathname)&&req.method()==='POST'){
      const data=req.postDataJSON()
      calls.push(data.image?'scan':data.destination)
      if(live)return route.continue()
      if(data.destination==='Offline')return route.fulfill({status:503,json:{message:'test outage'}})
      if(data.image){
        const count=calls.filter(x=>x==='scan').length
        if(count===4)await new Promise(r=>setTimeout(r,750))
        json={source:'gemini',text:JSON.stringify(count===3?{confidence:'low',name:'Unidentified Landmark'}:taj)}
      }else json=example(data.destination)
    }
    if(url.pathname==='/api/eco/sync')json={points:0,lifetimePoints:0,streak:0,activities:[],redeemedRewards:[]}
    return route.fulfill({json,headers:{'Access-Control-Allow-Origin':site}})
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  async function ask(path,action){
    const [r]=await Promise.all([
      page.waitForResponse(r=>r.url().endsWith('/api/'+path)&&r.request().method()==='POST'),
      action()
    ])
    assert.equal(r.status(),200)
    const data=await r.json()
    assert.equal(data.source,'gemini')
    return [data,r.request().postDataJSON()]
  }
  const date=new Date(Date.now()+14*86400000).toISOString().slice(0,10)
  const update=button('Update Itinerary')
  async function plan(city,action){
    const [data,request]=await ask('planner/generate',action)
    assert.equal(request.destination,city)
    assert.equal(request.originCity,'Delhi')
    assert.equal(request.travelDateStr,date)
    assert.equal(data.hiddenGems.length,3)
    await page.getByText(data.tagline,{exact:true}).first().waitFor()
    for(const item of [...data.hiddenGems,...data.seasonalFoods,...data.festivals]){
      await page.getByText(item.title||item.name,{exact:true}).first().waitFor()
    }
    await page.getByText(data.currentMonthHighlight.title,{exact:true}).first().waitFor()
    console.log('Verified itinerary',city,data.source,data.hiddenGems[0].title)
  }
  await plan('Agra',()=>page.goto(site+'/#/planner?from=Delhi&to=Agra&date='+date,{waitUntil:'domcontentloaded'}))
  const dest=page.getByPlaceholder('e.g. Ayodhya, Lucknow, Varanasi')
  await dest.fill('Jaipur')
  await plan('Jaipur',()=>update.click())
  const [pdf]=await Promise.all([page.waitForEvent('download'),button('Download Itinerary PDF').click()])
  assert.match(pdf.suggestedFilename(),/Jaipur.*pdf/)
  assert.equal((await readFile(await pdf.path())).subarray(0,5).toString(),'%PDF-')
  if(process.env.ITINERARY_OUTPUT)await pdf.saveAs(process.env.ITINERARY_OUTPUT)
  console.log('Verified PDF download')
  if(!live){
    await dest.fill('Offline')
    await update.click()
    await page.getByText('Ideas for exploring Offline with local residents',{exact:true}).waitFor()
    await page.getByText('DarShana guide',{exact:true}).waitFor()
  }
  await page.setViewportSize({width:390,height:844})
  // A test stream repeats the selected public photo. The camera never opens.
  const blank=await page.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=480;c.height=320
    return c.toDataURL('image/jpeg').split(',')[1]
  })
  const frame=photo||Buffer.from(blank,'base64')
  await page.addInitScript(src=>{
    if(!navigator.mediaDevices)return
    navigator.mediaDevices.getUserMedia=async()=>{
      const image=new Image()
      image.src=src
      await image.decode()
      const c=document.createElement('canvas')
      c.width=image.width;c.height=image.height
      const stream=c.captureStream(10)
      const draw=()=>c.getContext('2d').drawImage(image,0,0)
      draw()
      const timer=setInterval(()=>stream.active?draw():clearInterval(timer),200)
      return stream
    }
  },'data:image/jpeg;base64,'+frame.toString('base64'))
  await page.goto('about:blank')
  await page.goto(site+'/#/ar-guide',{waitUntil:'domcontentloaded'})
  const upload=buffer=>page.locator('input[type=file]:not([capture])').setInputFiles({name:'view.jpg',mimeType:'image/jpeg',buffer})
  async function identify(action){
    const [data,input]=await ask('ai/scan',action)
    assert.ok(input.image.startsWith('/9j/')&&input.image.length<=3100000)
    const result=JSON.parse(data.text)
    assert.match(result.name,/Taj Mahal/i)
    await page.getByText('Live AI Vision Identified',{exact:true}).waitFor()
    await page.getByRole('heading',{name:result.name,exact:true}).waitFor()
    await button('Key Insights').click()
    await page.getByText(result.funFacts[0],{exact:true}).first().waitFor()
    await button('Nearby Sights').click()
    await page.getByText(result.nearbySpots[0],{exact:true}).first().waitFor()
    console.log('Verified scan',data.source,result.name,result.confidence)
    await button('Scan Another Landmark').click()
  }
  if(!live)await page.evaluate(()=>localStorage.setItem('darshana_gemini_api_key','test-invalid-key'))
  await identify(()=>upload(frame))
  await page.waitForFunction(()=>document.querySelector('video')?.videoWidth>0)
  await identify(()=>button('Capture & Identify').click())
  const [unknown]=await ask('ai/scan',()=>upload(Buffer.from(blank,'base64')))
  assert.equal(JSON.parse(unknown.text).confidence,'low')
  await page.getByText('Could Not Identify This Monument',{exact:true}).waitFor()
  await button('Try Another Photo').click()
  if(!live){
    const pending=page.waitForRequest(r=>r.url().endsWith('/api/ai/scan')&&r.method()==='POST')
    await upload(frame)
    await pending
    await button('India Gate (National Memorial)').click()
    await page.waitForTimeout(1000)
    await page.getByText('Verified Heritage Archive',{exact:true}).waitFor()
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(calls,live?['Agra','Jaipur','scan','scan','scan']:['Agra','Jaipur','Offline','scan','scan','scan','scan'])
  console.log('Verified unrelated image, reset and request counts',calls)
}finally{
  await browser.close()
  if(server)await new Promise(resolve=>server.httpServer.close(resolve))
}
