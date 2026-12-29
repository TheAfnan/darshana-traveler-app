export type Language = 'en'|'hi'|'hinglish'
export interface ChatEntry { role?: string; type?: string; text: string }
export type Turn = { role:'user'|'model'; text:string }

export function detectLanguage(text:string, preferred:'hi'|'en'): Language {
  if (/\b(in english|english me|english mein)\b/i.test(text))return 'en'
  if (/[\u0900-\u097f]|\bin hindi\b/i.test(text))return 'hi'
  if (/\b(hinglish|kaise|batao|btao|bataiye|ghumne|ghoomne|kya|banao|khana|khane|kitna|kitni|kahan|kaha|mein|mujhe|chahiye|hai|jana|jaun|se|din|ghumu)\b/i.test(text))return 'hinglish'
  return preferred
}

// Send only completed turns, never the initial welcome, feedback or UI metadata.
export function conversation(entries:ChatEntry[]): Turn[] {
  const result:Turn[]=[]
  for (const m of entries.slice(-8)){
    const role=m.role||m.type
    const text=m.text?.trim().slice(0,1000)
    if(!text) continue
    const last=result[result.length-1]
    if(role==='user'){
      if(last?.role==='user')result.pop()
      result.push({role:'user',text})
    }else if(last?.role==='user'&&['model','assistant','bot'].includes(role)){
      result.push({role:'model',text})
    }
  }
  if(result[result.length-1]?.role==='user')result.pop()
  return result.slice(-6)
}

export async function travelAnswer(message:string,history:Turn[],lang:Language){
  const prefix=lang==='hi'?'दार्शना गाइड · ':'DarShana guide · '
  try {
    const {answer}=await import('./guideAnswers')
    return prefix+answer(message,history,lang)
  }catch{
    return prefix+(lang==='hi'?'इंटरनेट से जुड़कर फिर कोशिश करें। आपातकाल में भारत में 112 डायल करें।':
      'Please reconnect and retry. For an emergency in India, call 112 directly.')
  }
}
