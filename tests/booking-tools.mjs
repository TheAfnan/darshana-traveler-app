// CI uses isolated guest data. --live-read only forwards availability and
// checkout options to Render and never creates a reservation or payment.
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const live=process.argv.includes('--live-read')
const host=live?'https://darshana-traveler-app.vercel.app':'http://127.0.0.1:5173'
const server=live?null:await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,channel:process.env.BROWSER_CHANNEL||undefined})
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
const errors=[]
const checked=new Set()
const travel='2095-12-31'
const next='2096-01-01'
const row={
  label:'Heritage tour',destination:'Jaipur, Rajasthan',bookingType:'experience',
  passengers:[{name:'Example Guest',phone:'0000000000'},{name:'Guest 2'}],
  units:2,date:travel,departureDate:travel,totalPrice:3360,
  fare:{rate:1200,base:2400,extras:800,gst:160}
}
const item=(id,bookingStatus,extra)=>({...row,bookingId:id,_id:id,bookingStatus,...extra})
page.setDefaultTimeout(live?90000:25000)
page.on('pageerror',e=>errors.push(e.message))
await page.addInitScript(()=>{
  const guest='guest_'+crypto.randomUUID()
  localStorage.setItem('darshana_guest_session',guest)
  localStorage.setItem('user',JSON.stringify({name:'Test guest',id:guest}))
  localStorage.setItem('token',guest)
})
await page.route('**/*',async route=>{
  const r=route.request(), url=new URL(r.url())
  if(url.origin===host&&r.method()==='GET')return route.continue()
  if(url.origin!=='https://darshana-traveler-backend.onrender.com')return route.abort()
  const path=url.pathname
  let json={}
  if(path==='/api/bookings/options'&&r.method()==='GET'){
    if(live)return route.continue()
    json={mode:'off',online:[],key:''}
  }else if(path==='/api/bookings/availability'&&r.method()==='POST'){
    const input=r.postDataJSON()
    if(input.contact||input.notes||input.phone){errors.push('Contact data in preview');return route.abort()}
    checked.add(input.product)
    if(live)return route.continue()
    const stay=input.product==='taj-palace'
    const full=stay&&input.date===travel
    json={date:input.date,unit:stay?'room':'place',required:2,available:full?1:8,capacity:12,
      totalPrice:stay?17850:46725,alternatives:full?[next]:[]}
  }else if(path==='/api/bookings/my-bookings'&&r.method()==='GET'){
    json={data:[
      item('DS-A','confirmed',{label:'Heritage walk, जयपुर; Amber\nFORT: '+ 'राजस्थान '.repeat(8)}),
      item('DS-B','requested',{destination:'Agra',fare:undefined}),
      item('DS-C','awaiting_payment',{expires:Date.now()+120000,orderId:'order_123'})
    ]}
  }else if(path.startsWith('/api/bookings/')){
    if(!path.endsWith('/payment-status'))errors.push('Unexpected booking operation')
  }else if(path==='/api/bookings'){errors.push('Unexpected checkout');return route.abort()}
  else if(path==='/api/eco/sync')json={points:0,lifetimePoints:0,streak:0,activities:[],redeemedRewards:[]}
  return route.fulfill({json,headers:{'Access-Control-Allow-Origin':host}})
})
try{
  if(!live){
    const typing=await browser.newPage({viewport:{width:390,height:844}})
    await typing.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort())
    await typing.clock.install({time:new Date('2027-03-10T12:00:00Z')})
    await typing.clock.pauseAt(new Date('2027-03-10T12:01:00Z'))
    await typing.goto(host+'/#/booking',{waitUntil:'domcontentloaded'})
    const name=typing.getByPlaceholder('e.g. Aryan Sharma')
    await name.fill('DarShana')
    await typing.clock.fastForward(900)
    await typing.keyboard.type(' Guest')
    assert.equal(await name.inputValue(),'DarShana Guest')
    await typing.close()
    console.log('Guest form retains keyboard focus')
  }
  await page.goto(host+'/#/booking?destination=Taj%20Palace%2C%20Delhi&guests=3&date='+travel,{waitUntil:'domcontentloaded'})
  await page.getByText('Base Price (2 Rooms)',{exact:true}).waitFor()
  if(!live){
    await page.getByText(/1 room left/).waitFor()
    await page.getByRole('button',{name:/1 Jan/}).first().click()
    assert.equal(await page.locator('main input[type=date]').first().inputValue(),next)
    await page.getByText(/8 rooms left/).waitFor()
  }else{
    await page.getByText(/rooms? left/).first().waitFor()
  }
  assert.ok(checked.has('taj-palace'))
  assert.equal(await page.getByText(/Price changed/).count(),0)
  console.log('Hotel occupancy and capacity passed')
  await page.goto(host+'/#/travelhub',{waitUntil:'domcontentloaded'})
  await page.locator('#packages').getByRole('button',{name:'Reserve',exact:true}).first().click()
  await page.getByText(/places? left/).first().waitFor()
  assert.ok(checked.size>=2)
  assert.equal(await page.getByText(/Price changed/).count(),0)
  const panel=page.getByRole('dialog',{name:'Package reservation'})
  assert.equal(await panel.evaluate(el=>el.contains(document.elementFromPoint(innerWidth-55,innerHeight-60))),true)
  await panel.getByRole('button',{name:'Close reservation'}).click()
  await panel.waitFor({state:'hidden'})
  console.log('Tour package availability passed')
  await page.setViewportSize({width:1280,height:900})
  await page.clock.install()
  await page.goto(host+'/#/my-bookings',{waitUntil:'domcontentloaded'})
  const search=page.getByRole('searchbox',{name:'Search bookings'})
  await search.fill('agra')
  await page.locator('#booking-DS-B').waitFor()
  assert.equal(await page.locator('[id^=booking-]').count(),1)
  await page.getByLabel('Filter by booking status').selectOption('confirmed')
  await page.getByText('No bookings match these filters.').waitFor()
  await page.getByRole('button',{name:'Clear filters'}).click()
  await page.getByRole('timer').waitFor()
  const card=page.locator('#booking-DS-A')
  await card.getByRole('button',{name:'View Details'}).click()
  await card.getByText(/Add-ons ₹800 · GST ₹160/).waitFor()
  const download=page.waitForEvent('download')
  await card.getByRole('link',{name:'Add departure to calendar'}).click()
  const file=await download
  assert.equal(file.suggestedFilename(),'DS-A.ics')
  const ics=await readFile(await file.path(),'utf8')
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20951231\r\nDTEND;VALUE=DATE:20960101'))
  assert.ok(ics.includes('Jaipur\\, Rajasthan'))
  assert.ok(ics.split('\r\n').every(s=>Buffer.byteLength(s)<=75))
  assert.doesNotMatch(ics,/0000000000|Example Guest|\nFORT:/)
  const held=page.locator('#booking-DS-C')
  await held.getByRole('button',{name:'View Details'}).click()
  assert.equal(await held.getByRole('link',{name:'Add departure to calendar'}).count(),0)
  await held.getByRole('button',{name:'Resume Razorpay checkout'}).waitFor()
  await page.clock.fastForward(125000)
  await held.getByText('EXPIRED',{exact:true}).waitFor()
  await held.getByRole('button',{name:'Check payment status'}).waitFor()
  assert.equal(await held.getByRole('button',{name:'Cancel',exact:true}).count(),0)
  assert.deepEqual(errors,[])
  console.log('Isolated My Bookings filters, fare, calendar export and hold expiry passed')
}finally{
  await browser.close()
  if(server)await new Promise(resolve=>server.httpServer.close(resolve))
}
