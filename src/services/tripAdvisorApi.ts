import {request} from './api'
// src/services/tripAdvisorApi.ts

export interface TripAdvisorSpot {
  name: string;
  category: 'Restaurant' | 'Heritage Hotel' | 'Cultural Attraction';
  rating: number; // out of 5
  reviewCount: number;
  rankingText: string;
  topReviewSnippet: string;
  priceLevel: string;
  verifiedBadge: boolean;
}

export interface TripAdvisorResult {
  spots: TripAdvisorSpot[];
  isLive: boolean;
}

const CITY_LOCATION_IDS: Record<string, string> = {
  'lucknow': '297684',
  'varanasi': '297685',
  'jaipur': '304555',
  'ayodhya': '1969472',
  'goa': '297604',
  'delhi': '304551',
  'kolkata': '304558',
  'agra': '297683'
};

const FALLBACK_TRIPADVISOR_DATA: Record<string, TripAdvisorSpot[]> = {
  'lucknow': [
    {
      name: 'Tundey Kababi (Chowk 1905)',
      category: 'Restaurant',
      rating: 4.8,
      reviewCount: 3840,
      rankingText: '#1 of 850 Places to Eat in Lucknow',
      topReviewSnippet: '“The real Galouti Kebab that melts instantly! A 100-year-old culinary institution you cannot miss.”',
      priceLevel: '₹₹',
      verifiedBadge: true
    },
    {
      name: 'Lebua Lucknow (Saraca Estate)',
      category: 'Heritage Hotel',
      rating: 4.7,
      reviewCount: 1210,
      rankingText: 'TripAdvisor Travelers’ Choice Winner 2026',
      topReviewSnippet: '“Pure Awadhi heritage villa with sprawling lawns and traditional tehzeeb hospitality.”',
      priceLevel: '₹₹₹',
      verifiedBadge: true
    }
  ],
  'ayodhya': [
    {
      name: 'Maurya Misthan Bhandar & Peda House',
      category: 'Restaurant',
      rating: 4.9,
      reviewCount: 2450,
      rankingText: '#1 Sweet Shop near Hanuman Garhi',
      topReviewSnippet: '“Fresh desi ghee pedas and satvik breakfast that defines Ayodhya’s devotional flavor.”',
      priceLevel: '₹',
      verifiedBadge: true
    },
    {
      name: 'Saryu Riverfront Heritage B&B',
      category: 'Heritage Hotel',
      rating: 4.8,
      reviewCount: 890,
      rankingText: 'Top Rated Eco-Stay by Saryu Ghats',
      topReviewSnippet: '“Waking up to the morning Saryu aarti from the terrace was an unforgettable spiritual experience.”',
      priceLevel: '₹₹',
      verifiedBadge: true
    }
  ],
  'varanasi': [
    {
      name: 'Kashi Chaat Bhandar (Godowlia)',
      category: 'Restaurant',
      rating: 4.8,
      reviewCount: 5120,
      rankingText: '#1 Street Food Legend in Varanasi',
      topReviewSnippet: '“The Tamatar Chaat and Palak Chaat in clay kulhads are culinary masterstrokes!”',
      priceLevel: '₹',
      verifiedBadge: true
    },
    {
      name: 'BrijRama Palace Heritage Grand',
      category: 'Heritage Hotel',
      rating: 4.9,
      reviewCount: 1940,
      rankingText: '#1 Heritage Palace on Darbhanga Ghat',
      topReviewSnippet: '“Majestic 18th-century stone palace directly on the Ganges with royal private boat rides.”',
      priceLevel: '₹₹₹₹',
      verifiedBadge: true
    }
  ],
  'jaipur': [
    {
      name: 'Laxmi Misthan Bhandar (LMB Johari Bazaar)',
      category: 'Restaurant',
      rating: 4.7,
      reviewCount: 4200,
      rankingText: 'TripAdvisor Certificate of Excellence',
      topReviewSnippet: '“The Royal Rajasthani Dal Baati Churma and Ghewar are worth every single calorie.”',
      priceLevel: '₹₹₹',
      verifiedBadge: true
    }
  ]
};

export async function fetchTripAdvisorSpots(cityName: string): Promise<TripAdvisorResult> {
  const normalized = cityName.trim().toLowerCase();
  const locationId=CITY_LOCATION_IDS[normalized.split(',')[0]]
  if(locationId){
    try{
      const data=await request('/places/restaurants?id='+locationId)
      if(data){
        if (data?.data?.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
          const spots: TripAdvisorSpot[] = data.data.data.slice(0, 2).map((item: any) => ({
            name: item.name || 'Authentic Local Heritage Spot',
            category: 'Restaurant' as const,
            rating: Number(item.averageRating) || 0,
            reviewCount: Number(item.userReviewCount) || 0,
            rankingText: item.rankingDetails || 'TripAdvisor Recommended',
            topReviewSnippet: item.establishmentTypeAndCuisineTags?.[0] ? `Famous for authentic ${item.establishmentTypeAndCuisineTags[0]}` : 'Top rated authentic local flavor.',
            priceLevel: item.priceTag || '₹₹',
            verifiedBadge: true
          }));
          return { spots, isLive: true };
        }
      }
    } catch (err) {
      console.warn('TripAdvisor RapidAPI fetch failed, using curated data:', err);
    }
  }

  // Curated authentic known-city data (marked as fallback, isLive: false)
  for (const key of Object.keys(FALLBACK_TRIPADVISOR_DATA)) {
    if (normalized.split(',')[0]===key) {
      return { spots: FALLBACK_TRIPADVISOR_DATA[key].map(spot=>({...spot,verifiedBadge:false})), isLive: false };
    }
  }

  return {spots:[],isLive:false}
}
