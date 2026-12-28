import React from 'react'
import {useParams} from 'react-router-dom'
import {request} from '../services/api'

export default function TrackLocation(){
  const {token}=useParams()
  const [pin,setPin]=React.useState<{lat:number,lng:number,at:number,until:number}|null>(null)
  const [message,setMessage]=React.useState('Checking this location link…')
  React.useEffect(()=>{
    let active=true,timer:number
    const refresh=async()=>{
      try{
        const data=await request('/location/view','POST',{token},12000)
        if(!active)return
        setPin(data)
        setMessage('Last position received at '+new Date(data.at).toLocaleTimeString()+'. This pin may be out of date.')
        timer=window.setTimeout(refresh,10000)
      }catch(e){if(active){setPin(null);setMessage(e.message)}}
    }
    void refresh()
    return ()=>{active=false;clearTimeout(timer)}
  },[token])
  return <section className="max-w-xl mx-auto my-10 rounded-2xl p-6 bg-slate-900 text-white">
    <h1 className="font-bold text-xl">Shared location</h1>
    <p role="status" className="my-4">{message}</p>
    {pin&&<><p>{pin.lat}, {pin.lng}</p>
      <a className="underline text-cyan-300" href={'https://www.google.com/maps?q='+pin.lat+','+pin.lng} target="_blank" rel="noreferrer">View last pin in Google Maps</a>
      <p>Sharing ends by {new Date(pin.until).toLocaleTimeString()}.</p></>}
  </section>
}
