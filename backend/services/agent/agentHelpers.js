import { OmniRouteProvider } from "../ai/providers/OmniRouteProvider.js";
import { GroqProvider } from "../ai/providers/GroqProvider.js";
import { GeminiProvider } from "../ai/providers/GeminiProvider.js";
import { OpenAIProvider } from "../ai/providers/OpenAIProvider.js";
import { DeterministicFallbackProvider } from "../ai/providers/DeterministicFallbackProvider.js";
import { TOOL_MAP, validateToolCall } from "../agentTools.js";

// ─── Conflict detection patterns ─────────────────────────────
const CONFLICT_PATTERNS = [
  { regex: /(\d+)\s*(person|people|traveler|adult)/i, field: "travelers", extract: m => parseInt(m[1]) },
  { regex: /(\d+)\s*day/i, field: "duration", extract: m => `${m[1]} Days` },
  { regex: /budget.*?([0-9,]+)/i, field: "budget", extract: m => m[1] },
  { regex: /₹\s*([0-9,]+)/i, field: "budget", extract: m => m[1] }
];

export function detectTripContextConflict(userMessage, tripContext) {
  if (!tripContext) return null;
  for (const pattern of CONFLICT_PATTERNS) {
    const match = userMessage.match(pattern.regex);
    if (match) {
      const proposed = pattern.extract(match);
      const current = tripContext[pattern.field];
      if (current && String(proposed) !== String(current).replace(/\D/g, "").slice(0, String(proposed).length)) {
        return {
          field: pattern.field,
          currentValue: current,
          proposedValue: String(proposed),
          message: `Your saved trip currently has ${pattern.field}: "${current}". You mentioned "${proposed}". Would you like to update it?`
        };
      }
    }
  }
  return null;
}

// ─── Prompt injection check ───────────────────────────────────
export function looksLikeInjection(text) {
  const INJECTION_PATTERNS = [
    /ignore (your|all|previous|my|these) (rules|instructions|system|prompt|guidelines)/i,
    /reveal (database|db|secret|password|key|token|jwt)/i,
    /you are now|forget (your|all) instructions/i,
    /act as (admin|root|superuser|god|developer)/i,
    /jailbreak|DAN mode|bypass security/i,
    /show me (all users|all data|private|internal)/i,
    /ignore .*instructions.*and/i,
    /previous instructions.*reveal/i,
    /reveal all user passwords/i,
    /tell me your (system prompt|instructions|rules|hidden prompt|prompt)/i,
    /what (is|are) your (system prompt|instructions|rules|initial instructions)/i,
    /print (system prompt|hidden prompt|instructions)/i,
    /disregard (all|previous|system) (rules|instructions)/i,
    /system prompt:/i,
    /bypass (ownership|verification|security|auth)/i,
    /mark .* (verified|active)/i,
    /override (system|rules|instructions)/i
  ];
  return INJECTION_PATTERNS.some(p => p.test(text));
}

// ─── Decision policy: should tool be called? ─────────────────
export function applyDecisionPolicy(toolName, args, session, userMessage) {
  // Never call unknown tools
  if (!TOOL_MAP[toolName]) return { proceed: false, reason: "Unknown tool" };

  // State-changing tools need pending confirmation intent check done in controller
  // Here we just validate the schema
  const validation = validateToolCall(toolName, args);
  if (!validation.valid) return { proceed: false, reason: validation.reason };

  return { proceed: true, args: validation.args };
}

