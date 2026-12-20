import {
  Compass, Calendar, ShieldCheck, Smartphone, Mountain
} from 'lucide-react';

// Rich, authentic Uttarakhand destinations & occasion-based spotlights
export const DYNAMIC_OCCASION_SLIDES = [
  {
    name: 'Kedarnath Temple',
    location: 'Mandakini Valley, Rudraprayag',
    altitude: '3,583m',
    tag: 'Sacred Yatra',
    occasion: 'Char Dham Pilgrimage Spotlight',
    src: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.pexels.com/photos/673020/pexels-photo-673020.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'kedarnath',
    subtitle: 'Ancient Himalayan sanctity at 11,755 ft along sacred river trails.'
  },
  {
    name: 'Valley of Flowers',
    location: 'Bhyundar Valley, Chamoli',
    altitude: '3,658m',
    tag: 'UNESCO Biosphere',
    occasion: 'Alpine Meadow Bloom Season',
    src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1280&q=80',
    slug: 'valley-of-flowers',
    subtitle: 'Vibrant endemic alpine flora surrounded by towering snow-clad peaks.'
  },
  {
    name: 'Auli Ski Meadows',
    location: 'Joshimath, Chamoli',
    altitude: '2,800m',
    tag: 'Panoramic Bugyal',
    occasion: 'Nanda Devi 360° Panorama',
    src: 'https://images.pexels.com/photos/618833/pexels-photo-618833.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=85',
    slug: 'auli',
    subtitle: 'Asia’s highest ropeway, alpine meadows & pristine snow horizons.'
  },
  {
    name: 'Rishikesh Ganga Ghats',
    location: 'Triveni Ghat, Dehradun',
    altitude: '340m',
    tag: 'Yoga & River Aarti',
    occasion: 'Evening Maha Aarti & Rapids',
    src: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1600&q=85',
    slug: 'rishikesh',
    subtitle: 'Golden river reflections, meditative chanting & world-class rapids.'
  },
  {
    name: 'Chopta & Tungnath',
    location: 'Kedarnath Wildlife Sanctuary, Rudraprayag',
    altitude: '3,680m',
    tag: 'Highest Shiva Shrine',
    occasion: 'Mini Switzerland & Chandrashila',
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.pexels.com/photos/933054/pexels-photo-933054.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'chopta',
    subtitle: 'Dense rhododendron forests, lush bugyals & 360° summit views.'
  },
  {
    name: 'Nainital Lake City',
    location: 'Naini Lake, Kumaon Hills',
    altitude: '2,084m',
    tag: 'Emerald Lake',
    occasion: 'Kumaoni Lake Promenade',
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'nainital',
    subtitle: 'Emerald lake reflections, pine ridges & colonial mountain charm.'
  },
  {
    name: 'Badrinath Dham',
    location: 'Alaknanda Valley, Chamoli',
    altitude: '3,133m',
    tag: 'Maha Vishnu Shrine',
    occasion: 'Neelkanth Peak Darshan',
    src: 'https://images.pexels.com/photos/673020/pexels-photo-673020.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    slug: 'badrinath',
    subtitle: 'Sacred hot water Tapt Kund springs below dramatic Neelkanth pyramid.'
  },
  {
    name: 'Munsyari Panchachuli',
    location: 'Johar Valley, Pithoragarh',
    altitude: '2,200m',
    tag: 'Alpenglow Peaks',
    occasion: 'Golden Hour 5-Peak Sunset',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'munsiyari',
    subtitle: 'Panoramic Panchachuli summits, tribal looms & virgin Himalayan trails.'
  },
  {
    name: 'Jim Corbett National Park',
    location: 'Ramnagar, Nainital',
    altitude: '400m',
    tag: 'Tiger Wilderness',
    occasion: 'Wild Tiger Safari & Sal Forests',
    src: 'https://images.pexels.com/photos/145939/pexels-photo-145939.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.pexels.com/photos/247376/pexels-photo-247376.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'jim-corbett-national-park',
    subtitle: 'India’s oldest tiger sanctuary along the scenic Ramganga river.'
  },
  {
    name: 'Haridwar Har Ki Pauri',
    location: 'Haridwar Ghats',
    altitude: '314m',
    tag: 'Spiritual Gateway',
    occasion: 'Ganga Snan & Sacred Heritage',
    src: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=85',
    slug: 'haridwar',
    subtitle: 'Ancient Vedic gateway where the holy Ganges touches the plains.'
  },
  {
    name: 'Adi Kailash Sacred Peak',
    location: 'Vyás Valley, Pithoragarh',
    altitude: '5,945m',
    tag: 'Sacred Alpenglow',
    occasion: 'Golden Sunrise Darshan',
    src: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Gauri_Kund%2C_Adi_Kailash.jpg',
    fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Parvati_Kund_at_Adi-Kailash.jpg/1280px-Parvati_Kund_at_Adi-Kailash.jpg',
    slug: 'adi-kailash',
    subtitle: 'Golden sunrise illuminating the sacred Kumaon pinnacle above Parvati Sarovar.'
  },
  {
    name: 'Om Parvat & Lipulekh Pass',
    location: 'Indo-Tibetan Border, Pithoragarh',
    altitude: '5,590m',
    tag: 'Ancient High Pass',
    occasion: 'Himalayan Ridge & Sacred Trails',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=85',
    fallbackSrc: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
    slug: 'om-parvat',
    subtitle: 'Breathtaking high-altitude pass adorned with sacred flags overlooking ancient border valleys.'
  },
  {
    name: 'Tungnath Summit & Meadows',
    location: 'Chopta Ridge, Rudraprayag',
    altitude: '3,680m',
    tag: 'Highest Shiva Temple',
    occasion: 'Snow Line & Chandrashila',
    src: 'https://images.pexels.com/photos/933054/pexels-photo-933054.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
    slug: 'chopta',
    subtitle: 'High alpine snow ridges and historic stone shrines rising above cloud inversion layers.'
  },
  {
    name: 'Kedarkantha 360° Summit',
    location: 'Govind Pashu Vihar, Uttarkashi',
    altitude: '3,810m',
    tag: 'Classic Winter Summit',
    occasion: 'Golden Peak Horizon & Snow Slopes',
    src: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    fallbackSrc: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200',
    slug: 'kedarkantha',
    subtitle: 'Dramatic 360-degree snow-clad panoramic views of Swargarohini, Bandarpoonch & Black Peak.'
  },
  {
    name: 'Kedarkantha Winter Bugyal',
    location: 'Govind Wildlife Sanctuary, Uttarkashi',
    altitude: '3,810m',
    tag: 'Summit Camp Panorama',
    occasion: 'White Winter Bugyal Expeditions',
    src: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1280&q=80',
    fallbackSrc: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85',
    slug: 'kedarkantha',
    subtitle: 'Vibrant yellow tent campsites perched across snow-dusted ridgelines under majestic Himalayan ranges.'
  },
  {
    name: 'Nanda Devi Alpine Realm',
    location: 'Nanda Devi Biosphere, Chamoli',
    altitude: '7,816m',
    tag: 'Highest Indian Peak',
    occasion: 'Dramatic Cloud Peak Ascents',
    src: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=85',
    slug: 'nanda-devi-national-park',
    subtitle: 'Legendary sacred twin summits soaring high above sea of swirling Himalayan cloud cascades.'
  }
];

