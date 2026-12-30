// Only one card or assistant message may speak at a time.
let active:AbortController|undefined

export function narrate(value:string,onFinish:(failed:boolean)=>void){
  active?.abort()
  const controller=new AbortController()
  active=controller
  const text=value.replace(/[*#]/g,'').trim()
  const language=/[\u0900-\u097f]/.test(text)?'hi':'en'
  let synth:SpeechSynthesisUtterance|undefined
  let worker:Worker|undefined
  let audio:AudioContext|undefined
  let failed=false
  let timer:number|undefined
  const stop=()=>controller.abort()
  const fail=()=>{failed=true;stop()}
  controller.signal.addEventListener('abort',()=>{
    if(active===controller)active=undefined
    clearTimeout(timer)
    worker?.terminate()
    if(audio)void audio.close().catch(()=>{})
    if(synth)window.speechSynthesis.cancel()
    onFinish(failed)
  },{once:true})

  // Reserve audio playback during the user gesture, before an asynchronous
  // speech error can consume the browser's autoplay permission.
  try{
    if(window.AudioContext){
      audio=new AudioContext()
      void audio.resume().catch(()=>{})
    }
  }catch{audio=undefined}

  function localVoice(){
    if(controller.signal.aborted||worker)return
    clearTimeout(timer)
    if(synth){
      synth=undefined
      window.speechSynthesis.cancel()
    }
    if(!audio||!window.Worker||!window.WebAssembly){fail();return}
    try{
      worker=new Worker(new URL('./narration.worker.ts',import.meta.url),{type:'module'})
      timer=window.setTimeout(fail,60000)
      worker.onerror=fail
      worker.onmessage=async({data})=>{
        worker?.terminate()
        if(!data||!audio){fail();return}
        try{
          const buffer=await audio.decodeAudioData(data)
          if(controller.signal.aborted)return
          await audio.resume()
          if(controller.signal.aborted)return
          clearTimeout(timer)
          const source=audio.createBufferSource()
          source.buffer=buffer
          source.connect(audio.destination)
          source.onended=stop
          source.start()
        }catch{fail()}
      }
      worker.postMessage({text,language})
    }catch{fail()}
  }
  if(!text){fail();return stop}
  try{
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
      localVoice()
      return stop
    }
    const utterance=new SpeechSynthesisUtterance(text)
    synth=utterance
    utterance.lang=language+'-IN'
    const voices=window.speechSynthesis.getVoices()
    const voice=voices.find(v=>v.lang.toLowerCase()===utterance.lang.toLowerCase())||
      voices.find(v=>v.lang.toLowerCase().startsWith(language))
    if(voices.length&&!voice){localVoice();return stop}
    if(voice)utterance.voice=voice
    utterance.onstart=()=>{if(synth===utterance)clearTimeout(timer)}
    utterance.onend=()=>{if(synth===utterance){synth=undefined;stop()}}
    utterance.onerror=e=>{
      if(synth!==utterance||controller.signal.aborted)return
      if(['canceled','interrupted'].includes(e.error))stop()
      else localVoice()
    }
    timer=window.setTimeout(localVoice,5000)
    window.speechSynthesis.speak(utterance)
  }catch{localVoice()}
  return stop
}
