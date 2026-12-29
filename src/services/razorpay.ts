import {useEffect,useState} from 'react'
import {request} from './api'
declare global {
  interface Window {
    Razorpay?: any;
  }
}

/**
 * Optional public ID for the settings dialog. Checkout always uses the server order.
 */
export const getRazorpayKey = (): string => {
  return (
    localStorage.getItem('darshana_razorpay_key_id')?.trim() ||
    import.meta.env.VITE_RAZORPAY_KEY_ID?.trim() ||
    import.meta.env.VITE_RAZORPAY_KEY?.trim() ||
    ''
  );
};

/**
 * Save custom Razorpay Key ID to localStorage
 */
export const setCustomRazorpayKey = (key: string): void => {
  if (key && key.trim()) {
    localStorage.setItem('darshana_razorpay_key_id', key.trim());
  } else {
    localStorage.removeItem('darshana_razorpay_key_id');
  }
};

export function useCheckoutOptions(){
  const [options,setOptions]=useState({ready:false,online:[] as string[],key:''})
  useEffect(()=>{
    let active=true
    request('/bookings/options','GET',undefined,15000).then(data=>{
      if(active)setOptions({ready:true,online:data.key&&Array.isArray(data.online)?data.online:[],key:data.key||''})
    }).catch(()=>{if(active)setOptions({ready:true,online:[],key:''})})
    return ()=>{active=false}
  },[])
  return options
}

let loading:Promise<boolean>|undefined
export function loadRazorpayScript():Promise<boolean>{
  if(window.Razorpay)return Promise.resolve(true)
  if(!loading)loading=new Promise<boolean>(resolve=>{
    const script=document.createElement('script')
    const finish=()=>{
      clearTimeout(timer)
      script.onload=script.onerror=null
      if(!window.Razorpay)script.remove()
      resolve(Boolean(window.Razorpay))
    }
    const timer=setTimeout(finish,12000)
    script.src='https://checkout.razorpay.com/v1/checkout.js'
    script.onload=finish
    script.onerror=finish
    document.body.appendChild(script)
  }).finally(()=>{loading=undefined})
  return loading
}

export const isPaid=(row:any)=>Boolean(row?.paymentId)&&
  (row.bookingStatus==='confirmed'||row.bookingStatus==='test_paid')

export function checkPaymentStatus(id:string){
  return request('/bookings/'+encodeURIComponent(id)+'/payment-status','POST',{})
}

export async function launchRazorpayCheckout(row:any,contact:any){
  if(!row.key||!row.orderId||row.bookingStatus!=='awaiting_payment')throw Error('No active payment order.')
  if(!await loadRazorpayScript())throw Error('Razorpay could not load. Resume this hold in My Bookings.')
  const remaining=Math.floor((row.expires-Date.now())/1000)
  if(!Number.isFinite(remaining)||remaining<1)throw Error('This hold expired. Please start a new booking.')
  return new Promise<any>((resolve,reject)=>{
    let verifying=false
    let failed=false
    const checkout=new window.Razorpay({
      key:row.key,order_id:row.orderId,currency:'INR',amount:row.totalPrice*100,timeout:remaining,
      name:'DarShana',description:row.label,
      prefill:{name:contact.name,email:contact.email,contact:contact.phone},
      theme:{color:'#EA580C'},
      handler:async (receipt:any)=>{
        if(verifying)return
        verifying=true
        try{
          const data=await request('/bookings/'+row.bookingId+'/verify','POST',receipt)
          if(isPaid(data)){resolve(data);return}
        }catch{
          // The network can fail after capture. Always ask our server about the
          // original order before offering another payment.
          try{
            const recovered=await checkPaymentStatus(row.bookingId)
            if(isPaid(recovered)){resolve(recovered);return}
          }catch{}
        }
        reject(Error('Could not confirm payment for '+row.bookingId+'. Check My Bookings before retrying.'))
      },
      modal:{ondismiss:()=>{
        if(!verifying)reject(Error((failed?'Payment attempt failed.':'Checkout closed.')+' Check or resume your hold in My Bookings.'))
      }}
    })
    checkout.on?.('payment.failed',()=>{failed=true})
    checkout.open()
  })
}

export async function resumeCheckout(id:string){
  const row=await request('/bookings/'+encodeURIComponent(id)+'/resume','POST',{})
  if(row.bookingStatus!=='awaiting_payment')return row
  return launchRazorpayCheckout(row,row.contact)
}
