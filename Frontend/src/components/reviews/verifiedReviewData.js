export const VERIFIED_TRIP_MOCK = {
  id: 'kedarnath-yatra-a',
  title: 'Kedarnath Yatra A (Gaurikund to Temple)',
  date: '20 - 22 Sept 2026',
  trailDistance: '8.4 km tracked',
  elevationGain: '+1,420m',
  gpsPointsCount: 428,
  isGpsCompleted: true,
  guideName: 'Sundar Singh Negi (SDRF Level 2)',
  photosCount: 4,
  photosMax: 4,
  photos: [
    {
      url: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
      caption: 'Base Camp Approach',
      coords: '30.7352° N, 79.0669° E',
      time: '21 Sept, 08:30 AM',
      hash: 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi'
    },
    {
      url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=800&q=80',
      caption: 'Bhairavnath High Ridge',
      coords: '30.7391° N, 79.0712° E',
      time: '21 Sept, 11:15 AM',
      hash: 'bafybeihkovi2u3g5d2lq76t6o77m5t32n57j6f7r3s7y55fbzdi99a'
    },
    {
      url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
      caption: 'Mandakini River Crossing',
      coords: '30.7410° N, 79.0740° E',
      time: '21 Sept, 02:00 PM',
      hash: 'bafybeicvu4d47u4b75j3g4k3l5m6n7o8p9q0r1s2t3u4v5w6x7y8z'
    },
    {
      url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      caption: 'Temple Quadrangle At Dawn',
      coords: '30.7346° N, 79.0671° E',
      time: '22 Sept, 06:45 AM',
      hash: 'bafybeid5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a'
    }
  ]
};

export const INITIAL_PUBLIC_REVIEWS = [
  {
    id: 'rev-1',
    user: {
      name: 'Rohan Sharma',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      wallet: '0x3F8a...92bC',
      role: 'Alpine Trekker'
    },
    isVerified: true,
    tripName: 'Kedarnath High Trail',
    trailDist: '8.4 km',
    date: '23 Sept 2026',
    rating: 5,
    ratingLabel: 'Divine 🙏',
    text: 'Trek was genuinely verified on GPS. Early morning weather was clear near Bhairavnath. Our guide Sundar had emergency medical kit and oxygen canister. The trail is clean if you stick to the mule-free bypass path.',
    tags: ['Clean Trail', 'Helpful Guide', 'Sacred Aura'],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
        coords: '30.7352° N, 79.0669° E'
      },
      {
        url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=600&q=80',
        coords: '30.7391° N, 79.0712° E'
      }
    ],
    helpfulCount: 24,
    hasUpvoted: false,
    coinsEarned: 50,
    txHash: '0x8f2a99182d37c9f80b2a75d81239c018a7b3e512903847a98bcdef1289178234',
    nftTokenId: 'UK-REV-8492'
  },
  {
    id: 'rev-2',
    user: {
      name: 'Dr. Ananya Joshi',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      wallet: '0x71Ce...B490',
      role: 'Family Pilgrim'
    },
    isVerified: true,
    tripName: 'Tungnath - Chandrashila Peak',
    trailDist: '5.2 km',
    date: '19 Sept 2026',
    rating: 5,
    ratingLabel: 'Divine 🙏',
    text: 'The offline trail tracking is a life saver because mobile network drops before Chopta meadow. AI route predicted cloud cover with 90% accuracy. The paved stone pathway is steep but well managed by local panchayat.',
    tags: ['Family Friendly', 'Clean Trail', 'Sacred Aura'],
    photos: [
      {
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
        coords: '30.4889° N, 79.2173° E'
      },
      {
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
        coords: '30.4912° N, 79.2201° E'
      }
    ],
    helpfulCount: 38,
    hasUpvoted: false,
    coinsEarned: 50,
    txHash: '0x3c71a9e8802914dbca713982e018fb37a916723489100234acbdef7189234120',
    nftTokenId: 'UK-REV-8493'
  },
  {
    id: 'rev-3',
    user: {
      name: 'Vikramaditya Rawat',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      wallet: '0x9E21...4Fa8',
      role: 'Expedition Lead'
    },
    isVerified: true,
    tripName: 'Munsiyari - Milam Base',
    trailDist: '14.6 km',
    date: '15 Sept 2026',
    rating: 4,
    ratingLabel: 'Great',
    text: 'Rough alpine conditions past Johar valley. Homestay hosts provided warm thukpa and buckwheat rotis. Escrow payment was released only after we verified arrival at KMVN rest point. Transparent system!',
    tags: ['Hard Trek', 'Helpful Guide'],
    photos: [],
    helpfulCount: 17,
    hasUpvoted: false,
    coinsEarned: 50,
    txHash: '0x6e911f43a90812bca0129487c9182bc871239014abdef7812903847192340128',
    nftTokenId: 'UK-REV-8494'
  }
];

export const RATING_LABELS = {
  1: '1 - Poor',
  2: '2 - Average',
  3: '3 - Good',
  4: '4 - Great',
  5: '5 - Divine 🙏'
};

export const AVAILABLE_TAGS = [
  'Clean Trail',
  'Helpful Guide',
  'Hard Trek',
  'Family Friendly',
  'Challenging Weather',
  'Sacred Aura'
];
