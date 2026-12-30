import React from 'react'
import {useParams} from 'react-router-dom'
import {request} from '../services/api'

export default function TrackLocation(){
  const {token}=useParams()
  const [pin,setPin]=React.useState<{lat:number,lng:number,at:number,until:number}|null>(null)
  const [attempt,retry]=React.useReducer(n=>n+1,0)
  const [failed,setFailed]=React.useState(false)
  const [message,setMessage]=React.useState('Checking this location link…')
  React.useEffect(()=>{
    let active=true,timer:number,expiry:number
    setFailed(false)
    setPin(null)
    setMessage('Checking this location link…')
    const refresh=async()=>{
      try{
        const data=await request('/location/view','POST',{token},12000)
        if(!active)return
        const expire=()=>{
          active=false
          clearTimeout(timer)
          setPin(null)
          setMessage('Location link expired.')
        }
        if(data.until<=Date.now())return expire()
        clearTimeout(expiry)
        expiry=window.setTimeout(expire,data.until-Date.now())
        setPin(data)
        setMessage('Last position received at '+new Date(data.at).toLocaleTimeString()+'. This pin may be out of date.')
        timer=window.setTimeout(refresh,10000)
      }catch(e){if(active){setPin(null);setMessage(e.message);setFailed(true)}}
    }
    void refresh()
    return ()=>{active=false;clearTimeout(timer);clearTimeout(expiry)}
  },[token,attempt])
  return <section className="max-w-xl mx-auto my-10 rounded-2xl p-6 bg-slate-900 text-white">
    <h1 className="font-bold text-xl">Shared location</h1>
    <p role="status" className="my-4">{message}</p>
    {failed&&<button onClick={retry} className="rounded-lg bg-slate-700 px-4 py-2 text-white">Check again</button>}
    {pin&&<><p>{pin.lat}, {pin.lng}</p>
      <a className="underline text-cyan-300" href={'https://www.google.com/maps?q='+pin.lat+','+pin.lng} target="_blank" rel="noreferrer">View last pin in Google Maps</a>
      <p>Sharing ends by {new Date(pin.until).toLocaleTimeString()}.</p></>}
  </section>
}
