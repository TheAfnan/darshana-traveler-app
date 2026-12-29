import {attractions,cityPoints,places} from './guideData'
import type {Turn,Language} from './travelGuide'

type Guide={sights:string[];food:string;hidden:string;season?:string;daily?:number}
const guides:Record<string,Guide>={
  lucknow:{sights:['Bara Imambara, Rumi Darwaza and Chowk','The Residency, Hazratganj and a Gomti river walk','Chhota Imambara and Husainabad Clock Tower'],food:'Galouti kebabs at Tunday Kababi, basket chaat in Hazratganj and Prakash kulfi in Aminabad',hidden:'Chowk chikankari workshops, Dilkusha Kothi and Satkhanda',season:'Oct–Mar',daily:1800},
  delhi:{sights:['Red Fort and Chandni Chowk','Humayun’s Tomb and Lodhi Garden','Qutub Minar and Mehrauli Archaeological Park'],food:'Chole bhature, Old Delhi parathas and Daulat ki chaat in winter',hidden:'Agrasen ki Baoli, Sunder Nursery and the Lodhi Art District',season:'Oct–Mar',daily:2200},
  agra:{sights:['Taj Mahal (closed Fridays), Agra Fort and Mehtab Bagh','Itmad-ud-Daulah and Kinari Bazaar','Fatehpur Sikri day trip'],food:'Bedai with aloo sabzi, jalebi and Agra petha',hidden:'Chini ka Rauza, Ram Bagh and the lesser-visited Kachhpura heritage walk'},
  jaipur:{sights:['Amber Fort and Panna Meena ka Kund','Hawa Mahal, City Palace and Jantar Mantar','Albert Hall Museum and a Sanganer block-print workshop'],food:'Pyaaz kachori, dal baati churma and ghewar',hidden:'Galta Ji, Panna Meena ka Kund and the block printers of Sanganer'},
  varanasi:{sights:['Assi Ghat at sunrise, old lanes and Dashashwamedh Ghat for evening Ganga Aarti','Sarnath and the archaeological museum','Ramnagar Fort and a Banarasi weaving workshop'],food:'Kachori sabzi, tamatar chaat, lassi and winter malaiyo',hidden:'Lolark Kund and the silk weavers of Sarai Mohana'},
  goa:{sights:['Panaji’s Fontainhas quarter and Old Goa churches','Reis Magos Fort and Candolim','Margao market and Benaulim Beach'],food:'Goan fish curry, poi bread, mushroom xacuti and bebinca',hidden:'Chorão Island, Divar Island and the lanes of São Tomé in Panaji'},
  mumbai:{sights:['Gateway of India, Kala Ghoda and Marine Drive','Elephanta Caves, subject to ferry operations','Bandra’s heritage lanes and Bandstand'],food:'Vada pav, pav bhaji, bhel puri and Bombay sandwiches',hidden:'Khotachiwadi and the heritage homes in Ranwar Village'},
  kolkata:{sights:['Victoria Memorial and St Paul’s Cathedral','College Street and Indian Coffee House','Kumartuli and the Hooghly riverfront'],food:'Kathi rolls, puchka, mishti doi and sandesh',hidden:'Bow Barracks and the artisan workshops in Kumartuli'},
  kerala:{sights:['Fort Kochi and Mattancherry','Transfer to Munnar and explore its tea estates','Munnar viewpoints and local markets','Alappuzha backwaters by public ferry'],food:'Appam, vegetable stew, puttu and Kerala sadya',hidden:'Kumbalangi village and the canals of Munroe Island'},
  ayodhya:{sights:['Ram Mandir and Hanuman Garhi','Kanak Bhawan and the Saryu ghats'],food:'Bedmi puri, local peda and kachori',hidden:'Guptar Ghat and the gardens around Gulab Bari',daily:1600,season:'Oct–Mar'},
  bangalore:{sights:['Lalbagh and Basavanagudi','Cubbon Park, Vidhana Soudha exterior and Church Street'],food:'Benne dosa, idli and filter coffee',hidden:'Gavipuram and the lanes of Malleswaram',daily:2200,season:'Oct–Feb'},
  hyderabad:{sights:['Charminar, Laad Bazaar and Chowmahalla Palace','Golconda Fort and Qutb Shahi Tombs'],food:'Hyderabadi biryani, Irani chai and double ka meetha',hidden:'Paigah Tombs and the old lanes around Purani Haveli'},
  chennai:{sights:['Kapaleeshwarar Temple and Mylapore','Fort St George and Marina Beach'],food:'Idli, filter coffee and a traditional Tamil lunch',hidden:'The heritage houses of George Town and the Theosophical Society gardens when open'},
  manali:{sights:['Hadimba Temple and Old Manali','Solang Valley, subject to road conditions','Naggar Castle and nearby galleries'],food:'Siddu, trout and Himachali dham',hidden:'Naggar village and the Jana waterfall trail'},
  rishikesh:{sights:['Ram Jhula and Parmarth Niketan','Beatles Ashram and Triveni Ghat'],food:'Aloo puri, kachori and a Garhwali thali',hidden:'Neer Garh waterfall outside the monsoon'},
  udaipur:{sights:['City Palace and Lake Pichola','Fateh Sagar and Saheliyon ki Bari'],food:'Dal baati, mirchi vada and gatte ki sabzi',hidden:'Ahar cenotaphs and the old lanes of Bhattiyani Chohatta'},
  hampi:{sights:['Virupaksha Temple and Hemakuta Hill','Vittala Temple, the stone chariot and the royal enclosure'],food:'Jolada rotti and North Karnataka thali',hidden:'The riverside ruins around the Achyutaraya temple'},
  amritsar:{sights:['Golden Temple and Jallianwala Bagh','Partition Museum and Gobindgarh Fort'],food:'Amritsari kulcha, chole and lassi',hidden:'The streets of Qila Ahluwalia and the Partition Museum'},
  tawang:{sights:['Tawang Monastery and the local market','War Memorial and Shonga-tser Lake if permitted'],food:'Thukpa, momos and butter tea',hidden:'Urgelling Monastery and the craft centre. Check permits and acclimatize before high passes.'}
}

