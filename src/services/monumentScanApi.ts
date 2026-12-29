// src/services/monumentScanApi.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { MonumentResult } from "../types/arGuide";
import { request } from "./api";

/**
 * Curated Database of Major Indian Heritage Monuments
 * Features high-definition verified editorial photography, architectural data, and historical records.
 */
export const CURATED_MONUMENTS_DATA: Record<string, MonumentResult> = {
  'taj mahal': {
    name: 'Taj Mahal',
    location: 'Agra, Uttar Pradesh',
    era: '1632–1653 CE (Mughal Era)',
    builtBy: 'Mughal Emperor Shah Jahan',
    architectureStyle: 'Mughal White Makrana Marble with Pietra Dura Stone Inlay',
    history: 'A UNESCO World Heritage site and global architectural masterpiece. Built entirely of ivory-white Makrana marble on the southern bank of the Yamuna River, it stands as the pinnacle of symmetrical Indo-Islamic design.',
    funFacts: [
      'The four minarets are tilted slightly outwards to prevent them from damaging the main dome in case of seismic activity.',
      'The white marble naturally reflects changing sunlight, glowing pinkish at dawn, milky white at noon, and golden under moonlight.',
      'Over 20,000 master craftsmen, calligraphers, and stone artisans contributed to its construction.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['Agra Fort (2.5 km)', 'Mehtab Bagh Garden', 'Itimad-ud-Daulah (Baby Taj)'],
    travelHubTag: 'royal',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Taj_Mahal'
  },
  'bara imambara': {
    name: 'Bara Imambara & Bhul Bhulaiya',
    location: 'Lucknow, Uttar Pradesh',
    era: '1784 CE (Awadh Nawabi Era)',
    builtBy: 'Nawab Asaf-ud-Daula',
    architectureStyle: 'Awadhi Mughal Architecture (Lakhauri Brick & Badami Mortar)',
    history: 'Commissioned as a grand famine-relief initiative for the citizens of Awadh. It features the largest unsupported vaulted central hall in the world, engineered without central pillars or iron girders.',
    funFacts: [
      'The upper tier houses the famous Bhul Bhulaiya (Labyrinth) with 1,024 interconnected corridors and 489 identical doorways.',
      'A precision acoustic gallery allows faint whispers from one end of the 50-meter arched hall to be heard clearly on the opposite side.',
      'Constructed using lightweight hollow roof techniques with traditional limestone, molasses, and urad dal mortar.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['Rumi Darwaza', 'Chota Imambara', 'Husainabad Clock Tower'],
    travelHubTag: 'royal',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Bara_Imambara'
  },
  'rumi darwaza': {
    name: 'Rumi Darwaza (Turkish Gate)',
    location: 'Lucknow, Uttar Pradesh',
    era: '1784 CE',
    builtBy: 'Nawab Asaf-ud-Daula',
    architectureStyle: 'Awadhi Baroque Architecture',
    history: 'Standing 60 feet tall, this iconic monumental gateway is modeled after the historic Bab-i Humayun gate in Istanbul and served as the grand western entrance to royal Lucknow.',
    funFacts: [
      'Originally illuminated at night by an enormous multi-tiered lantern mounted at the crest of the arch.',
      'Has no physical wooden doors; the monumental arch itself forms the gateway, symbolizing Lucknow\'s tehzeeb and hospitality.',
      'Carved with traditional floral and lotus relief motifs celebrating the confluence of regional artisans.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://media.istockphoto.com/id/2167395972/photo/lucknow-uttar-pradesh-india-19-june-2022-rumi-darwaza-gate-in-islamic-architecture-built-by.jpg?s=612x612&w=0&k=20&c=AfV0BcNrODmU4uyd63gp_kQfYB66QOUkASN9YXvzufE=',
    nearbySpots: ['Bara Imambara', 'Picture Gallery Husainabad', 'Teele Wali Masjid'],
    travelHubTag: 'royal',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Rumi_Darwaza'
  },
  'hawa mahal': {
    name: 'Hawa Mahal (Palace of Winds)',
    location: 'Jaipur, Rajasthan',
    era: '1799 CE',
    builtBy: 'Maharaja Sawai Pratap Singh',
    architectureStyle: 'Rajput & Mughal Fusion (Red & Pink Sandstone)',
    history: 'A five-story pyramidal palace facade inspired by the crown of Lord Krishna. Engineered with 953 finely carved jharokha casements allowing royal women to observe daily street festivities undisturbed.',
    funFacts: [
      'The building stands without a deep foundation, leaning at an engineered 87-degree incline.',
      'The venturi effect of its 953 honeycomb windows naturally circulates cool air throughout the interior during Rajasthan summers.',
      'Ramps rather than stairs connect the upper levels to accommodate royal palanquins.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['City Palace Jaipur', 'Jantar Mantar Observatory', 'Johari Bazaar'],
    travelHubTag: 'royal',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Hawa_Mahal'
  },
  'qutub minar': {
    name: 'Qutub Minar',
    location: 'Mehrauli, New Delhi',
    era: '1192–1220 CE (Delhi Sultanate)',
    builtBy: 'Qutb-ud-din Aibak & Shams-ud-din Iltutmish',
    architectureStyle: 'Fluted Red Sandstone & White Marble Minaret',
    history: 'At 72.5 meters tall with 379 spiral steps, this is the world\'s tallest brick minaret. Its five distinct tapering storeys are adorned with angular flutings and intricate carved inscriptions.',
    funFacts: [
      'The complex houses the 1,600-year-old Rustless Iron Pillar from the Gupta era, completely resistant to monsoon corrosion.',
      'The top storeys were restored by Firoz Shah Tughlaq in 1368 CE using white marble after a lightning strike.',
      'Protected and maintained as a UNESCO World Heritage site in South Delhi.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['Alai Darwaza', 'Iron Pillar of Delhi', 'Mehrauli Archaeological Park'],
    travelHubTag: 'spiritual',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Qutb_Minar'
  },
  'amer fort': {
    name: 'Amer Fort (Amber Palace)',
    location: 'Amer, Jaipur, Rajasthan',
    era: '1592 CE',
    builtBy: 'Raja Man Singh I',
    architectureStyle: 'Hindu & Rajput Architecture (Yellow & Pink Sandstone)',
    history: 'Perched on Cheel ka Teela (Hill of Eagles) overlooking Maota Lake. Famous for its opulent Sheesh Mahal (Mirror Palace) where single candle reflections illuminate entire mirrored chambers.',
    funFacts: [
      'Sheesh Mahal was crafted using thousands of convex Belgian glass mirrors imported during the 16th century.',
      'Connected via subterranean escape tunnels to the formidable military fortress of Jaigarh.',
      'Engineered with sophisticated water-lifting wheels powered by Persian hydraulics.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['Sheesh Mahal', 'Jaigarh Fort', 'Panna Meena Kund Stepwell'],
    travelHubTag: 'royal',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Amber_Fort'
  },
  'india gate': {
    name: 'India Gate (National Memorial)',
    location: 'Kartavya Path, New Delhi',
    era: '1921–1931 CE',
    builtBy: 'Sir Edwin Lutyens',
    architectureStyle: 'Neoclassical Triumphal Arch (Bharatpur Red & Yellow Sandstone)',
    history: 'A 42-meter-high national memorial arch on Kartavya Path commemorating 84,000 soldiers of the British Indian Army who served in World War I.',
    funFacts: [
      'The stone walls are inscribed with 13,300 individual names of fallen soldiers.',
      'Features a 28-foot monolithic black granite statue of Netaji Subhas Chandra Bose within the grand stone canopy.',
      'Forms the ceremonial axis connecting Rashtrapati Bhavan to the National Stadium.'
    ],
    confidence: 'high',
    isLiveAI: false,
    isIdentified: true,
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&auto=format&fit=crop&q=80',
    nearbySpots: ['National War Memorial', 'Rashtrapati Bhavan', 'National Museum New Delhi'],
    travelHubTag: 'spiritual',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/India_Gate'
  }
};

async function personalScan(key:string,image:string){
  const model=new GoogleGenerativeAI(key).getGenerativeModel({
    model:'gemini-2.5-flash',generationConfig:{responseMimeType:'application/json'}
  },{timeout:8500})
      const prompt = `You are an expert Indian heritage archaeologist and monument identifier. 
Analyze this photo and identify the Indian historical monument, temple, fort, or landmark shown.
If the photo clearly shows an Indian monument (e.g. Taj Mahal, Bara Imambara, Hawa Mahal, Qutub Minar, Konark Sun Temple, Gateway of India, India Gate, etc.), respond with valid JSON only.
If you cannot identify any monument or the photo is completely unrelated/unclear, set "name": "Unidentified Landmark" and "confidence": "low".

JSON Response Format:
{
  "name": "Exact Name of Indian Monument",
  "location": "City, State, India",
  "era": "Century / Historical Dynasty",
  "builtBy": "Ruler, Dynasty or Architect",
  "architectureStyle": "Specific architectural style and stone/brick materials",
  "history": "2-3 concise historical sentences about its cultural significance.",
  "funFacts": ["Architectural trivia 1", "Engineering/acoustic secret 2", "Cultural detail 3"],
  "nearbySpots": ["Attraction 1", "Attraction 2", "Attraction 3"],
  "travelHubTag": "royal" | "spiritual" | "himalayan" | "wellness" | "family",
  "confidence": "high" | "medium" | "low"
}`;

  const result=await model.generateContent([prompt,{inlineData:{data:image,mimeType:'image/jpeg'}}])
  return result.response.text()
}

function unidentified(reason:string):MonumentResult {
  return {name:'Could Not Identify Monument',location:'India',era:'Unknown',builtBy:'Unknown',
    architectureStyle:'Unknown',history:reason,funFacts:[],confidence:'low',isLiveAI:false,
    isIdentified:false,errorReason:reason}
}

function parsedResult(text:string):MonumentResult{
  const parsed=JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''))
  if(parsed.confidence==='low'||/^(unidentified|unknown|not identified)/i.test(parsed.name)){
    return unidentified('Photo could not be matched to a known Indian monument. Try a clearer angle with good lighting.')
  }
  const isText=(v:unknown)=>typeof v==='string'&&!!v.trim()
  const list=(v:unknown)=>Array.isArray(v)?v.filter(isText):[]
  const funFacts=list(parsed.funFacts),nearbySpots=list(parsed.nearbySpots)
  if(!['medium','high'].includes(parsed.confidence)||!funFacts.length||!nearbySpots.length||
     ![parsed.name,parsed.location,parsed.era,parsed.builtBy,parsed.architectureStyle,parsed.history].every(isText)){
    throw new Error('Incomplete landmark details')
  }
  return {name:parsed.name,location:parsed.location,era:parsed.era,builtBy:parsed.builtBy,
    architectureStyle:parsed.architectureStyle,history:parsed.history,funFacts,nearbySpots,
    travelHubTag:['royal','spiritual','himalayan','wellness','family'].includes(parsed.travelHubTag)?parsed.travelHubTag:'all',
    confidence:parsed.confidence,isIdentified:true,isLiveAI:true}
}

export async function analyzeMonumentPhoto(dataUrl:string):Promise<MonumentResult>{
  const image=dataUrl.replace(/^data:image\/jpeg;base64,/i,'')
  const key=localStorage.getItem('darshana_gemini_api_key')?.trim()
  if(key){
    try{return parsedResult(await personalScan(key,image))}
    catch{ /* A stale browser key must not disable server recognition. */ }
  }
  try{
    const result=await request<{text:string}>('/ai/scan','POST',{image},40000)
    return parsedResult(result.text)
  }catch{
    return unidentified('Recognition is unavailable. Try another photo or choose a monument below.')
  }
}
