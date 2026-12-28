import {useEffect,useRef,useState} from 'react'

export function useSafety(open: boolean, toast: (message:string)=>void) {
  const [location,setLocation]=useState<{lat:number,lng:number}|null>(null)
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
      setLocation({lat:coords.latitude,lng:coords.longitude})
      window.clearTimeout(stale)
      stale=window.setTimeout(()=>setLocation(null),120000)
    },()=>setLocation(null),{enableHighAccuracy:true,timeout:20000,maximumAge:30000})
    return ()=>{stop();window.clearTimeout(stale);navigator.geolocation.clearWatch(id)}
  },[open])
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
  return {location,handleSOSClick,cancelSOS,isSOSActive,sosCountdown,shareLiveLocation:()=>share(false),silentAlert:()=>share(true)}
}
