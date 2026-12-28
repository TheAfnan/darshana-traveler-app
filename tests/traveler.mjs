// Run against the built site. Network writes are intercepted, including checkout.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const host='http://127.0.0.1:5173'
let browser
try{
 browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||undefined})
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(10000)
 let requests=0
 await page.route('**/*',async route=>{
   const r=route.request(),url=new URL(r.url())
   if(url.origin===host)return route.continue()
   if(!url.hostname.endsWith('onrender.com'))return route.abort()
   let json={}
   if(url.pathname==='/api/eco/sync')json={points:0,lifetimePoints:0,streak:0,activities:[],redeemedRewards:[]}
   if(url.pathname==='/api/eco/leaderboard')json={top:[]}
   if(url.pathname==='/api/language/list')json={languages:[{name:'English',code:'en'},{name:'हिन्दी',code:'hi'}]}
   if(url.pathname==='/api/language/user-language')json={language:'en'}
   if(url.pathname==='/api/bookings/my-bookings')json={data:[]}
   if(url.pathname==='/api/trips/my-trips')json={upcomingTrips:[],pastTrips:[]}
   if(url.pathname==='/api/bookings/options')json={online:[]}
   if(['/api/guides','/api/reviews/all'].includes(url.pathname))json=[]
   if(url.pathname==='/api/festivals/alerts')json={alerts:[],subscribed:[]}
   if(url.pathname==='/api/bookings'&&r.method()==='POST'){
     requests++
     const data=r.postDataJSON()
     assert.equal(data.pay,false)
     assert.ok(data.requestId&&data.expectedTotal>0)
     json={...data,bookingStatus:'requested',bookingId:'TEST-001',totalPrice:data.expectedTotal}
   }
   return route.fulfill({json,headers:{'Access-Control-Allow-Origin':host}})
 })
 const visit=async path=>{
   await page.goto('about:blank')
   await page.goto(host+'/#/'+path,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>document.querySelector('main')?.innerText.trim().length>30)
   await page.waitForFunction(()=>!document.querySelector('main')?.innerText.includes('Loading…'))
   console.log('Rendered',path||'home')
 }
 await visit('cities')
 const search=page.getByPlaceholder('Search city',{exact:false})
 await search.fill('Lucknow')
 await page.getByRole('heading',{name:'Lucknow',exact:true}).waitFor()
 await search.fill('unmatchedlocationxyz')
 await page.getByText(/No cities match/).first().waitFor()
 await visit('city/lucknow')
 await page.locator('#destination-search').waitFor({state:'attached'})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'Mobile layout overflow')
 await page.getByRole('button',{name:'View plan',exact:true}).click()
 await page.getByText('Daily Itinerary',{exact:true}).first().waitFor()
 await page.getByRole('button',{name:'Close itinerary'}).click()
 await visit('rewards')
 await page.getByText('Available Eco Balance',{exact:true}).first().waitFor()
 await visit('safety')
 await page.getByText('Share Location',{exact:true}).first().waitFor()
 // Do not invoke emergency calling, device sharing, or messaging.
 await page.setViewportSize({width:1366,height:900})
 await visit('booking')
 await page.getByPlaceholder('e.g. Aryan Sharma').fill('Test Traveler')
 await page.getByPlaceholder('e.g. aryan@traveler.com').fill('traveler@example.org')
 await page.getByPlaceholder('98765 43210').fill('9876543210')
 await page.locator('main input[type=date]').first().fill(new Date(Date.now()+7*86400000).toISOString().slice(0,10))
 await page.locator('main button:visible').filter({hasText:/Request booking.*₹/}).first().click()
 await page.getByText('No payment taken').first().waitFor()
 assert.equal(requests,1)
 for(const path of ['','my-trips','my-bookings','profile','language','travelhub','guides','ar-guide','planner','green-route-planner','festivals','assistant','travel-essentials']){
   await visit(path)
 }
 assert.deepEqual(errors,[])
 console.log('Traveler UI checks passed')
}finally{
 await browser?.close()
 await new Promise(resolve=>server.httpServer.close(resolve))
}
