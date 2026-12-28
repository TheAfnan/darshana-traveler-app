import {request} from './api'
import {launchRazorpayCheckout} from './razorpay'
import {todayIndia} from './travelDate'

export async function reserve(details:any){
  if(!details.date||details.date<todayIndia())throw Error('Choose today or a future date.')
  const input=JSON.stringify(details)
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input)))).join('.')
  const key='darshana-request-'+hash
  const requestId=sessionStorage.getItem(key)||crypto.randomUUID()
  sessionStorage.setItem(key,requestId)
  let row=await request('/bookings','POST',{...details,requestId})
  if(row.bookingStatus==='awaiting_payment')row=await launchRazorpayCheckout(row,details.contact)
  sessionStorage.removeItem(key)
  if(!['requested','confirmed'].includes(row.bookingStatus))throw Error('This reservation is '+row.bookingStatus+'. Start a new request.')
  return row
}