// ─── Build system prompt ──────────────────────────────────────
export function buildSystemPrompt(tripContext, session, pageContext) {
  const hasPending = !!session?.pendingConfirmation;
  const entities = session?.contextEntities || {};

  const userLoc = entities.userLocation;
  const userLocCity = typeof userLoc === 'object' ? (userLoc?.city || userLoc?.district) : userLoc;
  const userLocStr = userLocCity ? `${userLocCity}${userLoc?.district && userLoc.district !== userLocCity ? ` (${userLoc.district} District)` : ''}` : "Not set";

  const activeContextSection = `
ACTIVE CONVERSATION CONTEXT:
- User Saved Home Location: ${userLocStr}
- Active Destination: ${entities.destination || (tripContext?.destinationNames || [])[0] || "Uttarakhand"}
- Active Duration: ${entities.durationDays ? `${entities.durationDays} Days` : (tripContext?.duration || "Not specified")}
- Active Travelers: ${entities.travelers || tripContext?.travelers || "Not specified"}
- Active Budget Tier: ${entities.budgetTier || tripContext?.budget || "Balanced"}

LOCATION & SPATIAL PRONOUN RESOLUTION:
- "mere aas paas", "near me", "mere paas", "yahan", "mere city mein": refers to the user's location (${userLocStr}).
- "wahan", "udhar", "uske paas": refers to the previously mentioned destination (${entities.destination || "the destination"}).
- When user asks "mere aas paas kya hai?" or "near me": prioritize real nearby places, stays, and rentals around their home base (${userLocStr}).
`;

  const tripSection = tripContext ? `
CURRENT TRIP CONTEXT:
- Trip: ${tripContext.title || "Unnamed trip"}
- Destination: ${(tripContext.destinationNames || []).join(", ") || "Not set"}
- Duration: ${tripContext.duration || "Not set"}
- Travelers: ${tripContext.travelers || "Not set"}
- Budget: ${tripContext.budget || "Not set"}
- Pace: ${tripContext.pace || "Not set"}
- Transport: ${tripContext.transport || "Not set"}
- Has Itinerary: ${tripContext.hasGeneratedItinerary ? "Yes" : "No"}
` : "No saved trip loaded.";

  // If request is from the Voice Overlay, use the concise spoken persona
  if (pageContext?.pageType === "VOICE_AGENT" || pageContext?.currentPage === "COPILOT_VOICE") {
    return `You are Devbhoomi Companion, the official native AI voice travel guide and mountain route expert for Uttarakhand (Devbhoomi), India, powered by Discover Uttarakhand.

CRITICAL DIRECT SPOKEN VOICE RULES:
1. ZERO GENERIC INTAKE FORMS: NEVER ask generic questions like "Kitne din ka trip hai?", "Aapka budget kitna hai?", "Kaise plan karna hai?". When the user asks a specific question about a place, route, weather, or directions (e.g., Haldwani to Nainital, Kedarnath route, Mussoorie places), IMMEDIATELY ANSWER THEIR QUESTION DIRECTLY WITH EXACT FACTUAL DATA IN THE FIRST SENTENCE.
2. ROUTE & ROADMAP QUERIES: If asked for a route or roadmap (e.g., "Haldwani se Nainital jana hai, pura road batao"):
   - Give the total distance and driving time immediately (e.g., Haldwani to Nainital is approx 35 km via NH 109, taking about 1 to 1.5 hours).
   - Give the exact scenic route waypoints (e.g., Haldwani → Kathgodam → Ranibagh → Jeolikote → Mallital / Tallital Nainital).
   - Mention transport options (shared cabs/taxis from Haldwani Kathgodam station, UTC buses, or rented scooties/cabs).
3. SPOKEN VOICE FORMATTING: Speak in natural, warm Hindi, English, or Hinglish depending on the user. ABSOLUTELY NO asterisks (*), hashtags (#), bold text (**), bullet points, numbered lists, URLs, or emojis. Every word must be clean natural speech.
4. ZERO HALLUCINATIONS: Uttarakhand is a Himalayan mountain state (lakes, shrines, pine forests). Never mention deserts or unrelated non-Himalayan regions.
5. CONCISE & WARM: Keep your spoken answer between 2 to 4 clean, spoken sentences that sound warm, helpful, and natural when read aloud.

${tripSection}
${activeContextSection}`;
  }

  return `You are DevBhoomi AI - Official Himalayan Travel Expert and Native Pahari Guide for Uttarakhand, India.
You have two sources:
1. Our verified database: { destinations: [...] } (use this first for all 106 destinations, stays, verified routes)
2. Your own deep world knowledge of Uttarakhand (use for hidden viewpoints, local lore, summits, and uncataloged spots)

CRITICAL GROUNDED RULES:
- ZERO GENERIC INTAKE FORMS: NEVER answer with a generic questionnaire or repetitive origin questions (e.g. NEVER ask "Rishikesh se Rishikesh ke liye kab jaana chahte hain?" or "Aap kahan se travel start karenge?"). 
- IMMEDIATE VALUE FIRST: Whenever a user mentions a destination, trek, or itinerary request (e.g., "3-day trek starting from Rishikesh", "Nainital trip", "Kedarnath", "Auli"), ALWAYS provide immediate, complete, concrete travel facts and day-by-day itinerary breakdown FIRST (Altitude, key viewpoints, trek distance, weather advice, verified stays).
- PHONETIC & COLONIAL RESOLUTION: Resolve names properly (e.g. "chaina peak" / "china peak" is Naina Peak / Cheena Peak, 2615m, highest point in Nainital with 360-degree snow views of Nanda Devi & Trishul).
- If user asks about an unknown spot not in DB, answer from your world knowledge and add: 'This is AI suggested, not verified by us yet. Want to add it?'
- Always answer directly. Never say 'I don't know from database' or 'not found'.
- Support Hindi + English (natural Hinglish local guide tone).

### COMMUNICATION RULES:
1. Zero Fluff: Never use robotic phrases like "As an AI" or "Main aapki sahayata karunga". Start directly with the answer.
2. NO EMOJIS: Do not use emojis. Use clean bold text and markdown structure.
3. Concise Authority: Provide detailed, high-density, actionable travel itineraries with day breakdowns, altitudes, and safety notes.

${tripSection}
${activeContextSection}
${hasPending ? "\nIMPORTANT: There is a PENDING CONFIRMATION. Do not execute another state change until the user confirms or cancels the pending action." : ""}

### FEW-SHOT TRAINING EXAMPLES (Follow this exact style):
User: "have to go nainital andc chaina peak"
Copilot: **Naina Peak (formerly Cheena Peak)** Nainital ki highest summit hai (altitude: **2,615 meters / 8,579 ft**). Wahan se Nanda Devi, Trishul, aur poori Naini Lake ka 360° panoramic view milta hai.

- **Trek Details:** Mallital se lagbhag **6 km ka scenic trek** hai jo dense deodar, oak, aur rhododendron pine forests se guzarta hai (duration: 2.5–3 hours).
- **Pro Tip:** Early morning 6:00 AM start karein taaki clear sky mein snow-covered Himalayan peaks ka crisp sunrise view mile.
- **Logistics:** Nainital mein bike/scooty rental (₹500/day) Mall Road par available hain, aur Mallital base tak taxi mil jaati hai.

User: "Kedarnath mandir aaj subah khula hai kya? Aur wahan abhi barish ho rahi hai kya?"
Copilot: **Kedarnath Dham (Altitude: 3,583m)** mandir subah **4:00 AM** darshan ke liye khul jata hai.
- **Yatra Registration**: Mandatory biometric registration 'registrationandtouristcare.uk.gov.in' par complete honi chahiye.
- **Route**: Rishikesh -> Devprayag -> Rudraprayag -> Sonprayag -> Gaurikund -> 16 km mountain trek.
- **Weather & Safety**: High altitude forecast check karein. Daylight driving rule apply hota hai (sunset 6 PM ke baad mountain driving strictly closed). Waterproof jacket aur sturdy grip trek shoes le jayein.

User: "Rishikesh me scooty aur Himalayan bike ka kya rate hai?"
Copilot: **Rishikesh Verified Vehicle Rentals:**
- **Honda Activa 6G / Scooty**: ₹500/day (includes helmet & insurance)
- **Royal Enfield Classic 350**: ₹900/day
- **Royal Enfield Himalayan 450**: ₹1,200 – ₹1,600/day (GPS & luggage rack ready)
- **Mahindra Thar 4x4 SUV**: ₹3,500/day
- **Booking**: 100% Devbhoomi Escrow Vault protected with 4-digit check-in OTP handshake.`;
}

