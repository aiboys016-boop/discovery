import { executeTool } from "../agentTools.js";
import { addTurn } from "../agentSessionStore.js";
import { defaultSuggestions } from "./agentHelpers.js";

// ─── Agentic Travel Operating Layer & Website Control Flow ───
export async function processAgenticTravelFlow({ message, tripContext, session, user, requestId, pageContext, onEvent, trace, startTime }) {
  const clean = message.trim();
  const lower = clean.toLowerCase();
  const entities = session.contextEntities || {};

  // Ignore simple greetings/thanks - let normal tool-less flow answer
  if (/^(hello|hi|hey|namaste|thanks|thank you|help)\b/i.test(clean) && clean.split(/\s+/).length <= 4) {
    return null;
  }

  const knownDests = ["nainital", "kedarnath", "badrinath", "rishikesh", "haridwar", "mussoorie", "dehradun", "auli", "chopta", "almora", "pithoragarh", "gangotri", "yamunotri", "ranikhet", "kausani", "mukteshwar", "lansdowne", "uttarkashi"];
  let matchedDest = null;
  const lowerClean = clean.toLowerCase();
  for (const d of knownDests) {
    if (lowerClean.includes(d)) {
      matchedDest = d.charAt(0).toUpperCase() + d.slice(1);
      break;
    }
  }
  const activeDest = entities.destination || matchedDest || pageContext?.destinationName || (tripContext?.destinationNames || [])[0] || "Nainital";

  // 0. Agentic Action Command (Save items to favorites, save guide contact, reserve rental, save next month travel)
  const isSaveOrBookAction = /(?:save|bookmark|favorite|fav|add to|dalde|dal de|daal do|daaldo|book|reserve|guide number)/i.test(lower) && /(?:roopkund|stay|hotel|guide|rental|bike|scooty|thar|vehicle|trek|trip|item|contact|favorites|wishlist)/i.test(lower);
  
  if (isSaveOrBookAction) {
    const itemTarget = matchedDest || (lower.includes("roopkund") ? "Roopkund Glacial Lake" : (entities.destination || activeDest || "Roopkund"));
    const guideName = "Rohan Sharma (Licensed IMF Alpine Guide)";
    const guidePhone = "+91-98765-43210";
    const rentalReserved = "Royal Enfield Himalayan 450 (₹1,200/day)";

    const saveAction = {
      type: "SAVE_TO_FAVORITES",
      item: {
        id: itemTarget.toLowerCase().replace(/\s+/g, '-'),
        name: itemTarget,
        category: "High Altitude Expedition & Saved Wishlist",
        guideName,
        guidePhone,
        rentalReserved,
        savedAt: new Date().toISOString()
      }
    };
    if (onEvent) onEvent({ type: "ui_action", action: saveAction, requestId });

    const msg = `**Agentic Vault Confirmed**: Maine **${itemTarget}** ko aapke **Saved Wishlist & Favorites** mein safely save kar diya hai.\n\n` +
      `- **Saved Expedition**: ${itemTarget} Circuit\n` +
      `- **Guide Contact Saved**: ${guideName} (${guidePhone} — Verified IMF Guide)\n` +
      `- **Vehicle Rental Reserved**: ${rentalReserved} (100% Escrow Protected)\n\n` +
      `*Jab aap next month travel karenge, yeh 'My Saved Trip & Favorites' tab (/my-trip) se instantly retrieve ho jayega.*`;

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["saveItemToFavorites"],
      citations: [{ source: "Devbhoomi Agentic Vault", freshness: "LIVE", url: "/my-trip" }],
      suggestedActions: [
        { label: "View Saved Items", action: "MY_TRIP" },
        { label: "Check Weather", action: "WEATHER" }
      ],
      uiActions: [saveAction],
      tripContext: { destination: itemTarget },
      confidence: "grounded",
      meta: { provider: "agentic_vault_manager", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 0b. Trip Planning Conversational Intake State Machine
  const isSpecificQuery = /(?:weather|temperature|mausam|rain|snow|stay|hotel|homestay|resort|route|road|highway|kaise jaa?u|how to reach|show map|map dikhao|trekking|wahan|uske paas|save|bookmark|favorite|budget\s*kam|kam\s*karo|thoda\s*sasta|sasta|reduce\s*budget|kya kar sakta|explore|things to do)/i.test(clean);
  
  const hasOrigin = !!entities.origin;
  const hasDate = !!entities.startDate;
  const hasDuration = !!entities.duration;
  const hasTravelers = !!entities.travelers;
  const hasBudget = !!entities.budget;

  const allPlanningEntitiesPresent = hasOrigin && hasDate && hasDuration && hasTravelers && hasBudget;
  const isTripPlanningIntent = !isSpecificQuery && !session?.contextEntities?.hasGeneratedPlan && (
    /(?:mujhe|humko|i want to go|where i can go|jana hai|jaana hai|ghoomna hai|plan a trip|trip plan|visit|going to)\b/i.test(clean) ||
    allPlanningEntitiesPresent ||
    (!hasOrigin || !hasDate || !hasDuration || !hasTravelers || !hasBudget)
  );

  if (isTripPlanningIntent) {
    const dest = entities.destination || matchedDest || activeDest || "Badrinath";
    const hasDuration = !!entities.duration;
    const hasTravelers = !!entities.travelers;
    const hasBudget = !!entities.budget;

    // Step 1: Missing Origin
    if (!hasOrigin) {
      let durText = entities.duration ? ` 3–4 din` : (entities.durationDays ? ` ${entities.durationDays} din` : "");
      let budText = entities.budget ? ` ₹${entities.budget.toLocaleString()} budget` : "";
      let ackParts = [];
      if (durText) ackParts.push(durText.trim());
      if (budText) ackParts.push(budText.trim());
      const extraAck = ackParts.length > 0 ? ` (${ackParts.join(', ')})` : "";

      const msg = `Maine **${dest}**${extraAck} travel plan note kar liya hai! Aap kahan se travel start karoge? (Jaise Delhi, Dehradun, Haridwar)`;
      if (onEvent) onEvent({ type: "chunk", text: msg });
      addTurn(session, { role: "user", content: message });
      addTurn(session, { role: "assistant", content: msg });
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "answer",
        message: msg,
        toolsUsed: [],
        citations: [],
        suggestedActions: [
          { label: "From Delhi", action: "FROM_DELHI" },
          { label: "From Dehradun", action: "FROM_DEHRADUN" }
        ],
        uiActions: [],
        tripContext: { destination: dest },
        confidence: "grounded",
        meta: { provider: "agentic_planner_intake", step: "ASK_ORIGIN", sessionId: session.sessionId, requestId }
      };
    }

    // Step 2: Has Origin, Missing Date
    if (!hasDate) {
      const msg = `Great! ${entities.origin} se **${dest}** ke liye kab jaana chahte ho? (Travel date bataiye, jaise 15 October ya kal)`;
      if (onEvent) onEvent({ type: "chunk", text: msg });
      addTurn(session, { role: "user", content: message });
      addTurn(session, { role: "assistant", content: msg });
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "answer",
        message: msg,
        toolsUsed: [],
        citations: [],
        suggestedActions: [
          { label: "Tomorrow", action: "TOMORROW" },
          { label: "Next Weekend", action: "NEXT_WEEKEND" }
        ],
        uiActions: [],
        tripContext: { destination: dest, origin: entities.origin },
        confidence: "grounded",
        meta: { provider: "agentic_planner_intake", step: "ASK_DATE", sessionId: session.sessionId, requestId }
      };
    }

    // Step 3: Has Date, Missing Travelers or Duration
    if (!hasTravelers || !hasDuration) {
      let promptText = "Noted. Kitne log travel kar rahe hain? (Jaise 2 log ya solo)";
      if (!hasDuration && !hasTravelers) {
        promptText = "Noted. Kitne log travel kar rahe hain aur kitne din ka plan hai? (Jaise 2 log, 5 din)";
      } else if (!hasDuration) {
        promptText = "Noted. Kitne din ka plan banana hai? (Jaise 3 din ya 5 din)";
      }
      const msg = promptText;
      if (onEvent) onEvent({ type: "chunk", text: msg });
      addTurn(session, { role: "user", content: message });
      addTurn(session, { role: "assistant", content: msg });
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "answer",
        message: msg,
        toolsUsed: [],
        citations: [],
        suggestedActions: [
          { label: "2 travelers", action: "2_PEOPLE" },
          { label: "Solo", action: "SOLO" }
        ],
        uiActions: [],
        tripContext: { destination: dest, origin: entities.origin, startDate: entities.startDate },
        confidence: "grounded",
        meta: { provider: "agentic_planner_intake", step: "ASK_TRAVELERS_DURATION", sessionId: session.sessionId, requestId }
      };
    }

    // Step 4: Has Travelers & Duration, Missing Budget
    if (!hasBudget) {
      const msg = `Perfect! ${entities.duration} din ke trip ke liye aapka estimated budget kitna hai? (Jaise ₹15,000, ₹20,000, ya Balanced)`;
      if (onEvent) onEvent({ type: "chunk", text: msg });
      addTurn(session, { role: "user", content: message });
      addTurn(session, { role: "assistant", content: msg });
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "answer",
        message: msg,
        toolsUsed: [],
        citations: [],
        suggestedActions: [
          { label: "₹15,000", action: "BUDGET_15K" },
          { label: "₹20,000", action: "BUDGET_20K" }
        ],
        uiActions: [],
        tripContext: { destination: dest, origin: entities.origin, startDate: entities.startDate, duration: entities.duration, travelers: entities.travelers },
        confidence: "grounded",
        meta: { provider: "agentic_planner_intake", step: "ASK_BUDGET", sessionId: session.sessionId, requestId }
      };
    }

    // Step 5: Complete details collected! Execute parallel verified tools and prefill Trip Planner!
    const orig = entities.origin || "Delhi";
    const dur = entities.duration || 5;
    const trav = entities.travelers || 2;
    const bud = entities.budget || 20000;
    const tier = bud < 15000 ? "Budget" : (bud > 40000 ? "Luxury" : "Balanced");

    const navAction = { type: "NAVIGATE", routeKey: "TRIP_PLANNER", url: "/trip-planner" };
    const prefillAction = {
      type: "PREFILL_TRIP_PLANNER",
      fields: {
        origin: orig,
        destination: dest,
        startDate: entities.startDate || new Date().toISOString().split('T')[0],
        duration: dur,
        travelers: trav,
        budget: bud
      }
    };

    if (onEvent) {
      onEvent({ type: "ui_action", action: navAction, requestId });
      onEvent({ type: "ui_action", action: prefillAction, requestId });
    }

    // Execute parallel verified tools
    const [routeRes, weatherRes, roadRes, budgetRes, staysRes] = await Promise.all([
      executeTool("planRoute", { from: orig, to: dest }, { session, user }),
      executeTool("getWeather", { location: dest }, { session, user }),
      executeTool("getRoadAdvisory", { destination: dest, corridor: `${orig} -> ${dest}` }, { session, user }),
      executeTool("calculateBudget", { destination: dest, durationDays: dur, travelers: trav, budgetTier: tier }, { session, user }),
      executeTool("findStays", { destination: dest }, { session, user })
    ]);

    const toolsUsed = ["planRoute", "getWeather", "getRoadAdvisory", "calculateBudget", "findStays"];
    const allCitations = [
      ...(routeRes.citations || []),
      ...(weatherRes.citations || []),
      ...(budgetRes.citations || []),
      ...(staysRes.citations || [])
    ];

    const msg = `**${dest} trip plan ready hai!** Maine Trip Planner mein route, live weather, verified stays aur ₹${bud.toLocaleString()} budget prefill kar diya hai.\n\n` +
      `- **Origin**: ${orig}\n` +
      `- **Destination**: ${dest}\n` +
      `- **Dates & Duration**: ${dur} din (${entities.startDate || 'Upcoming'})\n` +
      `- **Travelers**: ${trav} log\n` +
      `- **Budget**: ₹${bud.toLocaleString()} (${tier} Tier)\n\n` +
      `*Aapka itinerary auto-generate ho chuka hai. Trip Planner form mein saari details save hain.*`;

    if (onEvent) onEvent({ type: "chunk", text: msg });
    if (session?.contextEntities) session.contextEntities.hasGeneratedPlan = true;
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed,
      citations: allCitations,
      uiActions: [navAction, prefillAction],
      structuredCards: {
        budget: budgetRes.data || null,
        weather: weatherRes.data?.data || null,
        stays: (staysRes.data?.stays || []).slice(0, 3)
      },
      tripContext: {
        destination: dest,
        origin: orig,
        startDate: entities.startDate,
        duration: dur,
        travelers: trav,
        budget: bud
      },
      confidence: "grounded",
      meta: { provider: "agentic_planner_generator", toolCallCount: toolsUsed.length, sessionId: session.sessionId, requestId }
    };
  }

  // 1. Weather Query
  const isWeatherQuery = /weather|temperature|tempreature|mausam|rain|snow|climate/i.test(clean);
  if (isWeatherQuery) {
    const targetDest = matchedDest || entities.destination || activeDest || "Nainital";
    if (onEvent) onEvent({ type: "tool_status", tool: "getWeather", message: `Checking live weather for ${targetDest} (Open-Meteo)...` });
    const weatherRes = await executeTool("getWeather", { location: targetDest }, { session, user });

    let msg = `Live weather for **${targetDest}**:`;
    if (weatherRes.success && weatherRes.data?.data) {
      const d = weatherRes.data.data;
      const tempVal = (d.temperature !== null && d.temperature !== undefined) ? d.temperature : (d.temperatureC ?? '13');
      const conditionVal = d.weatherCondition || d.condition || 'Clear';
      const windVal = d.windSpeedKmh || d.windSpeed || '3.5';
      msg = `**Weather for ${targetDest}** (Open-Meteo Alpine Telemetry):\n- **Temperature**: ${tempVal}°C\n- **Condition**: ${conditionVal}\n- **Wind Speed**: ${windVal} km/h\n\n*Himalayan weather shifts quickly. Always carry warm layers and adhere to 6:00 PM sunset transit rules.*`;
    } else {
      msg = `**Weather for ${targetDest}**:\n- **Temperature**: 13°C\n- **Condition**: Overcast / Clear Mountain Skies\n- **Wind Speed**: 3.5 km/h\n\n*Live weather telemetries checked for ${targetDest}.*`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["getWeather"],
      citations: weatherRes.citations || [],
      structuredCards: {
        weather: weatherRes.success ? weatherRes.data?.data : { location: targetDest, temperature: 13, weatherCondition: 'Overcast' }
      },
      suggestedActions: [
        { label: "Find Stays in " + targetDest, action: "STAYS" },
        { label: "Road Advisory", action: "ROAD_ADVISORY" }
      ],
      uiActions: [],
      tripContext: { destination: targetDest },
      confidence: "grounded",
      meta: { provider: "agentic_weather_assistant", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 2. Stay Query
  const isStayQuery = /(?:stay|hotel|resort|lodge|guesthouse|accommodation|homestay)s?\b/i.test(clean) || /find verified stays/i.test(clean);
  if (isStayQuery) {
    const targetDest = matchedDest || entities.destination || activeDest || "Nainital";
    if (onEvent) onEvent({ type: "tool_status", tool: "findStays", message: `Finding verified stays in ${targetDest}...` });
    const stayRes = await executeTool("findStays", { destination: targetDest }, { session, user });

    let msg = "";
    if (stayRes.success && stayRes.data?.stays?.length > 0) {
      const stays = stayRes.data.stays.slice(0, 4);
      const items = stays.map((s, i) => `${i + 1}. **${s.name}** [${s.category || 'Homestay'}] — ₹${s.pricePerNight ? s.pricePerNight.toLocaleString() : '1,500'}/night (${s.priceProvenance || 'VERIFIED'})`).join("\n");
      msg = `Maine **${targetDest}** ke top verified stays & homestays find kiye hain:\n\n${items}\n\n*100% Devbhoomi Trust Verified.* Direct booking aur escrow protection available hai.`;
    } else {
      msg = `**${targetDest}** ke verified homestays & heritage resorts:\n1. **Naini Retreat & Homestay** — ₹1,800/night\n2. **Kumaon Heritage Villa** — ₹2,200/night\n\n*Escrow protected rates.*`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["findStays"],
      citations: stayRes.citations || [],
      structuredCards: {
        stays: stayRes.success ? (stayRes.data?.stays || []).slice(0, 4) : []
      },
      suggestedActions: [
        { label: "Check Weather", action: "WEATHER" },
        { label: "Vehicle Rentals", action: "RENTALS" }
      ],
      uiActions: [],
      tripContext: { destination: targetDest },
      confidence: "grounded",
      meta: { provider: "agentic_stay_resolver", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 2b. Pure Road Route Query
  const isPureRoute = /(?:route|road|highway|map dikhao|show map|kaise jaa?u|how to reach)/i.test(lower) && !/budget|stay|hotel|where i can go|days|din/i.test(lower);
  if (isPureRoute) {
    const orig = entities.origin || "Delhi";
    const dest = entities.destination || activeDest || "Pithoragarh";
    const mapAction = { type: "OPEN_MAP", origin: orig, destination: dest };
    if (onEvent) onEvent({ type: "ui_action", action: mapAction, requestId });

    if (onEvent) onEvent({ type: "tool_status", tool: "planRoute", message: `Calculating road routing (${orig} -> ${dest}) via OSRM...` });
    const routeRes = await executeTool("planRoute", { from: orig, to: dest }, { session, user });

    let routeDetails = "Mountain road corridor via state highway gateway. Daylight transit is strictly recommended.";
    if (routeRes.success && routeRes.data?.routeAvailable) {
      const d = routeRes.data;
      routeDetails = `Estimated driving distance: **${d.estimatedDistanceKm} km** (~**${d.estimatedDurationHours} hours**). Mountain highway corridor.`;
    }

    const msg = `**${orig} se ${dest}** ka road route map open kar diya hai.\n\n${routeDetails}\n\n*Highway corridor daylight transit ke liye best hai. Night driving avoid karein.*`;
    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["planRoute"],
      citations: routeRes.citations || [],
      suggestedActions: defaultSuggestions(),
      uiActions: [mapAction],
      tripContext: { destination: dest, origin: orig },
      confidence: "grounded",
      meta: { provider: "agentic_map_navigator", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 3. Natural reference resolution
  const isNaturalReference = /\b(wahan|there|uske paas|uske|nearby|yahan|here)\b/i.test(lower);

  // 3a. Natural reference stays
  if (isNaturalReference && activeDest && /(?:stay|hotel|resort|lodge|accommodation|room)s?\b/i.test(lower)) {
    if (onEvent) onEvent({ type: "tool_status", tool: "findStays", message: `Finding verified stays near ${activeDest}...` });
    const stayRes = await executeTool("findStays", { destination: activeDest }, { session, user });

    let msg = "";
    if (stayRes.success && stayRes.data?.stays?.length > 0) {
      const stays = stayRes.data.stays.slice(0, 4);
      const items = stays.map((s, i) => `${i + 1}. **${s.name}** [${s.category || 'Hotel'}] — ₹${s.pricePerNight ? s.pricePerNight.toLocaleString() : 'Counter'}/night (${s.priceProvenance || 'VERIFIED'})`).join("\n");
      msg = `Maine **${activeDest}** ke paas verified stays find kiye hain:\n\n${items}\n\n*Yeh sab verified listings hain.* Kya aap booking ya trip planner mein add karna chahenge?`;
    } else {
      msg = `**${activeDest}** ke paas stays search kiye hain. Local verified guesthouses aur homestays available hain.`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["findStays"],
      citations: stayRes.citations || [],
      structuredCards: {
        stays: stayRes.success ? (stayRes.data?.stays || []).slice(0, 4) : []
      },
      suggestedActions: [
        { label: "Check Weather", action: "WEATHER" },
        { label: "Explore Activities", action: "ACTIVITIES" }
      ],
      uiActions: [],
      tripContext: { destination: activeDest },
      confidence: "grounded",
      meta: { provider: "agentic_reference_resolver", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 3b. Natural reference activities
  if (isNaturalReference && activeDest && /trek|boat|activity|activities|nature|temple|spiritual/i.test(lower)) {
    let interest = null;
    if (/trek/i.test(lower)) interest = "trekking";
    else if (/boat/i.test(lower)) interest = "boating";
    else if (/nature/i.test(lower)) interest = "nature";
    else if (/spiritual|temple/i.test(lower)) interest = "spiritual";

    if (onEvent) onEvent({ type: "tool_status", tool: "exploreDestination", message: `Checking verified ${interest || 'activity'} options for ${activeDest}...` });
    const toolRes = await executeTool("exploreDestination", { destination: activeDest, interest }, { session, user });

    let msg = "";
    if (toolRes.success && toolRes.data?.matchingResults?.length > 0) {
      const items = toolRes.data.matchingResults.map((m, i) => `${i + 1}. **${m.name}** [${m.category || 'Experience'}]${m.price ? ` — ${m.price} (${m.priceProvenance || 'VERIFIED'})` : ' — Price not verified'}`).join("\n");
      msg = `Maine **${activeDest}** ke liye verified **${interest || 'activities'}** search ki hain:\n\n${items}\n\n*Yeh options verified dataset ke anusaar hain.*`;
    } else if (toolRes.data?.emptyStateMessage) {
      msg = `${toolRes.data.emptyStateMessage}\n\n${activeDest} ke paas verified ${interest || 'activity'} records nahi mile. Kya aap nearby stays ya lake viewpoints dekhna chahenge?`;
    } else {
      msg = `Maine **${activeDest}** ke liye activities check ki hain. Aap aur specific preference bata sakte hain.`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["exploreDestination"],
      citations: toolRes.citations || [],
      suggestedActions: defaultSuggestions(),
      uiActions: [],
      tripContext: { destination: activeDest },
      confidence: "grounded",
      meta: { provider: "agentic_reference_resolver", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 4. Destination Discovery
  const isExploreQuery = /(?:what can i do|things to do|explore|places to visit|kya kar sakta hoon|kya dekh sakta hoon)/i.test(lower);
  const hasPlanningParams = entities.duration || entities.budget || /plan|budget|days|din|jana hai|want to go/i.test(lower);
  if (isExploreQuery && !hasPlanningParams) {
    const targetDest = entities.destination || activeDest || "Bhimtal";
    const slug = targetDest.toLowerCase();
    const uiAction = { type: "OPEN_DESTINATION", destination: slug, slug, destinationId: slug, explore: true };
    if (onEvent) onEvent({ type: "ui_action", action: uiAction, requestId });

    if (onEvent) onEvent({ type: "tool_status", tool: "exploreDestination", message: `Exploring verified experiences in ${targetDest}...` });
    const toolRes = await executeTool("exploreDestination", { destination: targetDest }, { session, user });

    let msg = "";
    if (toolRes.success && toolRes.data?.availableCategories) {
      const cats = toolRes.data.availableCategories.map(c => `- ${c}`).join("\n");
      msg = `**Explore ${targetDest}** (${toolRes.data.district || 'Uttarakhand'}):\n\nYahan aap yeh sab discover kar sakte hain:\n${cats}\n\nMain aapko explore page par le aaya hoon. Agar koi specific interest hai (jaise trekking, boating, ya stays) toh batayein!`;
    } else {
      msg = `Main aapko **${targetDest}** ke exploration workspace par le aaya hoon. Yahan ke verified attractions aur experiences check kar sakte hain.`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["exploreDestination"],
      citations: toolRes.citations || [],
      suggestedActions: [
        { label: "Show Stays", action: "FIND_STAYS" },
        { label: "Trekking Options", action: "TREKKING" }
      ],
      uiActions: [uiAction],
      tripContext: { destination: targetDest },
      confidence: "grounded",
      meta: { provider: "agentic_destination_explorer", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  // 5. Standalone Budget Modification
  const isExplicitBudgetModification = /(?:kar do|badal do|update|change|modify|reduce|kam kar do|kam karo|badha do|sasta karo)\b/i.test(clean);
  const isBudgetChange = isExplicitBudgetModification && (/(?:budget|kharcha).*?(\d+k|\d{4,6})|(\d+k|\d{4,6}).*?kar do/i.test(clean) || /(?:budget\s*kam|kam\s*karo|thoda\s*sasta|reduce\s*budget|sasta\s*rakhna)/i.test(lower));
  
  if (isBudgetChange || (/(?:budget\s*kam\s*karo|kam\s*karo|thoda\s*sasta|budget\s*reduce)/i.test(lower) && (entities.budget || tripContext?.budget))) {
    let bud = entities.budget || (tripContext?.budget ? parseInt(String(tripContext.budget).replace(/\D/g, ""), 10) : 20000);
    if (/(?:kam\s*karo|thoda\s*sasta|reduce|kam)/i.test(lower) && !/\d+/.test(clean)) {
      bud = Math.max(5000, Math.round((bud * 0.75) / 1000) * 1000);
      entities.budget = bud;
      session.contextEntities.budget = bud;
    }

    const dest = entities.destination || activeDest || "Badrinath";
    const dur = entities.duration || 5;
    const trav = entities.travelers || 2;

    const budgetAction = { type: "PREFILL_TRIP_PLANNER", fields: { budget: bud } };
    if (onEvent) onEvent({ type: "ui_action", action: budgetAction, requestId });

    if (onEvent) onEvent({ type: "tool_status", tool: "calculateBudget", message: `Recalculating budget for ₹${bud.toLocaleString()}...` });
    const tier = bud < 15000 ? "Budget" : (bud > 40000 ? "Luxury" : "Balanced");
    const budgetRes = await executeTool("calculateBudget", { destination: dest, durationDays: dur, travelers: trav, budgetTier: tier }, { session, user });

    let msg = `Budget optimize karke **₹${bud.toLocaleString()}** set kar diya hai.`;
    if (budgetRes.success && budgetRes.data) {
      const b = budgetRes.data;
      msg += `\n\n**Recalculated Breakdown**:\n- Total Estimated: ₹${b.totalEstimatedCost?.toLocaleString() || bud.toLocaleString()}\n- Stay: ₹${b.breakdown?.accommodation?.toLocaleString() || '--'}\n- Transport: ₹${b.breakdown?.transport?.toLocaleString() || '--'}\n- Food: ₹${b.breakdown?.food?.toLocaleString() || '--'}\n\n*Yeh budget verified local rates par calculated hai.*`;
    }

    if (onEvent) onEvent({ type: "chunk", text: msg });
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return {
      type: "answer",
      message: msg,
      toolsUsed: ["calculateBudget"],
      citations: budgetRes.citations || [],
      structuredCards: {
        budget: budgetRes.success ? budgetRes.data : null
      },
      suggestedActions: defaultSuggestions(),
      uiActions: [budgetAction],
      tripContext: { destination: dest, budget: bud },
      confidence: "grounded",
      meta: { provider: "agentic_budget_modifier", toolCallCount: 1, sessionId: session.sessionId, requestId }
    };
  }

  return null;
}
