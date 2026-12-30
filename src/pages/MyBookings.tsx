import {checkPaymentStatus,resumeCheckout} from '../services/razorpay'
import {todayIndia} from '../services/travelDate'
import {Conversation} from '../components/Guide/Conversation'
import {useTranslation} from 'react-i18next'
import { useCallback, useEffect, useState } from 'react';
import { useNavigate,useSearchParams } from 'react-router-dom';
import { Calendar, Loader, AlertCircle, X, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookingApi } from '../services/api';
import {calendarFile} from '../services/bookingCalendar'
import {HoldTimer} from '../components/Booking/HoldTimer'

const money=(amount:number)=>'₹'+amount.toLocaleString('en-IN')
const statusText=(status:string)=>status.replace(/_/g,' ')

const MyBookings = () => {
  const {t}=useTranslation()
  const { isAuthenticated, user } = useAuth();
  const [params]=useSearchParams()
  const [details,setDetails]=useState(params.get('id')||'')

  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busy,setBusy]=useState('')
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('')
  const query=search.trim().toLowerCase()
  const statuses=Array.from(new Set<string>(bookings.map(b=>b.bookingStatus)))
  const visible=bookings.filter(b=>(!status||b.bookingStatus===status)&&
    (!query||[b.bookingId,b.destination,b.label,b.supplierRef,b.date,b.bookingType]
      .some(value=>value?.toLowerCase().includes(query))))
  const expireHolds=useCallback(()=>{
    setBookings(rows=>rows.map(row=>row.bookingStatus==='awaiting_payment'&&row.expires<=Date.now()
      ?{...row,bookingStatus:'expired'}:row))
  },[])
  useEffect(()=>{
    if(status&&!statuses.includes(status))setStatus('')
  },[status,bookings])
  const replaceRow=(row:any)=>setBookings(prev=>prev.map(b=>b.bookingId===row.bookingId?row:b))
  const [error, setError] = useState('');
  useEffect(()=>{
    if(!isLoading&&params.get('id'))document.getElementById('booking-'+params.get('id'))?.scrollIntoView({block:'center'})
  },[params,isLoading])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    let active=true
    const fetchBookings = async () => {
      setError('')
      setSearch('')
      setStatus('')
      setBookings([])
      setIsLoading(true);
      const response = await bookingApi.getMyBookings();
      if(!active)return
      if (response.success && response.data) {
        const bookingsData = (response.data as any).data || [];
        setBookings(bookingsData);
        // Recover recent captures even if the original checkout window closed.
        for(const row of bookingsData.filter(b=>b.orderId&&!b.paymentId&&b.bookingStatus==='awaiting_payment').slice(0,3)){
          void checkPaymentStatus(row.bookingId).then(updated=>{
            // A background check must not undo a newer cancellation or refund.
            if(active&&updated.paymentId)setBookings(rows=>rows.map(current=>
              current.bookingId===row.bookingId&&['awaiting_payment','expired'].includes(current.bookingStatus)
                ?updated:current))
          }).catch(()=>{})
        }
      } else {
        setError((response as any).error || 'Failed to fetch bookings');
      }
      setIsLoading(false);
    };

    fetchBookings()
    return ()=>{active=false}
  }, [isAuthenticated, user?.id,navigate]);

  const handleCancelBooking = async (booking:any) => {
    if (busy||!confirm(booking.paymentId?'Request cancellation and refund review? Refunds are not immediate.':'Are you sure you want to cancel this booking?'))return
    setBusy(booking.bookingId)
    setError('')
    try{
      const response=await bookingApi.cancel(booking.bookingId,'User requested cancellation')
      if(response.success)replaceRow(response.data)
      else setError(response.error||'Failed to cancel booking')
    }finally{setBusy('')}
  }

  const handlePayment=async(booking:any)=>{
    if(busy)return
    setBusy(booking.bookingId)
    setError('')
    try{
      const row=booking.bookingStatus==='awaiting_payment'?
        await resumeCheckout(booking.bookingId):await checkPaymentStatus(booking.bookingId)
      replaceRow(row)
      if(!row.paymentId)setError('No captured payment found for '+row.bookingId+'.')
    }catch(err){setError(err.message)}
    finally{setBusy('')}
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">{t('My Bookings')}</h1>
          <p className="text-gray-600 mt-2">Welcome, {user?.name}! Here are all your travel bookings.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!isLoading&&bookings.length>1&&(
          <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
            <input type="search" aria-label="Search bookings" placeholder="Destination, tour or booking ID"
              value={search} onChange={e=>setSearch(e.target.value)}
              className="w-full min-w-0 flex-auto rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:border-teal-600 sm:w-auto"/>
            <select aria-label="Filter by booking status" value={status} onChange={e=>setStatus(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm capitalize text-gray-900">
              <option value="">All statuses</option>
              {statuses.map(s=><option key={s} value={s}>{statusText(s)}</option>)}
            </select>
            {(search||status)&&<button type="button" className="text-sm font-semibold text-teal-700 hover:underline"
              onClick={()=>{setSearch('');setStatus('')}}>Clear filters</button>}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader size={32} className="animate-spin text-teal-600" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-lg text-gray-600">No bookings yet</p>
            <p className="text-sm text-gray-500 mt-2">Start booking your next adventure!</p>
            <button
              onClick={() => navigate('/travel-hub')}
              className="mt-6 bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              Browse Travel Options
            </button>
          </div>
        ) : !visible.length ? (
          <p role="status" className="py-6 text-gray-600">No bookings match these filters.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {visible.map((booking) => (
              <div id={'booking-'+booking.bookingId} key={booking._id} className={'break-words '+(details&&details!==booking.bookingId?'print:hidden ':'')+'bg-white rounded-xl shadow hover:shadow-lg transition-shadow overflow-hidden'}>
                <div className="p-6">
                  <div className="flex flex-wrap gap-2 justify-between items-start mb-4">
                    <div className="min-w-0 break-all">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Booking ID</p>
                      <p className="text-lg font-bold text-gray-900">{booking.bookingId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Status</p>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${
                          booking.bookingStatus === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : booking.bookingStatus === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {statusText(booking.bookingStatus).toUpperCase()}
                      </span>
                      {booking.bookingStatus==='awaiting_payment'&&booking.expires&&
                        <HoldTimer expires={booking.expires} onExpire={expireHolds}/>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Type</p>
                      <p className="text-lg font-semibold text-gray-900 capitalize">{booking.bookingType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Passengers</p>
                      <p className="text-lg font-semibold text-gray-900">{booking.passengers.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Date</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(booking.departureDate+'T12:00:00').toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Total Price</p>
                      <p className="text-2xl font-bold text-teal-600">{booking.totalPrice?money(booking.totalPrice):'Awaiting quote'}</p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Passengers:</p>
                    <div className="space-y-2">
                      {booking.passengers.map((passenger: any, idx: number) => (
                        <div key={idx} className="text-sm text-gray-600">
                          {passenger.name}{passenger.email&&' ('+passenger.email+')'}{passenger.phone&&' - '+passenger.phone}
                        </div>
                      ))}
                    </div>
                  </div>

                  {booking.specialRequests && (
                    <div className="border-t mt-4 pt-4">
                      <p className="text-sm font-semibold text-gray-900 mb-1">Special Requests:</p>
                      <p className="text-sm text-gray-600">{booking.specialRequests}</p>
                    </div>
                  )}

                  {details===booking.bookingId&&<div className="mt-4 space-y-1 text-sm text-slate-600">
                    <p className="font-semibold">{[...new Set([booking.label,booking.destination].filter(Boolean))].join(' · ')}</p>
                    {booking.fare&&<p>
                      {booking.units} {booking.bookingType==='stay'?'room':'traveler'}{booking.units!==1?'s':''} × {money(booking.fare.rate)}
                      {' = '+money(booking.fare.base)}
                      {booking.fare.extras>0&&' · Add-ons '+money(booking.fare.extras)}
                      {' · GST '+money(booking.fare.gst)}
                    </p>}
                    {booking.supplierRef && 'Reference '+booking.supplierRef+' · '}
                    {booking.paymentMode==='test'&&'Test mode only. No reservation made. '}
                    {booking.paymentId?'Payment '+booking.paymentId:
                      booking.bookingStatus==='awaiting_payment'||booking.orderId?
                      <button type="button" disabled={!!busy} className="text-teal-700 underline" onClick={()=>handlePayment(booking)}>
                        {busy===booking.bookingId?'Checking...':booking.bookingStatus==='awaiting_payment'?'Resume Razorpay checkout':'Check payment status'}
                      </button>:'No online payment'}
                    {booking.bookingStatus==='requested'&&' · Awaiting operator approval'}
                    {booking.bookingStatus==='refund_requested'&&' · Refund review pending'}
                    {booking.bookingStatus==='confirmed'&&booking.date>=todayIndia()&&booking.paymentMode!=='test'&&
                      <a href={calendarFile(booking)} download={booking.bookingId+'.ics'}
                        className="flex w-fit items-center gap-1 text-teal-700 underline print:hidden">
                        <Calendar size={15}/> Add departure to calendar
                      </a>}
                  </div>}
                  {booking.guideId&&!booking.guideId.startsWith('guide-')&&['requested','confirmed','completed'].includes(booking.bookingStatus)&&<Conversation id={booking.bookingId} closed={booking.bookingStatus==='completed'}/>}
                  <div className="flex flex-wrap gap-3 mt-6 print:hidden">
                    <button onClick={()=>setDetails(details===booking.bookingId?'':booking.bookingId)} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg font-semibold transition-colors">
                      View Details
                    </button>
                    {booking.bookingStatus === 'confirmed' && (
                      <button
                        onClick={() => {setDetails(booking.bookingId);window.setTimeout(()=>window.print(),100)}}
                        className="flex-1 border border-blue-600 text-blue-600 hover:bg-blue-50 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        <Download size={18} /> Ticket
                      </button>
                    )}
                    {['confirmed','requested','awaiting_payment'].includes(booking.bookingStatus) && booking.date>=todayIndia() && (
                      <button
                        disabled={!!busy} onClick={() => handleCancelBooking(booking)}
                        className="flex-1 border border-red-600 text-red-600 hover:bg-red-50 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                      >
                        <X size={18} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
