import {useTranslation} from 'react-i18next'
import {useState} from 'react'
import {useAuth} from '../context/AuthContext'
import {Link} from 'react-router-dom'
import {ArrowUp,ArrowDown,Trash2,Download} from 'lucide-react'
import {sameItem,useTravelList,plannerPath,safePath,type SavedItem} from '../hooks/useTravelList'
import {checklist,PackingList} from '../components/PackingList'
import {AskSarthi} from '../components/TravelActions'

const control='inline-flex items-center gap-1 rounded-lg bg-stone-100 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40'
export default function SavedTrips(){
  const {user}=useAuth()
  return <SavedTripsContent key={user?.id||'guest'}/>
}

function SavedTripsContent(){
  const {t}=useTranslation()
  const {list,edit,loading}=useTravelList()
  const [term,setTerm]=useState('')
  const [filter,setFilter]=useState('')
  const [removed,setRemoved]=useState<{item:SavedItem,index:number}>()
  const visible=list.items.filter(item=>(!filter||item.kind===filter)&&
    [item.city,item.title,item.body,item.note,item.date].some(s=>s?.toLowerCase().includes(term.toLowerCase().trim())))
  function update(id:string,change:Partial<SavedItem>){
    edit(data=>{const row=data.items.find(r=>r.id===id);if(row)Object.assign(row,change)})
  }
  function move(id:string,direction:number){
    edit(data=>{
      const index=data.items.findIndex(r=>r.id===id)
      if(index<0||!data.items[index+direction])return
      const [row]=data.items.splice(index,1)
      data.items.splice(index+direction,0,row)
    })
  }
  function download(){
    const entries=visible.map((entry,i)=>[
      (i+1)+'. '+entry.title+(entry.done?' ('+t('Done')+')':''),
      [t(entry.kind),entry.city,entry.date].filter(Boolean).join(' · '),
      entry.body,entry.note&&'Note — '+entry.note
    ].filter(Boolean).join('\n'))
    const packing=[...checklist,...list.custom].map(s=>(list.packed.includes(s)?'[x] ':'[ ] ')+(checklist.includes(s)?t(s):s)).join('\n')
    const text=['DarShana · '+t('Saved Trips'),...entries,t('Packing checklist')+'\n'+packing,t('India emergency number 112')].join('\n\n')
    const link=document.createElement('a')
    link.download='DarShana-trips.txt'
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  if(loading)return null
  return <div className="min-h-screen bg-stone-50 px-4 pb-40 pt-8 text-slate-900">
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-3xl font-bold">{t('Saved Trips')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('Saved in this browser · {{done}} of {{total}} done',{done:list.items.filter(i=>i.done).length,total:list.items.length})}</p></div>
        <button onClick={download} title="Includes visible items, notes and packing checklist" className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white">
          <Download size={16}/>{t('Download offline copy')}
        </button>
      </div>
      <PackingList/>
      {list.items.length>0&&<div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Search saved trips" value={term} onChange={e=>setTerm(e.target.value)}
          placeholder={t('Search places or notes')} className="min-w-0 flex-1 rounded-xl border bg-white px-3 py-2 text-sm"/>
        <select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Saved category" className="rounded-xl border bg-white px-3 py-2 text-sm">
          <option value="">{t('All categories')}</option>
          {Array.from(new Set(list.items.map(r=>r.kind))).map(k=><option key={k} value={k}>{t(k)}</option>)}
        </select>
        {(filter||term)&&<button className={control} onClick={()=>{setFilter('');setTerm('')}}>{t('Clear filters')}</button>}
      </div>}
      {removed&&<div role="status" className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-4 py-2 text-sm">
        {t('Removed')} {removed.item.title}
        <button className={control} onClick={()=>{
          if(edit(data=>{if(!data.items.some(i=>sameItem(i,removed.item)))data.items.splice(removed.index,0,removed.item)}))setRemoved(undefined)
        }}>{t('Undo')}</button>
      </div>}
      {!list.items.length?<div className="rounded-2xl border bg-white p-8 text-center">
        <p className="mb-4">{t('Save a place, itinerary, festival or Sarthi answer to start your list.')}</p>
        <Link className="font-semibold text-teal-700 underline" to="/cities?filter=Hidden+gems">{t('Discover hidden gems')}</Link>
      </div>:!visible.length&&<p role="status">{t('No saved items match these filters.')}</p>}
      {visible.map((item,index)=><article key={item.id} className="space-y-3 break-words rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-teal-700">{[t(item.kind),item.city!==item.title&&item.city,item.date].filter(Boolean).join(' · ')}</span>
          <label className="flex items-center gap-1.5"><input className="accent-teal-700" type="checkbox" checked={item.done} onChange={e=>update(item.id,{done:e.target.checked})}/>{t('Done')}</label>
        </div>
        <h2 className="font-serif text-xl font-bold">{item.title}</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{item.body}</p>
        <textarea rows={2} aria-label={'Notes for '+item.title} placeholder={t('Your notes')} value={item.note} maxLength={1000}
          onChange={e=>update(item.id,{note:e.target.value})} className="w-full rounded-lg border border-stone-200 p-2.5 text-sm"/>
        <div className="flex flex-wrap items-center gap-2">
          {safePath(item.path)&&<Link className={control} to={safePath(item.path)}>{t('Open')} · {t(item.kind)}</Link>}
          {item.city&&item.kind!=='Plan'&&<Link to={plannerPath(item.city,item.date)} className="px-2 text-xs font-semibold text-teal-800 underline">{t('Plan Trip')}</Link>}
          {item.city&&<AskSarthi question={'What should I know before visiting '+item.city+'?'}/>}
          <div className="flex gap-1 sm:ml-auto">
            {!filter&&!term&&<>
              <button className={control} aria-label={'Move up '+item.title} disabled={!index} onClick={()=>move(item.id,-1)}><ArrowUp size={14}/></button>
              <button className={control} aria-label={'Move down '+item.title} disabled={index===visible.length-1} onClick={()=>move(item.id,1)}><ArrowDown size={14}/></button>
            </>}
            <button className={control} aria-label={'Remove '+item.title} onClick={()=>{
              const original=list.items.indexOf(item)
              if(edit(data=>{data.items=data.items.filter(r=>r.id!==item.id)})){
                setRemoved({item,index:original})
                if(visible.length===1){setFilter('');setTerm('')}
              }
            }}><Trash2 size={14}/></button>
          </div>
        </div>
      </article>)}
    </div>
  </div>
}
