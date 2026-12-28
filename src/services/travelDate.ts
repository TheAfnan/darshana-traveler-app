export function todayIndia(date=new Date()){
  return new Date(date.getTime()+19800000).toISOString().slice(0,10)
}
export function nextSeason(value:string){
  const now=todayIndia()
  if(!/^\d{4}-\d\d-\d\d$/.test(value))return now
  const next=now.slice(0,4)+value.slice(4)
  return next>=now?next:(Number(now.slice(0,4))+1)+value.slice(4)
}
