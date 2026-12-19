import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, Sparkles, Check, RotateCcw, Loader2, ArrowRight,
  Wallet, ShieldCheck, Lock, Bike, Sun, Moon, Sunset, Bot, Map, PenLine
} from 'lucide-react';
import { renderMarkdown } from './tripPlannerHelpers';

// ═══════════════════════════════════════════════════════════════════════════════
// CHAT MESSAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export function ChatMessage({ msg, onSuggestion }) {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-[#0f3d2e] text-white px-4 py-3 rounded-2xl rounded-tr-sm shadow-sm">
          <p className="text-sm leading-relaxed">{msg.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 max-w-full">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0f3d2e] to-emerald-700 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
        <Bot size={15} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        {msg.agent && (
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1 block">
            {msg.agent}
          </span>
        )}
        <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
          <div>{renderMarkdown(msg.content)}</div>
          {msg.isStreaming && (
            <span className="inline-block w-1.5 h-4 bg-emerald-500 animate-pulse ml-0.5 rounded-sm" />
          )}
        </div>
        {msg.suggestions?.length > 0 && !msg.isStreaming && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {msg.suggestions.map((s, i) => {
              const label = typeof s === 'string' ? s : (s.label || s.query || String(s));
              const queryText = typeof s === 'string' ? s : (s.query || s.label || String(s));
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSuggestion(queryText)}
                  className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition-all whitespace-nowrap"
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// WORKSPACE PANEL COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export function WorkspacePanel({
  tripBrief, setTripBrief, briefFields, filledCount, budgetBreakdown,
  canGenerate, isPlanning, onGenerate, planningError,
  editingField, setEditingField, editValue, setEditValue, saveEditField,
  highlight, rentalNameParam, rentalLocationParam, rentalPriceParam, compact,
}) {
  const progressPct = Math.round((filledCount / 5) * 100);

  return (
    <div
      className={`flex flex-col h-full ${compact ? 'p-4' : 'p-6'} gap-4 transition-colors duration-500 ${highlight ? 'bg-emerald-50/50' : 'bg-white'}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#0f3d2e] flex items-center justify-center shrink-0">
            <Map size={13} className="text-emerald-300" />
          </div>
          <div>
            <h2 className="text-xs font-black text-stone-900 uppercase tracking-wider">Trip Brief</h2>
            <p className="text-[10px] text-stone-400">AI-extracted from your chat</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-black text-[#0f3d2e]">{filledCount}/5 filled</div>
          <div className="w-20 h-1.5 bg-stone-100 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0f3d2e] to-emerald-500 rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Rental anchor */}
      {rentalNameParam && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="w-8 h-8 rounded-xl bg-[#0f3d2e] text-white flex items-center justify-center shrink-0">
            <Bike size={15} className="text-emerald-300" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Trip Anchor</div>
            <div className="text-xs font-bold text-stone-900 truncate">{rentalNameParam}</div>
            <div className="text-[10px] text-stone-500">
              {rentalLocationParam || 'Uttarakhand'} pickup{rentalPriceParam ? ` · Rs ${rentalPriceParam}/day` : ''}
            </div>
          </div>
        </div>
      )}

      {/* Brief fields */}
      <div className={`space-y-2 ${compact ? '' : 'flex-1'}`}>
        {briefFields.map(field => (
          <div
            key={field.key}
            className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all ${field.value ? 'bg-white border-emerald-200 shadow-sm' : 'bg-stone-50 border-stone-100'}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {field.value
                ? <Check size={12} strokeWidth={3} className="text-emerald-600 shrink-0" />
                : <span className="w-3 h-3 rounded-full border-2 border-stone-300 shrink-0" />}
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wide">{field.label}</div>
                {editingField === field.key ? (
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="text"
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') saveEditField(field.key);
                        if (e.key === 'Escape') setEditingField(null);
                      }}
                      autoFocus
                      className="text-xs font-bold border border-emerald-300 rounded-lg px-2 py-0.5 w-28 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    />
                    <button
                      type="button"
                      onClick={() => saveEditField(field.key)}
                      className="text-[10px] text-emerald-700 font-bold"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-stone-900 truncate">
                    {field.value || (
                      <span className="text-stone-300 font-normal">Not set — just ask me!</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            {field.value && editingField !== field.key && (
              <button
                type="button"
                onClick={() => {
                  setEditingField(field.key);
                  setEditValue(field.value.replace(/[^0-9a-zA-Z\s]/g, '').trim());
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-stone-100"
              >
                <PenLine size={11} className="text-stone-400" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Vibes */}
      {tripBrief.vibes.length > 0 && (
        <div>
          <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1.5">Travel Vibes</div>
          <div className="flex flex-wrap gap-1.5">
            {tripBrief.vibes.map(v => (
              <span key={v} className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                {v}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Live budget estimate (Powered by BudgetEngine.js) */}
      {budgetBreakdown && (
        <div className="bg-gradient-to-br from-[#0f3d2e] via-[#144c3a] to-stone-900 rounded-2xl p-4 text-white shadow-md border border-emerald-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Wallet size={13} className="text-emerald-400" />
              <span>Budget Engine Analysis</span>
            </div>
            {budgetBreakdown.summary?.budgetStatus && (
              <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                budgetBreakdown.summary.budgetStatus === 'OVER_BUDGET'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : budgetBreakdown.summary.budgetStatus === 'UNDER_BUDGET'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-teal-500/20 text-teal-300 border-teal-400/40'
              }`}>
                {budgetBreakdown.summary.budgetStatus.replace('_', ' ')}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 my-2 py-2 px-3 rounded-xl bg-black/20 border border-white/5 text-xs">
            <div>
              <span className="text-[10px] text-emerald-200/70 block">Target Budget</span>
              <strong className="text-sm font-black text-white">
                {tripBrief.budget ? `Rs ${tripBrief.budget.toLocaleString('en-IN')}` : 'Not specified'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-emerald-200/70 block">Estimated Cost</span>
              <strong className="text-sm font-black text-emerald-300">
                Rs {budgetBreakdown.total.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          <div className="space-y-1.5 text-xs mt-3">
            {[
              { label: 'Stays', val: budgetBreakdown.stayTotal, prov: budgetBreakdown.breakdown?.stay?.provenance || 'ESTIMATED' },
              { label: 'Transport', val: budgetBreakdown.transTotal, prov: budgetBreakdown.breakdown?.transport?.provenance || 'ESTIMATED' },
              { label: 'Food & Meals', val: budgetBreakdown.foodTotal, prov: budgetBreakdown.breakdown?.food?.provenance || 'ESTIMATED' },
              { label: 'Activities & Guide', val: budgetBreakdown.actTotal, prov: budgetBreakdown.breakdown?.guide?.provenance || 'ESTIMATED' },
            ].map(r => (
              <div key={r.label} className="flex items-center justify-between text-emerald-100/90 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span>{r.label}</span>
                  <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                    r.prov === 'VERIFIED'
                      ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                      : r.prov === 'UNKNOWN'
                      ? 'bg-stone-500/20 text-stone-300 border border-stone-400/30'
                      : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                  }`}>
                    {r.prov}
                  </span>
                </div>
                <span className="font-bold">Rs {r.val.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>

          {budgetBreakdown.summary?.explanation && (
            <p className="mt-2.5 pt-2 border-t border-white/10 text-[10px] text-emerald-200/80 leading-relaxed italic">
              "{budgetBreakdown.summary.explanation}"
            </p>
          )}

          <div className="mt-2 text-[10px] text-emerald-300/60 text-right">
            ~Rs {budgetBreakdown.perPerson.toLocaleString('en-IN')} / traveler
          </div>
        </div>
      )}

      {/* Pace selector (desktop only) */}
      {!compact && (
        <div>
          <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1.5">Trip Pace</div>
          <div className="grid grid-cols-3 gap-2">
            {['Relaxed', 'Balanced', 'Fast-Paced'].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setTripBrief(prev => ({ ...prev, pace: p }))}
                className={`py-2 rounded-xl border text-[10px] font-bold transition-all ${tripBrief.pace === p ? 'bg-[#0f3d2e] text-white border-[#0f3d2e]' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className={`${compact ? '' : 'mt-auto'} pt-2`}>
        {canGenerate ? (
          <button
            type="button"
            onClick={onGenerate}
            disabled={isPlanning}
            className="w-full py-3.5 rounded-2xl bg-[#0f3d2e] hover:bg-[#144c3a] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20 transition-all disabled:opacity-70"
          >
            {isPlanning ? (
              <><Loader2 size={16} className="animate-spin" /><span>Crafting Your Plan...</span></>
            ) : (
              <><Sparkles size={15} className="text-emerald-300" /><span>Generate My Itinerary</span><ArrowRight size={14} /></>
            )}
          </button>
        ) : (
          <div className="w-full py-3 rounded-2xl border-2 border-dashed border-stone-200 text-center">
            <p className="text-xs text-stone-400 font-medium">Tell me destination + trip details to generate</p>
            <p className="text-[10px] text-stone-300 mt-0.5">({5 - filledCount} more detail{5 - filledCount !== 1 ? 's' : ''} helpful)</p>
          </div>
        )}
        {planningError && (
          <p className="text-xs text-red-600 mt-2 text-center font-medium">{planningError}</p>
        )}
        {canGenerate && (
          <div className="flex items-center justify-center gap-1.5 mt-2 text-[10px] text-stone-400">
            <ShieldCheck size={11} className="text-emerald-600" />
            <span>Database-grounded plan</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ITINERARY RESULT VIEW
// ═══════════════════════════════════════════════════════════════════════════════
export function ItineraryResult({ itinerary, onBack, onNavigate }) {
  const bd = itinerary.budgetBreakdown;
  return (
    <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 pb-24">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0f3d2e] border border-emerald-200">
              Itinerary Ready
            </span>
            <span className="text-xs font-semibold text-stone-500">
              {itinerary.duration} · {itinerary.travelers} · {itinerary.transport}
            </span>
          </div>
          <h2 className="text-2xl font-black text-stone-900">{itinerary.title}</h2>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span className="whitespace-nowrap">Edit Trip</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`/checkout/trip/${itinerary.tripId}`)}
            className="px-5 py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-2 whitespace-nowrap"
          >
            <Lock size={13} className="text-emerald-300" />
            <span>Book via Escrow</span>
          </button>
        </div>
      </div>

      {/* 2-col layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <h3 className="text-lg font-black text-stone-900 flex items-center gap-2">
            <Calendar size={18} className="text-[#0f3d2e]" />
            Daily Schedule &amp; Mountain Route
          </h3>

          <div className="space-y-4">
            {itinerary.dayPlans?.map((day, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:border-stone-300 transition-all">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#0f3d2e] text-white flex items-center justify-center font-black text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-stone-900 leading-tight">
                        Day {idx + 1}: {day.title || day.theme || `Explore ${day.where || 'Devbhoomi'}`}
                      </h4>
                      <span className="text-[11px] font-semibold text-stone-500">
                        {day.where || 'Mountain Valley'} · {day.activities?.length || 2} Activities
                      </span>
                    </div>
                  </div>
                  {day.driveInfo && (
                    <span className="text-[11px] font-semibold bg-stone-100 text-stone-600 px-2.5 py-1 rounded-md whitespace-nowrap hidden sm:block">
                      {day.driveInfo}
                    </span>
                  )}
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    { Icon: Sun, color: 'text-amber-500', title: 'Morning Exploration', text: day.morningActivity || 'Scenic sunrise drive and temple darshan with mountain vista.' },
                    { Icon: Sunset, color: 'text-amber-600', title: 'Afternoon Adventure', text: day.afternoonActivity || 'Local valley trek or riverside cafe with organic Pahadi food.' },
                    { Icon: Moon, color: 'text-indigo-500', title: 'Overnight Stay', text: day.stay?.name || 'Verified Mountain Homestay / Eco Retreat' },
                  ].map(({ Icon, color, title, text }) => (
                    <div key={title} className="flex items-start gap-3 bg-[#fdfbf7] p-3 rounded-xl border border-stone-100">
                      <Icon size={15} className={`${color} shrink-0 mt-0.5`} />
                      <div>
                        <strong className="text-stone-800 block font-bold">{title}</strong>
                        <p className="text-stone-600 text-[11px] mt-0.5">{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Budget sidebar */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-1.5">
                <Wallet size={16} className="text-[#0f3d2e]" />
                Budget Breakdown
              </h3>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Transparent
              </span>
            </div>

            <div className="space-y-3 text-xs text-stone-600">
              {[
                { label: 'Stays', val: bd?.stayTotal, pct: '45%', color: 'bg-[#0f3d2e]' },
                { label: 'Transport', val: bd?.transTotal, pct: '30%', color: 'bg-emerald-600' },
                { label: 'Food & Meals', val: bd?.foodTotal, pct: '15%', color: 'bg-amber-500' },
                { label: 'Activities', val: bd?.actTotal, pct: '10%', color: 'bg-indigo-500' },
              ].map(row => (
                <div key={row.label}>
                  <div className="flex justify-between mb-1">
                    <span>{row.label}</span>
                    <strong className="text-stone-900">Rs {(row.val || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                    <div className={`${row.color} h-full rounded-full`} style={{ width: row.pct }} />
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between font-bold text-stone-900">
                <span>Total Estimated</span>
                <span className="text-xl font-black text-[#0f3d2e]">
                  Rs {(bd?.total || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-[11px] text-stone-400 text-right">
                ~Rs {(bd?.perPerson || 0).toLocaleString('en-IN')} per traveler
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(`/checkout/trip/${itinerary.tripId}`)}
              className="w-full mt-6 bg-[#0f3d2e] hover:bg-[#144c3a] active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              <Lock size={15} className="text-emerald-300" />
              Lock Itinerary in Escrow
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>4-Digit Handshake OTP Escrow Protection</span>
            </div>
          </div>

          <div className="bg-[#fdfbf7] p-4 rounded-2xl border border-stone-200 text-center">
            <Link
              to={`/my-trip/${itinerary.tripId}`}
              className="text-xs font-bold text-[#0f3d2e] hover:underline inline-flex items-center gap-1"
            >
              <span>Open in Full On-Trip Workspace Map</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
