import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import ChatWindow from '../../chat/ChatWindow';

export default function FloatingChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const { t } = useLanguage();

  const hiddenRoutes = ['/login', '/register', '/admin', '/partner'];
  if (hiddenRoutes.some((route) => pathname.startsWith(route))) {
    return null;
  }

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0f3d2e] hover:bg-[#144c3a] text-white font-semibold text-xs tracking-tight shadow-lg shadow-[#0f3d2e]/25 border border-white/10 transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            title={t('nav_copilot') || 'AI Chat'}
          >
            <MessageSquare size={15} className="text-emerald-300 shrink-0" />
            <span className="whitespace-nowrap">{t('nav_copilot') || 'AI Chat'}</span>
          </button>
        </div>
      )}
      <ChatWindow isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
