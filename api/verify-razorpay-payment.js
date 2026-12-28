// Keep the existing route as a compatibility bridge to the authenticated order service.
export default async function handler(req,res) {
  if(req.method!=='POST') return res.status(405).end()
  if(!req.headers.authorization)return res.status(401).json({message:'Sign in before checkout'})
  const id=req.body?.bookingId
  if(!/^DS-[0-9a-f]{28}$/.test(id))return res.status(400).json({message:'Provide the booking id'})
  const target=(process.env.VITE_BACKEND_URL||'https://darshana-traveler-backend.onrender.com')+'/api/bookings'+'/'+id+'/verify'
  const response=await fetch(target,{method:'POST',headers:{'Content-Type':'application/json',Authorization:req.headers.authorization},body:JSON.stringify(req.body),redirect:'error'})
  res.status(response.status).json(await response.json())
}