const aliases:Record<string,string>={
  'new delhi':'delhi',dilli:'delhi',दिल्ली:'delhi',लखनऊ:'lucknow',lko:'lucknow',आगरा:'agra','taj mahal':'agra',ताजमहल:'agra',
  जयपुर:'jaipur',गोवा:'goa',मुंबई:'mumbai',बनारस:'varanasi',काशी:'varanasi',वाराणसी:'varanasi',banaras:'varanasi',kashi:'varanasi',
  बेंगलुरु:'bangalore',bengaluru:'bangalore',bombay:'mumbai',calcutta:'kolkata',कोलकाता:'kolkata',अयोध्या:'ayodhya',केरल:'kerala',
  pondicherry:'puducherry',mysuru:'mysore',spiti:'spiti valley',मनाली:'manali',उदयपुर:'udaipur',शिमला:'shimla',ऋषिकेश:'rishikesh',हैदराबाद:'hyderabad',
  पुणे:'pune',चेन्नई:'chennai',अमृतसर:'amritsar',लद्दाख:'ladakh',हंपी:'hampi',तवांग:'tawang'
}
const clean=(v:string)=>v.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
const canonical=(v:string)=>aliases[clean(v)]||clean(v)
const byCity=new Map(places.map(item=>[canonical(item.id),item]))
const points=new Map(cityPoints.map(city=>[canonical(city.name),city]))
const names=[...new Set([...Object.keys(aliases),...Object.keys(guides),...points.keys(),...byCity.keys()])].sort((a,b)=>b.length-a.length)
const pattern=new RegExp('(?:^| )('+names.join('|')+')(?= |$)','gu')
function mentions(query:string){
  return [...new Set(Array.from(clean(query).matchAll(pattern),m=>canonical(m[1])))]
}
const display=(id:string)=>id.replace(/\b\w/g,c=>c.toUpperCase())
const numberWords:Record<string,number>={one:1,ek:1,एक:1,two:2,do:2,दो:2,three:3,teen:3,तीन:3,four:4,char:4,चार:4,five:5,paanch:5,पाँच:5,seven:7,सात:7}
function daysIn(q:string){
  const token=q.match(/(?:^|\s)([\p{L}\p{M}]+|\d{1,2})\s*(?:days?\b|din\b|दिन)/u)?.[1]
  return (token&&numberWords[token])||Number(token)||0
}
const last=<T,>(items:T[])=>items[items.length-1]

