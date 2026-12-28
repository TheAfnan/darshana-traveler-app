// Public read-only checks. No sign-in, orders, provider calls or writes.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const origin='https://darshana-traveler-backend.onrender.com'
const token='guest_'+randomUUID()
async function read(path){
 const r=await fetch(origin+path,{headers:{Authorization:'Bearer '+token,Origin:'https://darshana-traveler-app.vercel.app'},signal:AbortSignal.timeout(90000)})
 assert.equal(r.status,200,path+' responded '+r.status)
 assert.equal(r.headers.get('access-control-allow-origin'),'https://darshana-traveler-app.vercel.app')
 console.log('GET',path,r.status)
 return r.json()
}
assert.ok((await read('/ready')).ready)
assert.ok((await read('/api/language/list')).languages.length>=2)
assert.ok((await read('/api/festivals/alerts')).alerts.length)
assert.ok(Array.isArray(await read('/api/guides')))
assert.ok(Array.isArray((await read('/api/bookings/options')).online))
assert.deepEqual((await read('/api/bookings/my-bookings')).data,[])
assert.deepEqual((await read('/api/trips/my-trips')).upcomingTrips,[])
assert.equal((await read('/api/eco')).points,0)
