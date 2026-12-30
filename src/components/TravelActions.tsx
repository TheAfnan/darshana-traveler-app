import {Bookmark,BookmarkCheck,MessagesSquare,Volume2,Square} from 'lucide-react'
import {Link} from 'react-router-dom'
import {useTranslation} from 'react-i18next'
import {useEffect,useRef,useState} from 'react'
import {sameItem,useTravelList,type TravelItem} from '../hooks/useTravelList'

const action='inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50'
export function SaveItem({item,disabled=false}:{item:TravelItem,disabled?:boolean}){
  const {list,edit,loading}=useTravelList()
  const {i18n}=useTranslation()
  const hi=i18n.language==='hi'
  if(list.items.some(row=>sameItem(row,item)))return <Link to="/saved" className={action} aria-label={'Open saved '+item.title}>
    <BookmarkCheck size={14}/>{hi?'सहेजा गया':'Saved'}
  </Link>
  return <button type="button" disabled={disabled||loading} className={action}
    aria-label={'Save '+item.title} title="Save to this browser"
    onClick={()=>edit(data=>{
      if(!data.items.some(row=>sameItem(row,item)))data.items.push({...item,id:crypto.randomUUID(),note:'',done:false})
    })}><Bookmark size={14}/>{hi?'सहेजें':'Save'}</button>
}

export function AskSarthi({question}:{question:string}){
  const {t}=useTranslation()
  return <Link className={action} to="/assistant" state={{question}}><MessagesSquare size={14}/>{t('Ask Sarthi')}</Link>
}

export function ReadAloud({value}:{value:string}){
  const {t}=useTranslation()
  const [speaking,setSpeaking]=useState(false)
  const [failed,setFailed]=useState(false)
  const current=useRef<SpeechSynthesisUtterance>()
  function stop(){
    if(current.current){
      current.current=undefined
      speechSynthesis.cancel()
    }
    setSpeaking(false)
  }
  useEffect(()=>{setFailed(false);return stop},[value])
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return null
  function play(){
    if(speaking){stop();return}
    setFailed(false)
    const utterance=new SpeechSynthesisUtterance(value.replace(/[*#]/g,''))
    utterance.lang=/[\u0900-\u097f]/.test(value)?'hi-IN':'en-IN'
    utterance.onend=utterance.onerror=e=>{
      if(current.current!==utterance)return
      current.current=undefined
      setSpeaking(false)
      if(e.type==='error'&&!['interrupted','canceled'].includes((e as SpeechSynthesisErrorEvent).error))setFailed(true)
    }
    current.current=utterance
    speechSynthesis.cancel()
    setSpeaking(true)
    speechSynthesis.speak(utterance)
  }
  return <><button type="button" onClick={play} className={action}>{speaking?<Square size={13}/>:<Volume2 size={14}/>}
    {speaking?t('Stop'):t('Listen')}</button>
    {failed&&<span role="status" className="text-xs text-amber-800">Voice unavailable on this device.</span>}</>
}