// Return only catalogue facts as model context, never interpolated user text.
export function landmarkNotes(message:string,history:Turn[]){
  const q=' '+clean(message)+' '
  const named=attractions.filter(a=>!a.month&&q.includes(' '+clean(a.name.split('(')[0])+' '))
  const city=last(mentions(message))||last(history.filter(t=>t.role==='user').flatMap(t=>mentions(t.text)))
  const nearby=city?attractions.filter(a=>!a.month&&canonical((a.location||'').split(',')[0])===city):[]
  return [...new Set([...named,...nearby].map(a=>[a.name,a.location,a.summary].filter(Boolean).join(' — ')))].slice(0,5)
}
const routes:Record<string,string>={
 'agra lucknow':'335 km · Agra–Lucknow Expressway','agra delhi':'230 km · Yamuna Expressway',
 'delhi jaipur':'280 km · NH 48','agra jaipur':'240 km · NH 21','delhi lucknow':'550 km · Yamuna and Agra–Lucknow expressways',
 'mumbai pune':'150 km · Mumbai–Pune Expressway','bangalore mysore':'145 km · NH 275','delhi rishikesh':'245 km · via Meerut and Haridwar'
}
function straightDistance(a:string,b:string){
  const p=points.get(a),q=points.get(b)
  if(!p||!q)return null
  const rad=Math.PI/180
  const h=Math.sin((q.lat-p.lat)*rad/2)**2+Math.cos(p.lat*rad)*Math.cos(q.lat*rad)*Math.sin((q.lng-p.lng)*rad/2)**2
  return Math.round(12742*Math.asin(Math.min(1,Math.sqrt(h))))
}

