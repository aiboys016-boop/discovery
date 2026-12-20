/**
 * Centralized online photography resolver (verified HTTP-200 CDN URLs).
 * Maps legacy /assets/* paths, broken Wikimedia hosts, and missing entity photos
 * to real Himalayan, stay, spot, shrine, and vehicle photography without local bloat.
 */

export const ONLINE_PHOTOS = {
  adiKailash: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Gauri_Kund%2C_Adi_Kailash.jpg',
  parvatiKund: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Parvati_Kund_at_Adi-Kailash.jpg/1280px-Parvati_Kund_at_Adi-Kailash.jpg',
  rudranath: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Rudranath_temple.jpg',
  valleyOfFlowers: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=85',
  hemkund: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1280&q=80',
  kedarnath: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
  badrinath: 'https://images.pexels.com/photos/673020/pexels-photo-673020.jpeg?auto=compress&cs=tinysrgb&w=1200',
  rishikesh: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=85',
  haridwar: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1600&q=85',
  auli: 'https://images.pexels.com/photos/618833/pexels-photo-618833.jpeg?auto=compress&cs=tinysrgb&w=1200',
  chopta: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  munsiyari: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85',
  nainital: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  mussoorie: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
  corbett: 'https://images.pexels.com/photos/145939/pexels-photo-145939.jpeg?auto=compress&cs=tinysrgb&w=1200',
  wildlifeAlt: 'https://images.pexels.com/photos/247376/pexels-photo-247376.jpeg?auto=compress&cs=tinysrgb&w=1200',
  jageshwar: 'https://images.pexels.com/photos/2161467/pexels-photo-2161467.jpeg?auto=compress&cs=tinysrgb&w=1200',
  templeAlt: 'https://images.pexels.com/photos/1603650/pexels-photo-1603650.jpeg?auto=compress&cs=tinysrgb&w=1200',
  kedarkantha: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
  forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
  peakClouds: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ridgeSunrise: 'https://images.pexels.com/photos/933054/pexels-photo-933054.jpeg?auto=compress&cs=tinysrgb&w=1200',
  lakeMirror: 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200',
  lakeCalm: 'https://images.pexels.com/photos/1574843/pexels-photo-1574843.jpeg?auto=compress&cs=tinysrgb&w=1200',
  camp: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1280&q=80',
  stayCottage: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
  stayResort: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  stayLodge: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
  stayRoom: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  stayCabin: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80',
  bikeCruiser: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
  bikeTouring: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80',
  suv4x4: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
  highwayCab: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
};

export const ONLINE_STAY_POOL = [
  ONLINE_PHOTOS.camp,
  ONLINE_PHOTOS.stayCottage,
  ONLINE_PHOTOS.stayResort,
  ONLINE_PHOTOS.stayLodge,
  ONLINE_PHOTOS.stayRoom,
  ONLINE_PHOTOS.stayCabin,
];

export const ONLINE_PEAK_POOL = [
  ONLINE_PHOTOS.peakClouds,
  ONLINE_PHOTOS.ridgeSunrise,
  ONLINE_PHOTOS.chopta,
  ONLINE_PHOTOS.munsiyari,
  ONLINE_PHOTOS.kedarkantha,
  ONLINE_PHOTOS.auli,
];

export const ONLINE_LAKE_POOL = [
  ONLINE_PHOTOS.parvatiKund,
  ONLINE_PHOTOS.hemkund,
  ONLINE_PHOTOS.lakeMirror,
  ONLINE_PHOTOS.lakeCalm,
  ONLINE_PHOTOS.nainital,
];

export const ONLINE_TEMPLE_POOL = [
  ONLINE_PHOTOS.rudranath,
  ONLINE_PHOTOS.jageshwar,
  ONLINE_PHOTOS.templeAlt,
];

export const ONLINE_VEHICLE_POOL = {
  twoWheeler: [ONLINE_PHOTOS.bikeCruiser, ONLINE_PHOTOS.bikeTouring],
  suv: [ONLINE_PHOTOS.suv4x4, ONLINE_PHOTOS.highwayCab],
  cab: [ONLINE_PHOTOS.highwayCab, ONLINE_PHOTOS.suv4x4],
};

function stablePick(pool, seed = '') {
  if (!pool || pool.length === 0) return ONLINE_PHOTOS.chopta;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
}