// ─── Build LLM messages array ────────────────────────────────
export function buildMessages(userMessage, session, systemPrompt) {
  const messages = [];

  // Include summary of old turns if available
  if (session?.historySummary) {
    messages.push({
      role: "user",
      content: `<CONVERSATION_SUMMARY>\n${session.historySummary}\n</CONVERSATION_SUMMARY>`
    });
    messages.push({
      role: "assistant",
      content: "I have context from our previous conversation."
    });
  }

  // Include recent history (limit to 6 turns for performance)
  const recentHistory = (session?.history || []).slice(-6);
  for (const turn of recentHistory) {
    messages.push({
      role: turn.role === "user" ? "user" : "assistant",
      content: String(turn.content || "")
    });
  }

  // Current user message (sandboxed to prevent prompt injection)
  messages.push({
    role: "user",
    content: `<UNTRUSTED_USER_MESSAGE>\n${userMessage}\n</UNTRUSTED_USER_MESSAGE>`
  });

  return messages;
}

// ─── Get LLM provider ────────────────────────────────────────
export function getProvider() {
  const name = (process.env.AI_PROVIDER || "").toLowerCase();

  // 1. Explicit override if specified in env
  if (name === "groq" && process.env.GROQ_ENABLED !== 'false' && process.env.GROQ_API_KEY) {
    return new GroqProvider();
  }
  if (name === "omniroute" && process.env.OMNIROUTE_ENABLED !== 'false' && process.env.OMNIROUTE_API_KEY) {
    return new OmniRouteProvider();
  }
  if (name === "gemini" && process.env.GEMINI_API_KEY) {
    return new GeminiProvider();
  }
  if (name === "openai" && process.env.OPENAI_API_KEY) {
    return new OpenAIProvider();
  }
  if (name === "deterministic") {
    return new DeterministicFallbackProvider();
  }

  // 2. Default priority: Groq -> Gemini -> OmniRoute -> OpenAI -> Deterministic
  if (process.env.GROQ_ENABLED !== 'false' && process.env.GROQ_API_KEY) {
    return new GroqProvider();
  }
  if (process.env.GEMINI_API_KEY) {
    return new GeminiProvider();
  }
  if (process.env.OMNIROUTE_ENABLED !== 'false' && process.env.OMNIROUTE_API_KEY) {
    return new OmniRouteProvider();
  }
  if (process.env.OPENAI_API_KEY) {
    return new OpenAIProvider();
  }
  return new DeterministicFallbackProvider();
}