export function answer(message:string,history:Turn[],lang:Language):string{
  const say=(en:string,hi:string,hinglish:string)=>lang==='hi'?hi:lang==='hinglish'?hinglish:en
  const q=clean(message).replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406))
  const previous=history.filter(m=>m.role==='user').map(m=>clean(m.text)).reverse()
  const current=mentions(q)
  const earlier=previous.map(mentions).find(a=>a.length)||[]
  const city=last(current)||last(earlier)
  const name=city?display(city):''
  const item=byCity.get(city)
  const guide=guides[city]
  const destination=current.length>0
  const dayCount=daysIn(q)||(!destination||city===last(earlier)?daysIn(previous.find(daysIn)||''):0)
  const currency=(n:number)=>'₹'+n.toLocaleString('en-IN')

  if(/\b(sos|emergency|helpline|ambulance|police|danger|unsafe|safety|safe|sos)\b|सुरक्षा|आपात|खतरा|पुलिस/.test(q)){
    return say('In immediate danger in India, call 112. I cannot dispatch help. Share your location with someone you trust from Safety. For solo travel, use registered transport, verify the plate and avoid isolated areas after dark.',
      'भारत में तुरंत मदद के लिए 112 पर कॉल करें। मैं मदद नहीं भेज सकता। Safety से किसी भरोसेमंद व्यक्ति को लोकेशन भेजें। अकेले सफर में गाड़ी का नंबर जाँचें और रात में सुनसान रास्तों से बचें।',
      'Emergency mein India mein 112 par call karein. Main help dispatch nahi kar sakta. Safety se kisi trusted contact ke saath location share karein. Gaadi ka number check karein aur raat mein sunsaan raaste avoid karein.')
  }
  if(/\b(cancel|refund|my bookings|payment failed|booking status)\b|रद्द|रिफंड/.test(q))
    return say('Open My Bookings in the same account or guest browser. Select View Details to check status, or Cancel for an eligible trip. Paid cancellations need refund review. Check the transaction before paying again.',
      'उसी खाते में My Bookings खोलें। View Details से स्थिति देखें। पात्र बुकिंग के लिए Cancel चुनें। भुगतान हो चुका है तो रिफंड की समीक्षा होगी।',
      'Usi account mein My Bookings kholein. View Details se status dekhein aur eligible trip ke liye Cancel chunein. Paid booking ka refund review hota hai.')
  if(/\b(book|booking|hotel|hotels|homestay|stay|tour guide|local guide|package)\b|बुक|होटल|ठहर/.test(q)&&!/\b(train|flight|bus)\b/.test(q))
    return say('For '+(name||'your trip')+', open AI Planner for stays, Local Guides for a guide request, or Travel Hub for packages. Choose a date and group size. A request is pending until confirmed in My Bookings.',
      (name||'अपनी यात्रा')+' के लिए AI Planner में ठहरने की जगह, Local Guides में गाइड या Travel Hub में पैकेज चुनें। तारीख और यात्रियों की संख्या भरें। पुष्टि My Bookings में देखें।',
      (name||'Trip')+' ke liye AI Planner mein stay, Local Guides mein guide ya Travel Hub mein package chunein. Date aur group size bharein. Confirmation My Bookings mein check karein.')
  if(/language|भाषा/.test(q)&&/change|switch|hindi|english|बदल/.test(q))
    return say('Open Language from the side menu to select Hindi or English. In the full Assistant, tap the language button in the header.','साइड मेनू में Language खोलकर हिन्दी या अंग्रेज़ी चुनें। Assistant में ऊपर भी भाषा बदल सकते हैं।','Side menu mein Language kholein, ya Assistant ke header se Hindi aur English switch karein.')
  if(/\b(password|reset|login|sign in)\b|पासवर्ड/.test(q))
    return say('Open Login and use your verified email or Google. Choose Forgot password for an email reset link. Never share a password or OTP here.','Login में अपना ईमेल या Google चुनें। पासवर्ड बदलने के लिए Forgot password चुनें। OTP कभी साझा न करें।','Login mein verified email ya Google chunein. Password bhool gaye to Forgot password use karein. OTP share na karein.')
  if(/\b(thanks|thank you|shukriya|dhanyavaad)\b|धन्यवाद/.test(q)&&q.length<25)
    return say('Happy travels!','आपकी यात्रा शुभ हो!','Aapki journey achhi rahe!')
  if(/^(hi|hello|hey|namaste|hii+|नमस्ते|who are you)( sarthi)?$/.test(q))
    return say('Namaste! I’m Sarthi. Which destination are you exploring and how many days do you have?','नमस्ते! मैं सारथी हूँ। आप कहाँ और कितने दिनों के लिए जाना चाहते हैं?','Namaste! Main Sarthi hoon. Kahan jaana hai aur kitne din ke liye?')

  if(/train vs bus|train vs flight|ट्रेन और फ्लाइट बुकिंग/.test(q))
    return say('For long trips compare overnight trains on IRCTC against total flight costs including baggage and airport transfers. For shorter routes check the state bus operator. Confirm schedules before payment.','लंबी यात्रा के लिए IRCTC पर रात की ट्रेन और विमान का पूरा खर्च मिलाएँ। छोटी दूरी के लिए राज्य परिवहन की बस देखें। भुगतान से पहले समय जाँचें।','Long trip ke liye IRCTC par overnight train aur flight ka total kharcha compare karein. Short route par state bus bhi dekhein.')
  const route=/\b(distance|route|how far|km|kilometres?|kitni dur|doori|duri|kaise pahu[n]?ch\w*|train|flight|bus|drive)\b|दूरी|कितनी दूर|रास्ता|ट्रेन/.test(q)
  const pair=current.length>=2?current:current.length===1?(earlier.length?[last(earlier),city]:current):earlier
  if(!route&&current.length===1&&q===city&&earlier.length===1&&earlier[0]!==city&&/distance|route|doori|दूरी/.test(previous[0]||''))
    return answer(earlier[0]+' to '+city+' distance',[],lang)
  if(route||current.length===2&&/\b(to|se)\b|से/.test(q)&&!daysIn(q)){
    const [from,to]=pair
    if(!from||!to||from===to)return say('Which two cities are you travelling between?','आप किस शहर से किस शहर तक जा रहे हैं?','Kaun se shehar se kahan jaana hai?')
    const road=routes[[from,to].sort().join(' ')]
    const direct=straightDistance(from,to)
    const estimate=road?say('Approximate road distance','सड़क से अनुमानित दूरी','Road se lagbhag')+' '+road:
      direct?say('Straight-line estimate','सीधी दूरी लगभग','Seedhi doori lagbhag')+' '+direct+' km':
      say('Check the route on Maps.','Maps में रास्ता देखें।','Maps par route dekhein.')
    return display(from)+' → '+display(to)+'\n'+estimate+'\n'+say('Check current traffic on Maps or train times and availability on IRCTC before leaving.','निकलने से पहले Maps में ट्रैफिक या IRCTC पर ट्रेन और सीट की उपलब्धता जाँचें।','Nikalne se pehle Maps par traffic ya IRCTC par train timing aur seats check karein.')
  }
  const match=attractions.find(x=>(' '+q+' ').includes(' '+clean(x.name.split('(')[0])+' '))
  const food=/\b(food|foods|dish\w*|snack\w*|street food|cuisine\w*|eat|restaurant\w*|biryani|kebab\w*|khana|khaana|khaun|khau|khane|khae|khao)\b|खान|खाऊ|व्यंजन|भोजन/.test(q)
  if(food&&!daysIn(q)){
    if(guide?.food)return name+' · '+say('Local food to try','स्थानीय व्यंजन','Yeh try karein')+'\n'+guide.food+'.'
    if(!city)return say('Try these street foods','ये स्थानीय व्यंजन आज़माएँ','Yeh street foods try karein')+'\n• Delhi — chole bhature\n• Mumbai — vada pav\n• Lucknow — basket chaat\n• Kolkata — puchka\n• Chennai — idli and filter coffee'
    return say('I don’t have a verified menu for ','मेरे पास यहाँ के व्यंजनों की जानकारी नहीं है। ','Mere paas verified food list nahi hai — ')+name+'. '+say('Check the AI Planner dining section or ask a local guide about seasonal dishes.','AI Planner में खाने के सुझाव देखें।','AI Planner mein local food options dekhein.')
  }
  if(match&&!daysIn(q)&&!q.includes('itinerary'))return [match.name,match.location,match.month,match.summary].filter(Boolean).join('\n')
  if(/festival|त्योहार|त्यौहार|उत्सव/.test(q)){
    const festivals=attractions.filter(a=>a.month&&(!city||clean(a.location||'').includes(city))).slice(0,4)
    return [...festivals.map(f=>f.name+' · '+f.month),say('Use Festival Alerts to filter by region. Check local dates for the year you travel.','Festival Alerts में क्षेत्र चुनें और यात्रा के वर्ष की तारीखें जाँचें।','Festival Alerts mein region chunein aur is saal ki dates confirm karein.')].join('\n')
  }
  if(/best time|when to visit|weather|season|mausam|kab ja|कब जाए|मौसम/.test(q)&&city){
    const season=guide?.season||item?.bestTime
    return [name,season,say('Check the local weather forecast before departure.','यात्रा से पहले स्थानीय मौसम का अनुमान देखें।','Jaane se pehle local weather check karein.')].filter(Boolean).join(' · ')
  }
  const budget=/\b(budget|price|cost|expense\w*|kharcha|kharch|kitna|cheap|affordable)\b|बजट|खर्च/.test(q)
  const daily=guide?.daily||item?.pricePerDay
  const count=dayCount||1
  const people=Number(q.match(/(?:^| )(\d{1,2}) (?:people|persons|travellers|travelers|adults|log|लोग)/)?.[1]||1)
  const cost= daily? say('Indicative daily budget','अनुमानित दैनिक बजट','Har din ka andaaza')+' '+currency(daily)+' × '+count+' '+say('days','दिन','din')+' × '+people+' = '+currency(daily*count*people)+' '+say('before intercity travel.','शहरों के बीच किराया अलग है।','plus intercity travel.'):''
  if(budget && !/\b(plan|itinerary)\b/.test(q)){
    if(cost)return name+' · '+cost
    return say('For a lower budget, use local buses, choose a homestay and group nearby sights. Which city, how many days and how many people?','कम खर्च के लिए स्थानीय बस और होमस्टे चुनें। कौन सा शहर, कितने दिन और कितने लोग?','Budget bachane ke liye local bus aur homestay chunein. Kaunsa shehar, kitne din aur kitne log?')
  }
  if(/north india|उत्तर भारत/.test(q))return say('Suggested North India circuit','उत्तर भारत की यात्रा','North India ka plan')+'\n1–2 · Delhi — Red Fort, Humayun’s Tomb, Qutub Minar\n3–4 · Agra — Taj Mahal (closed Fridays), Agra Fort, Fatehpur Sikri\n5–7 · Jaipur — Amber Fort, City Palace, Sanganer workshops'
  const hidden=/hidden|offbeat|lesser|secret|underrated|छिप|अनदेख/.test(q)
  if(/heritage.*(experience|travel)|cultural experience|सांस्कृतिक धरोहर/.test(q)&&!city)
    return say('Try a weaving visit near Varanasi, a block-printing workshop in Sanganer or a guided heritage walk in Hampi. Ask before photographing artisans.','वाराणसी में बुनकरों से मिलें, सांगानेर में ब्लॉक प्रिंटिंग देखें या हम्पी में गाइड के साथ घूमें। फोटो लेने से पहले अनुमति लें।','Varanasi mein weaving, Sanganer mein block printing aur Hampi mein heritage walk try karein.')
  if(!city && /south india|दक्षिण भारत/.test(q))
    return say('Suggested South India circuit','दक्षिण भारत की यात्रा','South India ka plan')+'\n1–2 · Bengaluru — Lalbagh, Basavanagudi\n3–4 · Mysuru — palace, Devaraja Market\n5–6 · Coorg — coffee plantations, Madikeri'
  if(guide){
    if(hidden&&!daysIn(q))return name+' · '+say('Less crowded options','कम चर्चित जगहें','Kuch hatke jagah')+'\n'+guide.hidden
    const stops=[...guide.sights,guide.hidden]
    const extra=dayCount>stops.length?dayCount-stops.length:0
    return [name,...stops.slice(0,dayCount||3).map((s,i)=>say('Day','दिन','Din')+' '+(i+1)+' · '+s),
      extra?extra+' '+say('additional days open for rest, markets or a guided visit.','दिन आराम या स्थानीय बाज़ार के लिए रखें।','din rest aur local markets ke liye rakhein.'):'',
      say('Try','ज़रूर चखें','Try karein')+' · '+guide.food,budget?cost:''].filter(Boolean).join('\n')
  }
  if(city&&points.has(city)&&!item){
    const suggestions=attractions.filter(x=>clean(x.location||'').includes(city)).map(x=>x.name)
    const sameState=places.filter(x=>x.state===points.get(city)?.state)
    return [name,...suggestions.slice(0,3),say('Explore in this state','इस राज्य में देखें','Is state mein dekhein')+' · '+(sameState.slice(0,3).map(x=>x.title).join(', ')||points.get(city)?.state),say('Open AI Planner and enter your travel dates.','AI Planner में अपनी यात्रा की तारीखें डालें।','AI Planner mein dates daalein.')].join('\n')
  }
  if(item)return [item.title,item.description,item.tags.join(' · '),item.bestTime,cost].filter(Boolean).join('\n')
  const regional=places.filter(x=>x.state&&(' '+q+' ').includes(' '+clean(x.state)+' '))
  if(regional.length)return regional.slice(0,5).map(x=>'• '+x.title+' · '+x.tags.join(', ')+' · '+x.bestTime).join('\n')
  if(hidden||/places to visit|destinations|adventure|घूमने|जगह|रोमांच/.test(q)){
    return say('Four ideas for your next trip','आपकी अगली यात्रा के लिए चार सुझाव','Agli trip ke liye chaar ideas')+'\n• Hampi — riverside ruins\n• Tawang — Urgelling Monastery\n• Meghalaya — Mawphlang sacred grove with a local guide\n• Badami — rock-cut cave temples'
  }
  if(/payment|upi|currency|मुद्रा|भुगतान/.test(q))
    return say('India uses INR. Carry some rupees for small shops. Pay by UPI only with an eligible app. Never share a PIN or OTP.','भारत में रुपये चलते हैं। कुछ नकद रखें और UPI पिन या OTP किसी से साझा न करें।','India mein INR chalta hai. Thoda cash rakhein aur UPI PIN ya OTP kisi se share na karein.')
  return say('Which Indian destination should I look up? Try “2 days in Jaipur”, “Delhi to Agra distance” or “hidden gems in Goa”.','किस भारतीय शहर के बारे में जानना है? जैसे “जयपुर में 2 दिन” या “दिल्ली से आगरा की दूरी”।','Kis Indian city ke baare mein poochna hai? Jaise “Jaipur mein 2 din” ya “Delhi se Agra ki doori”.')
}
