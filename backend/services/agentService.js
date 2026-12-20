/**
 * Discovery Uttarakhand - Phase 7 Agent Service
 *
 * Core agent loop implementing:
 * - Agent Decision Policy (Section 1 of addendum)
 * - Tool Trace / Observability (Section 2)
 * - Source-Aware Response Policy (Section 3)
 * - Conflicting Trip Context Detection (Section 4)
 * - State-Changing Action Policy (Section 6)
 * - Confirmation Policy
 * - Error Recovery
 * - Max 4 tool iterations, provider timeout, fallback
 */
import SavedTrip from "../models/SavedTrip.js";
import { GeminiProvider } from "./ai/providers/GeminiProvider.js";
import { DeterministicFallbackProvider } from "./ai/providers/DeterministicFallbackProvider.js";
import {
  TOOL_SCHEMAS, TOOL_MAP, STATE_CHANGING_TOOLS, executeTool
} from "./agentTools.js";
import {
  addTurn, setPendingConfirmation,
  consumeConfirmation, clearPendingConfirmation
} from "./agentSessionStore.js";
import {
  detectTripContextConflict,
  looksLikeInjection,
  applyDecisionPolicy,
  buildSystemPrompt,
  buildMessages,
  getProvider,
  sanitizeTrace,
  defaultSuggestions,
  buildSuggestedActions
} from "./agent/agentHelpers.js";
import { processAgenticTravelFlow } from "./agent/agentTravelFlow.js";

const MAX_TOOL_ITERATIONS = 4;
const PROVIDER_TIMEOUT_MS = 35000;
const AGENT_TIMEOUT_MS = 60000;

// ─── Main agent run ───────────────────────────────────────────
export async function runAgent({ message, userMessage, tripContext, session, user, requestId, pageContext, onEvent }) {
  const normalizedMessage = String(message || userMessage || "").trim();
  const safeSession = session || { sessionId: `anon_${Date.now()}`, history: [] };
  const safeRequestId = requestId || `req_${Date.now()}`;

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Agent execution timed out")), AGENT_TIMEOUT_MS)
  );

  return Promise.race([
    _runAgentInternal({ message: normalizedMessage, tripContext, session: safeSession, user, requestId: safeRequestId, pageContext, onEvent }),
    timeoutPromise
  ]).catch(err => {
    console.error(`[AgentService] Timeout/Fatal [${safeRequestId}]:`, err.message);
    return {
      type: "error",
      message: "The AI agent took too long to process your request. Please try asking a more focused question.",
      toolsUsed: [],
      citations: [],
      suggestedActions: defaultSuggestions(),
      confidence: "unavailable",
      meta: { provider: "timeout_guard", toolCallCount: 0, sessionId: safeSession?.sessionId, requestId: safeRequestId }
    };
  });
}

