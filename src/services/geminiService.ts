import {deviceReply} from './deviceChat';
import {GoogleGenerativeAI} from '@google/generative-ai';
import {request} from './api';
import {getGroqApiKey, getGroqChatResponse, setGroqApiKey} from './groqService';
import {conversation, detectLanguage, travelAnswer, type ChatEntry, type Language} from './travelGuide';

export const getApiKey = () => localStorage.getItem('darshana_gemini_api_key')?.trim() || '';
export const getChatKey = () => getGroqApiKey() || getApiKey();
export function setCustomApiKey(value:string) {
  const key=value.trim();
  setGroqApiKey(key.startsWith('gsk_') ? key : '');
  if (key && !key.startsWith('gsk_')) localStorage.setItem('darshana_gemini_api_key', key);
  else localStorage.removeItem('darshana_gemini_api_key');
}

// Personal keys only go to the selected provider. Shared credentials stay on Render.
async function personalGemini(key:string, text:string, history:ReturnType<typeof conversation>, lang:Language) {
  const language=lang==='hi'?'Hindi':lang==='hinglish'?'Hinglish in Roman script':'English';
  const model=new GoogleGenerativeAI(key).getGenerativeModel({
    model:'gemini-2.5-flash',
    systemInstruction:'You are Sarthi, DarShana’s Indian travel guide. Answer in '+language+'. Give practical advice. Do not claim live availability or that you sent an alert or booked a trip.'
  },{timeout:9000});
  const result=await model.generateContent({contents:[
    ...history.map(m=>({role:m.role,parts:[{text:m.text}]})),
    {role:'user',parts:[{text}]}
  ]});
  return result.response.text().trim();
}

export async function getChatResponse(entries:ChatEntry[],question:string,preferred:'en'|'hi'='en'):Promise<string> {
  const message=question.trim();
  const lang=detectLanguage(message,preferred);
  const history=conversation(entries);
  if (!message || message.length>3000) return lang==='hi'?'कृपया 1 से 3000 अक्षरों का सवाल भेजें।':'Please enter a question of up to 3,000 characters.';
  let guide:string|undefined;
  if (/\b(?:emergency|sos|ambulance|helpline)\b|आपातकाल|एम्बुलेंस/i.test(message)) {
    return travelAnswer(message,history,lang);
  }
  if (navigator.onLine !== false) {
    try {
      const answer=getGroqApiKey()?await getGroqChatResponse(history,message,lang):
        getApiKey()?await personalGemini(getApiKey(),message,history,lang):null;
      if (answer?.trim()) return answer.trim();
    } catch { /* Continue with the app's configured assistant. */ }
    try {
      const data=await request<{text:string;source?:string}>('/ai/chat','POST',{message,history,lang},35000);
      if (typeof data.text==='string' && data.text.trim()) {
        if(data.source!=='guide')return data.text.trim();
        guide=data.text.trim();
      }
    } catch { /* The bundled guide can answer without a network connection. */ }
  }
  return (await deviceReply(message,history,lang)) || guide || travelAnswer(message,history,lang);
}

export async function translateText(text:string,targetLang:'en'|'hi'):Promise<string> {
  if (!text.trim()) return text;
  const key=getApiKey();
  if (key) {
    try{
      const model=new GoogleGenerativeAI(key).getGenerativeModel({model:'gemini-2.5-flash'},{timeout:9000});
      const result=await model.generateContent('Translate into '+(targetLang==='hi'?'Hindi':'English')+'. Output only the translation.\n'+text);
      if(result.response.text().trim()) return result.response.text().trim();
    }catch{ /* Retry on the app service. */ }
  }
  try{
    const data=await request<{text:string}>('/ai/translate','POST',{text,target:targetLang},32000);
    if(data.text?.trim())return data.text.trim();
  }catch{}
  return targetLang==='hi'?'अभी अनुवाद उपलब्ध नहीं है। कृपया फिर कोशिश करें।':'Translation unavailable. Please try again.';
}
