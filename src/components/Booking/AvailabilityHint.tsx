import {useEffect, useState} from 'react'
import {request} from '../../services/api'
import {todayIndia} from '../../services/travelDate'

interface Selection {
  product: string
  destination?: string
  guests: number
  date: string
  pay: boolean
  addons: Record<string,boolean>
}

interface Capacity {
  date: string
  available: number
  required: number
  capacity: number
  unit: 'room'|'place'
  alternatives: string[]
  test: boolean
  totalPrice: number
}

const formatDate = new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})

export function AvailabilityHint({selection, total, onDate}:{
  selection: Selection
  total: number
  onDate: (date:string)=>void
}){
  const [result,setResult]=useState<{key:string,data:Capacity|null}>()
  // Only send the selected offer and party size. Contact fields stay in the form.
  const key=selection.date>=todayIndia()?JSON.stringify(selection):''
  useEffect(()=>{
    if(!key)return
    const offer:Selection=JSON.parse(key)
    let active=true
    let pending=false
    const refresh=async()=>{
      if(pending||document.hidden)return
      pending=true
      try{
        const data=await request<Capacity>('/bookings/availability','POST',offer,20000)
        if(active)setResult({key,data:data?.date===offer.date?data:null})
      }catch{
        if(active)setResult({key,data:null})
      }finally{pending=false}
    }
    const delay=window.setTimeout(refresh,350)
    const interval=window.setInterval(refresh,60000)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{
      active=false
      window.clearTimeout(delay)
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[key])

  if(!key)return null
  const data=result?.key===key?result.data:undefined
  if(!data)return <p role="status" className="mt-1.5 text-xs text-stone-500">
    {data===null?'Availability will be checked when you submit.':'Checking availability…'}
  </p>
  const {available,required,unit,alternatives}=data
  const fits=available>=required
  const places=(n:number)=>n+' '+unit+(n===1?'':'s')
  return (
    <div role="status" className={'mt-1.5 text-xs leading-relaxed '+(fits?'text-emerald-800':'text-amber-900')}>
      {data.test?'Test availability':'DarShana'} · {places(available)} left
      {unit==='room'&&fits&&' · '+places(required)+' needed'}
      {!fits&&<>
        {' · '+places(required)+' needed. '}
        {required>data.capacity?'Choose fewer guests.':alternatives.length?<>
          Try{' '}
          {alternatives.map(date=><button key={date} type="button" className="mr-2 bg-amber-50 px-2 py-1.5 text-xs font-semibold underline underline-offset-2"
            onClick={()=>onDate(date)}>{formatDate.format(new Date(date))}</button>)}
        </>:'Choose a later date or fewer guests.'}
      </>}
      {data.totalPrice!==total&&<p className="text-rose-700">Price changed. Refresh before booking.</p>}
    </div>
  )
}