export function getOnlineFallbackPhoto(itemOrContext = {}) {
  const isObj = typeof itemOrContext === 'object' && itemOrContext !== null;
  const name = String(isObj ? (itemOrContext.name || itemOrContext.title || itemOrContext.slug || '') : itemOrContext).toLowerCase();
  const cat = String(isObj ? (itemOrContext.category || itemOrContext.type || itemOrContext.itemType || '') : '').toLowerCase();
  const combined = `${name} ${cat}`;

  if (/gauri\s*kund|adi[\s_-]?kailash/.test(combined)) return ONLINE_PHOTOS.adiKailash;
  if (/parvati\s*(kund|sarovar)/.test(combined)) return ONLINE_PHOTOS.parvatiKund;
  if (/valley\s*of\s*flowers|bhyundar/.test(combined)) return ONLINE_PHOTOS.valleyOfFlowers;
  if (/hemkund/.test(combined)) return ONLINE_PHOTOS.hemkund;
  if (/kedarnath/.test(combined)) return ONLINE_PHOTOS.kedarnath;
  if (/badrinath/.test(combined)) return ONLINE_PHOTOS.badrinath;
  if (/rishikesh|triveni|ganga/.test(combined)) return ONLINE_PHOTOS.rishikesh;
  if (/haridwar|har\s*ki\s*pauri/.test(combined)) return ONLINE_PHOTOS.haridwar;

  if (/activa|scooter|scooty|vespa|jupiter|ntorq|bike|enfield|himalayan|classic|bullet/.test(combined)) {
    return stablePick(ONLINE_VEHICLE_POOL.twoWheeler, combined);
  }
  if (/thar|scorpio|bolero|xuv|suv|pickup|camper|4x4|rental|innova|taxi|cab|dzire|tempo|car|vehicle/.test(combined)) {
    return stablePick(ONLINE_VEHICLE_POOL.suv, combined);
  }
  if (/camp|tent|jyolingkong|gunji|budhi|glamp/.test(combined)) return ONLINE_PHOTOS.camp;
  if (/stay|homestay|hotel|resort|lodge|cottage|villa|kmvn|gmvn|dhaba|chai|cafe|restaurant|accommodation|lodging/.test(combined)) {
    return stablePick(ONLINE_STAY_POOL, combined);
  }
  if (/lake|tal|kund|sarovar|jolingkong|water|fall/.test(combined)) {
    return stablePick(ONLINE_LAKE_POOL, combined);
  }
  if (/temple|dham|shrine|mandir|spiritual|devta|ashram|festival|culture|heritage/.test(combined)) {
    return stablePick(ONLINE_TEMPLE_POOL, combined);
  }
  if (/corbett|wildlife|sanctuary|askot|rajaji|tiger|binsar|forest|deoban/.test(combined)) {
    return stablePick([ONLINE_PHOTOS.forest, ONLINE_PHOTOS.mussoorie, ONLINE_PHOTOS.corbett, ONLINE_PHOTOS.wildlifeAlt], combined);
  }
  return stablePick(ONLINE_PEAK_POOL, combined);
}

/**
 * Normalizes any URL: fixes invalid thumb.wikimedia.org hosts and seamlessly
 * upgrades legacy /assets/* local paths (and fake SVG files) to online URLs.
 */
export function resolveOnlineAssetUrl(rawPath, context = {}) {
  if (!rawPath || typeof rawPath !== 'string') return '';
  const trimmed = rawPath.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('https://thumb.wikimedia.org/')) {
    return trimmed.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/');
  }
  if (trimmed.startsWith('data:image/svg') || trimmed.includes('kmvn-stay.svg') || trimmed.includes('fallback.svg')) {
    return getOnlineFallbackPhoto(context);
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  if (trimmed.startsWith('/assets/') || trimmed.startsWith('assets/')) {
    const p = trimmed.toLowerCase();
    if (p.includes('adi_kailash') || p.includes('adi-kailash')) return ONLINE_PHOTOS.adiKailash;
    if (p.includes('om_parvat') || p.includes('om-parvat')) return ONLINE_PHOTOS.munsiyari;
    if (p.includes('valley_of_flowers') || p.includes('valley-of-flowers')) return ONLINE_PHOTOS.valleyOfFlowers;
    if (p.includes('hemkund')) return ONLINE_PHOTOS.hemkund;
    if (p.includes('kedarnath')) return ONLINE_PHOTOS.kedarnath;
    if (p.includes('badrinath')) return ONLINE_PHOTOS.badrinath;
    if (p.includes('auli')) return ONLINE_PHOTOS.auli;
    if (p.includes('chopta') || p.includes('chandrashila') || p.includes('tungnath')) return ONLINE_PHOTOS.chopta;
    if (p.includes('kedarkantha') || p.includes('bugyal')) return ONLINE_PHOTOS.kedarkantha;
    if (p.includes('brahmatal')) return ONLINE_PHOTOS.peakClouds;
    if (p.includes('nanda_devi') || p.includes('nanda-devi')) return ONLINE_PHOTOS.munsiyari;
    if (p.includes('rishikesh')) return ONLINE_PHOTOS.rishikesh;
    if (p.includes('haridwar')) return ONLINE_PHOTOS.haridwar;
    if (p.includes('nainital') || p.includes('bhimtal') || p.includes('sattal') || p.includes('naukuchiatal')) return ONLINE_PHOTOS.nainital;
    if (p.includes('mussoorie') || p.includes('dhanaulti') || p.includes('kanatal')) return ONLINE_PHOTOS.mussoorie;
    if (p.includes('munsiyari') || p.includes('pithoragarh')) return ONLINE_PHOTOS.munsiyari;
    if (p.includes('jageshwar') || p.includes('spiritual')) return ONLINE_PHOTOS.jageshwar;
    if (p.includes('corbett')) return ONLINE_PHOTOS.corbett;
    if (p.includes('stay-1') || p.includes('stay-2')) return ONLINE_PHOTOS.stayCottage;
    if (p.includes('stay-3') || p.includes('stay-4')) return ONLINE_PHOTOS.stayResort;
    if (p.includes('stay-5') || p.includes('stay-6') || p.includes('kmvn') || p.includes('/stays/')) return ONLINE_PHOTOS.camp;
    if (p.includes('himalayan-bike') || p.includes('classic-350') || p.includes('activa') || p.includes('enfield') || p.includes('duke')) return ONLINE_PHOTOS.bikeCruiser;
    if (p.includes('innova') || p.includes('pickup') || p.includes('/rentals/')) return ONLINE_PHOTOS.suv4x4;
    if (p.includes('fallback.svg')) return getOnlineFallbackPhoto(context);
    return getOnlineFallbackPhoto(p);
  }

  return trimmed;
}
