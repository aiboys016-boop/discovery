import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Shield, MapPin, MessageSquare } from 'lucide-react';
import ChatWindow from '../chat/ChatWindow';

export default function CopilotPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [chatOpen, setChatOpen] = useState(true);

  useEffect(() => {
    if (initialQuery) setChatOpen(true);
  }, [initialQuery]);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-4xl mx-auto flex flex-col items-center justify-center text-center">
      {/* Main Title */}
      <h1 className="text-3xl sm:text-5xl font-black text-stone-900 tracking-tight mb-3">
        Devbhoomi AI Travel Chat
      </h1>
      <p className="text-sm sm:text-base text-stone-600 max-w-lg mb-8 leading-relaxed">
        Ask about Uttarakhand itineraries, mountain safety, verified homestays, and vehicle rentals in Hindi or English.
      </p>

      {/* Single Clean Chat Action */}
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="mb-10 px-7 py-3.5 rounded-2xl bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-bold text-sm tracking-tight flex items-center gap-2 shadow-lg shadow-[#0f3d2e]/20 transition cursor-pointer active:scale-95"
      >
        <MessageSquare size={17} className="text-emerald-300" />
        <span>Open Travel Chat</span>
      </button>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full text-left">
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <Compass size={20} className="text-emerald-700 mb-2" />
          <h4 className="font-bold text-sm text-stone-900 mb-1">Trip Itineraries</h4>
          <p className="text-xs text-stone-500">Instant personalized 2 to 5-day mountain plans in Hindi & English.</p>
        </div>
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <Shield size={20} className="text-emerald-700 mb-2" />
          <h4 className="font-bold text-sm text-stone-900 mb-1">Mountain Safety</h4>
          <p className="text-xs text-stone-500">Live altitude safety, acclimatization radar, and weather alerts.</p>
        </div>
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
          <MapPin size={20} className="text-emerald-700 mb-2" />
          <h4 className="font-bold text-sm text-stone-900 mb-1">Verified Fleets & Stays</h4>
          <p className="text-xs text-stone-500">Rental bikes and verified homestay recommendations on the go.</p>
        </div>
      </div>

      <ChatWindow isOpen={chatOpen} onClose={() => setChatOpen(false)} initialPrompt={initialQuery} />
    </div>
  );
}
