import {request} from './api'
import {isPaid,launchRazorpayCheckout} from './razorpay'
import {todayIndia} from './travelDate'

// Share one checkout even if the mobile and desktop actions fire together.
const inflight=new Map<string,Promise<any>>()

async function submit(details:any,key:string,onCreated?:()=>void){
  const requestId=sessionStorage.getItem(key)||crypto.randomUUID()
  sessionStorage.setItem(key,requestId)
  let row=await request('/bookings','POST',{...details,requestId})
  onCreated?.()
  if(row.bookingStatus==='awaiting_payment')row=await launchRazorpayCheckout(row,row.contact)
  sessionStorage.removeItem(key)
  if(row.bookingStatus==='requested'||isPaid(row)||row.bookingStatus==='confirmed')return row
  throw Error('This reservation is '+row.bookingStatus.replace(/_/g,' ')+'. Check My Bookings.')
}

export async function reserve(details:any,onCreated?:()=>void){
  if(!details.date||details.date<todayIndia())throw Error('Choose today or a future date.')
  const input=JSON.stringify(details)
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input)))).join('.')
  const key='darshana-request-'+hash
  const pending=inflight.get(key)
  if(pending)return pending
  const operation=submit(details,key,onCreated).finally(()=>inflight.delete(key))
  inflight.set(key,operation)
  return operation
}
