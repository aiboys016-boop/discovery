export const USER_JOURNEY_STEPS = [
  {
    id: 'landing',
    name: '1. Landing Experience',
    route: '/',
    status: 'optimized',
    conversionRate: '42.8%',
    dropOff: '12.4%',
    avgTime: '1m 45s',
    sparkline: [38, 42, 45, 41, 48, 52, 55],
    bottleneck: null,
    notes: 'Strong hero visual retention, dynamic seasonal banners, clear CTA hierarchy.',
    healthScore: 94
  },
  {
    id: 'explore',
    name: '2. Explore & Filter Matrix',
    route: '/stays',
    status: 'optimized',
    conversionRate: '58.2%',
    dropOff: '18.5%',
    avgTime: '3m 12s',
    sparkline: [48, 52, 50, 56, 54, 60, 62],
    bottleneck: null,
    notes: '105 seeded destinations, high engagement on offbeat Kumaon & Garhwal clusters.',
    healthScore: 91
  },
  {
    id: 'plan',
    name: '3. AI Copilot & Itinerary Planner',
    route: '/copilot',
    status: 'warning',
    conversionRate: '49.0%',
    dropOff: '22.1%',
    avgTime: '4m 30s',
    sparkline: [55, 52, 48, 50, 46, 49, 48],
    bottleneck: 'Elevation & AMS warnings missing for routes > 3,000m.',
    notes: 'High adoption rate, but needs topography & acclimatization indicators on Day 2/3.',
    healthScore: 78
  },
  {
    id: 'book',
    name: '4. Booking & Escrow Handshake',
    route: '/my-trip',
    status: 'critical',
    conversionRate: '26.4%',
    dropOff: '34.0%',
    avgTime: '2m 10s',
    sparkline: [45, 40, 36, 30, 28, 26, 25],
    bottleneck: 'High drop-off at Payment & Offline Handshake Step (34%).',
    notes: 'Zero-cellular trailheads cause OTP handshake stalls without SMS fallback.',
    healthScore: 61
  },
  {
    id: 'travel',
    name: '5. Live Corridor & Safety Radar',
    route: '/map',
    status: 'optimized',
    conversionRate: '92.4%',
    dropOff: '4.2%',
    avgTime: '18m/session',
    sparkline: [70, 75, 82, 88, 89, 92, 94],
    bottleneck: null,
    notes: 'Real-time road closure crowdsourcing and SOS relay working seamlessly.',
    healthScore: 96
  },
  {
    id: 'review',
    name: '6. Verified Review & Payout Release',
    route: '/profile',
    status: 'optimized',
    conversionRate: '78.2%',
    dropOff: '8.1%',
    avgTime: '1m 20s',
    sparkline: [60, 65, 70, 72, 75, 78, 80],
    bottleneck: null,
    notes: '100% automated escrow release to local hosts within 2.4 hrs of OTP checkout.',
    healthScore: 95
  }
];

export const CRITICAL_ISSUES = [
  {
    id: 1,
    title: 'Homepage Clutter & Drawer Collision',
    severity: '8/10',
    impact: 'High',
    tag: 'UI Clutter',
    desc: 'Floating emergency and copilot widgets collide with bottom mobile drawer on small screens (<400px).',
    recommendation: 'Dock floating widgets into unified bottom telemetry bar on mobile viewports.'
  },
  {
    id: 2,
    title: 'Trip Planner Lacks Elevation Context',
    severity: '9/10',
    impact: 'Critical',
    tag: 'Safety / UX',
    desc: 'Routes traversing high passes (>3,200m like Tungnath/Hemkund) lack gradual altitude warnings and acclimatization badges.',
    recommendation: 'Embed interactive 3D SVG elevation profile with AMS alerts into AI day cards.'
  },
  {
    id: 3,
    title: 'Escrow Handshake Offline Barrier',
    severity: '7/10',
    impact: 'High',
    tag: 'Payment / Trust',
    desc: 'Digital OTP verification fails when traveler and bike vendor are both in zero-signal valley zones.',
    recommendation: 'Implement cryptographically signed offline QR code and Bluetooth P2P verification.'
  },
  {
    id: 4,
    title: 'Vehicle Fleet KYC Lookup Latency',
    severity: '8/10',
    impact: 'Medium',
    tag: 'Performance',
    desc: 'RTO vehicle fitness & commercial permit check takes >4.2s over 3G mountain cellular bands.',
    recommendation: 'Pre-cache verified commercial license hashes in edge KV store for instant lookup.'
  },
  {
    id: 5,
    title: 'Hidden Local Cess & Permit Fees',
    severity: '7/10',
    impact: 'Medium',
    tag: 'Pricing UX',
    desc: 'Forest entry cess and green permits are only disclosed at final Razorpay modal, causing cart abandonment.',
    recommendation: 'Itemize green cess and eco-fees upfront inside the transparent day-wise cost breakdown.'
  }
];