async function _runAgentInternal({ message, tripContext, session, user, requestId, pageContext, onEvent }) {
  if (onEvent) onEvent({ type: 'status', message: 'Thinking...' });
  console.log(`[AGENT] requestId=${requestId} message="${(message || '').slice(0,50)}..."`);
  console.log(`[AGENT] provider selected: ${(process.env.AI_PROVIDER || 'deterministic').toLowerCase()}`);
  const trace = {
    requestId,
    sessionId: session?.sessionId || 'unknown',
    userMessageLength: (message || '').length,
    provider: null,
    tools: [],
    toolCallCount: 0,
    fallbackUsed: false,
    injectionBlocked: false,
    conflictDetected: null,
    totalDurationMs: 0,
    error: null,
    tLlm1: 0,
    tLlm2: 0,
    tTools: 0
  };
  const startTime = Date.now();

  try {
    // 1. Prompt injection check
    if (looksLikeInjection(message)) {
      trace.injectionBlocked = true;
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "error",
        message: "I can't help with that request. I'm here to assist with your Uttarakhand travel planning.",
        toolsUsed: [],
        citations: [],
        suggestedActions: defaultSuggestions(),
        confidence: "grounded",
        meta: { provider: "security_guard", toolCallCount: 0, sessionId: session.sessionId, requestId, _trace: trace }
      };
    }

    // 2. Detect conflicting trip context
    const conflict = tripContext ? detectTripContextConflict(message, tripContext) : null;
    if (conflict) {
      trace.conflictDetected = conflict;
      addTurn(session, { role: "user", content: message });
      const conflictMsg = conflict.message;
      addTurn(session, { role: "assistant", content: conflictMsg });
      trace.totalDurationMs = Date.now() - startTime;
      return {
        type: "clarification",
        message: conflictMsg,
        toolsUsed: [],
        citations: [],
        suggestedActions: [
          { label: "Yes, update it", action: "CONFIRM_UPDATE" },
          { label: "Keep original", action: "KEEP_ORIGINAL" }
        ],
        confidence: "grounded",
        meta: { provider: "context_conflict_detector", toolCallCount: 0, sessionId: session.sessionId, requestId, _trace: trace }
      };
    }

    // 3. Check if message is a confirmation for pending action
    const isConfirmation = /^(yes|confirm|ok|okay|go ahead|proceed|do it|sure)\.?$/i.test(message.trim());
    const isDenial = /^(no|cancel|stop|nevermind|never mind|dont|don't)\.?$/i.test(message.trim());

    if (isDenial && session.pendingConfirmation) {
      clearPendingConfirmation(session);
      addTurn(session, { role: "user", content: message });
      const denyMsg = "Understood — the change has been cancelled. Let me know if you'd like to try something else.";
      addTurn(session, { role: "assistant", content: denyMsg });
      trace.totalDurationMs = Date.now() - startTime;
      return { type: "answer", message: denyMsg, toolsUsed: [], citations: [], suggestedActions: defaultSuggestions(), confidence: "grounded",
        meta: { provider: "confirmation_handler", toolCallCount: 0, sessionId: session.sessionId, requestId, _trace: trace } };
    }

    if (isConfirmation && session.pendingConfirmation) {
      return await _executeConfirmedAction(session, user, trace, startTime, requestId);
    }

    // 3b. Agentic Travel Operating Layer (UI actions, navigation, form prefill, conversational trip state machine)
    const agenticFlowResult = await processAgenticTravelFlow({
      message,
      tripContext,
      session,
      user,
      requestId,
      pageContext,
      onEvent,
      trace,
      startTime
    });
    if (agenticFlowResult) {
      return agenticFlowResult;
    }

    // 4. Get provider and build prompt
    const provider = getProvider();
    trace.provider = provider.name;

    const systemPrompt = buildSystemPrompt(tripContext, session, pageContext);
    const messages = buildMessages(message, session, systemPrompt);

    // 5. Agent loop — max 4 tool iterations with duplicate & call frequency guards
    let conversationMessages = [...messages];
    let finalResponse = null;
    let toolsUsed = [];
    let allCitations = [];
    const executedToolCalls = new Set();
    const toolCallCounts = {};

    for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration++) {
      let llmResponse;
      const tLlmStart = Date.now();
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Provider timeout")), PROVIDER_TIMEOUT_MS)
        );

        if (onEvent && provider.chatStream) {
          console.log(`[AGENT] streaming started via ${provider.name}`);
          const streamPromise = (async () => {
            const stream = provider.chatStream(systemPrompt, conversationMessages, TOOL_SCHEMAS);
            const res = { text: "", toolCalls: [], toolCall: null };
            let chunkCount = 0;
            for await (const chunk of stream) {
              if (chunk.type === 'text') {
                res.text += chunk.text;
                chunkCount++;
                onEvent({ type: 'chunk', text: chunk.text });
              } else if (chunk.type === 'toolCall') {
                res.toolCalls.push(chunk.toolCall);
              }
            }
            console.log(`[AGENT] streaming complete: ${chunkCount} chunks, ${res.text.length} chars`);
            if (res.toolCalls.length > 0) res.toolCall = res.toolCalls[0];
            return res;
          })();
          llmResponse = await Promise.race([streamPromise, timeoutPromise]);
        } else {
          llmResponse = await Promise.race([
            provider.chat(systemPrompt, conversationMessages, TOOL_SCHEMAS),
            timeoutPromise
          ]);
        }
      } catch (err) {
        // Primary provider failed — cascade fallback: OmniRoute -> Gemini -> Deterministic
        console.error(`[AGENT] provider error (${provider.name}): ${err.message}`);
        trace.fallbackUsed = true;
        let fallbackHandled = false;

        if ((provider.name === "groq" || provider.name === "omniroute") && process.env.GEMINI_API_KEY) {
          try {
            console.log(`[AGENT] Falling back from ${provider.name} to GeminiProvider...`);
            const geminiFallback = new GeminiProvider();
            trace.provider = "gemini";
            llmResponse = await geminiFallback.chat(systemPrompt, conversationMessages, TOOL_SCHEMAS);
            fallbackHandled = true;
          } catch (geminiErr) {
            console.error(`[AGENT] Gemini fallback also failed: ${geminiErr.message}`);
          }
        }

        if (!fallbackHandled) {
          trace.provider = "deterministic";
          const fallback = new DeterministicFallbackProvider();
          llmResponse = await fallback.chat(systemPrompt, conversationMessages, TOOL_SCHEMAS);
          console.log(`[AGENT] deterministic fallback response length: ${llmResponse.text?.length || 0}`);
        }
      }
      const tLlmDuration = Date.now() - tLlmStart;
      if (iteration === 0) trace.tLlm1 = tLlmDuration;
      else if (iteration === 1) trace.tLlm2 = tLlmDuration;

      // If LLM answered directly (no tool call)
      if (!llmResponse.toolCall) {
        finalResponse = llmResponse.text || "I'm here to help with your trip planning. What would you like to know?";
        console.log(`[AGENT] final answer length: ${finalResponse.length}`);
        if (onEvent && (!provider.chatStream || trace.fallbackUsed)) {
           onEvent({ type: 'chunk', text: finalResponse });
        }
        break;
      }

      // 6. Tool calls received
      const toolCalls = llmResponse.toolCalls || (llmResponse.toolCall ? [llmResponse.toolCall] : []);
      
      let requiresAuthMsg = null;
      let confirmationResponse = null;
      let readOnlySuccessCount = 0;
      let lastToolResultText = null;

      const toolPromises = toolCalls.map(async (tc) => {
        const { name: toolName, args: rawArgs } = tc;
        trace.toolCallCount++;

        const toolTrace = {
          name: toolName,
          argumentsValidated: false,
          authorizationPassed: false,
          success: false,
          durationMs: 0
        };

        const callKey = `${toolName}:${JSON.stringify(rawArgs || {})}`;
        if (executedToolCalls.has(callKey)) {
          trace.tools.push(toolTrace);
          return { status: "rejected", message: { role: "tool", parts: [{ text: JSON.stringify({ success: false, error: "Tool call rejected: Duplicate tool call with identical arguments detected." }) }], toolName } };
        }

        toolCallCounts[toolName] = (toolCallCounts[toolName] || 0) + 1;
        if (toolCallCounts[toolName] > 2) {
          trace.tools.push(toolTrace);
          return { status: "rejected", message: { role: "tool", parts: [{ text: JSON.stringify({ success: false, error: `Tool call rejected: Maximum 2 calls for ${toolName} reached in this turn.` }) }], toolName } };
        }

        executedToolCalls.add(callKey);

        const decision = applyDecisionPolicy(toolName, rawArgs, session, message);
        if (!decision.proceed) {
          trace.tools.push(toolTrace);
          return { status: "rejected", message: { role: "tool", parts: [{ text: JSON.stringify({ success: false, error: `Tool call rejected: ${decision.reason}` }) }], toolName } };
        }
        toolTrace.argumentsValidated = true;

        const schema = TOOL_MAP[toolName];
        if (schema.requiresAuth && !user) {
          toolTrace.authorizationPassed = false;
          trace.tools.push(toolTrace);
          requiresAuthMsg = "This action requires you to be logged in. Please sign in to continue.";
          return { status: "rejected", message: { role: "tool", parts: [{ text: JSON.stringify({ success: false, error: "Authentication required for this tool." }) }], toolName } };
        }
        toolTrace.authorizationPassed = true;

        let toolMsg = `Executing ${toolName}...`;
        if (toolName === 'getWeather') toolMsg = 'Checking live weather...';
        if (toolName === 'getRoadAdvisory') toolMsg = 'Checking road advisory...';
        if (toolName === 'findStays') toolMsg = 'Finding verified stays...';
        if (toolName === 'calculateBudget') toolMsg = 'Calculating optimized budget...';
        if (toolName === 'getTransitStatus') toolMsg = 'Checking transit schedules...';
        if (onEvent) onEvent({ type: 'tool_status', tool: toolName, message: toolMsg });

        if (STATE_CHANGING_TOOLS.has(toolName)) {
          const toolResult = await executeTool(toolName, decision.args, { session, user });
          toolTrace.success = toolResult.success;
          toolTrace.durationMs = toolResult._durationMs || 0;
          trace.tTools += toolTrace.durationMs;
          trace.tools.push(toolTrace);

          if (toolResult.isProposal && toolResult.requiresConfirmation) {
            setPendingConfirmation(session, {
              actionType: toolName,
              payload: toolResult.proposal,
              tripId: toolResult.proposal.tripId,
              userId: user?._id?.toString()
            });

            addTurn(session, { role: "user", content: message });
            const confirmMsg = `I'd like to make this change to your trip:\n\n**${toolResult.proposal.operation}** on Day ${toolResult.proposal.day}${toolResult.proposal.reason ? `\nReason: ${toolResult.proposal.reason}` : ""}\n\nShall I proceed? Please confirm with "Yes" or "Cancel".`;
            addTurn(session, { role: "assistant", content: confirmMsg });
            trace.totalDurationMs = Date.now() - startTime;
            
            confirmationResponse = {
              type: "confirmation_required",
              message: confirmMsg,
              toolsUsed: [toolName],
              citations: [],
              suggestedActions: [
                { label: "Yes, make this change", action: "CONFIRM_YES" },
                { label: "Cancel", action: "CANCEL" }
              ],
              confirmationPayload: { actionType: toolName, day: toolResult.proposal.day, operation: toolResult.proposal.operation },
              confidence: "grounded",
              meta: { provider: trace.provider, toolCallCount: trace.toolCallCount, sessionId: session.sessionId, requestId, _trace: sanitizeTrace(trace) }
            };
          }
          return { status: "state_change" };
        } else {
          const toolResult = await executeTool(toolName, decision.args, { session, user });
          toolTrace.success = toolResult.success;
          toolTrace.durationMs = toolResult._durationMs || 0;
          trace.tTools += toolTrace.durationMs;
          trace.tools.push(toolTrace);

          return { status: "read_only", toolName, toolResult };
        }
      });

      const results = await Promise.allSettled(toolPromises);

      if (confirmationResponse) return confirmationResponse;
      if (requiresAuthMsg) {
        finalResponse = requiresAuthMsg;
        break;
      }

      for (const res of results) {
        if (res.status === "fulfilled" && res.value) {
          if (res.value.status === "rejected") {
            conversationMessages.push(res.value.message);
          } else if (res.value.status === "read_only") {
            const { toolName, toolResult } = res.value;
            if (toolResult.success) {
              toolsUsed.push(toolName);
              if (toolResult.citations) allCitations.push(...toolResult.citations);
              readOnlySuccessCount++;
            }
            const resultText = `<TRUSTED_DATA tool="${toolName}">\n${JSON.stringify(toolResult.data || toolResult.error)}\nProvenance: ${toolResult.provenance || "UNKNOWN"}\n</TRUSTED_DATA>`;
            lastToolResultText = resultText;
            conversationMessages.push({
              role: "tool",
              parts: [{ text: resultText }],
              toolName
            });
          }
        }
      }

      // Context-Aware LLM Synthesis Check
      if (readOnlySuccessCount === 1 && toolCalls.length === 1) {
        const isComplex = /(compare|suggest|should I|what do you think|plan|itinerary|recommend|best|cheapest|options|reason|change|advice|based on)/i.test(message);
        if (!isComplex) {
          const fallback = new DeterministicFallbackProvider();
          finalResponse = fallback._synthesizeFromTrustedData(message, lastToolResultText);
          if (onEvent) onEvent({ type: 'chunk', text: finalResponse });
          break;
        }
      }
    }

    // 7. If loop exhausted without final response
    if (!finalResponse) {
      trace.fallbackUsed = true;
      finalResponse = "I was working on finding that information, but reached the processing limit. Please try a more specific question.";
      if (onEvent) onEvent({ type: 'chunk', text: finalResponse });
    }

    // 8. Build structured response
    addTurn(session, { role: "user", content: message });
    addTurn(session, { role: "assistant", content: finalResponse });
    trace.totalDurationMs = Date.now() - startTime;

    return {
      type: "answer",
      message: finalResponse,
      toolsUsed,
      citations: allCitations.slice(0, 5),
      suggestedActions: buildSuggestedActions(toolsUsed, tripContext),
      uiActions: [],
      tripContext: session.contextEntities || null,
      confidence: toolsUsed.length > 0 ? "grounded" : "estimated",
      meta: {
        provider: trace.provider,
        toolCallCount: trace.toolCallCount,
        sessionId: session.sessionId,
        requestId,
        fallbackUsed: trace.fallbackUsed,
        _trace: sanitizeTrace(trace)
      }
    };

  } catch (err) {
    trace.error = err.message;
    trace.totalDurationMs = Date.now() - startTime;
    console.error(`[AgentService] Error [${requestId}]:`, err.message);
    return {
      type: "error",
      message: "I encountered an issue while processing your request. Your trip data is safe. Please try again.",
      toolsUsed: [],
      citations: [],
      suggestedActions: defaultSuggestions(),
      uiActions: [],
      tripContext: session?.contextEntities || null,
      confidence: "unavailable",
      meta: { provider: trace.provider || "unknown", toolCallCount: trace.toolCallCount, sessionId: session?.sessionId, requestId, _trace: sanitizeTrace(trace) }
    };
  }
}

