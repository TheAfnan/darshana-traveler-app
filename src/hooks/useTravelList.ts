import {useCallback,useSyncExternalStore} from 'react'
import {useAuth} from '../context/AuthContext'

export const kinds=['Place','Plan','Monument','Festival','Guide','Package','Food','Stay','Route','Sarthi'] as const
export type TravelItem={
  kind:typeof kinds[number]
  title:string
  body:string
  city?:string
  date?:string
  path?:string
}
export type SavedItem=TravelItem & {id:string,note:string,done:boolean}
interface TravelList {items:SavedItem[],packed:string[],custom:string[]}
const event='darshana-list-updated'
function subscribe(callback:()=>void){
  window.addEventListener(event,callback)
  window.addEventListener('storage',callback)
  return ()=>{window.removeEventListener(event,callback);window.removeEventListener('storage',callback)}
}
function parse(value:string|null):TravelList{
  const data=value?JSON.parse(value):{items:[],packed:[],custom:[]}
  if(!Array.isArray(data.items)||!Array.isArray(data.packed)||!Array.isArray(data.custom))throw Error()
  const string=(v:unknown)=>typeof v==='string'
  if(!data.packed.every(string)||!data.custom.every(string)||
     !data.items.every((item:SavedItem)=>item&&kinds.includes(item.kind)&&
      [item.id,item.title,item.body,item.note].every(string)&&
      [item.city,item.path,item.date].every(v=>v==null||string(v))))throw Error()
  return data
}

// The city grid has many save buttons. Parse once per change across all subscribers.
// Writes always re-read storage so updates never mutate a shared React snapshot.
let lastRaw:string|null|undefined
let snapshot:TravelList
function getSnapshot(key:string){
  const raw=read(key)
  if(raw!==lastRaw){
    try{snapshot=parse(raw)}catch{snapshot=parse(null)}
    lastRaw=raw
  }
  return snapshot
}
function read(key:string){
  try{return localStorage.getItem(key)}catch{return null}
}
export function useTravelList(){
  const {user,loading}=useAuth()
  const key='darshana.travel.v1.'+(user?.id&&!user.id.startsWith('guest_')?'member.'+user.id:'guest')
  const list=useSyncExternalStore(subscribe,()=>getSnapshot(key))
  const edit=useCallback((change:(current:TravelList)=>void)=>{
    if(loading)return false
    try{
      const current=parse(read(key))
      change(current)
      localStorage.setItem(key,JSON.stringify(current))
      window.dispatchEvent(new Event(event))
      return true
    }catch{
      window.alert('Unable to save on this device. Check your browser storage and try again.')
      return false
    }
  },[key,loading])
  return {list,edit,loading}
}

// Links always stay inside the app, including after a browser storage import.
export const safePath=(path?:string)=>path&&/^\/[a-z-]+(?:\/[a-z-]+)*(?:\?[^#]*)?$/.test(path)?path:null
export const plannerPath=(city:string,date?:string)=>'/planner?'+new URLSearchParams({to:city,...(date?{date}:{})})
export function sameItem(a:TravelItem,b:TravelItem){
  if(a.kind!==b.kind||a.title!==b.title||a.city!==b.city||a.date!==b.date)return false
  // Keep alternate itineraries or replies for the same question.
  return !['Sarthi','Plan'].includes(a.kind)||a.body===b.body
}
