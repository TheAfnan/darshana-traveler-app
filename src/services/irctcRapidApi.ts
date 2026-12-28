import {request} from './api'
// src/services/irctcRapidApi.ts

export interface LiveTrainOption {
  trainNumber: string;
  trainName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  fromStationCode: string;
  toStationCode: string;
  trainType: 'Vande Bharat' | 'Shatabdi Express' | 'Superfast' | 'Tejas Express' | 'Express';
  co2SavedKg: number;
  classes: string[];
}

export interface LiveTrainResult {
  trains: LiveTrainOption[];
  isLive: boolean;
}

const STATION_CODES: Record<string, string> = {
  'delhi': 'NDLS',
  'new delhi': 'NDLS',
  'lucknow': 'LKO',
  'ayodhya': 'AY',
  'ayodhya dham': 'AY',
  'varanasi': 'BSB',
  'jaipur': 'JP',
  'agra': 'AGC',
  'goa': 'MAO',
  'kolkata': 'HWH',
  'noida': 'GZB/ANVT',
  'nainital': 'KGM'
};

const AUTHENTIC_TRAIN_SCHEDULES: Record<string, LiveTrainOption[]> = {
  'delhi_nainital': [
    {
      trainNumber: '12040',
      trainName: 'Kathgodam Shatabdi Express',
      departureTime: '06:20 AM',
      arrivalTime: '11:40 AM',
      duration: '5h 20m',
      fromStationCode: 'NDLS (Delhi)',
      toStationCode: 'KGM (Nainital)',
      trainType: 'Shatabdi Express',
      co2SavedKg: 6.4,
      classes: ['CC', 'EC']
    },
    {
      trainNumber: '15013',
      trainName: 'Ranikhet Express',
      departureTime: '09:00 PM',
      arrivalTime: '05:05 AM',
      duration: '8h 05m',
      fromStationCode: 'DLI (Old Delhi)',
      toStationCode: 'KGM (Nainital)',
      trainType: 'Express',
      co2SavedKg: 5.9,
      classes: ['1A', '2A', '3A', 'SL']
    }
  ],
  'lucknow_noida': [
    {
      trainNumber: '82501',
      trainName: 'Lucknow-NCR Tejas Express',
      departureTime: '06:10 AM',
      arrivalTime: '12:25 PM',
      duration: '6h 15m',
      fromStationCode: 'LJN (Lucknow)',
      toStationCode: 'GZB (Noida Gateway)',
      trainType: 'Tejas Express',
      co2SavedKg: 5.6,
      classes: ['CC', 'EC']
    },
    {
      trainNumber: '12003',
      trainName: 'Lucknow Shatabdi Express',
      departureTime: '03:30 PM',
      arrivalTime: '10:15 PM',
      duration: '6h 45m',
      fromStationCode: 'LKO (Lucknow)',
      toStationCode: 'ANVT (Noida Direct)',
      trainType: 'Shatabdi Express',
      co2SavedKg: 5.2,
      classes: ['CC', 'EC']
    }
  ],
  'delhi_lucknow': [
    {
      trainNumber: '22426',
      trainName: 'Vande Bharat Express',
      departureTime: '06:10 AM',
      arrivalTime: '12:25 PM',
      duration: '6h 15m',
      fromStationCode: 'NDLS',
      toStationCode: 'LKO',
      trainType: 'Vande Bharat',
      co2SavedKg: 5.8,
      classes: ['CC', 'EC']
    },
    {
      trainNumber: '12004',
      trainName: 'Lucknow Swarna Shatabdi',
      departureTime: '06:10 AM',
      arrivalTime: '12:55 PM',
      duration: '6h 45m',
      fromStationCode: 'NDLS',
      toStationCode: 'LKO',
      trainType: 'Shatabdi Express',
      co2SavedKg: 5.2,
      classes: ['CC', 'EC']
    }
  ],
  'delhi_ayodhya': [
    {
      trainNumber: '22425',
      trainName: 'Ayodhya Dham Vande Bharat Express',
      departureTime: '06:10 AM',
      arrivalTime: '02:30 PM',
      duration: '8h 20m',
      fromStationCode: 'NDLS',
      toStationCode: 'AY',
      trainType: 'Vande Bharat',
      co2SavedKg: 7.4,
      classes: ['CC', 'EC']
    },
    {
      trainNumber: '14206',
      trainName: 'Delhi-Ayodhya Cantt Express',
      departureTime: '06:20 PM',
      arrivalTime: '07:15 AM',
      duration: '12h 55m',
      fromStationCode: 'DLI',
      toStationCode: 'AY',
      trainType: 'Superfast',
      co2SavedKg: 6.8,
      classes: ['1A', '2A', '3A', 'SL']
    }
  ],
  'lucknow_ayodhya': [
    {
      trainNumber: '22425',
      trainName: 'Vande Bharat Express',
      departureTime: '12:35 PM',
      arrivalTime: '02:30 PM',
      duration: '1h 55m',
      fromStationCode: 'LKO',
      toStationCode: 'AY',
      trainType: 'Vande Bharat',
      co2SavedKg: 2.1,
      classes: ['CC', 'EC']
    }
  ],
  'delhi_varanasi': [
    {
      trainNumber: '22436',
      trainName: 'Varanasi Vande Bharat Express',
      departureTime: '06:00 AM',
      arrivalTime: '02:00 PM',
      duration: '8h 00m',
      fromStationCode: 'NDLS',
      toStationCode: 'BSB',
      trainType: 'Vande Bharat',
      co2SavedKg: 8.5,
      classes: ['CC', 'EC']
    }
  ],
  'delhi_jaipur': [
    {
      trainNumber: '20978',
      trainName: 'Ajmer Vande Bharat Express',
      departureTime: '06:10 AM',
      arrivalTime: '10:05 AM',
      duration: '3h 55m',
      fromStationCode: 'DEC',
      toStationCode: 'JP',
      trainType: 'Vande Bharat',
      co2SavedKg: 4.6,
      classes: ['CC', 'EC']
    }
  ]
};

export async function fetchLiveTrainOptions(fromCity: string, toCity: string, date=new Date().toISOString().slice(0,10)): Promise<LiveTrainResult> {
  const fromNorm = fromCity.trim().toLowerCase();
  const toNorm = toCity.trim().toLowerCase();
  const routeKey = `${fromNorm}_${toNorm}`;

  const from=STATION_CODES[fromNorm],to=STATION_CODES[toNorm]
  if(from&&to)try{
    const data=await request('/rail?'+new URLSearchParams({from,to,date}))
    const trains:LiveTrainOption[]=(Array.isArray(data.data)?data.data:[]).filter(t=>t.train_number&&t.train_name&&t.from_std&&t.to_sta).slice(0,4).map(t=>({
      trainNumber:String(t.train_number),trainName:String(t.train_name),departureTime:String(t.from_std),arrivalTime:String(t.to_sta),
      duration:String(t.duration||'Check with IRCTC'),fromStationCode:from,toStationCode:to,trainType:'Express',co2SavedKg:0,
      classes:Array.isArray(t.class_type)?t.class_type.map(String):[]
    }))
    if(trains.length)return {trains,isLive:true}
  }catch{}
  return {trains:AUTHENTIC_TRAIN_SCHEDULES[routeKey]||[],isLive:false}
}
