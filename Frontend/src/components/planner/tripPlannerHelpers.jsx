import React from 'react';

// ─── Config ──────────────────────────────────────────────────────────────────
export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'https://uttarakhand-hackathon-project.onrender.com/api';

// ─── Normalise ────────────────────────────────────────────────────────────────
export const normaliseEntity = (raw, type) => {
  const c = raw.location?.coordinates;
  const coords =
    Array.isArray(c) && c.length === 2
      ? [c[1], c[0]]
      : Array.isArray(raw.coordinates) && raw.coordinates.length === 2
      ? raw.coordinates
      : null;
  const image =
    raw.coverImage?.url ||
    (typeof raw.coverImage === 'string' ? raw.coverImage : null) ||
    raw.image?.url ||
    (typeof raw.image === 'string' ? raw.image : null) ||
    (Array.isArray(raw.images) && raw.images[0]?.url) ||
    '/assets/fallback.svg';
  return {
    ...raw, id: raw._id || raw.slug, type, coordinates: coords, image,
    district: raw.district || 'Uttarakhand',
    region: raw.region || raw.area || '',
    shortDesc: raw.shortDescription || raw.shortDesc || raw.description || '',
    category: raw.category || type,
  };
};

// ─── Quick suggestions ────────────────────────────────────────────────────────
export const QUICK_SUGGESTIONS = [
  { label: 'Kedarnath 5-day trip', query: 'Mujhe Kedarnath ke liye 5-day trip plan karo Rs 15000 budget mein' },
  { label: 'Rishikesh adventure', query: 'Rishikesh mein rafting aur camping ke saath 3-din ka trip' },
  { label: 'Snow trek Kedarkantha', query: 'Kedarkantha snow trek 4 din ke liye 2 logo ke saath' },
  { label: 'Budget Nainital trip', query: 'Nainital family trip 4 log 3 din budget mein' },
  { label: 'Auli skiing weekend', query: 'Auli skiing 2-day weekend trip for couple' },
  { label: 'Char Dham Yatra', query: 'Char Dham Yatra 12 din ka plan karo complete itinerary ke saath' },
];

// ─── Markdown Renderer ────────────────────────────────────────────────────────
export function renderMarkdown(text) {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-1.5" />;

    // Markdown Headers (### or ##)
    if (line.startsWith('### ') || line.startsWith('## ')) {
      const headerText = line.replace(/^#{2,3}\s+/, '');
      return (
        <h4 key={i} className="text-sm font-bold text-stone-900 mt-2 mb-1 flex items-center gap-1.5 border-b border-stone-100 pb-1">
          {headerText}
        </h4>
      );
    }

    // Bullet items (- or *)
    const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
    const rawContent = isBullet ? line.trim().replace(/^[-*]\s+/, '') : line;
    const parts = rawContent.split(/(\*\*[^*]+\*\*)/g);

    return (
      <p key={i} className={`mb-1 leading-relaxed text-sm text-stone-800 ${isBullet ? 'flex items-start gap-1.5 pl-1.5' : ''}`}>
        {isBullet && <span className="text-emerald-600 font-bold shrink-0 mt-0.5">•</span>}
        <span className="flex-1">
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="font-bold text-stone-900">{part.replace(/\*\*/g, '')}</strong>
            ) : (
              part
            )
          )}
        </span>
      </p>
    );
  });
}

// ─── Fallback offline response ────────────────────────────────────────────────
export function buildFallbackResponse(userText, brief) {
  const q = userText.toLowerCase();
  const dest = brief.destination || 'Uttarakhand';
  const days = brief.numDays || 5;

  if (/kedarnath/i.test(q)) {
    return {
      content: `**Kedarnath Pilgrimage — Trip Brief:**\n\n**Route:** Dehradun -> Rishikesh -> Rudraprayag -> Gaurikund -> Kedarnath\n**Best Base:** Guptkashi or Gaurikund\n**Best Season:** May-Jun, Sep-Oct\n\n**5-Day Plan:**\n- Day 1: Dehradun -> Rishikesh -> Rudraprayag\n- Day 2: Rudraprayag -> Gaurikund Trek start (22 km)\n- Day 3: Kedarnath darshan + acclimatization\n- Day 4: Return to Guptkashi\n- Day 5: Drive back via Devprayag\n\n**Estimated budget:** Rs 12,000-18,000 per person\n\nReady to generate? Click **Generate My Itinerary** below!`,
      suggestions: ['Add helicopter option', 'Show stays near Gaurikund', 'Safety tips for Kedarnath'],
    };
  }
  if (/rishikesh/i.test(q)) {
    return {
      content: `**Rishikesh Adventure — Trip Brief:**\n\n**Best Activities:** White-water rafting (Grade 3-4), Bungee jumping at Mohan Chatti, Laxman Jhula walk, Neelkanth Mahadev trek\n**Best Stay Areas:** Tapovan, Laxman Jhula, Beatles Ashram area\n\n**3-Day Plan:**\n- Day 1: Arrive, river rafting (16 km stretch)\n- Day 2: Neelkanth trek + Rajaji buffer zone\n- Day 3: Beatles Ashram + yoga class + departure\n\n**Budget:** Rs 5,000-10,000 per person\n\nClick **Generate My Itinerary** for a personalized plan!`,
      suggestions: ['Camping options in Rishikesh', 'Best rafting operators', 'Shivpuri night camping'],
    };
  }

  const missingParts = [];
  if (!brief.numDays) missingParts.push('**How many days?** (e.g. 5 din)');
  if (!brief.budget) missingParts.push('**What is your per-person budget?** (e.g. Rs 15,000)');
  if (!brief.travelers) missingParts.push('**How many travelers?** (e.g. 2 log)');

  if (missingParts.length === 0 && brief.destination) {
    return {
      content: `Great! Planning your **${days}-day trip to ${dest}**. All details captured!\n\nClick **Generate My Itinerary** below for your complete day-by-day plan! `,
      suggestions: ['Add more destinations', 'Check safety conditions', 'See verified stays'],
    };
  }

  return {
    content: `Got it! Planning your **${days}-day trip to ${dest}**.\n\nA few more details will help me craft the perfect plan:\n\n${missingParts.join('\n')}\n\nShare these and I will build your complete Himalayan itinerary!`,
    suggestions: ['3 din ka trip', '5 din ka trip', 'Rs 15,000 budget mein'],
  };
}

// ─── Infer suggestions ────────────────────────────────────────────────────────
export function inferSuggestions(brief) {
  if (!brief.destination) return ['Kedarnath trip plan karo', 'Rishikesh adventure', 'Auli snow trek'];
  if (!brief.numDays) return ['3 din ka trip', '5 din ka trip', '7 din ka trip'];
  if (!brief.budget) return ['Rs 10,000 budget mein', 'Rs 15,000 budget mein', 'Rs 25,000 budget mein'];
  return ['Detailed itinerary chahiye', 'Stay options dikhao', 'Budget breakdown batao'];
}
