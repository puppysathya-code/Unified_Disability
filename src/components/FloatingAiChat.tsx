'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useA11y } from '@/context/A11yContext';

interface QuickMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export function FloatingAiChat() {
  const { prefs, speak } = useA11y();
  const isTa = prefs.lang === 'ta';
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<QuickMsg[]>([
    {
      id: 'f_welcome',
      role: 'assistant',
      text: isTa
        ? 'வணக்கம்! மாவட்ட மின்னஞ்சல்கள், நிராமயா, இலவசப் பேருந்து, புகார் விதிகள் பற்றி உடனே கேளுங்கள்.'
        : 'Hi! Ask quickly about district emails, Niramaya, free bus pass, or complaint rules.'
    }
  ]);

  // Hide floating widget on the dedicated full /assistant page
  if (pathname === '/assistant') return null;

  const send = async (qText: string) => {
    const q = qText.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { id: `fu_${Date.now()}`, role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, lang: prefs.lang })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `fa_${Date.now()}`,
          role: 'assistant',
          text: data?.answer || (isTa ? 'பதில் பெற முடியவில்லை.' : 'Could not load answer.')
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `fe_${Date.now()}`, role: 'assistant', text: isTa ? 'இணைப்புப் பிழை.' : 'Connection error.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: '1rem',
        bottom: '1rem',
        zIndex: 900,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '0.6rem'
      }}
    >
      {open && (
        <section
          aria-label={isTa ? 'திறன்துணை AI விரைவு உரையாடல்' : 'Thiranthunai Quick AI Chatbox'}
          style={{
            width: 'min(360px, calc(100vw - 2rem))',
            maxHeight: '70vh',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--surface)',
            border: '2px solid var(--primary)',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 12px 32px rgba(0,0,0,0.28)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 0.9rem',
              background: 'var(--primary)',
              color: '#FFFFFF'
            }}
          >
            <div>
              <strong style={{ fontSize: '0.92rem', display: 'block' }}>
                {isTa ? 'திறன்துணை AI உதவியாளர்' : 'Thiranthunai AI'}
              </strong>
              <Link href="/assistant" onClick={() => setOpen(false)} style={{ color: '#FDE047', fontSize: '0.76rem', textDecoration: 'underline' }}>
                {isTa ? 'முழுப் பக்கத்தில் திற ↗' : 'Open full chatbox ↗'}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isTa ? 'உரையாடலை மூடு' : 'Close chatbox'}
              style={{
                background: 'rgba(255,255,255,0.18)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.4)',
                borderRadius: 8,
                minWidth: 32,
                minHeight: 32,
                cursor: 'pointer',
                fontWeight: 700
              }}
            >
              ×
            </button>
          </div>

          <div
            role="log"
            aria-live="polite"
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '0.75rem',
              display: 'grid',
              gap: '0.55rem',
              maxHeight: 280
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: '0.55rem 0.7rem',
                  borderRadius: 10,
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-wrap',
                  background: m.role === 'user' ? 'var(--primary)' : 'var(--surface-alt)',
                  color: m.role === 'user' ? '#FFFFFF' : 'var(--text)',
                  border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                  justifySelf: m.role === 'user' ? 'end' : 'start',
                  maxWidth: '92%'
                }}
              >
                {m.text}
                {m.role === 'assistant' && (
                  <div style={{ marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => speak(m.text, prefs.lang)}
                      style={{ background: 'none', border: 0, padding: 0, color: 'var(--primary)', fontSize: '0.72rem', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {isTa ? 'ஒலி' : 'Listen'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            style={{
              display: 'flex',
              gap: '0.35rem',
              padding: '0.55rem',
              borderTop: '1px solid var(--border)',
              background: 'var(--surface-alt)'
            }}
          >
            <label htmlFor="floating-ai-input" className="sr-only">{isTa ? 'கேள்வி' : 'Question'}</label>
            <input
              id="floating-ai-input"
              type="text"
              className="form-control"
              style={{ flex: 1, minHeight: 36, fontSize: '0.85rem', padding: '0.35rem 0.55rem' }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTa ? 'கேள்வி கேளுங்கள்…' : 'Ask anything…'}
            />
            <button type="submit" className="btn btn--primary btn--sm" disabled={loading || !input.trim()} style={{ minHeight: 36 }}>
              {loading ? '…' : (isTa ? 'அனுப்பு' : 'Ask')}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={isTa ? 'AI உதவியாளர் உரையாடல் பெட்டியைத் திற' : 'Toggle AI Assistant chatbox'}
        className="btn btn--primary"
        style={{
          borderRadius: 999,
          padding: '0.65rem 1.05rem',
          boxShadow: '0 6px 20px rgba(10, 61, 98, 0.35)',
          border: '2px solid #F5B700',
          fontWeight: 700,
          gap: '0.45rem'
        }}
      >
        <span aria-hidden="true">💬</span>
        <span>{isTa ? 'AI உதவியாளர்' : 'AI Chatbox'}</span>
      </button>
    </div>
  );
}
