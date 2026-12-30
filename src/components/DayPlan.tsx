import {Link} from 'react-router-dom'
import type {CulturalPlan} from '../data/culturalTripData'
import {AskSarthi,SaveItem} from './TravelActions'

export function makeDays(plan:CulturalPlan,start:string,count:number){
  const gems=plan.hiddenGems||[], foods=plan.seasonalFoods||[]
  return Array.from({length:count},(_,i)=>{
    const date=new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10)
    const stops=gems.filter((_,j)=>j%count===i)
    const meals=foods.filter((_,j)=>j%count===i)
    const title='Day '+(i+1)+' · '+date
    const lines=[
      ...stops.map(g=>g.title+' — '+g.location+' · '+g.bestTimeToVisit),
      ...meals.map(f=>f.name+' — '+f.famousSpot+' · '+f.priceRange)
    ]
    return {title,stops,meals,lines}
  }).filter(day=>day.lines.length)
}

export function DayPlan({plan,date,days,onChange,loading}:{
  plan:CulturalPlan,date:string,days:number,onChange:(n:number)=>void,loading:boolean
}){
  const schedule=makeDays(plan,date,days)
  const limit=Math.max(plan.hiddenGems.length,plan.seasonalFoods.length)
  const search=new URLSearchParams({from:plan.origin||'Delhi',to:plan.destination,date,days:String(days)})
  const details=schedule.map(day=>[day.title,...day.lines].join('\n')).join('\n\n')
  const stays=plan.budgetStays.slice(0,3).map(stay=>stay.name+' · est. ₹'+stay.pricePerNight+'/night')
  return <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="font-serif text-lg font-bold">Your day-by-day itinerary</h3>
      <div className="flex flex-wrap items-center gap-2">
        {limit>0&&<select aria-label="Trip length" value={days} disabled={loading} onChange={e=>onChange(Number(e.target.value))}
          className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold">
          {Array.from({length:Math.min(7,limit)},(_,i)=><option key={i+1} value={i+1}>{i+1} {i?'days':'day'}</option>)}
        </select>}
        <SaveItem disabled={loading} item={{kind:'Plan',title:plan.origin+' → '+plan.destination,city:plan.destination,date,
          body:[plan.tagline,details,stays.join('\n'),plan.sustainability.recommendedTransit].filter(Boolean).join('\n\n'),path:'/planner?'+search}}/>
        <AskSarthi question={'How can I travel between these stops in '+plan.destination+' in '+days+' days? '+plan.hiddenGems.map(g=>g.title).join(', ')}/>
      </div>
    </div>
    {loading?<p role="status" className="mt-2 text-sm text-stone-500">Preparing your stops…</p>:
      schedule.length?<div className="mt-3 space-y-2">
        {schedule.map(day=><details key={day.title} className="rounded-xl bg-stone-50 px-3 py-2.5 text-xs leading-relaxed">
          <summary className="cursor-pointer font-semibold text-stone-800">{day.title} · {day.stops[0]?.title||day.meals[0]?.name}</summary>
          {day.stops.map((g,index)=><p key={index} className="mt-2">
            <a className="font-semibold text-teal-800 underline" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([g.title,g.location,plan.destination].join(', '))}>{g.title} · Map</a>
            {' · '+g.location+' · '+g.bestTimeToVisit}</p>)}
          {day.meals.map((f,index)=><p key={index} className="mt-2"><strong>Try {f.name}</strong> · {f.famousSpot} · {f.priceRange}</p>)}
        </details>)}
        <p className="text-xs text-stone-500">Suggested grouping. Check opening hours and travel times locally.</p>
      </div>:<p className="mt-2 text-xs">No stops available. <Link className="underline" to="/cities">Explore nearby cities</Link></p>}
  </section>
}
