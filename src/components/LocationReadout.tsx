import {useState,useEffect} from 'react'
import {MapContainer,Marker,Popup,TileLayer,useMap} from 'react-leaflet'
import {mapPin} from './mapPin'

type Pin={lat:number,lng:number}

function Follow({point}:{point:Pin}){
  const map=useMap()
  useEffect(()=>{map.panTo(point)},[map,point])
  return null
}

export function CurrentPin({point}:{point:Pin}){
  return <MapContainer center={point} zoom={14} style={{width:'100%',height:'100%'}} scrollWheelZoom={false}>
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors"/>
    <Marker icon={mapPin} position={point} alt="Your position"><Popup>You are here!</Popup></Marker>
    <Follow point={point}/>
  </MapContainer>
}

export function LocationReadout({point,accuracy,sharePin}:{point:Pin|null,accuracy:number|null,sharePin:()=>void}){
  const [copied,setCopied]=useState('')
  if(!point)return null
  const coords=point.lat.toFixed(5)+', '+point.lng.toFixed(5)
  return <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950 p-3 text-xs text-slate-200">
    <div className="font-mono">{coords}
      {accuracy!=null&&<p className="mt-1 text-slate-400">Accuracy about {Math.ceil(accuracy)} m</p>}
    </div>
    <button type="button" className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white" onClick={sharePin}>Share pin</button>
    <button type="button" className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white"
      onClick={async()=>{try{await navigator.clipboard.writeText(coords);setCopied(coords)}catch{prompt('Copy your coordinates',coords)}}}>
      {copied===coords?'Copied':'Copy coordinates'}
    </button>
  </div>
}
