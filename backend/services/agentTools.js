/**
 * Discovery Uttarakhand - Phase 7 Agent Tools
 * Barrel & dispatcher wrapping modular tool definitions under ./agentTools/.
 */
import {
  successResult,
  failureResult,
  TOOL_SCHEMAS,
  TOOL_MAP,
  STATE_CHANGING_TOOLS,
  validateToolCall
} from "./agentTools/agentToolSchemas.js";
import {
  searchWebForRealtimeInfo,
  getTripContext,
  exploreDestination,
  searchDestinations,
  getRecommendations,
  calculateBudget,
  planRoute,
  getItinerary,
  proposeModifyItinerary,
  modifyTripPlan
} from "./agentTools/agentToolDiscovery.js";
import {
  getWeather,
  getRoadAdvisory,
  getTransitStatus,
  findStays,
  findRentals,
  findGuides,
  checkBookingEligibility,
  getNearbyRecommendations
} from "./agentTools/agentToolSupply.js";

export {
  successResult,
  failureResult,
  TOOL_SCHEMAS,
  TOOL_MAP,
  STATE_CHANGING_TOOLS,
  validateToolCall
};

export async function executeTool(toolName, args, { session, user } = {}) {
  const start = Date.now();
  try {
    let result;
    switch (toolName) {
      case "getTripContext":          result = await getTripContext(args, user); break;
      case "exploreDestination":      result = await exploreDestination(args, session); break;
      case "searchDestinations":      result = await searchDestinations(args, session); break;
      case "getRecommendations":      result = await getRecommendations(args, session); break;
      case "getNearbyRecommendations": result = await getNearbyRecommendations(args, session, user); break;
      case "calculateBudget":         result = await calculateBudget(args); break;
      case "planRoute":               result = await planRoute(args); break;
      case "getItinerary":            result = await getItinerary(args, user); break;
      case "modifyItinerary":         result = await proposeModifyItinerary(args, user, session); break;
      case "modifyTripPlan":          result = await modifyTripPlan(args, session, user); break;
      case "getWeather":              result = await getWeather(args); break;
      case "getRoadAdvisory":         result = await getRoadAdvisory(args); break;
      case "getTransitStatus":        result = await getTransitStatus(args); break;
      case "findStays":               result = await findStays(args, session); break;
      case "findRentals":             result = await findRentals(args, session); break;
      case "findGuides":              result = await findGuides(args, session); break;
      case "checkBookingEligibility": result = await checkBookingEligibility(args, session); break;
      case "search_web_for_realtime_info":
      case "webSearch":               result = await searchWebForRealtimeInfo(args); break;
      default: result = failureResult(`Unknown tool: ${toolName}`, "UNKNOWN_TOOL");
    }
    result._durationMs = Date.now() - start;
    return result;
  } catch (err) {
    return { ...failureResult(err.message || "Tool execution error"), _durationMs: Date.now() - start };
  }
}
