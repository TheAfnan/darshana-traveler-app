interface Departure {
  bookingId: string
  date: string
  label: string
  destination: string
}

// RFC 5545 text values and physical lines. Keep each line within 75 octets
// without splitting a multibyte character in an Indian place name.
const text=(value:string)=>String(value||'').replace(/[\\;,]/g,'\\$&').replace(/\r\n?|\n/g,'\\n')
const utf8=new TextEncoder()
function fold(line:string){
  let length=0, result=''
  for(const ch of line){
    const size=utf8.encode(ch).length
    if(length+size>75){
      result+='\r\n '
      length=1
    }
    length+=size
    result+=ch
  }
  return result
}

export function calendarFile({bookingId,date,label,destination}:Departure){
  const tomorrow=new Date(Date.parse(date)+86400000).toISOString().slice(0,10)
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  // Only the departure day is known. Preserve the calendar date in every timezone.
  const contents=[
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DarShana//Travel//EN','BEGIN:VEVENT',
    'UID:'+text(bookingId)+'@darshana-traveler-app.vercel.app','DTSTAMP:'+stamp,
    'DTSTART;VALUE=DATE:'+date.replace(/-/g,''),
    'DTEND;VALUE=DATE:'+tomorrow.replace(/-/g,''),
    'SUMMARY:DarShana · '+text(label||destination),
    'LOCATION:'+text(destination),
    'URL:https://darshana-traveler-app.vercel.app/#/my-bookings?id='+encodeURIComponent(bookingId),
    'END:VEVENT','END:VCALENDAR',''
  ].map(fold).join('\r\n')
  return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(contents)
}
