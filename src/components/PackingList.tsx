import {useTranslation} from 'react-i18next'
import {useState} from 'react'
import {X} from 'lucide-react'
import {useTravelList} from '../hooks/useTravelList'

export const checklist=['ID and permits','Tickets and reservations','Medicines and prescriptions','Charger and power bank','Reusable water bottle','Weather-appropriate clothing','Offline maps','Emergency contacts']
export function PackingList(){
  const {t}=useTranslation()
  const {list,edit}=useTravelList()
  const [input,setInput]=useState('')
  const [message,setMessage]=useState('')
  const all=[...checklist,...list.custom]
  const count=all.filter(s=>list.packed.includes(s)).length
  return <details className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-800">
    <summary className="cursor-pointer font-bold">{t('Packing checklist')} · {count}/{all.length} {t('ready')}</summary>
    <progress value={count} max={all.length} aria-label="Packing progress" className="mt-4 h-2 w-full accent-teal-600"/>
    <div className="my-4 grid gap-3 sm:grid-cols-2">{all.map(name=>
      <div key={name} className="flex min-w-0 items-center gap-2">
        <label className="flex min-w-0 items-center gap-2 break-words">
          <input type="checkbox" className="accent-teal-700" checked={list.packed.includes(name)}
            onChange={e=>edit(data=>{data.packed=data.packed.filter(s=>s!==name);if(e.target.checked)data.packed.push(name)})}/>
          <span className={'min-w-0 break-words '+(list.packed.includes(name)?'text-stone-500 line-through':'')}>{checklist.includes(name)?t(name):name}</span>
        </label>
        {list.custom.includes(name)&&<button type="button" aria-label={'Remove '+name} className="rounded-lg bg-stone-50 p-1"
          onClick={()=>edit(data=>{data.custom=data.custom.filter(s=>s!==name);data.packed=data.packed.filter(s=>s!==name)})}><X size={14}/></button>}
      </div>)}</div>
    <form className="flex flex-wrap gap-2" onSubmit={e=>{
      e.preventDefault()
      const name=input.trim()
      if(!name)return
      if(all.some(s=>s.toLowerCase()===name.toLowerCase())){setMessage(t('Already on your list.'));return}
      if(edit(data=>data.custom.push(name))){setInput('');setMessage('')}
    }}>
      <input aria-label="Packing item" maxLength={70} value={input} placeholder={t('Add a packing item')} onChange={e=>setInput(e.target.value)} className="min-w-0 flex-1 rounded-xl border p-2"/>
      <button className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white">{t('Add item')}</button>
      {count>0&&<button type="button" className="rounded-xl bg-stone-100 text-xs" onClick={()=>{if(confirm(t('Uncheck all packed items?')))edit(data=>{data.packed=[]})}}>{t('Uncheck all')}</button>}
    </form>
    <p role="status" className="mt-2 text-xs text-stone-500">{message||t('Saved on this device. Keep private details out of this list.')}</p>
  </details>
}
