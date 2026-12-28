import React,{useState,useEffect} from 'react'
import {request} from '../../services/api'
type Message={id:string;role:string;text:string;at:string}

export function Conversation({id,closed}:{id:string;closed?:boolean}){
  const [open,setOpen]=useState(false)
  const [text,setText]=useState('')
  const [messages,setMessages]=useState<Message[]>([])
  const [notice,setNotice]=useState('')
  const [sending,setSending]=useState(false)
  const url='/guides/requests/'+encodeURIComponent(id)+'/messages'
  useEffect(()=>{
    if(!open||sending)return
    let active=true,timer:number
    const load=async()=>{
      try{
        const rows=await request<Message[]>(url)
        if(active){setMessages(rows);setNotice('')}
      }catch(e){if(active)setNotice(e.message)}
      if(active)timer=window.setTimeout(load,15000)
    }
    void load()
    return ()=>{active=false;window.clearTimeout(timer)}
  },[open,url,sending])
  return <details className="my-2 text-xs text-slate-700" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary className="cursor-pointer font-bold">Guide messages</summary>
    <div className="space-y-2 py-2 break-words max-h-52 overflow-y-auto" aria-live="polite">
      {messages.map(m=><p key={m.id}><strong>{m.role}</strong> · {new Date(m.at).toLocaleString()}<br/>{m.text}</p>)}
    </div>
    {notice&&<p role="status">{notice}</p>}
    {!closed&&<form className="flex gap-2" onSubmit={async e=>{
      e.preventDefault()
      if(!text.trim()||sending)return
      setSending(true)
      try{setMessages(await request(url,'POST',{text}));setText('');setNotice('')}
      catch(e){setNotice(e.message)}
      finally{setSending(false)}
    }}>
      <input required maxLength={800} aria-label="Guide message" className="flex-1 min-w-0 rounded-xl p-2 border" placeholder="Ask about the trip…" disabled={sending} value={text} onChange={e=>setText(e.target.value)}/>
      <button className="rounded-xl px-3 bg-slate-900 text-white" disabled={!text.trim()||sending}>Send</button>
    </form>}
  </details>
}