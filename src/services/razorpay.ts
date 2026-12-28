import {request} from './api'
declare global {
  interface Window {
    Razorpay?: any;
  }
}

/**
 * Get active Razorpay Key ID from localStorage, environment, or default test key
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

/**
 * Dynamically load Razorpay checkout SDK script
 */
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('Failed to load Razorpay SDK from official CDN.');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};


export async function launchRazorpayCheckout(row:any,contact:any){
  if(!row.key || !row.orderId || row.bookingStatus!=='awaiting_payment')throw Error('No active payment order.')
  if(!await loadRazorpayScript())throw Error('Razorpay is unavailable. No charge was made.')
  return new Promise<any>((resolve,reject)=>{
    const checkout=new window.Razorpay({
      key:row.key,order_id:row.orderId,currency:'INR',amount:row.totalPrice*100,
      name:'DarShana',description:row.label,
      prefill:{name:contact.name,email:contact.email,contact:contact.phone},
      theme:{color:'#EA580C'},
      handler:async (receipt:any)=>{
        try{
          const data=await request('/bookings/'+row.bookingId+'/verify','POST',receipt)
          if(data.bookingStatus!=='confirmed')throw Error('Requires manual reconciliation')
          resolve(data)
        } catch {reject(Error('Unable to confirm payment for '+row.bookingId+'. Check My Bookings before retrying.'))}
      },
      modal:{ondismiss:()=>reject(Error('Checkout closed. The unpaid hold expires after 15 minutes.'))}
    })
    checkout.open()
  })
}
