import {useEffect,useState} from 'react'

export function HoldTimer({expires,onExpire}:{expires:number,onExpire:()=>void}){
  const [seconds,setSeconds]=useState(()=>Math.ceil((expires-Date.now())/1000))
  useEffect(()=>{
    const tick=()=>{
      const left=Math.ceil((expires-Date.now())/1000)
      setSeconds(left)
      if(left<=0)onExpire()
    }
    const timer=window.setInterval(tick,1000)
    document.addEventListener('visibilitychange',tick)
    return ()=>{
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange',tick)
    }
  },[expires,onExpire])
  if(seconds<=0)return null
  return <p role="timer" className="mt-1 text-xs font-medium tabular-nums text-amber-900">
    Hold expires in {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}
  </p>
}
