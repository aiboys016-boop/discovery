export const TOOL_TIMEOUT_MS = 8000;

export async function withTimeout(promise, ms, toolName) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${toolName} timed out after ${ms}ms`)), ms)
    )
  ]);
}

export function successResult(data, provenance = "VERIFIED", citations = []) {
  const refs = (citations || []).map(c => typeof c === "string" ? c : (c.title || c.source || JSON.stringify(c)));
  return {
    success: true,
    data,
    provenance,
    evidenceRefs: refs,
    citations,
    status: "OK",
    error: null,
    timestamp: new Date().toISOString()
  };
}

export function failureResult(reason, code = "TOOL_ERROR") {
  return {
    success: false,
    data: null,
    provenance: "UNKNOWN",
    evidenceRefs: [],
    status: "ERROR",
    error: reason,
    code,
    timestamp: new Date().toISOString()
  };
}

function isValidObjectId(id) {
  return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);
}

export const TOOL_SCHEMAS = [
  {
    name: "getTripContext",
    description: "Retrieve the user s current saved trip context including destinations itinerary and preferences. Requires authentication.",
    parameters: { type: "object", properties: { tripId: { type: "string", description: "The saved trip ID" } }, required: ["tripId"] },
    isStateChanging: false, requiresAuth: true
  },
  {
    name: "exploreDestination",
    description: "Explore everything a tourist can do at a specific destination (activities, boating, trekking, nature, temples, stays, rentals, guides). Grounded against real verified database records.",
    parameters: { type: "object", properties: {
      destination: { type: "string", description: "Name or slug of the destination (e.g. 'Bhimtal', 'Rishikesh')" },
      interest: { type: "string", description: "Optional activity/interest filter: 'trekking', 'boating', 'nature', 'spiritual', 'adventure', 'stays', 'rentals', 'guides'" }
    }, required: ["destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "searchDestinations",
    description: "Search verified Uttarakhand destinations by name category or interests.",
    parameters: { type: "object", properties: {
      query: { type: "string" }, category: { type: "string" }, district: { type: "string" }, limit: { type: "number" }
    }, required: [] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "getRecommendations",
    description: "Get personalized recommendations for stays activities and guides based on trip preferences.",
    parameters: { type: "object", properties: {
      destination: { type: "string" }, interests: { type: "array", items: { type: "string" } },
      budget: { type: "string" }, pace: { type: "string" }, travelers: { type: "number" }
    }, required: ["destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "calculateBudget",
    description: "Calculate trip budget using the deterministic budget engine. Preserves VERIFIED ESTIMATED UNKNOWN provenance.",
    parameters: { type: "object", properties: {
      durationDays: { type: "number" }, travelers: { type: "number" }, budgetTier: { type: "string" }, destination: { type: "string" }
    }, required: ["durationDays", "travelers"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "planRoute",
    description: "Calculate route between two Uttarakhand locations. Returns estimated distance and duration.",
    parameters: { type: "object", properties: { from: { type: "string" }, to: { type: "string" } }, required: ["from", "to"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "getItinerary",
    description: "Retrieve the generated day-by-day itinerary for the current saved trip.",
    parameters: { type: "object", properties: { tripId: { type: "string" }, day: { type: "number" } }, required: ["tripId"] },
    isStateChanging: false, requiresAuth: true
  },
  {
    name: "modifyItinerary",
    description: "PROPOSE a modification to the itinerary. Creates a confirmation_required response - user must confirm before any change is saved.",
    parameters: { type: "object", properties: {
      tripId: { type: "string" }, operation: { type: "string" }, day: { type: "number" },
      removeCandidateId: { type: "string" }, addCandidateId: { type: "string" }, reason: { type: "string" }
    }, required: ["tripId", "operation", "day"] },
    isStateChanging: true, requiresAuth: true
  },
  {
    name: "getWeather",
    description: "Get current weather using Phase 6 weather adapter. Discloses LIVE STALE UNKNOWN status.",
    parameters: { type: "object", properties: { location: { type: "string" }, lat: { type: "number" }, lon: { type: "number" } }, required: ["location"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "getRoadAdvisory",
    description: "Get road safety advisory using Phase 6 advisory engine.",
    parameters: { type: "object", properties: { corridor: { type: "string" }, origin: { type: "string" }, destination: { type: "string" } }, required: [] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "getTransitStatus",
    description: "Get transit status using Phase 6 ethical transit adapter. No scraping - returns official portals.",
    parameters: { type: "object", properties: { origin: { type: "string" }, destination: { type: "string" }, mode: { type: "string" } }, required: ["origin", "destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "findStays",
    description: "Find accommodation near a destination. Only returns verified active stays.",
    parameters: { type: "object", properties: { destination: { type: "string" }, budget: { type: "string" }, limit: { type: "number" } }, required: ["destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "findRentals",
    description: "Find vehicle rentals from verified listings.",
    parameters: { type: "object", properties: { destination: { type: "string" }, vehicleType: { type: "string" }, limit: { type: "number" } }, required: ["destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "findGuides",
    description: "Find verified local guides for a destination.",
    parameters: { type: "object", properties: { destination: { type: "string" }, specialty: { type: "string" }, limit: { type: "number" } }, required: ["destination"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "checkBookingEligibility",
    description: "Check if a listing is eligible for booking. READ-ONLY - does NOT create a booking.",
    parameters: { type: "object", properties: { listingId: { type: "string" }, travelers: { type: "number" } }, required: ["listingId"] },
    isStateChanging: false, requiresAuth: false
  },
  {
    name: "modifyTripPlan",
    description: "PROPOSE a structured modification to the active trip or session (budget, duration, travelers, transport, activities, stays). Changes are applied deterministically via tripMutationService.",
    parameters: {
      type: "object",
      properties: {
        mutationType: {
          type: "string",
          enum: ["UPDATE_BUDGET", "UPDATE_DURATION", "UPDATE_TRAVELERS", "CHANGE_TRANSPORT", "ADD_ACTIVITY", "REMOVE_ACTIVITY", "REPLACE_STAY", "MOVE_ACTIVITY"],
          description: "Type of trip modification"
        },
        payload: {
          type: "object",
          description: "Modification payload object, e.g. { budget: 25000 }, { durationDays: 5 }, { transport: 'cab' }, { day: 2, activity: { name: 'Boating' } }"
        },
        reason: {
          type: "string",
          description: "User-facing reason for modification"
        }
      },
      required: ["mutationType", "payload"]
    },
    isStateChanging: true,
    requiresAuth: false
  },
  {
    name: "search_web_for_realtime_info",
    description: "Use this ONLY when the user asks for real-time weather, current road closures, latest temple timings, newly discovered hidden spots, or current events not present in the local database.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "The specific search query, e.g. 'Kedarnath temple opening status today' or 'Pithoragarh hidden waterfall'" }
      },
      required: ["query"]
    },
    isStateChanging: false,
    requiresAuth: false
  },
  {
    name: "getNearbyRecommendations",
    description: "Discover real verified places, stays, rentals, activities, and guides near the user's current or saved location in Uttarakhand.",
    parameters: {
      type: "object",
      properties: {
        location: { type: "string", description: "City or district (e.g. 'Nainital', 'Haldwani', 'Dehradun'). If omitted, automatically uses user's saved location." },
        category: { type: "string", description: "Filter: 'all', 'stays', 'rentals', 'activities', 'guides', 'destinations'" },
        radiusKm: { type: "number", description: "Search radius in km (default 75)" }
      }
    },
    isStateChanging: false,
    requiresAuth: false
  }
];

export const TOOL_MAP = Object.fromEntries(TOOL_SCHEMAS.map(t => [t.name, t]));
export const STATE_CHANGING_TOOLS = new Set(TOOL_SCHEMAS.filter(t => t.isStateChanging).map(t => t.name));

export function validateToolCall(toolName, args = {}) {
  const schema = TOOL_MAP[toolName];
  if (!schema) return { valid: false, reason: `Unknown tool: ${toolName}` };
  const required = schema.parameters.required || [];
  for (const field of required) {
    if (args[field] === undefined || args[field] === null || args[field] === "") {
      return { valid: false, reason: `Missing required argument: ${field}` };
    }
  }
  if (args.travelers !== undefined) { const t = parseInt(args.travelers); if (isNaN(t)||t<1||t>20) return { valid: false, reason: "travelers must be between 1 and 20" }; args.travelers = t; }
  if (args.durationDays !== undefined) { const d = parseInt(args.durationDays); if (isNaN(d)||d<1||d>14) return { valid: false, reason: "durationDays must be between 1 and 14" }; args.durationDays = d; }
  if (args.limit !== undefined) { const l = parseInt(args.limit); args.limit = Math.min(Math.max(isNaN(l)?5:l,1),10); }
  if (args.day !== undefined) { const day = parseInt(args.day); if (isNaN(day)||day<1) return { valid: false, reason: "day must be >= 1" }; args.day = day; }
  for (const f of ["tripId","listingId","removeCandidateId","addCandidateId"]) {
    if (args[f] && !isValidObjectId(args[f])) return { valid: false, reason: `Invalid ${f} format` };
  }
  for (const key of Object.keys(args)) {
    if (typeof args[key] === "string") args[key] = args[key].slice(0,500).replace(/[<>]/g,"");
  }
  return { valid: true, args };
}