export const IMPROVEMENT_SUGGESTIONS = [
  {
    id: 1,
    title: 'Merge Culture & Spiritual Pages',
    effort: 'Low',
    expectedGain: '+18% Exploration Depth',
    desc: 'Unify Culture & Spiritual into a single multi-tag "Explore Devbhoomi" matrix to reduce navigation fragmentation.'
  },
  {
    id: 2,
    title: 'Contextual Safety Triggers vs Popups',
    effort: 'Medium',
    expectedGain: '-40% Annoyance Rate',
    desc: 'Replace full-screen roadblock warnings with inline corridor warning chips when planning specific highway routes.'
  },
  {
    id: 3,
    title: 'Offline SMS/QR Handshake Fallback',
    effort: 'Medium',
    expectedGain: '+28% Remote Checkout Success',
    desc: 'Allow vendors to confirm pickup via 6-digit cryptographic encrypted offline SMS or QR scan.'
  },
  {
    id: 4,
    title: '3D Elevation Profile in AI Copilot',
    effort: 'High',
    expectedGain: '+35% Adventure Safety Rating',
    desc: 'Render interactive mountain contour elevation graphs showing ascent gain (m/hr) for each day.'
  },
  {
    id: 5,
    title: 'Monsoon Surge-Protection Fleet Cap',
    effort: 'Low',
    expectedGain: '+4.9/5 Trust Sentiment',
    desc: 'Hardcode max tariff caps for local taxis during landslide detours to prevent traveler price gouging.'
  }
];

export const SUCCESS_METRICS = [
  {
    id: 1,
    title: 'Verified Homestay Direct Conversion',
    value: '67.4%',
    trend: '+14.2% vs OTA avg',
    desc: 'Direct escrow trust badge drives 2.3x higher booking rate than traditional unverified listings.'
  },
  {
    id: 2,
    title: 'AI Copilot Daily Adoption',
    value: '4,200',
    trend: 'Itineraries generated / day',
    desc: 'Zero-prompt natural language trip generator is the highest engaged feature on the platform.'
  },
  {
    id: 3,
    title: 'Escrow Zero-Fraud Record',
    value: '100%',
    trend: '0 chargebacks recorded',
    desc: 'Two-party OTP physical handover protocol has eliminated phantom rental disputes completely.'
  },
  {
    id: 4,
    title: 'Local Partner Onboarding Speed',
    value: '< 14 mins',
    trend: 'Fast-track KYC',
    desc: 'Geo-selfie + Aadhaar document OCR enables remote homestay hosts to list within 15 minutes.'
  },
  {
    id: 5,
    title: 'Community Grid Accuracy',
    value: '94.2%',
    trend: 'Crowdsourced road intel',
    desc: 'Driver and local guide real-time roadblock reports verified within 6 minutes on average.'
  }
];