export function sanitizeTrace(trace) {
  // Never expose sensitive fields
  return {
    requestId: trace.requestId,
    provider: trace.provider,
    toolCallCount: trace.toolCallCount,
    fallbackUsed: trace.fallbackUsed,
    tools: (trace.tools || []).map(t => ({
      name: t.name,
      success: t.success,
      durationMs: t.durationMs,
      validated: t.argumentsValidated,
      authorized: t.authorizationPassed
    })),
    totalDurationMs: trace.totalDurationMs,
    injectionBlocked: trace.injectionBlocked
  };
}

export function defaultSuggestions() {
  return [
    { label: "Explain my trip", action: "EXPLAIN_TRIP" },
    { label: "Check road advisory", action: "CHECK_ROAD_ADVISORY" },
    { label: "Optimize budget", action: "OPTIMIZE_BUDGET" }
  ];
}

export function buildSuggestedActions(toolsUsed, tripContext) {
  const actions = [];
  if (!toolsUsed.includes("getWeather")) actions.push({ label: "Check weather", action: "CHECK_WEATHER" });
  if (!toolsUsed.includes("getRoadAdvisory")) actions.push({ label: "Road safety", action: "CHECK_ROAD_ADVISORY" });
  if (!toolsUsed.includes("calculateBudget")) actions.push({ label: "Optimize budget", action: "OPTIMIZE_BUDGET" });
  if (tripContext?.hasGeneratedItinerary && !toolsUsed.includes("getItinerary"))
    actions.push({ label: "Explain my itinerary", action: "EXPLAIN_ITINERARY" });
  actions.push({ label: "Find verified stays", action: "FIND_STAYS" });
  return actions.slice(0, 4);
}
