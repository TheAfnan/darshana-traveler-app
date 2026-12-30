import {request} from '../services/api'
import {useAuth} from '../context/AuthContext'
import {useEffect,useRef,useState} from 'react'

export function useSafety(open: boolean, toast: (message:string)=>void) {
  const [location,setLocation]=useState<{lat:number,lng:number}|null>(null)
  const [altitude,setAltitude]=useState<number|null>(null)
  const [accuracy,setAccuracy]=useState<number|null>(null)
  const [batteryLevel,setBatteryLevel]=useState<number|null>(null)
  const [compassHeading,setHeading]=useState<number|null>(null)
  useEffect(()=>{
    if(!open){setHeading(null);return}
    let active=true
    let battery:any
    const update=()=>setBatteryLevel(Math.round(battery.level*100))
    if('getBattery' in navigator)(navigator as any).getBattery().then((b:any)=>{
      if(!active)return
      battery=b
      update()
      battery.addEventListener('levelchange',update)
    }).catch(()=>{})
    const orient=(e:DeviceOrientationEvent & {webkitCompassHeading?:number})=>{
      // A relative rotation is not a north-referenced heading.
      const heading=Number.isFinite(e.webkitCompassHeading)?e.webkitCompassHeading:
        e.absolute&&Number.isFinite(e.alpha)?360-e.alpha:null
      if(heading!=null&&heading>=0)setHeading(Math.round(heading)%360)
    }
    window.addEventListener('deviceorientation',orient)
    window.addEventListener('deviceorientationabsolute',orient)
    return ()=>{
      active=false
      battery?.removeEventListener('levelchange',update)
      window.removeEventListener('deviceorientation',orient)
      window.removeEventListener('deviceorientationabsolute',orient)
    }
  },[open])
  const [isSOSActive,setIsSOSActive]=useState(false)
  const [sosCountdown,setSosCountdown]=useState(5)
  const timer=useRef<number>()
  const cancelSOS=()=>{
    window.clearInterval(timer.current)
    timer.current=undefined
    setIsSOSActive(false)
    setSosCountdown(5)
  }
  useEffect(()=>{
    if (!open) {cancelSOS();setLocation(null);return}
    const stop=()=>window.clearInterval(timer.current)
    if (!navigator.geolocation) return stop
    let stale:number
    const id=navigator.geolocation.watchPosition(({coords})=>{
      setAltitude(Number.isFinite(coords.altitude)?Math.round(coords.altitude):null)
      setAccuracy(Number.isFinite(coords.accuracy)?coords.accuracy:null)
      setLocation({lat:coords.latitude,lng:coords.longitude})
      window.clearTimeout(stale)
      stale=window.setTimeout(()=>setLocation(null),120000)
    },()=>setLocation(null),{enableHighAccuracy:true,timeout:20000,maximumAge:30000})
    return ()=>{stop();window.clearTimeout(stale);navigator.geolocation.clearWatch(id)}
  },[open])
  const {user}=useAuth()
  const [link,setLink]=useState('')
  const [until,setUntil]=useState(0)
  const [seconds,setSeconds]=useState(0)
  const owner=useRef(0)
  const starting=useRef(false)
  const latest=useRef<{lat:number,lng:number}|null>(null)
  useEffect(()=>{latest.current=location},[location])
  useEffect(()=>{
    owner.current++
    setLink('')
    return ()=>{owner.current++}
  },[open,user?.id])
  const revoke=(token:string)=>request('/location/stop','POST',{token},5000).catch(()=>{})
  useEffect(()=>{
    if(!link||!open)return
    let alive=true,refreshing=false
    const stop=()=>setLink('')
    let last=latest.current
    const interval=setInterval(async()=>{
      const position=latest.current
      if(!position||position===last||refreshing)return
      refreshing=true
      try{await request('/location/refresh','POST',{token:link,...position},8000);last=position}
      catch{if(alive){stop();toast('Tracking interrupted. The last pin expires within five minutes.')}}
      finally{refreshing=false}
    },10000)
    const tick=()=>setSeconds(Math.max(0,Math.ceil((until-Date.now())/1000)))
    tick()
    const countdown=setInterval(tick,1000)
    const expiry=setTimeout(stop,Math.max(0,until-Date.now()))
    window.addEventListener('pagehide',stop)
    return ()=>{
      alive=false
      clearInterval(interval);clearInterval(countdown);clearTimeout(expiry)
      window.removeEventListener('pagehide',stop)
      void revoke(link)
    }
  },[link,open,until])
  const handleSOSClick=()=>{
    if (timer.current!==undefined || !open) return
    setIsSOSActive(true)
    let count=5
    timer.current=window.setInterval(()=>{
      if (count>1) {setSosCountdown(--count);return}
      cancelSOS()
      // Keep emergency calling independent of permissions, network and sharing.
      window.location.href='tel:112'
    },1000)
  }
  const share=async (urgent:boolean)=>{
    if(!location && !urgent) return toast('Location unavailable. Enable GPS and try again.')
    const url=location?'https://www.google.com/maps?q='+location.lat+','+location.lng:''
    const text=urgent?'I need help. Please contact me immediately.':'My current location'
    try {
      if(navigator.share) await navigator.share({title:text,text,...(url?{url}:{})})
      else {
        await navigator.clipboard.writeText(text+' '+url)
        toast('Copied. Send it to someone you trust.')
      }
    } catch(e) {if(e?.name!=='AbortError') toast('Could not share. No message sent.')}
  }
  const shareLiveLocation=async()=>{
    if(link){setLink('');toast('GPS updates stopped. The link expires within five minutes.');return}
    if(starting.current)return
    if(!location)return toast('Location unavailable. Enable GPS and try again.')
    if(!confirm('Share GPS updates with anyone who receives this link for up to five minutes? Keep this screen open. For a single pin, use Share pin under GPS Compass.'))return
    const version=owner.current
    starting.current=true
    try{
      const {token,until}=await request('/location/start','POST',location,10000)
      if(version!==owner.current){void revoke(token);return}
      setUntil(until)
      setLink(token)
      const url=window.location.href.split('#')[0]+'#/track/'+token
      try{
        if(!navigator.share)throw Error()
        await navigator.share({text:'My location for up to five minutes',url})
      }catch(error){
        if(error.name==='AbortError'){setLink('');return}
        if(prompt('Copy this private link and send it to someone you trust.',url)===null)setLink('')
      }
    }catch{if(version===owner.current)toast('Tracking unavailable. Use Share pin under GPS Compass instead.')}
    finally{starting.current=false}
  }
  return {location,accuracy:location?accuracy:null,altitude:location?altitude:null,compassHeading,batteryLevel,seconds,handleSOSClick,cancelSOS,isSOSActive,sosCountdown,sharing:Boolean(link),shareLiveLocation,sharePin:()=>share(false),silentAlert:()=>share(true)}
}