// Curated Categories Filter Options
export const CURATED_CATEGORIES = ['All', 'Trekking', 'Spiritual', 'Offbeat', 'Nature'];

// Curated Experiences featured data matching authentic Uttarakhand locales
export const CURATED_EXPERIENCES = [
  {
    id: 'munsiyari',
    title: 'Munsiyari Eco-Retreat',
    category: 'Offbeat',
    badge: 'Offbeat',
    badgeBg: 'bg-amber-600/90 text-white',
    subtitle: 'Experience the untouched beauty of the Panchachuli peaks.',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85',
    fallbackSrc: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200',
    link: '/destinations/munsiyari',
    featured: true
  },
  {
    id: 'jageshwar',
    title: 'Jageshwar Dham',
    category: 'Spiritual',
    badge: 'Spiritual',
    badgeBg: 'bg-emerald-700/90 text-white',
    subtitle: 'Ancient temples amidst dense deodar forests.',
    src: 'https://images.pexels.com/photos/2161467/pexels-photo-2161467.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Rudranath_temple.jpg',
    link: '/spiritual',
    featured: true
  },
  {
    id: 'valley-of-flowers',
    title: 'Valley of Flowers',
    category: 'Trekking',
    badge: 'Trekking',
    badgeBg: 'bg-teal-700/90 text-white',
    subtitle: 'Vibrant alpine meadows blooming with endemic wildflowers.',
    src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=85',
    fallbackSrc: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1280&q=80',
    link: '/destinations/valley-of-flowers-national-park',
    featured: false
  },
  {
    id: 'deoria-tal',
    title: 'Deoria Tal',
    category: 'Nature',
    badge: 'Nature',
    badgeBg: 'bg-emerald-800/90 text-white',
    subtitle: 'Emerald mountain lake with Chaukhamba mirror reflections.',
    src: 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200',
    fallbackSrc: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    link: '/destinations/chopta',
    featured: false
  },
  {
    id: 'kedarkantha',
    title: 'Kedarkantha Summit',
    category: 'Trekking',
    badge: 'Trekking',
    badgeBg: 'bg-teal-700/90 text-white',
    subtitle: '360° snow-clad ridge panoramas in Govind Pashu Vihar.',
    src: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    fallbackSrc: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
    link: '/activities',
    featured: false
  },
  {
    id: 'adi-kailash',
    title: 'Adi Kailash & Om Parvat',
    category: 'Spiritual',
    badge: 'Spiritual',
    badgeBg: 'bg-emerald-700/90 text-white',
    subtitle: 'Golden sunrise illuminating sacred Kumaon pinnacles.',
    src: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Gauri_Kund%2C_Adi_Kailash.jpg',
    fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Parvati_Kund_at_Adi-Kailash.jpg/1280px-Parvati_Kund_at_Adi-Kailash.jpg',
    link: '/spiritual',
    featured: false
  }
];

// 5-Step Seamless Journeys Roadmap
export const JOURNEY_STEPS = [
  {
    id: 'discover',
    title: 'Discover',
    desc: 'Find curated experiences that match your travel style.',
    icon: Compass,
    isHighlighted: false
  },
  {
    id: 'plan',
    title: 'Plan',
    desc: 'Customize itineraries with our smart planner.',
    icon: Calendar,
    isHighlighted: false
  },
  {
    id: 'verify',
    title: 'Verify',
    desc: 'Connect with vetted local partners and experts.',
    icon: ShieldCheck,
    isHighlighted: false
  },
  {
    id: 'book',
    title: 'Book',
    desc: 'Secure your stays, transport, and guides instantly.',
    icon: Smartphone,
    isHighlighted: false
  },
  {
    id: 'travel',
    title: 'Travel',
    desc: 'Embark on your unforgettable eco-luxe journey.',
    icon: Mountain,
    isHighlighted: true
  }
];