export const FUNCTION_MATRIX = [
  {
    id: 'search',
    name: 'Search & Geo Indexer',
    category: 'Discovery',
    status: 'operational',
    uptime: '99.98%',
    latency: '18ms',
    load: '14.2k req/min',
    errorRate: '0.01%',
    sparkline: [20, 24, 22, 28, 30, 29, 32],
    lastUpdated: '10s ago'
  },
  {
    id: 'booking',
    name: 'Booking Engine & Escrow',
    category: 'Transactions',
    status: 'operational',
    uptime: '99.95%',
    latency: '38ms',
    load: '840 tx/hr',
    errorRate: '0.04%',
    sparkline: [40, 42, 45, 50, 48, 55, 58],
    lastUpdated: '2s ago'
  },
  {
    id: 'copilot',
    name: 'AI Copilot (Gemini Core)',
    category: 'Intelligence',
    status: 'warning',
    uptime: '97.40%',
    latency: '780ms',
    load: '4.2k calls/day',
    errorRate: '1.20%',
    sparkline: [60, 65, 78, 85, 92, 88, 82],
    lastUpdated: '5s ago'
  },
  {
    id: 'safety',
    name: 'Safety & Corridor Radar',
    category: 'Operations',
    status: 'operational',
    uptime: '99.99%',
    latency: '12ms',
    load: '1.2k pings/sec',
    errorRate: '0.00%',
    sparkline: [30, 32, 35, 34, 38, 40, 42],
    lastUpdated: 'Just now'
  },
  {
    id: 'partner',
    name: 'Partner Business Portal',
    category: 'B2B Hub',
    status: 'operational',
    uptime: '99.88%',
    latency: '24ms',
    load: '847 active hosts',
    errorRate: '0.05%',
    sparkline: [50, 52, 55, 58, 60, 64, 65],
    lastUpdated: '1m ago'
  },
  {
    id: 'payment',
    name: 'Payment Gateway (Razorpay/UPI)',
    category: 'Fintech',
    status: 'warning',
    uptime: '96.20%',
    latency: '1,240ms',
    load: '₹14.8L volume/day',
    errorRate: '3.80%',
    sparkline: [25, 30, 35, 28, 40, 32, 29],
    lastUpdated: '12s ago'
  },
  {
    id: 'map',
    name: 'MapLibre Topo Engine',
    category: 'GIS / Mapping',
    status: 'operational',
    uptime: '99.92%',
    latency: '22ms',
    load: '38k vector tiles/hr',
    errorRate: '0.02%',
    sparkline: [45, 48, 52, 56, 60, 62, 65],
    lastUpdated: '4s ago'
  },
  {
    id: 'reviews',
    name: 'Verified Review Ledger',
    category: 'Reputation',
    status: 'operational',
    uptime: '100.0%',
    latency: '15ms',
    load: '4.9k reviews',
    errorRate: '0.00%',
    sparkline: [10, 15, 18, 22, 25, 28, 30],
    lastUpdated: '2m ago'
  },
  {
    id: 'sos',
    name: 'SOS Emergency Relay',
    category: 'Safety',
    status: 'operational',
    uptime: '100.0%',
    latency: '8ms',
    load: '0 active distress',
    errorRate: '0.00%',
    sparkline: [5, 5, 5, 5, 5, 5, 5],
    lastUpdated: 'Real-time'
  },
  {
    id: 'carbon',
    name: 'Himalayan Carbon Tracker',
    category: 'Eco-System',
    status: 'operational',
    uptime: '99.70%',
    latency: '30ms',
    load: '12.4t offset calc',
    errorRate: '0.03%',
    sparkline: [15, 18, 22, 26, 30, 34, 38],
    lastUpdated: '5m ago'
  },
  {
    id: 'community',
    name: 'Community Grid Mesh',
    category: 'Crowdsource',
    status: 'operational',
    uptime: '98.90%',
    latency: '45ms',
    load: '2.1k daily reports',
    errorRate: '0.20%',
    sparkline: [35, 40, 48, 52, 58, 62, 68],
    lastUpdated: '20s ago'
  },
  {
    id: 'dialect',
    name: 'Garhwali/Kumaoni Engine',
    category: 'Localization',
    status: 'operational',
    uptime: '99.40%',
    latency: '110ms',
    load: '1.8k voice trans/day',
    errorRate: '0.15%',
    sparkline: [12, 16, 20, 24, 28, 32, 35],
    lastUpdated: '1m ago'
  }
];

export const ACTIVE_HAZARDS = [
  {
    id: 'joshimath',
    location: 'Joshimath - Marwari Bypass (NH-58)',
    type: 'Landslide Clearance',
    severity: 'critical',
    coords: '30.55° N, 79.56° E',
    altitude: '1,875m',
    status: 'Single-Lane Convoy Open',
    eta: 'Full clearance ~18:00 IST'
  },
  {
    id: 'munsyari',
    location: 'Munsyari - Birthi Falls Stretch',
    type: 'Dense Fog & Rockfall Warning',
    severity: 'warning',
    coords: '30.06° N, 80.24° E',
    altitude: '2,290m',
    status: 'Caution Advised',
    eta: 'Visibility improving'
  },
  {
    id: 'kedarnath',
    location: 'Kedarnath Helipad - Lincholi Corridor',
    type: 'High Wind Velocity (>45 km/h)',
    severity: 'warning',
    coords: '30.73° N, 79.06° E',
    altitude: '3,583m',
    status: 'Heli sorties on standby',
    eta: 'Wind window check: 15:30'
  }
];
