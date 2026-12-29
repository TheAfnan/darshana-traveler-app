import type {Language,Turn} from './travelGuide'

type Session={
  prompt:(text:string,options:{signal:AbortSignal})=>Promise<string>
  destroy:()=>void
}
type DeviceModel={
  availability:()=>Promise<string>
  create:(options:{signal:AbortSignal,initialPrompts:{role:string,content:string}[]})=>Promise<Session>
}

// Chrome's Prompt API is optional. Never ask visitors to install a model or
// send a conversation to another hosted service if the app key is unavailable.
export async function deviceReply(message:string,history:Turn[],lang:Language){
  let session:Session|undefined
  try{
    const model=(window as Window & {LanguageModel?:DeviceModel}).LanguageModel
    if(!model)return
    // Chrome can leave the availability check pending during model setup.
    // A visitor can still use the guide even if the device API never responds.
    const available=await Promise.race([
      model.availability(),
      new Promise(resolve=>setTimeout(()=>resolve('unavailable'),1000)),
    ])
    if(available!=='available')return
    const signal=AbortSignal.timeout(9000)
    const language=lang==='hi'?'Hindi':lang==='hinglish'?'Hinglish in Roman script':'English'
    session=await model.create({signal,initialPrompts:[
      {role:'system',content:'You are Sarthi, an India travel assistant. Give brief practical answers in '+language+'. Ask if the destination is unclear. Never claim live prices, availability, bookings, or emergency dispatch.'},
      ...history.slice(-4).map(t=>({role:t.role==='model'?'assistant':'user',content:t.text}))
    ]})
    const text=(await session.prompt(message,{signal})).trim()
    if(text)return (lang==='hi'?'डिवाइस AI · ':'On-device AI · ')+text
  }catch{
    // Unsupported languages and devices use the DarShana travel guide.
  }finally{session?.destroy()}
}
