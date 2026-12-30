import {SaveItem} from '../components/TravelActions'
import {todayIndia} from '../services/travelDate'
import {
	Calendar,
	Clock,
	Copy,
	Map as MapIcon,
	Printer,
	Share2,
	Sparkles,
	Users,
	X
} from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import type { HighlightSlide } from "../components/HighlightSlideBar";
import HighlightSlideBar from "../components/HighlightSlideBar";

type Section = {
	id: string;
	title: string;
	goal: string;
	status: "Not started" | "Planned" | "In progress" | "Ready";
	tasks: string[];
};

type FoodItem = {
	name: string;
	description: string;
	place: string;
	image: string;
	history: string;
};

type StreetItem = {
	name: string;
	area: string;
	highlights: string;
	shopsCount: string;
	image: string;
	history: string;
};

type MonumentItem = {
	name: string;
	area: string;
	info: string;
	image: string;
	history: string;
};

type ParkItem = {
	name: string;
	area: string;
	features: string;
	image: string;
	hours: string;
};

type ReligiousItem = {
	name: string;
	faith: string;
	area: string;
	visitInfo: string;
	image: string;
	history: string;
};

type FestivalItem = {
	name: string;
	month: string;
	areas: string;
	highlights: string;
	image: string;
	history: string;
};

type Destination = {
	name: string;
	area: string;
	category: string;
	highlights: string;
	routes: string[];
	image?: string;
};

type StayOption = {
	name: string;
	tag: "Premium" | "Mid-range" | "Budget";
	rating: number;
	price: string;
	image: string;
	area?: string;
	link?: string;
};

type CityEntryOption = {
	id: string;
	name: string;
	area: string;
	mapsQuery: string;
	note?: string;
};

type CityTargetOption = {
	id: string;
	name: string;
	area: string;
	category: string;
	mapsQuery: string;
	stops: string[];
};

type CityRoutePlan = {
	summary: string;
	note?: string;
	stops: string[];
};

type ItineraryStop = {
	time: string;
	title: string;
	description: string;
	tip?: string;
	duration: string;
	transit: string;
	cost: string;
};

type ItineraryDay = {
	id: string;
	title: string;
	summary: string;
	stats: string;
	dailyBudget: string;
	stops: ItineraryStop[];
};

