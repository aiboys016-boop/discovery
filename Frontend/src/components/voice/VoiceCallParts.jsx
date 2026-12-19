import React from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  PhoneCall,
  Sparkles,
  Volume2,
  MessageSquare
} from 'lucide-react';

export const QUICK_PROMPTS = [
  "Nainital ka 2-day plan bataiye",
  "Kedarnath trek ki mountain safety kya hai?",
  "Rishikesh verified homestays & rafting",
  "Dehradun se Himalayan bike rent karni hai"
];

export const STUDIO_VOICES = [
  { id: 'Aoede', name: 'Aoede', tag: 'langchain-ai/voice-demo Default', desc: 'Warm, natural studio female voice' },
  { id: 'Puck', name: 'Puck', tag: 'Conversational', desc: 'Friendly, natural male voice' },
  { id: 'Charon', name: 'Charon', tag: 'Mountain Guide', desc: 'Calm, deep guide voice' },
  { id: 'Kore', name: 'Kore', tag: 'Gentle Valley', desc: 'Soothing valley female voice' },
  { id: 'Fenrir', name: 'Fenrir', tag: 'High Resonance', desc: 'Crisp mountain male voice' }
];

export function VoiceSelectionDrawer({ selectedVoice, onSelectVoice }) {
  return (
    <div className="flex-shrink-0 px-5 py-2.5 bg-stone-950/95 border-b border-stone-800 animate-in slide-in-from-top-2 duration-150">
      <div className="text-[10px] font-bold text-stone-400 mb-2 flex items-center justify-between">
        <span>SELECT STUDIO VOICE (langchain-ai/voice-demo)</span>
        <span className="text-emerald-400 text-[10px]">Gemini Live 24kHz</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {STUDIO_VOICES.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelectVoice(v.id)}
            className={`p-2 rounded-xl border text-left transition cursor-pointer flex flex-col ${
              selectedVoice === v.id
                ? 'bg-emerald-950/40 border-emerald-500/60 text-white'
                : 'bg-stone-900/60 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-white">{v.name}</span>
              {v.id === 'Aoede' && (
                <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-black">
                  DEFAULT
                </span>
              )}
            </div>
            <span className="text-[10px] text-stone-400 mt-0.5">{v.tag}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function VoiceCallIdleView({ onStartCall }) {
  return (
    <div className="my-auto py-4 flex flex-col items-center text-center">
      <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600/30 to-emerald-400/20 border-2 border-emerald-500/40 flex items-center justify-center mb-4 shadow-xl shadow-emerald-950">
        <PhoneCall size={38} className="text-emerald-400" />
      </div>
      <h2 className="text-lg font-black mb-1.5">Start Real-time Voice Call</h2>
      <p className="text-xs text-stone-400 max-w-sm mb-4">
        Powered by official Gemini Live studio voice <strong className="text-emerald-400">Aoede</strong> with Redis WS caching. Single-voice locked.
      </p>
      <button
        onClick={onStartCall}
        className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-black text-xs tracking-wide flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition cursor-pointer hover:scale-105 active:scale-95"
      >
        <PhoneCall size={16} />
        Connect Voice Agent
      </button>
    </div>
  );
}

export function VoiceCallOrb({ callState, micVolume, isMuted, onInterrupt }) {
  return (
    <>
      <div
        onClick={() => {
          if (callState === 'speaking') onInterrupt();
        }}
        className="relative my-3 flex items-center justify-center cursor-pointer"
        title={callState === 'speaking' ? 'Click to interrupt' : 'Voice Orb'}
      >
        <div
          className={`absolute rounded-full transition-all duration-300 ${
            callState === 'speaking'
              ? 'w-36 h-36 bg-purple-500/20 border border-purple-500/40 animate-ping'
              : callState === 'thinking'
              ? 'w-32 h-32 bg-amber-500/20 border border-amber-500/40 animate-pulse'
              : 'w-28 h-28 bg-emerald-500/20 border border-emerald-500/30 animate-pulse'
          }`}
          style={{ transform: `scale(${1 + Math.min(micVolume / 100, 0.3)})` }}
        />

        <div
          className={`w-24 h-24 sm:w-26 sm:h-26 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-xl ${
            callState === 'speaking'
              ? 'bg-gradient-to-tr from-purple-600 to-indigo-500 border-purple-300 shadow-purple-900/60'
              : callState === 'thinking'
              ? 'bg-gradient-to-tr from-amber-600 to-orange-500 border-amber-300 shadow-amber-900/60'
              : 'bg-gradient-to-tr from-emerald-600 to-teal-500 border-emerald-300 shadow-emerald-900/60'
          }`}
          style={{ transform: `scale(${1 + Math.min(micVolume / 120, 0.25)})` }}
        >
          {callState === 'speaking' ? (
            <Volume2 size={30} className="text-white animate-bounce" />
          ) : callState === 'thinking' ? (
            <Sparkles size={30} className="text-white animate-spin" />
          ) : isMuted ? (
            <MicOff size={30} className="text-stone-300" />
          ) : (
            <Mic size={30} className="text-white" />
          )}
        </div>
      </div>

      <div className="mb-2 flex items-center gap-2">
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
          callState === 'speaking'
            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            : callState === 'thinking'
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            : callState === 'listening'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            : 'bg-stone-800 text-stone-300'
        }`}>
          {callState === 'speaking' && `Aoede Speaking (Mic Auto-Blocked)`}
          {callState === 'thinking' && 'Agent Thinking (Redis WS)...'}
          {callState === 'listening' && (isMuted ? 'Muted' : 'Listening... Speak Now')}
          {callState === 'connected' && 'Call Connected'}
        </span>

        {callState === 'speaking' && (
          <button
            onClick={onInterrupt}
            className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition cursor-pointer"
          >
            Interrupt
          </button>
        )}
      </div>
    </>
  );
}

export function VoiceCallControls({ isMuted, showTextPad, onToggleMute, onToggleTextPad, onEndCall }) {
  return (
    <div className="flex-shrink-0 px-6 py-3 bg-stone-950 border-t border-stone-800/80 flex items-center justify-around">
      <button
        onClick={onToggleMute}
        className={`p-3 rounded-full transition cursor-pointer ${
          isMuted
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            : 'bg-stone-800 hover:bg-stone-700 text-white'
        }`}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
      </button>

      <button
        onClick={onToggleTextPad}
        className={`p-3 rounded-full transition cursor-pointer ${
          showTextPad
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
            : 'bg-stone-800 hover:bg-stone-700 text-white'
        }`}
        title="Type question"
      >
        <MessageSquare size={18} />
      </button>

      <button
        onClick={onEndCall}
        className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/60 transition cursor-pointer hover:scale-105 active:scale-95"
        title="End Voice Call"
      >
        <PhoneOff size={20} />
      </button>
    </div>
  );
}
