import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Compass, MessageCircle, RotateCcw, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const suggestions = ['Plan a 3-day trip', 'Where should I go?', 'Places near Rishikesh'];
const base = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export default function TravelChat() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const closeChat = () => { setOpen(false); launcherRef.current?.focus(); };
  const endRef = useRef(null);
  const controller = useRef(null);
  const isCheckout = pathname === '/checkout' || pathname.startsWith('/checkout/');
  const isAccountPage = /^\/(login|partner\/login|admin)(\/|$)/.test(pathname);
  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener('open-travel-chat', openChat);
    return () => { window.removeEventListener('open-travel-chat', openChat); controller.current?.abort(); };
  }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { if (open) endRef.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy, open]);
  useEffect(() => {
    if (!open) return undefined;
    const close = event => { if (event.key === 'Escape') closeChat(); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  async function send(raw) {
    const content = raw.trim();
    if (!content || busy || content.length > 2000) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next); setText(''); setError(''); setBusy(true);
    controller.current = new AbortController();
    const timeout = setTimeout(() => controller.current?.abort(), 30000);
    try {
      const response = await fetch(`${base}/compass/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.slice(-12) }), signal: controller.current.signal });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.success || typeof body.reply !== 'string') throw new Error(body.message || 'The assistant is unavailable right now. Please try again.');
      setMessages(previous => [...previous, { role: 'assistant', content: body.reply }]);
    } catch (err) {
      setError(err.name === 'AbortError' ? 'The request timed out. Please try again.' : err.message || 'Unable to connect. Please try again.');
    } finally { clearTimeout(timeout); setBusy(false); controller.current = null; }
  }
  function reset() { if (busy) return; setMessages([]); setText(''); setError(''); inputRef.current?.focus(); }
  if (isAccountPage) return null;
  return <div className={`travel-chat ${isCheckout ? 'travel-chat-checkout' : ''}`}>
    {open && <section className="chat-panel" role="dialog" aria-label="Uttarakhand travel assistant">
      <div className="chat-header"><div className="chat-header-icon"><Compass size={19} /></div><div className="chat-header-title"><strong>Ask Discovery</strong><span>Your Uttarakhand travel companion</span></div><button onClick={reset} disabled={busy} aria-label="Start a new chat" title="New chat"><RotateCcw size={17} /></button><button onClick={closeChat} aria-label="Close chat"><X size={19} /></button></div>
      <div className="chat-body" aria-live="polite" aria-relevant="additions text">
        <div className="chat-welcome-icon"><Compass size={22} /></div><p className="chat-welcome-title">A little help for the journey.</p><p className="chat-welcome-copy">Ask about places, trip ideas, or planning your time in the mountains.</p>
        {messages.length === 0 && <div className="chat-suggestions">{suggestions.map(s => <button key={s} onClick={() => send(s)} disabled={busy}>{s} <ArrowUp size={14} /></button>)}</div>}
        {messages.map((message, index) => <div key={index} className={`chat-message ${message.role === 'user' ? 'chat-user' : 'chat-assistant'}`}>{message.content}</div>)}
        {busy && <div className="chat-message chat-assistant">Thinking…</div>}
        {error && <p className="chat-error" role="alert">{error}</p>}<div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={event => { event.preventDefault(); send(text); }}><label htmlFor="travel-chat-input" className="sr-only">Your message</label><input id="travel-chat-input" ref={inputRef} value={text} onChange={event => setText(event.target.value)} placeholder="Ask anything about your trip…" maxLength={2000} /><button type="submit" disabled={busy || !text.trim()} aria-label="Send message"><ArrowUp size={18} /></button></form>
      <p className="chat-disclaimer">AI can make mistakes. Check travel details before you go.</p>
    </section>}
    <button ref={launcherRef} className="chat-launcher" onClick={() => open ? closeChat() : setOpen(true)} aria-expanded={open} aria-label={open ? 'Close travel chat' : 'Open travel chat'}>{open ? <X size={20} /> : <MessageCircle size={20} />}<span>{open ? 'Close' : 'Ask Discovery'}</span></button>
  </div>;
}
