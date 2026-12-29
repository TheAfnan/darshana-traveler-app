import {auth} from '../firebase'
import {getBackendUrl} from '../config/api'

export const API_BASE_URL = getBackendUrl().replace(/\/+$/, '') + '/api'
export function guestKey() {
  const key='darshana_guest_session'
  const saved=localStorage.getItem(key)
  if (saved?.startsWith('guest_')) return saved
  const token='guest_'+crypto.randomUUID()
  localStorage.setItem(key,token)
  return token
}

export async function request<T=any>(path:string, method='GET', body?:unknown, timeout=35000):Promise<T> {
  await auth.authStateReady()
  const user=auth.currentUser
  const token=user?.emailVerified?await user.getIdToken():guestKey()
  const response=await fetch(API_BASE_URL+path,{
    method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
    body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(timeout),
  })
  const data=await response.json().catch(()=>null)
  if(!response.ok || data===null)throw new Error(data?.message || 'Service unavailable (HTTP '+response.status+')')
  return data
}
interface ApiResponse<T>{success:boolean;data?:T;error?:string;message?:string}
async function result<T>(path:string,method='GET',body?:unknown):Promise<ApiResponse<T>>{
  try{return {success:true,data:await request<T>(path,method,body)}}
  catch(error){return {success:false,error:error.message,message:error.message}}
}
export const apiClient={
  get<T=any>(path:string,params?:Record<string,any>){
    const query=new URLSearchParams()
    Object.entries(params||{}).forEach(([k,v])=>{if(v!=null)query.set(k,String(v))})
    return result<T>(path+(query.size?'?'+query:''))},
  post:<T=any>(path:string,body?:unknown)=>result<T>(path,'POST',body),
  put:<T=any>(path:string,body?:unknown)=>result<T>(path,'PUT',body),
  delete:<T=any>(path:string)=>result<T>(path,'DELETE'),
  setToken:(v:string)=>localStorage.setItem('token',v),
  clearToken:()=>localStorage.removeItem('token')
}
export const authApi = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    apiClient.put(`/auth/reset-password/${token}`, { password }),
  getProfile: () => apiClient.get('/auth/profile'),
  updateProfile: (data: any) => apiClient.put('/auth/profile', data),
  deleteAccount: () => apiClient.delete('/user/account'),
};

// User APIs
export const userApi = {
  getProfile: () => apiClient.get('/user/profile'),
  updateProfile: (data: any) => apiClient.put('/user/profile', data),
  updateProfileImage: (profileImage: string) =>
    apiClient.put('/user/profile-image', { profileImage }),
  deleteAccount: () => apiClient.delete('/user/account'),
};

// Trip APIs
export const tripApi = {
  getMyTrips: () => apiClient.get('/trips/my-trips'),
  bookTrip: (data: any) => apiClient.post('/bookings', data),
  getTripDetails: (tripId: string) => apiClient.get(`/trips/${tripId}`),
  cancelTrip: (tripId: string) => apiClient.post(`/bookings/${tripId}/cancel`,{}),
};

// Festival APIs
export const festivalApi = {
  getAlerts: (region?: string) =>
    apiClient.get('/festivals/alerts', region ? { region } : undefined),
  subscribeToFestival: (festivalId: string, region?: string) =>
    apiClient.post('/festivals/subscribe', { festivalId, region }),
  unsubscribeFromFestival: (festivalId: string) =>
    apiClient.post('/festivals/unsubscribe', { festivalId }),
  updateNotificationPreferences: (preferences: any) =>
    apiClient.put('/festivals/preferences', preferences),
};

// Language APIs
export const languageApi = {
  getAvailableLanguages: () => apiClient.get('/language/list'),
  getUserLanguage: () => apiClient.get('/language/user-language'),
  updateUserLanguage: (language: string) =>
    apiClient.put('/language/user-language', { language }),
};

// Flight APIs
export const flightApi = {
  search: (from: string, to: string, date: string, passengers: number = 1) =>
    apiClient.get('/flights/search', { from, to, date, passengers }),
  getDetails: (id: string) => apiClient.get(`/flights/${id}`),
  getPopularRoutes: () => apiClient.get('/flights/popular-routes'),
};

// Train APIs
export const trainApi = {
  search: (from: string, to: string, date: string, passengers: number = 1) =>
    apiClient.get('/trains/search', { from, to, date, passengers }),
  getDetails: (id: string) => apiClient.get(`/trains/${id}`),
  getSchedule: (from: string, to: string) =>
    apiClient.get('/trains/schedule', { from, to }),
};

// Transport APIs
export const transportApi = {
  searchCabs: (from: string, to: string, date: string) =>
    apiClient.get('/transport/cabs/search', { from, to, date }),
  searchCruises: (from: string, to: string, date: string) =>
    apiClient.get('/transport/cruises/search', { from, to, date }),
  searchJets: (from: string, to: string, date: string) =>
    apiClient.get('/transport/jets/search', { from, to, date }),
  searchBikes: (from: string, to: string, startDate: string, endDate: string) =>
    apiClient.get('/transport/bikes/search', { from, to, startDate, endDate }),
};

// Booking APIs
export const bookingApi = {
  create: (data: any) => apiClient.post('/bookings', data),
  getMyBookings: () => apiClient.get('/bookings/my-bookings'),
  getBooking: (id: string) => apiClient.get(`/bookings/${id}`),
  cancel: (id: string, reason: string) =>
    apiClient.post(`/bookings/${id}/cancel`, { reason }),
  getStats: () => apiClient.get('/bookings/stats'),
  processPayment: (bookingId: string, paymentData: any) =>
    apiClient.post(`/bookings/${bookingId}/verify`, paymentData),
  shareTrip: (bookingId: string) => apiClient.post(`/bookings/${bookingId}/share`),
  getSharedTrip: (slug: string) => apiClient.get(`/bookings/shared/${slug}`),
  uploadDocuments: (bookingId: string, formData: FormData) => {
    // We need to bypass the default JSON content-type for FormData
    const token = localStorage.getItem('token');
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    return fetch(`${getBackendUrl()}/api/bookings/${bookingId}/documents`, {
      method: 'POST',
      headers,
      body: formData,
    }).then(res => res.json());
  }
};

// Smart Planner APIs
export const plannerApi = {
  getSuggestions: (preferences: any) => apiClient.post('/planner/suggestions', preferences),
  analyzeMood: (emotions: any) => apiClient.post('/planner/mood-analyze', { emotions }),
};

// Review APIs
export const reviewApi = {
  create: (data: any) => apiClient.post('/reviews', data),
  getReviews: (targetId: string) => apiClient.get(`/reviews/${targetId}`),
};

// Safety APIs
export const safetyApi = {
  getResources: (region: string) => apiClient.get('/safety', { region }),
};

// Yatra Shayak APIs
export const yatraShayakApi = {
  chat: (message: string) => apiClient.post('/yatra-shayak/chat', { message }),
};

// Itinerary APIs
export const itineraryApi = {
  getItineraries: () => apiClient.get('/itineraries'),
  createItinerary: (data: any) => apiClient.post('/itineraries', data),
};

// AI APIs
export const aiApi = {
  generatePlan: (data: any) => apiClient.post('/ai/plan', data),
};

