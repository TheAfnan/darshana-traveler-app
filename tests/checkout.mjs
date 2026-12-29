// CI isolates the merchant checkout. --live creates only one clearly marked
// unpaid guest request and cancels it, even if a later assertion fails.
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const live=process.argv.includes('--live')
const api='https://darshana-traveler-backend.onrender.com/api'
const origin=live?'https://darshana-traveler-app.vercel.app':'http://127.0.0.1:5173'
const server=live?null:await preview({preview:{host:'127.0.0.1',port:5173,strictPort:true,open:false}})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,channel:process.env.BROWSER_CHANNEL||undefined})
const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'})
const button=name=>page.getByRole('button',{name,exact:true})
const marker='DarShana QA '+randomUUID().slice(0,8)
const errors=[]
let id,authorization,requestBody,cancelled=false,created=0,verified=0,opened=0,fixture,problem
const login=page.locator('div.fixed.inset-0').filter({hasText:'Instant Demo Login'}).first()
await page.addLocatorHandler(login,async()=>login.locator('button:has(svg.lucide-x)').first().click())
page.setDefaultTimeout(live?60000:20000)
page.on('pageerror',err=>errors.push(err.message))
page.on('dialog',async d=>{
  if(d.type()==='confirm'&&d.message().includes('cancel'))await d.accept()
  else{errors.push('unexpected dialog');await d.dismiss()}
})
const testScript=`
window.Razorpay=class {
  constructor(options){this.opts=options}
  open(){
    const o=this.opts
    if(o.key!=='rzp_test_fixture'||o.amount!==336000||o.order_id!=='order_test'||o.currency!=='INR')throw Error('Incorrect checkout details')
    window.orders=(window.orders||0)+1
    if(window.orders===1)return o.modal.ondismiss()
    o.handler({razorpay_order_id:o.order_id,razorpay_payment_id:'pay_test',razorpay_signature:'fixture'})
    o.modal.ondismiss()
  }
}`
await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin===origin)return route.continue()
  if(!live&&req.url()==='https://checkout.razorpay.com/v1/checkout.js'){
    opened++
    return route.fulfill({contentType:'application/javascript',body:testScript})
  }
  if(!url.href.startsWith(api+'/'))return route.abort()
  const path=url.pathname.slice(4)
  let json={}
  if(path==='/bookings'&&req.method()==='POST'){
    const body=req.postDataJSON()
    created++
    if(created!==1||body.pay!==!live||body.contact.name!==marker||body.product!=='guided-day'||body.expectedTotal!==3360){
      problem='Unexpected checkout submission';return route.abort()
    }
    requestBody=body
    authorization=await req.headerValue('authorization')
    if(live){
      if(!/^Bearer guest_[a-f0-9-]{36}$/.test(authorization||'')){
        problem='Expected an isolated guest session';return route.abort()
      }
      return route.continue()
    }
    id='DS-fixture'
    fixture={...body,orderId:'order_test',label:'Guided Cultural Day Tour',totalPrice:3360,bookingId:id,
      _id:id,bookingType:'experience',departureDate:body.date,passengers:[body.contact],key:'rzp_test_fixture',
      paymentMode:'test',bookingStatus:'awaiting_payment',expires:Date.now()+900000}
    json=fixture
  }else if(live&&((req.method()==='GET'&&(path.startsWith('/bookings/')||path==='/trips/my-trips'))||
      (id&&path==='/bookings/'+id+'/cancel'&&req.method()==='POST'))){
    return route.continue()
  }else if(path==='/bookings/options'){
    json={key:'rzp_test_fixture',online:['guided-day'],mode:'test'}
  }else if(path==='/bookings/my-bookings')json={data:[fixture]}
  else if(path==='/bookings/'+id+'/resume'||path==='/bookings/'+id+'/payment-status')json=fixture
  else if(path==='/bookings/'+id+'/verify'){
    verified++
    if(req.postDataJSON().razorpay_order_id!=='order_test')problem='Receipt not sent to server'
    json=fixture={...fixture,paymentId:'pay_test',bookingStatus:'test_paid'}
  }else if(path==='/eco/sync')json={points:0,lifetimePoints:0,streak:0,activities:[],redeemedRewards:[]}
  return route.fulfill({json,headers:{'Access-Control-Allow-Origin':origin}})
})
async function own(path,body){
  const res=await fetch(api+path,{method:body?'POST':'GET',redirect:'error',
    headers:{Authorization:authorization,Origin:origin,'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(40000)})
  assert.equal(res.status,200,'Booking API '+res.status)
  return res.json()
}
try{
  await page.goto(origin+'/#/booking',{waitUntil:'domcontentloaded'})
  await page.getByPlaceholder('e.g. Aryan Sharma').fill(marker)
  await page.getByPlaceholder('e.g. aryan@traveler.com').fill('darshana-qa@example.com')
  await page.getByPlaceholder('98765 43210').fill('0000000000')
  await page.locator('main input[type=date]').first().fill(new Date(Date.now()+35*86400000).toISOString().slice(0,10))
  await button('+ Add').first().click()
  await page.locator('main button:visible').filter({hasText:live?/Request booking.*3360/:/Test Razorpay.*3360/}).first().click()
  if(live){
    await page.getByText('No payment taken',{exact:true}).waitFor()
    assert.ok(authorization&&requestBody)
    const {data}=await own('/bookings/my-bookings')
    assert.equal(data.length,1)
    assert.equal(data[0].contact.name,marker)
    id=data[0].bookingId
    const row=await own('/bookings/'+id)
    assert.equal(row.bookingStatus,'requested')
    assert.equal(row.totalPrice,3360)
    assert.equal(row.paymentId,undefined)
    assert.equal((await own('/bookings',requestBody)).bookingId,id)
    assert.equal((await own('/bookings/my-bookings')).data.length,1)
    console.log('Guest quote, add-on, persistence and duplicate retry passed')
    await page.getByRole('link',{name:'View in My Trips'}).click()
    await page.getByText('Booking ID: '+id,{exact:true}).waitFor()
    await button('View Details').click()
    const card=page.locator('#booking-'+id)
    await card.getByText('REQUESTED',{exact:true}).waitFor()
    await card.getByRole('button',{name:'Cancel',exact:true}).click()
    await card.getByText('CANCELLED',{exact:true}).waitFor()
    assert.equal((await own('/bookings/'+id)).bookingStatus,'cancelled')
    cancelled=true
    await page.reload({waitUntil:'domcontentloaded'})
    await card.getByText('CANCELLED',{exact:true}).waitFor()
    const trips=await own('/trips/my-trips')
    assert.equal(trips.upcomingTrips.length,0)
    assert.equal(trips.pastTrips.find(t=>t.bookingId===id)?.status,'cancelled')
    console.log('My Trips, My Bookings, cancellation and reload passed')
  }else{
    await page.getByText(/Checkout closed/).first().waitFor()
    await page.goto(origin+'/#/my-bookings',{waitUntil:'domcontentloaded'})
    await button('View Details').click()
    await button('Resume Razorpay checkout').click()
    await page.getByText('TEST PAID',{exact:true}).waitFor()
    assert.equal(await button('Ticket').count(),0)
    assert.equal(await page.evaluate(()=>window.orders),2)
    assert.equal(opened,1)
    assert.equal(verified,1)
    console.log('Checkout fixture: dismissal, guest resume, server verification, no test ticket')
  }
  assert.equal(created,1)
  assert.equal(problem,undefined)
  assert.deepEqual(errors,[])
}finally{
  try{
    if(live&&authorization&&!cancelled&&requestBody){
      const rows=await own('/bookings/my-bookings')
      for(const item of rows.data.filter(b=>b.contact?.name===marker&&b.bookingStatus==='requested'&&!b.paymentId)){
        const result=await own('/bookings/'+item.bookingId+'/cancel',{})
        assert.equal(result.bookingStatus,'cancelled')
        console.log('Cancelled unpaid QA request during cleanup')
      }
    }
  }finally{
    await browser.close()
    if(server)await new Promise(resolve=>server.httpServer.close(resolve))
  }
}