// ─── Execute a confirmed state-changing action ────────────────
async function _executeConfirmedAction(session, user, trace, startTime, requestId) {
  const confirmResult = consumeConfirmation(session, {
    userId: user?._id?.toString(),
    tripId: session.tripId
  });

  if (!confirmResult.ok) {
    const msg = confirmResult.reason;
    addTurn(session, { role: "user", content: "yes" });
    addTurn(session, { role: "assistant", content: msg });
    trace.totalDurationMs = Date.now() - startTime;
    return { type: "error", message: msg, toolsUsed: [], citations: [], suggestedActions: defaultSuggestions(),
      uiActions: [],
      tripContext: session?.contextEntities || null,
      confidence: "unavailable", meta: { provider: "confirmation_handler", toolCallCount: 0, sessionId: session.sessionId, requestId, _trace: trace } };
  }

  const conf = confirmResult.confirmation;

  try {
    if (conf.actionType === "modifyItinerary") {
      await _applyItineraryMutation(conf.payload, user);
      const successMsg = `Done! I've applied the change: **${conf.payload.operation}** on Day ${conf.payload.day}.`;
      addTurn(session, { role: "user", content: "yes" });
      addTurn(session, { role: "assistant", content: successMsg });
      trace.totalDurationMs = Date.now() - startTime;
      return { type: "answer", message: successMsg, toolsUsed: ["modifyItinerary"], citations: [],
        suggestedActions: defaultSuggestions(),
        uiActions: [],
        tripContext: session?.contextEntities || null,
        confidence: "grounded",
        meta: { provider: "confirmed_mutation", toolCallCount: 1, sessionId: session.sessionId, requestId, _trace: sanitizeTrace(trace) } };
    }
  } catch (err) {
    const errMsg = `I couldn't apply that change: ${err.message}. Please try again.`;
    addTurn(session, { role: "user", content: "yes" });
    addTurn(session, { role: "assistant", content: errMsg });
    trace.totalDurationMs = Date.now() - startTime;
    return { type: "error", message: errMsg, toolsUsed: [], citations: [], suggestedActions: defaultSuggestions(),
      uiActions: [], tripContext: session?.contextEntities || null,
      confidence: "unavailable", meta: { provider: "confirmed_mutation", toolCallCount: 1, sessionId: session.sessionId, requestId, _trace: trace } };
  }
}

// ─── Apply itinerary mutation with full validation ────────────
async function _applyItineraryMutation(proposal, user) {
  const trip = await SavedTrip.findById(proposal.tripId);
  if (!trip) throw new Error("Trip not found");
  if (String(trip.user) !== String(user._id)) throw new Error("Access denied");

  const itinerary = Array.isArray(trip.generatedItinerary) ? [...trip.generatedItinerary] : [];
  const dayIndex = itinerary.findIndex(d => (d.dayNumber || d.day) === proposal.day);
  if (dayIndex === -1) throw new Error(`Day ${proposal.day} not found in itinerary`);

  if (proposal.operation === "replace_activity" || proposal.operation === "remove_activity") {
    const day = { ...itinerary[dayIndex] };
    if (proposal.removeCandidateId && Array.isArray(day.activities)) {
      day.activities = day.activities.filter(a => {
        const id = a._id ? String(a._id) : (a.id ? String(a.id) : null);
        return id !== proposal.removeCandidateId;
      });
    }
    itinerary[dayIndex] = day;
  } else if (proposal.operation === "update_pace") {
    // No structural change — just log it
  }

  trip.generatedItinerary = itinerary;
  await trip.save();
}