const stayTagStyles: Record<StayOption["tag"], string> = {
	Premium: "bg-purple-50 text-purple-700 border border-purple-200",
	"Mid-range": "bg-blue-50 text-blue-700 border border-blue-200",
	Budget: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

const heroSlides = [
	{
		title: "Lucknow, where grace meets street life",
		subtitle: "Slow mornings, fragrant kebabs, chikankari lanes, and poetic evenings by the Gomti.",
		image: "https://cdn.getyourguide.com/image/format=auto,fit=crop,gravity=auto,quality=60,width=270,height=180,dpr=2/tour_img/9a2a61849fc18d2c9671e37ae15f48637eed62cdd9016af2520ffba4191295eb.jpeg",
	},
	{
		title: "Nawabi arches, bazaars",
		subtitle: "Blend heritage strolls at Rumi Darwaza with late-night tokri chaat in Chowk.",
		image: "https://tripcosmos.co/wp-content/uploads/2025/06/lucknow.jpg.webp",
	},
	{
		title: "Festivals, flavours, and streets",
		subtitle: "Plan around Bada Mangal feasts, Awadhi kebabs, and neon lanes of Chowk.",
		image: "https://www.lavacanza.in/imghandler.ashx?image=/UserUploads/Blog/2015/02/Chhota_imambara_Lucknow.jpg&width=1400&height=0",
	},
];

const stayOptions: StayOption[] = [
	{
		name: "Taj Mahal Hotel",
		tag: "Premium",
		rating: 4.9,
		price: "₹12,500",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKfXZxet5SbHcOCffqZVWxQPUrp5Z3nl4qnA&s",
		link: "https://www.google.com/maps/search/Taj+Mahal+Hotel+Lucknow",
	},
	{
		name: "Lebua Lucknow",
		tag: "Mid-range",
		rating: 4.7,
		price: "₹6,500",
		image: "data:image/jpeg;base64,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",
		link: "https://www.google.com/maps/search/Lebua+Lucknow",
	},
	{
		name: "Homestay Avadh",
		tag: "Budget",
		rating: 4.3,
		price: "₹2,200",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTye-4-wbt_YNoNSE-WxPJ0cDfaje5rSc4oDQ&s",
		link: "https://www.google.com/maps/search/Homestay+Lucknow",
	},
];

const cityEntryOptions: CityEntryOption[] = [
	{
		id: "charbagh",
		name: "Charbagh Railway Station",
		area: "Charbagh / central",
		mapsQuery: "Charbagh Railway Station, Lucknow",
		note: "Best for metro link and short autos to old city & Hazratganj",
	},
	{
		id: "airport",
		name: "Chaudhary Charan Singh Airport",
		area: "Amausi",
		mapsQuery: "Chaudhary Charan Singh International Airport, Lucknow",
		note: "Metro to Charbagh, cabs for Gomti Nagar night runs",
	},
	{
		id: "alambagh",
		name: "Alambagh Bus Stand",
		area: "Alambagh",
		mapsQuery: "Alambagh Bus Stand, Lucknow",
		note: "Quick autos to Aminabad / Chowk food lanes",
	},
	{
		id: "taj",
		name: "Taj / Hazratganj hotel belt",
		area: "Hazratganj",
		mapsQuery: "Taj Mahal Hotel Lucknow",
		note: "If you’re already in central hotels, head straight to nearby markets",
	},
];

const cityTargetOptions: CityTargetOption[] = [
	{
		id: "imambara",
		name: "Bara & Chota Imambara",
		area: "Chowk / Old City",
		category: "Heritage + tokri chaat",
		mapsQuery: "Bara Imambara, Lucknow",
		stops: ["Aminabad - Tunday Kababi", "Tokri Chaat at Royal Café or Chowk", "Rumi Darwaza gateway", "Prakash Kulfi"],
	},
	{
		id: "hazratganj",
		name: "Hazratganj + Riverfront",
		area: "Central",
		category: "Shopping + sunset walk",
		mapsQuery: "Hazratganj, Lucknow",
		stops: ["Royal Café basket chaat", "Janeshwar Mishra Park", "Gomti Riverfront / Marine Drive"],
	},
	{
		id: "gomtinagar",
		name: "Gomti Nagar Nights",
		area: "Gomti Nagar",
		category: "Malls + late food",
		mapsQuery: "Phoenix Palassio, Lucknow",
		stops: ["Patrakarpuram street food", "One Awadh / Summit nightlife", "Marine Drive late walk"],
	},
	{
		id: "kapoorthala",
		name: "Kapoorthala Food Trail",
		area: "Aliganj / Kapoorthala",
		category: "Quick eats + markets",
		mapsQuery: "Kapoorthala, Lucknow",
		stops: ["JJ Bakers Aliganj", "Chandralok chaat street", "Nirala Nagar cafés"],
	},
];

const cityRoutePresets: Record<string, CityRoutePlan> = {
	"charbagh-imambara": {
		summary: "Shortest old city run",
		note: "Metro/auto → Aminabad kebabs → Rumi Darwaza → Imambara",
		stops: ["Charbagh Station", "Aminabad - Tunday Kababi", "Rumi Darwaza", "Bara Imambara"],
	},
	"charbagh-hazratganj": {
		summary: "Metro two stops → stroll",
		note: "Charbagh metro → Hazratganj → basket chaat → riverfront",
		stops: ["Charbagh Station", "Hazratganj", "Royal Café basket chaat", "Gomti Riverfront"],
	},
	"airport-hazratganj": {
		summary: "Fastest cab + metro fallback",
		note: "Amausi → Charbagh (metro) → Hazratganj",
		stops: ["CCS Airport", "Charbagh metro change", "Hazratganj", "Royal Café basket chaat"],
	},
	"airport-gomtinagar": {
		summary: "Direct cab / expressway",
		note: "Cab via Shaheed Path, stop at Phoenix Palassio for food",
		stops: ["CCS Airport", "Shaheed Path", "Phoenix Palassio", "Gomti Nagar"],
	},
	"alambagh-imambara": {
		summary: "Auto via Aminabad",
		note: "Bus stand → Aminabad kebabs → Chowk → Imambara",
		stops: ["Alambagh", "Aminabad", "Chowk tokri chaat", "Bara Imambara"],
	},
	"taj-hazratganj": {
		summary: "Walkable central loop",
		note: "Hotel belt → Hazratganj arcades → Riverfront",
		stops: ["Taj Hotel", "Hazratganj arcades", "Royal Café basket chaat", "Gomti Riverfront"],
	},
};

const interestOptions = ["Food", "History", "Shopping", "Parks", "Festivals", "Nightlife"];

const itineraryDays: ItineraryDay[] = [
	{
		id: "day-1",
		title: "Day 1: Food Highlights",
		summary: "Walk 2.4 km | Auto 3 | Cab 1",
		stats: "Daily Budget ₹3,000",
		dailyBudget: "₹3,000",
		stops: [
			{
				time: "8:00 AM",
				title: "Breakfast: Tunday Kababi (Aminabad)",
				description: "Iconic galouti kebabs and sheermal to begin your Lucknow mornings.",
				tip: "Ask for the melt-in-mouth galouti on sheermal combo.",
				duration: "75 min",
				transit: "15 min auto from Charbagh",
				cost: "₹250",
			},
			{
				time: "9:30 AM",
				title: "Morning: Bara Imambara & Bhool Bhulaiyaa",
				description: "18th century marvel with maze, Asafi mosque, stepwell.",
				tip: "Hire the ASI guide at the gate for maze navigation.",
				duration: "2 hrs",
				transit: "15 min cab from Aminabad",
				cost: "₹500",
			},
			{
				time: "12:30 PM",
				title: "Lunch: The Idly Room",
				description: "Vegetarian South Indian breakfast when you want light fare.",
				tip: "Ideal monsoon fallback when you want indoor seating.",
				duration: "50 min",
				transit: "Walkable from Hazratganj metro",
				cost: "₹180",
			},
			{
				time: "2:30 PM",
				title: "Afternoon: Hazratganj Heritage Walk",
				description: "Victorian arcades, chikankari boutiques, Royal Café basket chaat.",
				tip: "Closed for deep cleaning on Sunday mornings; visit post 3 PM if Sunday.",
				duration: "2 hrs",
				transit: "Walkable circuit",
				cost: "₹400",
			},
			{
				time: "6:00 PM",
				title: "Evening: Rumi Darwaza Sunset",
				description: "Sunset hues over the 60-foot gate, breezy Tokri chaat nearby.",
				tip: "Carry a wide lens for the gateway silhouette.",
				duration: "90 min",
				transit: "Rickshaw from Imambara complex",
				cost: "₹150",
			},
			{
				time: "8:30 PM",
				title: "Dinner: Aminabad Night Bites",
				description: "Walk the gullies for kebabs, kulfi, and Suleimani chai.",
				tip: "Best experienced after 8 PM when grills are fired up.",
				duration: "2 hrs",
				transit: "Short auto circuit",
				cost: "₹350",
			},
		],
	},
	{
		id: "day-2",
		title: "Day 2: History Highlights",
		summary: "Walk 3.6 km | Auto 2 | Cab 1",
		stats: "Daily Budget ₹3,000",
		dailyBudget: "₹3,000",
		stops: [
			{
				time: "8:00 AM",
				title: "Breakfast: Raheem's Nihari Kulcha",
				description: "Slow-cooked nihari with khameeri roti near Akbari Gate.",
				tip: "Perfect for winter mornings; reaches peak flavour before 9 AM.",
				duration: "60 min",
				transit: "10 min auto from Aminabad",
				cost: "₹220",
			},
			{
				time: "9:30 AM",
				title: "Morning: Chota Imambara",
				description: "Intricate chandeliers and tazias, shines during Muharram.",
				tip: "Avoid Friday noon prayers to skip crowds.",
				duration: "75 min",
				transit: "Shared auto from Bara Imambara",
				cost: "₹300",
			},
			{
				time: "12:30 PM",
				title: "Lunch: Idrees Biryani",
				description: "Copper-deg biryani loved by old Lucknow.",
				tip: "Closed on Mondays; takeaway only spot.",
				duration: "60 min",
				transit: "Walkable inside Chowk",
				cost: "₹280",
			},
			{
				time: "2:30 PM",
				title: "Afternoon: Janeshwar Mishra Park Cycling",
				description: "Asia's second-largest garden with dedicated cycling tracks.",
				tip: "Rent cycles at gate no. 1 before 4 PM.",
				duration: "2 hrs",
				transit: "Cab from Hazratganj (20 min)",
				cost: "₹200",
			},
			{
				time: "6:00 PM",
				title: "Evening: UP State Museum",
				description: "Indoor galleries with Avadhi artefacts and Nawabi arms.",
				tip: "Monday closed; perfect monsoon fallback.",
				duration: "90 min",
				transit: "Walkable from Residency",
				cost: "₹100",
			},
			{
				time: "8:30 PM",
				title: "Dinner: Royal Café (Basket Chaat)",
				description: "Layered tokri chaat with rooftop seating in Hazratganj.",
				tip: "Reserve rooftop tables on weekends.",
				duration: "90 min",
				transit: "Walk within Hazratganj",
				cost: "₹400",
			},
		],
	},
	{
		id: "day-3",
		title: "Day 3: Shopping Highlights",
		summary: "Walk 2.4 km | Auto 3 | Cab 3",
		stats: "Daily Budget ₹3,000",
		dailyBudget: "₹3,000",
		stops: [
			{
				time: "8:00 AM",
				title: "Breakfast: Sharma Ji Ki Chai",
				description: "Milk tea, bun-maska, and samosa in Lalbagh.",
				tip: "Reach before 9 AM to avoid queues.",
				duration: "45 min",
				transit: "Shared auto from Hazratganj",
				cost: "₹120",
			},
			{
				time: "9:30 AM",
				title: "Morning: The Residency Ruins Walk",
				description: "1857 siege site with storyboards and quiet lawns.",
				tip: "Audio guide available at ticket counter.",
				duration: "2 hrs",
				transit: "Cab/auto from Hazratganj",
				cost: "₹300",
			},
			{
				time: "12:30 PM",
				title: "Lunch: The Idly Room",
				description: "Vegetarian South Indian breakfast when you want light fare.",
				tip: "Ideal monsoon fallback when you want indoor seating.",
				duration: "50 min",
				transit: "Walkable from Hazratganj metro",
				cost: "₹180",
			},
			{
				time: "2:30 PM",
				title: "Afternoon: Chowk Heritage & Perfume Trail",
				description: "Attar shops at Nazirabad, ustaad kite makers, and chikankari workshops.",
				tip: "Friday afternoons bustle with Jumma shoppers.",
				duration: "2.5 hrs",
				transit: "Guided walk (recommend rickshaw start)",
				cost: "₹450",
			},
			{
				time: "6:00 PM",
				title: "Evening: Gomti Riverfront Musical Fountain",
				description: "LED lit promenade with nightly musical fountain.",
				tip: "Best in winter post 7 PM.",
				duration: "90 min",
				transit: "Cab from Hazratganj",
				cost: "₹200",
			},
			{
				time: "8:30 PM",
				title: "Dinner: Marine Drive Night Vibes",
				description: "Cafe hop along Riverfront with skate boarders and music.",
				tip: "Great for high-budget evenings with artisan gelato kiosks.",
				duration: "2 hrs",
				transit: "Cab from Hazratganj",
				cost: "₹450",
			},
		],
	},
	{
		id: "day-4",
		title: "Day 4: Food Highlights",
		summary: "Walk 3.6 km | Auto 1 | Cab 1",
		stats: "Daily Budget ₹3,000",
		dailyBudget: "₹3,000",
		stops: [
			{
				time: "8:00 AM",
				title: "Breakfast: Tunday Kababi (Aminabad)",
				description: "Iconic galouti kebabs and sheermal to begin your Lucknow mornings.",
				tip: "Ask for the melt-in-mouth galouti on sheermal combo.",
				duration: "75 min",
				transit: "15 min auto from Charbagh",
				cost: "₹250",
			},
			{
				time: "9:30 AM",
				title: "Morning: 1857 Residency Interpretation Centre",
				description: "Indoor galleries narrating 1857 uprising with AR exhibits.",
				duration: "60 min",
				transit: "Within Residency campus",
				cost: "₹100",
			},
			{
				time: "12:30 PM",
				title: "Lunch: The Idly Room",
				description: "Vegetarian South Indian breakfast when you want light fare.",
				tip: "Ideal monsoon fallback when you want indoor seating.",
				duration: "50 min",
				transit: "Walkable from Hazratganj metro",
				cost: "₹180",
			},
			{
				time: "2:30 PM",
				title: "Afternoon: Hazratganj Chikankari Boutiques",
				description: "Capoor & Sons, Ada, and SEWA for curated chikankari.",
				tip: "Closed Sunday until 3 PM.",
				duration: "2 hrs",
				transit: "Walking circuit",
				cost: "₹500",
			},
			{
				time: "6:00 PM",
				title: "Evening: Prakash Kulfi & Malai Makkhan",
				description: "Seasonal winter dessert and saffron kulfi in Aminabad.",
				tip: "Malai makkhan only Nov-Feb mornings.",
				duration: "45 min",
				transit: "Walk within Aminabad",
				cost: "₹180",
			},
			{
				time: "8:30 PM",
				title: "Dinner: The Urban Terrace",
				description: "Sky dining near Aashiana with live Sufi evenings.",
				tip: "Reserve ahead for weekends; rooftop covered for monsoon.",
				duration: "2 hrs",
				transit: "Cab from Gomti Nagar",
				cost: "₹900",
			},
		],
	},
	{
		id: "day-5",
		title: "Day 5: History Highlights",
		summary: "Walk 2.4 km | Auto 1 | Cab 3",
		stats: "Daily Budget ₹3,000",
		dailyBudget: "₹3,000",
		stops: [
			{
				time: "8:00 AM",
				title: "Breakfast: Tunday Kababi (Aminabad)",
				description: "Iconic galouti kebabs and sheermal to begin your Lucknow mornings.",
				tip: "Ask for the melt-in-mouth galouti on sheermal combo.",
				duration: "75 min",
				transit: "15 min auto from Charbagh",
				cost: "₹250",
			},
			{
				time: "9:30 AM",
				title: "Morning: Dilkusha Kothi Ruins",
				description: "Gothic-style hunting lodge remains with quiet lawns.",
				tip: "Great golden hour photography spot.",
				duration: "1.5 hrs",
				transit: "Cab from Hazratganj",
				cost: "₹200",
			},
			{
				time: "12:30 PM",
				title: "Lunch: The Idly Room",
				description: "Vegetarian South Indian breakfast when you want light fare.",
				tip: "Ideal monsoon fallback when you want indoor seating.",
				duration: "50 min",
				transit: "Walkable from Hazratganj metro",
				cost: "₹180",
			},
			{
				time: "2:30 PM",
				title: "Afternoon: Hunar Haat Cultural Village",
				description: "Seasonal handicraft fair with drone shows on weekends.",
				tip: "Check live schedule for cultural troupe timings.",
				duration: "2.5 hrs",
				transit: "Cab from Gomti Nagar",
				cost: "₹300",
			},
			{
				time: "6:00 PM",
				title: "Evening: Hazratganj Heritage Walk",
				description: "Victorian arcades, chikankari boutiques, Royal Café basket chaat.",
				tip: "Closed for deep cleaning on Sunday mornings; visit post 3 PM if Sunday.",
				duration: "2 hrs",
				transit: "Walkable circuit",
				cost: "₹400",
			},
			{
				time: "8:30 PM",
				title: "Dinner: The Drowning Street",
				description: "Microbrewery with Nawabi tapas near Alambagh.",
				tip: "Happy hours 5-7 PM weekdays.",
				duration: "2.5 hrs",
				transit: "Cab (20 min) from Hazratganj",
				cost: "₹950",
			},
		],
	},
];

const highlightSlides: HighlightSlide[] = [
	{
		id: "historical",
		title: "Bara Imambara arches",
		description: "Labyrinth walks, vaulted halls, and panoramic views over Husainabad.",
		badge: "Historical",
		type: "historical",
		link: "/travelhub?search=Bara%20Imambara",
		color: "teal",
		lat: 26.8683,
		lon: 80.9127,
	},
	{
		id: "culture",
		title: "Chikankari ateliers",
		description: "Workshops in Chowk and Hazratganj where artisans hand-embroider heirloom pieces.",
		badge: "Culture",
		type: "culture",
		link: "/travelhub?search=Chikankari",
		color: "sky",
		lat: 26.852,
		lon: 80.944,
	},
	{
		id: "famous-place",
		title: "Rumi Darwaza twilight",
		description: "Iconic gateway framed by evening lights and street snacks nearby.",
		badge: "Famous place",
		type: "place",
		link: "/travelhub?search=Rumi%20Darwaza",
		color: "indigo",
		lat: 26.8696,
		lon: 80.9129,
	},
	{
		id: "event",
		title: "Ganjing carnival nights",
		description: "Pedestrian-only Hazratganj evenings with music, stalls, and late café hours.",
		badge: "Event",
		type: "event",
		link: "/travelhub?search=Hazratganj",
		color: "rose",
		lat: 26.8523,
		lon: 80.9459,
	},
	{
		id: "food",
		title: "Tokri chaat trail",
		description: "Royal Cafe classics plus street-side twists across Aminabad and Hazratganj.",
		badge: "Food",
		type: "food",
		link: "/travelhub?search=Tokri%20Chaat",
		color: "orange",
		lat: 26.8506,
		lon: 80.9462,
	},
	{
		id: "restaurant",
		title: "Tunday Kababi seats",
		description: "Iconic galouti spot with evening rush—plan for wait times and takeaway.",
		badge: "Restaurant",
		type: "restaurant",
		link: "/travelhub?search=Tunday%20Kababi",
		color: "amber",
		lat: 26.8468,
		lon: 80.9121,
	},
];

const sections: Section[] = [
	{
		id: "foods",
		title: "Foods",
		goal: "20+ dishes · 5–10 techniques · 30+ restaurants · 100+ photos",
		status: "In progress",
		tasks: [
			"List 20+ traditional dishes with short descriptions",
			"Document 5–10 cooking techniques unique to Awadhi cuisine",
			"Gather 30+ restaurant/street-food recommendations with price cues",
			"Collect or link ~100 food photos (optimized)"
		]
	},
	{
		id: "streets",
		title: "Historic Streets",
		goal: "8–10 streets · ~100 shops each · 150+ photos",
		status: "Planned",
		tasks: [
			"Profile key streets (Hazratganj, Chowk, Aminabad, etc.)",
			"List ~100 shops/landmarks per street with categories",
			"Add historical blurbs and navigation links",
			"Collect ~150 street photos"
		]
	},
	{
		id: "monuments",
		title: "Monuments",
		goal: "15–20 sites · hours/fees/guides · 200+ photos",
		status: "In progress",
		tasks: [
			"Document significance and eras for 15–20 monuments",
			"Add visitor info: hours, ticket fees, guide availability",
			"Attach geo/map links per site",
			"Collect ~200 monument photos"
		]
	},
	{
		id: "parks",
		title: "Parks",
		goal: "5–10 parks · facilities · 80+ photos",
		status: "Planned",
		tasks: [
			"List parks with facilities (play areas, jogging, boating)",
			"Add timings and entry notes",
			"Collect ~80 park photos"
		]
	},
	{
		id: "religious",
		title: "Religious Places",
		goal: "20–30 sites · timings/rules · 100+ photos",
		status: "Planned",
		tasks: [
			"Catalog temples, mosques, gurdwaras, churches",
			"Add worship timings and visitor rules",
			"Collect ~100 photos"
		]
	},
	{
		id: "festivals",
		title: "Festivals",
		goal: "10–15 festivals · dates/events · 80+ photos",
		status: "Planned",
		tasks: [
			"List major festivals with month/date context",
			"Add typical events/locations per festival",
			"Collect ~80 festival photos"
		]
	}
];

const statusColor: Record<Section["status"], string> = {
	"Not started": "bg-slate-100 text-slate-600",
	"Planned": "bg-amber-100 text-amber-700",
	"In progress": "bg-blue-100 text-blue-700",
	"Ready": "bg-emerald-100 text-emerald-700"
};

const statusProgress: Record<Section["status"], number> = {
	"Not started": 0,
	"Planned": 25,
	"In progress": 60,
	"Ready": 100
};

const foodItems: FoodItem[] = [
	{
		name: "Galouti Kebab",
		description: "Melt-in-mouth kebab finished on a tawa with light spice",
		place: "Tunday Kababi, Aminabad",
		image: "https://i0.wp.com/savorytales.com/wp-content/uploads/2022/04/IMG_6354-scaled.jpg?w=1200&ssl=1",
		history: "Created for a Nawab who had lost his teeth; perfected in Lucknow kitchens."
	},
	{
		name: "Kakori Kebab",
		description: "Silky seekh kebab with saffron and kewra perfume",
		place: "Kakori area stalls",
		image: "https://m.media-amazon.com/images/I/61hWjGe9cHL._AC_UF350,350_QL80_.jpg",
		history: "Named after Kakori village; a refinement over seekh kebabs for royal banquets."
	},
	{
		name: "Awadhi Biryani",
		description: "Fragrant dum biryani layered with stock-soaked rice",
		place: "Idrees, Chowk",
		image: "https://i.pinimg.com/564x/d0/da/fb/d0dafb19ad68d32d322a7237ac162852.jpg",
		history: "Evolved in royal kitchens using yakhni; emphasizes aroma over heat."
	},
	{
		name: "Nihari Kulcha",
		description: "Slow-cooked shank curry served with fluffy kulcha",
		place: "Rahim's, Chowk",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQErjXJXQ77wpQnNJdIlKjqoDV6nnozItZn4A&s",
		history: "Breakfast ritual from Mughal courts; simmered overnight for depth."
	},
	{
		name: "Sheermal",
		description: "Saffron milk bread brushed with ghee",
		place: "Nazakat Sheermal, Old City",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuq8qSW7824PSzDM6TYW-glYeepBDAWbjvaA&s",
		history: "Persian-inspired flatbread adopted into Awadhi feasts."
	},
	{
		name: "Tokri Chaat",
		description: "Crispy potato basket loaded with chutneys and yogurt",
		place: "Royal Cafe, Hazratganj",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzJeSxEaI9nH3fM3AIwIReuo4gFJBoRjRUng&s",
		history: "Modern Lucknow street classic; balances sweet, tangy, and crunch."
	},
	{
		name: "Kulfi",
		description: "Saffron kulfi with rose syrup and vermicelli",
		place: "Prakash Kulfi, Aminabad",
		image: "https://media-assets.swiggy.com/swiggy/image/upload/f_auto,q_auto,fl_lossy/wec4hyjzajvya6fyxiva",
		history: "Dessert with Mughal roots; carried through generations of halwais."
	},
];

const streetItems: StreetItem[] = [
	{
		name: "Hazratganj",
		area: "Central Lucknow",
		highlights: "Colonial arcades, cafés, bookstores, chikan emporiums",
		shopsCount: "90–110 shops",
		image: "https://lucknowtourism.co.in/images/places-to-visit/header/hazratganj-lucknow-tourism-entry-fee-timings-holidays-reviews-header.jpg",
		history: "Laid in 1820s, modeled after Queen Street; evening ‘ganjing’ stroll culture."
	},
	{
		name: "Chowk",
		area: "Old Lucknow",
		highlights: "Itar, zardozi, kebab houses, silverware lanes",
		shopsCount: "100–130 shops",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0mYO5sN35JhcyYJw-JTBi0_4K2Ggh3Y79ag&s",
		history: "Historic market since Nawabi era; narrow gullies with specialty bazaars."
	},
	{
		name: "Aminabad",
		area: "Old city core",
		highlights: "Textiles, jewelry, street snacks, kurta bazaars",
		shopsCount: "120–140 shops",
		image: "https://cdn1.tripoto.com/media/filter/nl/img/2380291/Image/1702044131_main_qimg_c77e37360519d135de7ecb326f0bcee0_c.jpg.webp",
		history: "19th-century bazaar expanded under Nawab Amjad Ali Shah; famed for late-night shopping."
	},
	{
		name: "Nakhas",
		area: "Old Lucknow",
		highlights: "Sunday bird market, timber, brass, perfumes",
		shopsCount: "80–100 shops",
		image: "https://things2.do/blogs/wp-content/uploads/2024/09/1-11.png",
		history: "Over 200-year-old wholesale zone; retains Mughal layouts and craft clusters."
	},
	{
		name: "Alambagh",
		area: "Southwest hub",
		highlights: "Transport hub, eateries, budget shopping",
		shopsCount: "90–120 shops",
		image: "https://i.pinimg.com/736x/09/19/1c/09191c7c5b6bbabde8fbfa5edcb525bc.jpg",
		history: "Developed around a British-era garden house; grew with railway connectivity."
	},
	{
		name: "Husainabad",
		area: "Heritage stretch",
		highlights: "Rumi Darwaza, Imambadas, lamps, crafts",
		shopsCount: "70–90 shops",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxjjS_mBusvVLZ0iwCLUDnd5NnIDXxOYNr7Q&s",
		history: "Ceremonial route lined with Shia heritage; evening lighting draws visitors."
	}
];

const monumentItems: MonumentItem[] = [
	{
		name: "Bara Imambara",
		area: "Husainabad",
		info: "Hours 6am–6pm · ₹50/₹500 · Guides available",
		image: "https://static.toiimg.com/photo/103890972.cms",
		history: "Built 1784 by Asaf-ud-Daula; famed for Bhool Bhulaiyaa labyrinth."
	},
	{
		name: "Rumi Darwaza",
		area: "Husainabad",
		info: "24x7 exterior · Free · Iconic gate",
		image: "/lucknow/guide-1.jpg",
		history: "1784 Awadhi gateway modeled on Istanbul’s Bab-i Humayun."
	},
	{
		name: "Chota Imambara",
		area: "Husainabad",
		info: "Hours 6am–6pm · ₹25/₹300",
		image: "/lucknow/guide-2.jpg",
		history: "1838 by Muhammad Ali Shah; chandelier-lit interiors, reflecting pool."
	},
	{
		name: "Residency",
		area: "Kaiserbagh",
		info: "Hours 10am–5pm · ₹25/₹300",
		image: "/lucknow/guide-3.jpg",
		history: "Ruins from 1857 uprising; museum documents Siege of Lucknow."
	},
	{
		name: "La Martiniere College",
		area: "Gomti riverfront",
		info: "Exterior walk-bys · Heritage campus",
		image: "/lucknow/guide-4.jpg",
		history: "1793 Indo-French baroque by Claude Martin; featured on ₹20 note."
	}
];

const parkItems: ParkItem[] = [
	{
		name: "Janeshwar Mishra Park",
		area: "Gomti Nagar",
		features: "Jogging loops, lake, cycling, play zones",
		image: "/lucknow/guide-5.jpg",
		hours: "5am–9pm"
	},
	{
		name: "Gautam Buddha Park",
		area: "Husainabad",
		features: "Boating, rides, family lawns",
		image: "/lucknow/guide-6.jpg",
		hours: "10am–7pm"
	},
	{
		name: "Lohia Park",
		area: "Gomti Nagar",
		features: "Jogging, open gyms, fountains",
		image: "https://lucknowtourism.co.in/images/places-to-visit/header/dr-ram-manohar-lohiya-park-lucknow-header-lucknow-tourism.jpg.jpg",
		hours: "6am–9pm"
	},
	{
		name: "Ambedkar Memorial Park",
		area: "Gomti Nagar",
		features: "Sandstone plazas, statues, night lighting",
		image: "/lucknow/guide-7.jpg",
		hours: "11am–9pm"
	},
	{
		name: "Eco Garden",
		area: "Kanpur Road",
		features: "Museums, lawns, events",
		image: "/lucknow/guide-8.jpg",
		hours: "10am–8pm"
	}
];

const religiousItems: ReligiousItem[] = [
	{
		name: "Hanuman Setu Mandir",
		faith: "Hindu",
		area: "Near Lucknow University",
		visitInfo: "Morning–late evening · Footwear outside",
		image: "https://temple.yatradham.org/public/Product/temple/temple_cLLnKb5m_202409061629010.jpg",
		history: "Popular riverside temple; Tuesday-Saturday heavy footfall."
	},
	{
		name: "Asafi Masjid",
		faith: "Islam",
		area: "Bara Imambara complex",
		visitInfo: "Prayer times; respectful attire",
		image: "https://lucknow.me/lucknow/wp-content/uploads/2013/08/SOH7.jpg",
		history: "1770s mosque within Imambara precinct; Mughal-Awadhi arches."
	},
	{
		name: "Shah Najaf Imambara",
		faith: "Islam (Shia)",
		area: "Gomti riverbank",
		visitInfo: "6am–8pm; modest dress",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQb9LuWwq61wTKh9ueM0xAUeFbUYyDnGnzslQ&s",
		history: "Mausoleum of Ghazi-ud-Din Haider; onion domes, silver tomb."
	},
	{
		name: "St. Joseph's Cathedral",
		faith: "Christian",
		area: "Hazratganj",
		visitInfo: "Daytime visits; Sunday mass",
		image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/CathedralSchoolLucknow.jpg",
		history: "Victorian-era cathedral; stained glass and spire."
	},
	{
		name: "Gurudwara Yahiyaganj",
		faith: "Sikh",
		area: "Yahiyaganj",
		visitInfo: "Head covering required; langar",
		image: "https://www.tourmyindia.com/socialimg/gurudwara-yahiyaganj-lucknow.jpg",
		history: "Historic gurudwara serving daily langar; community hub."
	}
];

const festivalItems: FestivalItem[] = [
	
	{
    name: "Bada Mangal",
    month: "May–June (Jyeshtha month)",
    areas: "Aliganj Hanuman Temple, Aminabad, Charbagh, Chowk",
    highlights: "Massive Hanuman temple fairs, free bhandaras, cultural rituals",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKz-uSyD0yRVukF80JtxctIG9_yQkRq90lpA&s",
		history: "A unique Lucknow tradition where devotees organize large-scale community feasts (bhandaras) every Tuesday of Jyeshtha, symbolizing communal harmony and devotion to Lord Hanuman."
	},

	{
		name: "Holi in Chowk",
		month: "March",
		areas: "Old Lucknow lanes",
		highlights: "Gulal, dhol, street sweets",
		image: "https://static.wixstatic.com/media/70da2c_b12ba7dd0eca4ae5bb9771ba04d4da67~mv2.jpg/v1/fill/w_568,h_380,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/70da2c_b12ba7dd0eca4ae5bb9771ba04d4da67~mv2.jpg",
		history: "Community Holi with sweets like gujiya and thandai."
	},
	{
		name: "Diwali at Hazratganj",
		month: "Oct–Nov",
		areas: "Hazratganj, Gomti riverfront",
		highlights: "Lighting, shopping rush, sweets",
		image: "https://static.newstrack.com/h-upload/2025/10/19/1938610-lucknoe-deewali.webp",
		history: "City-wide illumination and festive bazaars."
	},
	{
		name: "Eid Bazaars",
		month: "Ramadan end",
		areas: "Chowk, Aminabad",
		highlights: "Sewai, kebabs, new clothes shopping",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCwVU7-ppEHRvninUGECN8c-rusesq7Agrbw&s",
		history: "Night markets leading up to Eid celebrations."

	},
	{
		name: "Muharram Processions",
		month: "Islamic Muharram",
		areas: "Husainabad, Chowk",
		highlights: "Tazia processions, marsiya recitals",
		image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3LrNtUKrrE7bDEU_o-6wgOLTRzzDCrSZs3A&s",
		history: "Shia commemorations integral to Lucknow’s culture."
	},
];

const destinations: Destination[] = [
	{
		name: "Bara Imambara",
		area: "Husainabad",
		category: "Monument",
		highlights: "Bhool Bhulaiyaa, Asafi mosque, stepwell",
		routes: [
			"Metro: CCS Airport → KD Singh → e-rickshaw to Imambara",
			"Auto: Charbagh station → Imambara gate (~20 min)",
			"Walk: Rumi Darwaza → Imambara (5–7 min)"
		]
	},
	{
		name: "Rumi Darwaza",
		area: "Husainabad",
		category: "Monument",
		highlights: "18th c. gateway, photo spot",
		routes: [
			"Metro: CCS → KD Singh → cab/auto to Rumi",
			"Cycle/foot: from Imambara complex (5 min)"
		]
	},
	{
		name: "Hazratganj",
		area: "Central",
		category: "Street",
		highlights: "Arcades, cafés, shopping",
		routes: [
			"Metro: Any line → Hazratganj station → exit 3",
			"Auto: Charbagh → Hazratganj (15–18 min)",
			"Walk: Hazratganj crossing → Cappuccino Blast side (8–10 min)"
		]
	},
	{
		name: "Chowk",
		area: "Old Lucknow",
		category: "Street",
		highlights: "Itar, zardozi, kebabs",
		routes: [
			"Auto: Charbagh → Chowk (20–25 min)",
			"Bus: Charbagh → Medical College stop → walk 10 min",
			"Cab: Hazratganj → Chowk (off-peak 15 min)"
		]
	},
	{
		name: "Aminabad",
		area: "Old city",
		category: "Street",
		highlights: "Textiles, food lanes, jewelry",
		routes: [
			"Auto: Charbagh → Aminabad (12–15 min)",
			"Walk: Aminabad parking → Tunday (6–8 min)",
			"Cab: Hazratganj → Aminabad (10–12 min)"
		]
	},
	{
		name: "Janeshwar Mishra Park",
		area: "Gomti Nagar",
		category: "Park",
		highlights: "Lakes, cycling, jogging",
		routes: [
			"Cab/auto: Gomti Nagar Vishal Khand gate",
			"Bus: Pickup Bharatiya Vidya Bhavan stop → walk 8 min"
		]
	},
	{
		name: "Hanuman Setu Mandir",
		area: "University",
		category: "Religious",
		highlights: "Riverfront temple, evening aarti",
		routes: [
			"Metro: KD Singh → walk/auto 6–8 min",
			"Auto: Hazratganj → Setu (6–10 min)"
		]
	},
	{
		name: "Lucknow Mahotsav",
		area: "Smriti Upvan",
		category: "Festival",
		highlights: "Crafts, food, folk shows",
		routes: [
			"Cab/auto: Smriti Upvan gate (winter fair)",
			"Bus: Alambagh depot → Smriti Upvan stop"
		]
	}
];

const Lucknow: React.FC = () => {
	const navigate = useNavigate();
	const [heroIndex, setHeroIndex] = React.useState(0);
	const [activeSection, setActiveSection] = React.useState<Section | null>(null);
	const [expandedFood, setExpandedFood] = React.useState<FoodItem | null>(null);
	const [expandedStreet, setExpandedStreet] = React.useState<StreetItem | null>(null);
	const [expandedMonument, setExpandedMonument] = React.useState<MonumentItem | null>(null);
	const [expandedPark, setExpandedPark] = React.useState<ParkItem | null>(null);
	const [expandedReligious, setExpandedReligious] = React.useState<ReligiousItem | null>(null);
	const [expandedFestival, setExpandedFestival] = React.useState<FestivalItem | null>(null);
	const [destinationQuery, setDestinationQuery] = React.useState("");
	const [originInput, setOriginInput] = React.useState("Charbagh, Lucknow");
	const [destinationInput, setDestinationInput] = React.useState("");
	const [travelMode, setTravelMode] = React.useState<"driving" | "walking" | "bicycling" | "transit">("driving");
	const [arrivalDate, setArrivalDate] = React.useState(()=>todayIndia(new Date(Date.now()+86400000)));
	const [departureDate, setDepartureDate] = React.useState(()=>todayIndia(new Date(Date.now()+5*86400000)));
	const [groupSize, setGroupSize] = React.useState(2);
	const [budgetStyle, setBudgetStyle] = React.useState<"low" | "medium" | "high">("medium");
	const [selectedInterests, setSelectedInterests] = React.useState<Set<string>>(new Set(["Food", "History", "Shopping"]));
	const [arrivalPoint, setArrivalPoint] = React.useState<CityEntryOption["id"]>("charbagh");
	const [innerCityTarget, setInnerCityTarget] = React.useState<CityTargetOption["id"]>("hazratganj");
	const [showItinerary, setShowItinerary] = React.useState(false);
	const [openDayId, setOpenDayId] = React.useState<string | null>(null);
	const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

	const destinationResults = React.useMemo(() => {
		const q = destinationQuery.trim().toLowerCase();
		if (!q) return destinations.slice(0, 6);
		return destinations.filter((d) =>
			d.name.toLowerCase().includes(q) ||
			d.area.toLowerCase().includes(q) ||
			d.category.toLowerCase().includes(q) ||
			d.highlights.toLowerCase().includes(q)
		).slice(0, 6);
	}, [destinationQuery]);

	const mapsEmbedUrl = React.useMemo(() => {
		if (!googleMapsKey || !originInput.trim() || !destinationInput.trim()) return null;
		const origin = encodeURIComponent(originInput.trim());
		const dest = encodeURIComponent(destinationInput.trim());
		const mode = encodeURIComponent(travelMode);
		return `https://www.google.com/maps/embed/v1/directions?key=${googleMapsKey}&origin=${origin}&destination=${dest}&mode=${mode}`;
	}, [googleMapsKey, originInput, destinationInput, travelMode]);

	const mapsLink = React.useMemo(() => {
		if (!originInput.trim() && !destinationInput.trim()) return null;
		const params = new URLSearchParams({ api: "1" });
		if (originInput.trim()) params.append("origin", originInput.trim());
		if (destinationInput.trim()) params.append("destination", destinationInput.trim());
		if (travelMode) params.append("travelmode", travelMode);
		return `https://www.google.com/maps/dir/?${params.toString()}`;
	}, [originInput, destinationInput, travelMode]);

	const fallbackEmbedUrl = React.useMemo(() => {
		if (googleMapsKey) return null;
		const origin = originInput.trim();
		const dest = destinationInput.trim();
		const query = origin && dest ? `${origin} to ${dest}` : dest || origin || "Lucknow";
		return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
	}, [googleMapsKey, originInput, destinationInput]);

	const tripLengthDays = React.useMemo(() => {
		const start = new Date(arrivalDate);
		const end = new Date(departureDate);
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
		const diff = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
		return diff || 0;
	}, [arrivalDate, departureDate]);

	const formatDateLabel = React.useCallback((value: string) => {
		const parsed = new Date(value+'T12:00:00');
		if (Number.isNaN(parsed.getTime())) return value;
		return parsed.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
	}, []);

	const dateRangeLabel = React.useMemo(() => {
		if (!arrivalDate || !departureDate) return "Set your dates";
		const range = `${formatDateLabel(arrivalDate)} to ${formatDateLabel(departureDate)}`;
		return `${range} (${tripLengthDays || 1} days)`;
	}, [arrivalDate, departureDate, formatDateLabel, tripLengthDays]);

	const budgetPerDay = ({low:800,medium:1500,high:3000})[budgetStyle]*groupSize;
  const totalBudget = budgetPerDay*tripLengthDays;
  const showPlan = ()=>{
    if(!tripLengthDays||arrivalDate<todayIndia())return alert('Choose a valid current or future visit.')
    setShowItinerary(true)
  }
  const days=React.useMemo(()=>{
    const score=(day:ItineraryDay)=>Array.from(selectedInterests).filter(value=>day.title.includes(value)).length
    const sorted=[...itineraryDays].sort((a,b)=>score(b)-score(a))
    return sorted.slice(0,tripLengthDays).map((day,index)=>({...day,title:'Day '+(index+1)+day.title.slice(day.title.indexOf(':')),
      stats:'Daily group budget ₹'+budgetPerDay.toLocaleString('en-IN')}))
  },[selectedInterests,tripLengthDays,budgetPerDay])
  const extraDays=Math.max(0,tripLengthDays-days.length)

	const toggleInterest = (interest: string) => {
		setSelectedInterests((prev) => {
			const next = new Set(prev);
			if (next.has(interest)) {
				next.delete(interest);
			} else {
				next.add(interest);
			}
			return new Set(next);
		});
	};

	const selectedInterestList = React.useMemo(() => {
		const list = Array.from(selectedInterests);
		return list.length ? list.join(", ") : "Food, History, Shopping";
	}, [selectedInterests]);

	const activeArrival = React.useMemo(() => cityEntryOptions.find((opt) => opt.id === arrivalPoint), [arrivalPoint]);
	const activeTarget = React.useMemo(() => cityTargetOptions.find((opt) => opt.id === innerCityTarget), [innerCityTarget]);

	const activeRoutePlan: CityRoutePlan = React.useMemo(() => {
		const presetKey = activeArrival && activeTarget ? `${activeArrival.id}-${activeTarget.id}` : "";
		const preset = presetKey ? cityRoutePresets[presetKey] : undefined;
		const fallbackStops = [activeArrival?.name, ...(activeTarget?.stops || []), activeTarget?.name].filter(Boolean) as string[];
		return {
			summary: preset?.summary || `${activeArrival?.name || "Start"} → ${activeTarget?.name || "Destination"}`,
			note: preset?.note || activeTarget?.category,
			stops: preset?.stops || fallbackStops,
		};
	}, [activeArrival, activeTarget]);

	const itineraryCopyText = React.useMemo(() => {
		const parts = days.map((day) => {
			const stops = day.stops.map((stop) => `- ${stop.time} ${stop.title} (${stop.cost})`).join("\n");
			return `${day.title} | ${day.summary} | ${day.stats}\n${stops}`;
		});
		return `Lucknow itinerary (${dateRangeLabel})\nInterests: ${selectedInterestList}\nBudget style: ${budgetStyle}\nGroup: ${groupSize} · Trip length: ${tripLengthDays} days · Flexible days: ${extraDays}\n${parts.join("\n\n")}`;
	}, [days,groupSize,extraDays,budgetStyle, dateRangeLabel, selectedInterestList, tripLengthDays]);

	React.useEffect(() => {
		if (activeArrival?.mapsQuery) {
			setOriginInput(activeArrival.mapsQuery);
		}
		if (activeTarget?.mapsQuery) {
			setDestinationInput(activeTarget.mapsQuery);
		}
	}, [activeArrival, activeTarget]);

	const printPlan=()=>{
    const frame=document.createElement('iframe')
    frame.style.cssText='position:fixed;width:0;height:0;border:0'
    document.body.appendChild(frame)
    const page=frame.contentDocument!
    const pre=page.createElement('pre')
    pre.style.cssText='white-space:pre-wrap;font:14px/1.6 sans-serif'
    pre.textContent=itineraryCopyText
    page.body.appendChild(pre)
    frame.contentWindow!.print()
    setTimeout(()=>frame.remove(),60000)
  };

	React.useEffect(() => {
		const id = setInterval(() => {
			setHeroIndex((prev) => (prev + 1) % heroSlides.length);
		}, 6500);
		return () => clearInterval(id);
	}, []);

	return (
		<>
		<section className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
			{/* Hero with sliding banners */}
			<div className="relative h-[56vh] w-full overflow-hidden rounded-b-[3rem] shadow-xl">
				<div
					className="absolute inset-0 transition-all duration-700"
					style={{
						backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.15)), url(${heroSlides[heroIndex].image})`,
						backgroundSize: "cover",
						backgroundPosition: "center",
					}}
				/>
				<div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
					<button
						onClick={() => navigate(-1)}
						className="absolute top-6 left-6 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/30 transition-all"
					>
						<span className="sr-only">Back</span>
						<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 rotate-180"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
					</button>

					<div className="max-w-5xl mx-auto w-full space-y-4 text-white">
						<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-semibold uppercase tracking-[0.35em]">
							<span>Lucknow guide desk</span>
						</div>
						<div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
							<div className="space-y-3 max-w-3xl">
								<h1 className="text-4xl md:text-6xl font-bold leading-tight drop-shadow-sm">{heroSlides[heroIndex].title}</h1>
								<p className="text-white/85 text-lg md:text-xl leading-relaxed">{heroSlides[heroIndex].subtitle}</p>
								<div className="flex flex-wrap gap-3">
									<button onClick={()=>{const el=document.getElementById('destination-search');el?.scrollIntoView({block:'center'});el?.focus()}} className="px-4 py-2 rounded-full bg-white text-slate-900 text-sm font-semibold shadow-sm hover:shadow transition-all">
										Start exploring
									</button>
									<button onClick={showPlan} className="px-4 py-2 rounded-full border border-white/60 text-white text-sm font-semibold hover:bg-white/10 transition-all">
										View plan
									</button>
								</div>
							</div>
							<div className="space-y-2 text-sm text-white/85">
								<div className="px-3 py-2 rounded-xl bg-white/10 border border-white/20">
									<p className="text-xs uppercase tracking-[0.2em]">Tagline</p>
									<p className="text-base font-semibold leading-snug">Muskuraiye, aap Lucknow mein hain</p>
									<p className="text-xs">मुस्कुराइए, आप लखनऊ में हैं · مسکرائیے، آپ لکھنؤ میں ہیں</p>
								</div>
								<div className="px-3 py-2 rounded-xl bg-white/10 border border-white/20">
									<p className="text-xs uppercase tracking-[0.2em]">Media focus</p>
									<p className="text-base font-semibold">Guides, stays, food, festivals</p>
								</div>
							</div>
						</div>

					<div className="flex items-center gap-2 mt-6">
						{heroSlides.map((_, i) => (
							<button
								key={i}
								onClick={() => setHeroIndex(i)}
								className={`h-2.5 rounded-full transition-all ${heroIndex === i ? 'w-8 bg-white' : 'w-2.5 bg-white/50'}`}
								aria-label={`Go to slide ${i + 1}`}
							/>
						))}
					</div>
				</div>
			</div>
		</div>

		{/* Highlight slide bar (auto) */}
		<div className="max-w-6xl mx-auto px-6 py-10">
			<HighlightSlideBar slides={highlightSlides} intervalMs={4000} />
		</div>

			{/* Work plan based on prompt */}
			<div className="max-w-6xl mx-auto px-6 py-14 space-y-10">
				<div className="space-y-2">
					<p className="text-xs font-semibold tracking-[0.3em] uppercase text-teal-600">Content plan</p>
					<p className="text-slate-600">Structured tasks to fill with real data, media, and verification over time.</p>
				</div>

				{/* Quick section anchors */}
				<div className="flex flex-wrap gap-2">
					{sections.map((section) => (
						<a
							key={section.id}
							href={`#${section.id}`}
							className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 text-slate-700 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50 transition-colors"
						>
							{section.title}
						</a>
					))}
				</div>

			{/* Destination search with routes */}
			<div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
				<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
					<div>
						<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Destination search</p>
						<h3 className="text-xl font-semibold text-slate-900">Find a spot and see routes</h3>
						<p className="text-sm text-slate-600">Type a destination in Lucknow to view quick travel options.</p>
					</div>
					<div className="w-full md:w-80">
						<label className="sr-only" htmlFor="destination-search">Search destination</label>
						<input
							id="destination-search"
							type="text"
							value={destinationQuery}
							onChange={(e) => setDestinationQuery(e.target.value)}
							placeholder="e.g., Bara Imambara, Hazratganj"
							className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:outline-none focus:ring-2 focus:ring-teal-400"
						/>
					</div>
				</div>

				<div className="grid gap-3 md:grid-cols-2">
					{destinationResults.length === 0 && (
						<p className="text-sm text-slate-600">No matches yet. Try another landmark or area.</p>
					)}
					{destinationResults.map((dest, idx) => (
						<div
							key={dest.name}
							onClick={() => {
								setDestinationInput(`${dest.name}, Lucknow`);
								const planner = document.getElementById("route-planner");
								if (planner) planner.scrollIntoView({ behavior: "smooth", block: "start" });
							}}
							className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm cursor-pointer hover:border-teal-200 transition-colors"
						>
							<div className="flex items-start justify-between gap-2">
								<div>
									<p className="text-xs uppercase tracking-[0.2em] text-slate-500">{dest.category}</p>
									<h4 className="text-base font-semibold text-slate-900">{dest.name}</h4>
									<p className="text-xs text-slate-500">Area: {dest.area}</p>
								</div>
								<span className="text-[11px] px-2 py-1 rounded-full bg-teal-100 text-teal-800 border border-teal-200">#{idx + 1}</span>
							</div>
							<p className="text-sm text-slate-700 mt-2">{dest.highlights}</p>
							<div className="mt-2 space-y-1">
								{dest.routes.map((route: string) => (
									<p key={route} className="text-xs text-slate-600">• {route}</p>
								))}
							</div>
							<div className="mt-3 flex flex-wrap gap-2">
								<span className="text-[11px] px-2 py-1 rounded-full bg-white text-slate-700 border border-slate-200">Tap to send to route planner</span>
								<a
									href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest.name + ", Lucknow")}`}
									target="_blank"
									rel="noreferrer"
									className="text-[11px] px-2 py-1 rounded-full bg-teal-600 text-white hover:bg-teal-700 transition-colors"
								>
									Open in Google Maps
								</a>
							</div>
						</div>
					))}
				</div>

				<div id="route-planner" className="mt-6 grid gap-4 lg:grid-cols-[1.2fr,0.9fr]">
					<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
						<div className="flex items-center justify-between gap-3 flex-wrap">
							<div>
								<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Google Maps</p>
								<h4 className="text-lg font-semibold text-slate-900">Route planner</h4>
								<p className="text-xs text-slate-600">Set origin and destination, pick a mode, then preview.</p>
							</div>
							<div className="flex gap-2 text-[11px]">
								{["driving", "walking", "bicycling", "transit"].map((mode) => (
									<button
										key={mode}
										onClick={() => setTravelMode(mode as typeof travelMode)}
										className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${travelMode === mode ? "bg-teal-600 text-white border-teal-700" : "border-slate-200 text-slate-700 hover:border-teal-300"}`}
									>
										{mode}
									</button>
								))}
							</div>
						</div>

						<div className="grid md:grid-cols-2 gap-3">
							<div className="space-y-1">
								<label className="text-xs font-semibold text-slate-600" htmlFor="origin-input">Origin</label>
								<input
									id="origin-input"
									type="text"
									value={originInput}
									onChange={(e) => setOriginInput(e.target.value)}
									placeholder="e.g., Charbagh, Lucknow"
									className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400"
								/>
							</div>
							<div className="space-y-1">
								<label className="text-xs font-semibold text-slate-600" htmlFor="destination-input">Destination</label>
								<input
									id="destination-input"
									type="text"
									value={destinationInput}
									onChange={(e) => setDestinationInput(e.target.value)}
									placeholder="e.g., Bara Imambara, Lucknow"
									className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400"
								/>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
							{googleMapsKey ? (
								<span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Maps key detected</span>
							) : (
								<span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Add VITE_GOOGLE_MAPS_API_KEY to .env to enable embed</span>
							)}
							{mapsLink && (
								<a
									href={mapsLink}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-teal-600 text-white font-semibold shadow-sm hover:bg-teal-700"
								>
									Open in Google Maps
								</a>
							)}
						</div>
					</div>

					<div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm min-h-[280px]">
						{mapsEmbedUrl || fallbackEmbedUrl ? (
							<iframe
								title="Google Maps route"
								src={mapsEmbedUrl || fallbackEmbedUrl || undefined}
								width="100%"
								height="280"
								style={{ border: 0 }}
								loading="lazy"
								allowFullScreen
								referrerPolicy="no-referrer-when-downgrade"
							/>
						) : (
							<div className="h-full w-full flex items-center justify-center text-sm text-slate-600 bg-slate-50 rounded-xl border border-dashed border-slate-200 px-4 text-center">
								<p>Enter origin and destination to preview directions. With no API key, the map will show a Google search view; add VITE_GOOGLE_MAPS_API_KEY for live directions embed or use the "Open in Google Maps" button.</p>
							</div>
						)}
					</div>
				</div>

				{/* Local services snapshot */}
				<div className="grid gap-3 md:grid-cols-3">
					<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
						<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Local guides</p>
						<h4 className="text-lg font-semibold text-slate-900">Booking status</h4>
						<p className="text-sm text-slate-700">Weekend slots filling fast; weekdays open.</p>
						<div className="mt-3 text-sm text-slate-600 space-y-1">
							<p>• 12 verified guides · Hindi/English</p>
							<p>• Avg response: 20–30 mins</p>
							<p>• City walks, food trails, heritage add-ons</p>
						</div>
						<a
							href="mailto:guides@darshana.travel?subject=Lucknow%20guide%20booking"
							className="inline-flex mt-3 text-sm font-semibold text-teal-700 hover:text-teal-800"
						>
							Request a guide →
						</a>
					</div>

					<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
						<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Homestays</p>
						<h4 className="text-lg font-semibold text-slate-900">Availability</h4>
						<p className="text-sm text-slate-700">Gomti Nagar & Hazratganj have mid-week openings; weekends ~70% full.</p>
						<div className="mt-3 text-sm text-slate-600 space-y-1">
							<p>• Avg night: ₹1800–₹3200</p>
							<p>• Amenities: Wi‑Fi, breakfast, late check-in</p>
							<p>• Ask for old city courtyards if you want heritage vibes</p>
						</div>
						<a
							href="https://www.google.com/maps/search/homestay+lucknow"
							target="_blank"
							rel="noreferrer"
							className="inline-flex mt-3 text-sm font-semibold text-teal-700 hover:text-teal-800"
						>
							View nearby homestays →
						</a>
					</div>

					<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
						<div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
							<p className="text-sm text-slate-800">Evening rush at Chowk and Aminabad; morning nihari near Akbari Gate.</p>
							<ul className="mt-3 text-sm text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
								<li><span className="font-semibold text-slate-900">Kebabs:</span> Tunday (Aminabad) · Raheem (Chowk)</li>
								<li><span className="font-semibold text-slate-900">Sweets:</span> Prakash Kulfi · Ram Asrey (sweets)</li>
								<li><span className="font-semibold text-slate-900">Tea:</span> Sharma Tea (Lalbagh) · JJ Bakers corners</li>
							</ul>
						</div>
					</div>
				</div>
			</div>

				{/* Plan your Lucknow escape */}
				<section className="py-10 md:py-14 bg-gradient-to-br from-teal-50 via-white to-orange-50 rounded-3xl border border-teal-100 shadow-sm">
					<div className="max-w-6xl mx-auto px-4 md:px-8">
						<div className="bg-white/80 backdrop-blur rounded-3xl shadow-xl border border-teal-100 p-6 md:p-10">
							<header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
								<div>
									<h2 className="text-2xl font-serif font-semibold text-teal-800">Plan Your Lucknow Escape</h2>
									<p className="text-sm text-slate-600">Personalise arrival, interests, and budget to craft a Nawabi day-by-day plan.</p>
								</div>
								<div className="flex items-center gap-2 text-xs text-teal-600 bg-teal-50 px-3 py-1 rounded-full">
									<Sparkles size={14} />
									<span>Smart itinerary intelligence for Lucknow</span>
								</div>
							</header>

							<div className="grid gap-6 md:grid-cols-2">
								<div className="space-y-4">
									<label className="block text-xs font-semibold text-slate-500 uppercase">Arrival Date</label>
									<input
										type="date"
										min={todayIndia()} value={arrivalDate}
										onChange={e=>{setArrivalDate(e.target.value);if(departureDate<e.target.value)setDepartureDate(e.target.value)}}
										className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
									/>
								</div>
								<div className="space-y-4">
									<label className="block text-xs font-semibold text-slate-500 uppercase">Departure Date</label>
									<input
										type="date"
										min={arrivalDate}
										value={departureDate}
										onChange={(e) => setDepartureDate(e.target.value)}
										className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
									/>
								</div>
								<div className="space-y-4">
									<div className="flex items-center justify-between gap-2">
										<div>
											<label className="block text-xs font-semibold text-slate-500 uppercase">City</label>
											<input
												readOnly
												value="Lucknow"
												className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700"
												type="text"
											/>
										</div>
										<span className="text-[11px] text-teal-700 font-semibold bg-teal-50 border border-teal-100 px-3 py-1 rounded-full">Routes auto-fill below</span>
									</div>

									<div className="grid md:grid-cols-2 gap-3 mt-3">
										<div className="space-y-2">
											<p className="text-[11px] font-semibold text-slate-600">Where will you arrive?</p>
											<select
												value={arrivalPoint}
												onChange={(e) => setArrivalPoint(e.target.value)}
												className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
											>
												{cityEntryOptions.map((opt) => (
													<option key={opt.id} value={opt.id}>{opt.name} — {opt.area}</option>
												))}
											</select>
											<p className="text-xs text-slate-500">{activeArrival?.note || "Pick your starting point in Lucknow."}</p>
										</div>
										<div className="space-y-2">
											<p className="text-[11px] font-semibold text-slate-600">Where do you want to go?</p>
											<select
												value={innerCityTarget}
												onChange={(e) => setInnerCityTarget(e.target.value)}
												className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
											>
												{cityTargetOptions.map((opt) => (
													<option key={opt.id} value={opt.id}>{opt.name} — {opt.area}</option>
												))}
											</select>
											<p className="text-xs text-slate-500">{activeTarget?.category || "Select a spot inside the city."}</p>
										</div>
									</div>

									<div className="mt-3 space-y-2 rounded-2xl bg-slate-50 border border-slate-200 p-3">
										<div className="flex items-center justify-between gap-2 text-xs text-slate-600">
											<span className="font-semibold text-slate-800">Suggested short route</span>
											<span className="text-[11px] text-teal-700">{activeRoutePlan.summary}</span>
										</div>
										<div className="flex flex-wrap gap-2">
											{activeRoutePlan.stops.map((stop) => (
												<span key={stop} className="text-[11px] px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shadow-sm">{stop}</span>
											))}
										</div>
										<p className="text-[11px] text-slate-500">{activeRoutePlan.note || "We’ll keep it simple: start → key food/market spots → destination."}</p>
										<p className="text-[11px] text-slate-500">Origin/destination above also update the map embed in the Route Planner.</p>
									</div>
								</div>
								<div className="space-y-4">
									<label className="block text-xs font-semibold text-slate-500 uppercase">Group Size</label>
									<div className="relative">
										<Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
										<select
											value={groupSize}
											onChange={(e) => setGroupSize(Number(e.target.value))}
											className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm pl-10 focus:border-teal-400 focus:ring-2 focus:ring-teal-100"
										>
											{Array.from({ length: 10 }).map((_, idx) => (
												<option key={idx + 1} value={idx + 1}>{idx + 1} traveller{idx === 0 ? "" : "s"}</option>
											))}
										</select>
									</div>
								</div>

								<div className="md:col-span-2 space-y-3">
									<label className="block text-xs font-semibold text-slate-500 uppercase">Interests</label>
									<div className="grid grid-cols-2 md:grid-cols-3 gap-3">
										{interestOptions.map((interest) => {
											const active = selectedInterests.has(interest);
											return (
												<button
													key={interest}
													type="button"
													onClick={() => toggleInterest(interest)}
													className={`rounded-xl border px-4 py-3 text-sm font-medium transition hover:shadow-sm ${active ? "border-teal-500 bg-teal-50 text-teal-700" : "border-slate-200 bg-white text-slate-500"}`}
												>
													{interest}
												</button>
											);
										})}
									</div>
								</div>

								<div className="md:col-span-2">
									<label className="block text-xs font-semibold text-slate-500 uppercase mb-3">Budget Style</label>
									<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
										{([
											{ id: "low", title: "Low", hint: "Street eats + autos" },
											{ id: "medium", title: "Medium", hint: "Mix of diners & cabs" },
											{ id: "high", title: "High", hint: "Premium dining & guides" },
										] as const).map((option) => {
											const active = budgetStyle === option.id;
											return (
												<label
													key={option.id}
													className={`flex cursor-pointer flex-col rounded-2xl border p-4 text-sm transition hover:border-teal-400 hover:shadow ${active ? "border-teal-500 bg-teal-50 text-teal-800" : "border-slate-200 bg-white"}`}
												>
													<span className="flex items-center justify-between">
														<span className="text-base font-semibold">{option.title}</span>
														<input
															type="radio"
															value={option.id}
															checked={active}
															onChange={() => setBudgetStyle(option.id)}
															className="h-4 w-4 text-teal-500"
														/>
													</span>
													<span className="mt-2 text-slate-500 text-xs">{option.hint}</span>
												</label>
											);
										})}
									</div>
								</div>
							</div>

							<div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
								<div className="text-xs text-slate-600">
									<span className="font-semibold text-teal-700">Trip length:</span> {tripLengthDays || 1} {tripLengthDays === 1 ? "day" : "days"} | Daily budget baseline: ₹{budgetPerDay.toLocaleString()}
								</div>
								<button
									type="button"
									onClick={showPlan}
									className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-teal-300"
								>
									<Sparkles size={16} />
									Generate Plan
								</button>
							</div>
						</div>
					</div>
				</section>

				{/* Where to stay (reintroduced with refreshed UI) */}
				<div className="mt-10 bg-slate-50 border border-slate-200 rounded-3xl shadow-sm p-6 md:p-8 space-y-6">
					<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
						<div>
							<p className="text-xs uppercase tracking-[0.3em] text-slate-500">Where to stay</p>
							<h3 className="text-2xl md:text-3xl font-bold text-slate-900">Curated accommodations for every budget</h3>
							<p className="text-sm text-slate-600 mt-1">Picked for easy booking near food hubs and heritage spots.</p>
						</div>
						<a
							href="#foods"
							className="text-sm font-semibold text-teal-700 hover:text-teal-800"
						>
							See foods board →
						</a>
					</div>

					<div className="space-y-4">
						{stayOptions.map((stay) => (
							<div
								key={stay.name}
								className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:gap-6 rounded-3xl bg-white shadow-md p-4 md:p-6 border border-slate-100"
							>
								<div className="flex items-start gap-4">
									<img src={stay.image} alt={stay.name} className="h-16 w-20 md:h-20 md:w-24 rounded-xl object-cover shadow-sm" />
									<div className="space-y-1">
										<h4 className="text-lg md:text-xl font-semibold text-slate-900">{stay.name}</h4>
										<div className="flex items-center gap-2 text-sm text-slate-700">
											<span className={`px-3 py-1 rounded-full text-xs font-semibold ${stayTagStyles[stay.tag]}`}>{stay.tag}</span>
											<span className="flex items-center gap-1">★ {stay.rating.toFixed(1)}</span>
										</div>
									</div>
								</div>
								<div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
									<div className="text-right">
										<p className="text-xs text-slate-500">per night</p>
										<p className="text-xl font-bold text-slate-900">{stay.price}</p>
									</div>
									{stay.link&&<a href={stay.link} target="_blank" rel="noreferrer" aria-label={'Locate '+stay.name}><MapIcon size={16}/></a>}
                    {stay.link ? (
										<a
											href={'#/planner?to=Lucknow&date='+arrivalDate+'&guests='+groupSize+'&stay='+encodeURIComponent(stay.name)}
											target="_blank"
											rel="noreferrer"
											className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shrink-0"
										>
											Book
										</a>
									) : (
										<button className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold shrink-0" disabled>
											Book
										</button>
									)}
								</div>
							</div>
						))}
					</div>
				</div>

				<div className="grid gap-6 md:grid-cols-2">
					{sections.map((section) => {
						const isClickable = ["foods", "streets", "monuments", "parks", "religious", "festivals"].includes(section.id);
						return (
							<article
								id={section.id}
								key={section.id}
								onClick={() => (isClickable ? setActiveSection(section) : null)}
								onKeyDown={(e) => {
									if (isClickable && (e.key === "Enter" || e.key === " ")) {
										e.preventDefault();
										setActiveSection(section);
									}
								}}
								role={isClickable ? "button" : undefined}
								tabIndex={isClickable ? 0 : -1}
								className="rounded-2xl border border-slate-100 shadow-sm bg-white p-6 flex flex-col gap-3 scroll-mt-24 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
							>
							<div className="flex items-start justify-between gap-2">
								<div>
									<p className="text-xs uppercase tracking-[0.2em] text-slate-500">{section.id}</p>
									<h3 className="text-xl font-semibold text-slate-900">{section.title}</h3>
									<p className="text-sm text-teal-700 font-medium">Goal: {section.goal}</p>
								</div>
								<span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${statusColor[section.status]}`}>
									{section.status}
								</span>
							</div>
							<div className="space-y-2 pt-1">
								<ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
									{section.tasks.map((task) => (
										<li key={task}>{task}</li>
									))}
								</ul>
								<div className="h-2 bg-slate-100 rounded-full overflow-hidden">
									<div
										className="h-full bg-gradient-to-r from-teal-500 to-blue-500"
										style={{ width: `${statusProgress[section.status]}%` }}
									/>
								</div>
							</div>
						</article>
						);
					})}
				</div>

			</div>
		</section>

		{showItinerary && (
			<div role="dialog" aria-modal="true" aria-label="Daily Itinerary" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
				<div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl">
					<button
						type="button"
						onClick={() => setShowItinerary(false)}
						className="absolute right-5 top-5 rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-teal-400 hover:text-teal-600"
						aria-label="Close itinerary"
					>
						<X size={18} />
					</button>
					<div className="flex flex-col gap-6 overflow-y-auto p-8 max-h-[78vh] pr-2">
						<header className="space-y-2">
							<h3 className="text-2xl font-semibold text-teal-800">Daily Itinerary</h3>
							<p className="text-sm text-slate-500 flex items-center gap-2">
								<Calendar size={16} className="text-teal-500" />
								{dateRangeLabel}
							</p>
							<p className="text-xs text-slate-500">Interests: {selectedInterestList} · Budget: {budgetStyle} · Group size: {groupSize}</p>
						</header>

						<div className="flex flex-wrap gap-3">
							<SaveItem item={{kind:'Plan',title:'Lucknow itinerary',date:arrivalDate,city:'Lucknow',body:itineraryCopyText,path:'/city/lucknow'}}/>
              <button
								type="button"
								onClick={async()=>{try{await navigator.clipboard.writeText(itineraryCopyText);alert('Itinerary copied.')}catch{prompt('Copy itinerary',itineraryCopyText)}}}
								className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 transition hover:border-teal-400 hover:text-teal-600"
							>
								<Copy size={14} /> Copy itinerary
							</button>
							<button
								type="button" onClick={printPlan}
								className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 transition hover:border-teal-400 hover:text-teal-600"
							>
								<Printer size={14} /> Print / Export PDF
							</button>
							<button
								type="button" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(itineraryCopyText),'_blank','noopener,noreferrer')}
								className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-medium text-green-700 transition hover:border-green-400"
							>
								<Share2 size={14} /> Share on WhatsApp
							</button>
							<a
								href={mapsLink||'https://www.google.com/maps/search/Lucknow'}
								target="_blank"
								rel="noreferrer"
								className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-700 transition hover:border-blue-400"
							>
								<MapIcon size={14} /> Google Maps Route
							</a>
						</div>

						<div className="grid gap-4 rounded-2xl border border-teal-100 bg-teal-50 p-4 text-xs text-teal-700">
							<p>Daily budget guidance: ₹{budgetPerDay.toLocaleString()} for your group</p>
							<p>Total projected spend: ₹{totalBudget.toLocaleString()}</p>
							<p className="flex items-center gap-2">
								<Clock size={14} className="text-teal-600" /> Walking avg: 14.4 km | Auto rides: 10 | Cab hops: 9
							</p>
							<ul className="list-disc pl-5 space-y-1 text-slate-700">
								<li>Mix autos for short hops and pre-book cabs for Gomti Nagar evenings.</li>
								<li>Reserve dining slots on weekends to skip queues.</li>
								<li>Weekday mornings are best for Residency walks before it warms up.</li>
							</ul>
						</div>

						<div className="space-y-4">
							{extraDays>0&&<p className="text-xs">{extraDays} additional days are open for markets, parks and seasonal events.</p>}
              {days.map((day) => {
								const open = openDayId === day.id;
								return (
									<div key={day.id} className="rounded-2xl border border-slate-200">
										<button
											type="button"
											onClick={() => setOpenDayId(open ? null : day.id)}
											className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-left"
										>
											<div>
												<h4 className="text-sm font-semibold text-teal-700">{day.title}</h4>
												<p className="text-xs text-slate-500">{day.summary} | {day.stats}</p>
											</div>
											<Clock size={16} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
										</button>
										{open && (
											<div className="space-y-4 px-4 py-4">
												{day.stops.map((stop) => (
													<div key={`${day.id}-${stop.time}-${stop.title}`} className="rounded-xl border border-slate-200 p-4 shadow-sm">
														<div className="flex items-start justify-between gap-3">
															<div>
																<p className="text-xs font-medium text-slate-400">{stop.time}</p>
																<h5 className="text-sm font-semibold text-slate-800">{stop.title}</h5>
																<p className="mt-1 text-xs text-slate-500">{stop.description}</p>
																{stop.tip && <p className="mt-2 text-xs text-teal-600">💡 {stop.tip}</p>}
															</div>
															<div className="text-right text-xs text-slate-500">
																<p>{stop.duration}</p>
																<p>{stop.transit}</p>
																<p>{stop.cost}</p>
															</div>
														</div>
													</div>
												))}
											</div>
										)}
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "foods" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">foods</p>
							<h3 className="text-2xl font-bold text-slate-900">Foods detail board</h3>
							<p className="text-sm text-slate-700">20+ dishes · 5–10 techniques · 30+ restaurants · 100+ photos</p>
						</div>
						<button
							onClick={() => setActiveSection(null)}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Context & history</p>
							<div className="rounded-xl border border-orange-100 bg-orange-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-orange-900">Awadhi food arc</p>
								<p className="mt-1">Courtly kitchens balanced aroma and tenderness—dum, saffron, kewra, slow coal smoke.</p>
								<p className="mt-2 text-slate-700">Add 3–4 lines per hero dish about origin, who serves it best, and photo cues (smoke, glaze, garnish).</p>
							</div>
							<div className="rounded-xl border border-purple-100 bg-purple-50/60 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-purple-900">Technique checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Dum (sealed pot steam)</li>
									<li>Raw papaya tenderizing</li>
									<li>Coal smoke finish (dhungar)</li>
									<li>Layered yakhni rice</li>
									<li>Tandoor charring</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Attach short clips/photos to each; keep notes to 30–40 words.</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Dishes, places, visuals</p>
							<div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
								{foodItems.map((item, idx) => (
									<div
										key={item.name}
										onClick={() => setExpandedFood(item)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setExpandedFood(item);
											}
										}}
										role="button"
										tabIndex={0}
										className="flex gap-3 rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
									>
										<div className="relative w-28 h-28 flex-shrink-0">
											<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
											<span className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
										</div>
										<div className="flex-1 p-3 space-y-1">
											<h4 className="text-base font-semibold text-slate-900">{item.name}</h4>
											<p className="text-sm text-slate-700">{item.description}</p>
											<p className="text-xs text-slate-500">Spot: {item.place}</p>
											<p className="text-xs text-slate-600">History: {item.history}</p>
										</div>
									</div>
								))}
							</div>

							{expandedFood && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedFood.image} alt={expandedFood.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedFood.name}</h4>
										<p className="text-sm text-slate-700">{expandedFood.description}</p>
										<p className="text-sm text-slate-700">History: {expandedFood.history}</p>
										<p className="text-sm text-slate-600">Location / area: {expandedFood.place}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => setActiveSection(null)}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "streets" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">historic streets</p>
							<h3 className="text-2xl font-bold text-slate-900">Street detail board</h3>
							<p className="text-sm text-slate-700">8–10 streets · ~100 shops each · 150+ photos</p>
						</div>
						<button
							onClick={() => {
								setExpandedStreet(null);
								setActiveSection(null);
							}}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Plan & notes</p>
							<div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-blue-900">Survey approach</p>
								<p className="mt-1">Walk each street end-to-end; note shop clusters (food, textiles, crafts, books).</p>
								<p className="mt-2 text-slate-700">Target ~100 shop/landmark entries per street with category + price cue + nav link.</p>
							</div>
							<div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-emerald-900">Photo checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Wide street ambience</li>
									<li>Shopfront signage</li>
									<li>People flow & evening lights</li>
									<li>Food stalls & craft work</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Aim 150 photos across all streets; keep WebP/AVIF.</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Streets, shops, visuals</p>
							<div className="grid gap-4 sm:grid-cols-2 max-h-[480px] overflow-y-auto pr-1">
								{streetItems.map((item, idx) => {
									const isActive = expandedStreet?.name === item.name;
									const rating = (4.3 + idx * 0.05).toFixed(1);
									return (
										<button
											key={item.name}
											onClick={() => setExpandedStreet(item)}
											className={`text-left rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 transition ${
												isActive ? 'ring-2 ring-blue-400' : ''
											}`}
										>
											<div className="relative h-40 w-full overflow-hidden">
												<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
												<span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
											</div>
											<div className="p-4 space-y-1">
												<div className="flex items-center justify-between gap-2">
													<h4 className="text-lg font-semibold text-slate-900 leading-snug">{item.name}</h4>
													<span className="flex items-center gap-1 text-amber-600 text-sm font-semibold">
														<span aria-hidden>★</span>
														<span>{rating}</span>
													</span>
												</div>
												<p className="text-sm text-slate-700">{item.highlights}</p>
												<p className="text-xs text-slate-500">Area: {item.area}</p>
												<p className="text-xs text-slate-500">Shops: {item.shopsCount}</p>
											</div>
										</button>
									);
								})}
							</div>

							{expandedStreet && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedStreet.image} alt={expandedStreet.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedStreet.name}</h4>
										<p className="text-sm text-slate-700">{expandedStreet.highlights}</p>
										<p className="text-sm text-slate-700">History: {expandedStreet.history}</p>
										<p className="text-sm text-slate-600">Area: {expandedStreet.area}</p>
										<p className="text-sm text-slate-600">Shops: {expandedStreet.shopsCount}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => {
								setExpandedStreet(null);
								setActiveSection(null);
							}}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "monuments" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">monuments</p>
							<h3 className="text-2xl font-bold text-slate-900">Monuments detail board</h3>
							<p className="text-sm text-slate-700">15–20 sites · hours/fees/guides · 200+ photos</p>
						</div>
						<button
							onClick={() => {
								setExpandedMonument(null);
								setActiveSection(null);
							}}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Visit plan</p>
							<div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-indigo-900">Capture checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Hours + ticket + guide availability</li>
									<li>2–3 angles per site (wide, detail, people)</li>
									<li>Geo/map link per site</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Aim ~200 photos total; prefer WebP.</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Sites, info, visuals</p>
							<div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
								{monumentItems.map((item, idx) => (
									<div
										key={item.name}
										onClick={() => setExpandedMonument(item)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setExpandedMonument(item);
											}
										}}
										role="button"
										tabIndex={0}
										className="flex gap-3 rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
									>
										<div className="relative w-28 h-28 flex-shrink-0">
											<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
											<span className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
										</div>
										<div className="flex-1 p-3 space-y-1">
											<h4 className="text-base font-semibold text-slate-900">{item.name}</h4>
											<p className="text-sm text-slate-700">{item.info}</p>
											<p className="text-xs text-slate-500">Area: {item.area}</p>
											<p className="text-xs text-slate-600">History: {item.history}</p>
										</div>
									</div>
								))}
							</div>

							{expandedMonument && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedMonument.image} alt={expandedMonument.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedMonument.name}</h4>
										<p className="text-sm text-slate-700">{expandedMonument.info}</p>
										<p className="text-sm text-slate-700">History: {expandedMonument.history}</p>
										<p className="text-sm text-slate-600">Area: {expandedMonument.area}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => {
								setExpandedMonument(null);
								setActiveSection(null);
							}}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "parks" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">parks</p>
							<h3 className="text-2xl font-bold text-slate-900">Parks detail board</h3>
							<p className="text-sm text-slate-700">5–10 parks · facilities · 80+ photos</p>
						</div>
						<button
							onClick={() => {
								setExpandedPark(null);
								setActiveSection(null);
							}}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Visit plan</p>
							<div className="rounded-xl border border-green-100 bg-green-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-green-900">Capture checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Facilities (play, jogging, boating, restrooms)</li>
									<li>Hours and ticket (if any)</li>
									<li>Evening lights and crowd flow</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Aim ~80 photos total; wide + activity shots.</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Parks, facilities, visuals</p>
							<div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
								{parkItems.map((item, idx) => (
									<div
										key={item.name}
										onClick={() => setExpandedPark(item)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setExpandedPark(item);
											}
										}}
										role="button"
										tabIndex={0}
										className="flex gap-3 rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-green-200 focus:outline-none focus:ring-2 focus:ring-green-300"
									>
										<div className="relative w-28 h-28 flex-shrink-0">
											<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
											<span className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
										</div>
										<div className="flex-1 p-3 space-y-1">
											<h4 className="text-base font-semibold text-slate-900">{item.name}</h4>
											<p className="text-sm text-slate-700">{item.features}</p>
											<p className="text-xs text-slate-500">Area: {item.area}</p>
											<p className="text-xs text-slate-600">Hours: {item.hours}</p>
										</div>
									</div>
								))}
							</div>

							{expandedPark && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedPark.image} alt={expandedPark.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedPark.name}</h4>
										<p className="text-sm text-slate-700">{expandedPark.features}</p>
										<p className="text-sm text-slate-700">Area: {expandedPark.area}</p>
										<p className="text-sm text-slate-600">Hours: {expandedPark.hours}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => {
								setExpandedPark(null);
								setActiveSection(null);
							}}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "religious" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">religious places</p>
							<h3 className="text-2xl font-bold text-slate-900">Religious detail board</h3>
							<p className="text-sm text-slate-700">20–30 sites · timings/rules · 100+ photos</p>
						</div>
						<button
							onClick={() => {
								setExpandedReligious(null);
								setActiveSection(null);
							}}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Visit notes</p>
							<div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-amber-900">Checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Timings and prayer schedules</li>
									<li>Rules (dress, photography, footwear)</li>
									<li>Respectful distance for photos</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Aim ~100 photos: facade, interiors, rituals (with permission).</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Sites, faith, rules</p>
							<div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
								{religiousItems.map((item, idx) => (
									<div
										key={item.name}
										onClick={() => setExpandedReligious(item)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setExpandedReligious(item);
											}
										}}
										role="button"
										tabIndex={0}
										className="flex gap-3 rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
									>
										<div className="relative w-28 h-28 flex-shrink-0">
											<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
											<span className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
										</div>
										<div className="flex-1 p-3 space-y-1">
											<h4 className="text-base font-semibold text-slate-900">{item.name}</h4>
											<p className="text-sm text-slate-700">Faith: {item.faith}</p>
											<p className="text-xs text-slate-500">Area: {item.area}</p>
											<p className="text-xs text-slate-600">Visit: {item.visitInfo}</p>
											<p className="text-xs text-slate-600">History: {item.history}</p>
										</div>
									</div>
								))}
							</div>

							{expandedReligious && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedReligious.image} alt={expandedReligious.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedReligious.name}</h4>
										<p className="text-sm text-slate-700">Faith: {expandedReligious.faith}</p>
										<p className="text-sm text-slate-700">Visit: {expandedReligious.visitInfo}</p>
										<p className="text-sm text-slate-700">History: {expandedReligious.history}</p>
										<p className="text-sm text-slate-600">Area: {expandedReligious.area}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => {
								setExpandedReligious(null);
								setActiveSection(null);
							}}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		{activeSection?.id === "festivals" && (
			<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4">
				<div className="bg-white max-w-5xl w-full rounded-2xl shadow-xl overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
						<div>
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">festivals</p>
							<h3 className="text-2xl font-bold text-slate-900">Festivals detail board</h3>
							<p className="text-sm text-slate-700">10–15 festivals · dates/events · 80+ photos</p>
						</div>
						<button
							onClick={() => {
								setExpandedFestival(null);
								setActiveSection(null);
							}}
							className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
							aria-label="Close"
						>
							×
						</button>
					</div>

					<div className="grid md:grid-cols-3 gap-4 px-6 py-5">
						<div className="space-y-3 md:col-span-1">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Plan & notes</p>
							<div className="rounded-xl border border-pink-100 bg-pink-50/70 p-4 text-sm text-slate-800 shadow-sm">
								<p className="font-semibold text-pink-900">Capture checklist</p>
								<ul className="list-disc list-inside space-y-1 text-slate-700">
									<li>Month/date + key locations</li>
									<li>Signature rituals or performances</li>
									<li>Permission for close-up photos</li>
								</ul>
								<p className="text-xs text-slate-600 mt-1">Aim ~80 photos: crowd, stage, food stalls, lights.</p>
							</div>
						</div>

						<div className="md:col-span-2">
							<p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Festivals, timing, visuals</p>
							<div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
								{festivalItems.map((item, idx) => (
									<div
										key={item.name}
										onClick={() => setExpandedFestival(item)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												setExpandedFestival(item);
											}
										}}
										role="button"
										tabIndex={0}
										className="flex gap-3 rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden hover:border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300"
									>
										<div className="relative w-28 h-28 flex-shrink-0">
											<img src={item.image} alt={item.name} className="w-full h-full object-cover" />
											<span className="absolute top-1 left-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">#{idx + 1}</span>
										</div>
										<div className="flex-1 p-3 space-y-1">
											<h4 className="text-base font-semibold text-slate-900">{item.name}</h4>
											<p className="text-sm text-slate-700">{item.highlights}</p>
											<p className="text-xs text-slate-500">Month: {item.month}</p>
											<p className="text-xs text-slate-600">Areas: {item.areas}</p>
											<p className="text-xs text-slate-600">History: {item.history}</p>
										</div>
									</div>
								))}
							</div>

							{expandedFestival && (
								<div className="mt-4 border border-slate-100 rounded-xl bg-slate-50 p-4 flex gap-4 items-start">
									<div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
										<img src={expandedFestival.image} alt={expandedFestival.name} className="w-full h-full object-cover" />
									</div>
									<div className="space-y-1">
										<p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected</p>
										<h4 className="text-lg font-semibold text-slate-900">{expandedFestival.name}</h4>
										<p className="text-sm text-slate-700">{expandedFestival.highlights}</p>
										<p className="text-sm text-slate-700">Month: {expandedFestival.month}</p>
										<p className="text-sm text-slate-700">Areas: {expandedFestival.areas}</p>
										<p className="text-sm text-slate-700">History: {expandedFestival.history}</p>
										<p className="text-xs text-slate-500">Click another image to switch the detail view.</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
						<button
							onClick={() => {
								setExpandedFestival(null);
								setActiveSection(null);
							}}
							className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-100"
						>
							Close
						</button>
					</div>
				</div>
			</div>
		)}

		</>
	);
};

export default Lucknow;
