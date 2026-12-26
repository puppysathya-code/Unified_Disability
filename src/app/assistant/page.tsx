'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import type { AssistantCitation } from '@/lib/assistantEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
  citations?: AssistantCitation[];
  suggestions?: { en: string; ta: string }[];
}

const CHAT_STORAGE_KEY = 'thiranthunai_chat_history_v1';

const TOPIC_CARDS = [
  { en: 'Madurai Collector, DDAWO & SP email', ta: 'மதுரை ஆட்சியர், DDAWO & SP மின்னஞ்சல்?', labelEn: 'District Emails', labelTa: 'மாவட்ட மின்னஞ்சல்' },
  { en: 'Updated complaint form & routing rules', ta: 'புதிய புகார் படிவ விதிகள் என்ன?', labelEn: 'Complaint Routing', labelTa: 'புகார் வழிமுறை' },
  { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?', labelEn: 'Niramaya Fees', labelTa: 'நிராமயா காப்பீடு' },
  { en: 'Free bus travel G.O. 18 details', ta: 'இலவசப் பேருந்து அரசாணை 18 விவரம்', labelEn: 'Free Bus G.O. 18', labelTa: 'இலவசப் பேருந்து' },
  { en: 'UDID statistics for Tamil Nadu', ta: 'தமிழ்நாடு UDID புள்ளிவிவரம்', labelEn: 'UDID Stats', labelTa: 'UDID புள்ளிவிவரம்' },
  { en: 'Reader’s allowance 2× and AI devices subsidy', ta: 'வாசிப்பாளர் உதவி 2× & AI உபகரண மானியம்', labelEn: '2026 G.O. Highlights', labelTa: '2026 அரசாணைகள்' },
  { en: 'How to file an RTI in Tamil Nadu?', ta: 'RTI விண்ணப்பிப்பது எப்படி?', labelEn: 'RTI Guide', labelTa: 'RTI வழிகாட்டி' },
  { en: 'State emergency & helpline numbers', ta: 'மாநில அவசர உதவி எண்கள்', labelEn: 'Helplines', labelTa: 'உதவி எண்கள்' }
];

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AssistantPage() {
  const { prefs, speak, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const makeWelcome = (): ChatMessage => ({
    id: 'welcome',
    role: 'assistant',
    time: nowLabel(),
    text: isTa
      ? 'வணக்கம்! நான் திறன்துணை தமிழ்நாடு புதுப்பிக்கப்பட்ட AI உதவியாளர்.\n38 மாவட்ட ஆட்சியர்/DDAWO/SP மின்னஞ்சல்கள், நலத்திட்டங்கள், நிராமயா காப்பீடு, 2026 அரசாணைகள், UDID புள்ளிவிவரம், RTI மற்றும் புதிய புகார் பதிவு விதிகள் குறித்து தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள்.'
      : 'Welcome to the updated Thiranthunai Tamil Nadu AI Chatbox!\nAsk in Tamil or English about all 38 district Collector/DDAWO/SP emails, welfare schemes, Niramaya fees, 2026 G.O.s, UDID statistics, RTI, Supreme Court judgments, or the updated complaint form rules.',
    suggestions: [
      { en: 'Chennai Collector, DDAWO & COP emails', ta: 'சென்னை ஆட்சியர், DDAWO & COP மின்னஞ்சல்?' },
      { en: 'Updated complaint form & routing rules', ta: 'புதிய புகார் படிவ விதிகள் என்ன?' },
      { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?' }
    ]
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    try {
      const saved = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        setMessages(saved);
        return;
      }
    } catch {
      // ignore storage errors
    }
    setMessages([makeWelcome()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage errors
    }
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const ask = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;
    const userMsg: ChatMessage = { id: `u_${Date.now()}`, role: 'user', text: q, time: nowLabel() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, lang: prefs.lang })
      });
      const data = await res.json();
      const reply: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        time: nowLabel(),
        text: data?.answer || (isTa ? 'பதில் பெற முடியவில்லை.' : 'Could not retrieve answer.'),
        citations: Array.isArray(data?.citations) ? data.citations : [],
        suggestions: Array.isArray(data?.suggestions) ? data.suggestions : []
      };
      setMessages((prev) => [...prev, reply]);
      announce(isTa ? 'சரிபார்க்கப்பட்ட பதில் தயாரானது.' : 'Verified answer ready.');
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          time: nowLabel(),
          text: isTa ? 'இணைப்புப் பிழை. மீண்டும் முயற்சிக்கவும்.' : 'Connection error. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) return;
    try {
      const rec = new SR();
      rec.lang = isTa ? 'ta-IN' : 'en-IN';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput(transcript);
          announce(isTa ? `கேட்ட உரை: ${transcript}` : `Captured voice input: ${transcript}`);
        }
      };
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const copyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      announce(isTa ? 'பதில் நகலெடுக்கப்பட்டது.' : 'Answer copied.');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      announce(isTa ? 'நகலெடுக்க முடியவில்லை.' : 'Copy failed.');
    }
  };

  const clearChat = () => {
    const fresh = [makeWelcome()];
    setMessages(fresh);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
    announce(isTa ? 'உரையாடல் அழிக்கப்பட்டது.' : 'Chat history cleared.');
  };

  const exportChat = () => {
    const content = messages
      .map((m) => `[${m.time}] ${m.role === 'user' ? 'User' : 'Thiranthunai AI'}:\n${m.text}`)
      .join('\n\n---\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Thiranthunai-AI-Chat.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="assistant-heading" tabIndex={-1}>
            {isTa ? 'திறன்துணை AI உரையாடல் உதவியாளர்' : 'Thiranthunai Updated AI Chatbox'}
          </h1>
          <p>
            {isTa
              ? 'குரல் உள்ளீடு, ஒலி வாசிப்பு, உரையாடல் சேமிப்பு மற்றும் ஆதார இணைப்புகளுடன் கூடிய தமிழ்/ஆங்கில சரிபார்க்கப்பட்ட உதவியாளர்.'
              : 'Upgraded bilingual chatbox with voice input, read-aloud, saved history, follow-up suggestions, copy & export — powered privately by verified portal data.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem', maxWidth: 960 }}>
        {/* Quick Topic Cards */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
          {TOPIC_CARDS.map((p) => (
            <button
              key={p.labelEn}
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => ask(isTa ? p.ta : p.en)}
            >
              {isTa ? p.labelTa : p.labelEn}
            </button>
          ))}
        </div>

        {/* Chat Container */}
        <div
          className="card"
          style={{
            padding: 0,
            overflow: 'hidden',
            border: '2px solid var(--border)'
          }}
        >
          {/* Chat Header Toolbar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.85rem 1.15rem',
              background: 'var(--primary)',
              color: '#FFFFFF'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#4ADE80',
                  display: 'inline-block'
                }}
              />
              <div>
                <strong style={{ display: 'block', fontSize: '0.98rem' }}>
                  {isTa ? 'திறன்துணை சரிபார்க்கப்பட்ட AI' : 'Thiranthunai Verified AI'}
                </strong>
                <span style={{ fontSize: '0.78rem', opacity: 0.88 }}>
                  {isTa ? 'தனியுரிமை பாதுகாப்பு • 38 மாவட்டங்கள் • 2026 அரசாணைகள்' : 'Private local KB • 38 Districts • 2026 G.O.s'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--sm"
                style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.35)', minHeight: 30, fontSize: '0.78rem' }}
                onClick={exportChat}
              >
                {isTa ? 'சேமி (.txt)' : 'Export .txt'}
              </button>
              <button
                type="button"
                className="btn btn--sm"
                style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.35)', minHeight: 30, fontSize: '0.78rem' }}
                onClick={clearChat}
              >
                {isTa ? 'அழி' : 'Clear'}
              </button>
            </div>
          </div>

          {/* Scrollable Message Log */}
          <div
            role="log"
            aria-live="polite"
            style={{
              display: 'grid',
              gap: '0.9rem',
              padding: '1.15rem',
              maxHeight: '58vh',
              overflowY: 'auto',
              background: 'var(--surface)'
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: 12,
                  background: m.role === 'user' ? 'var(--primary)' : 'var(--surface-alt)',
                  color: m.role === 'user' ? '#FFFFFF' : 'var(--text)',
                  border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                  justifySelf: m.role === 'user' ? 'end' : 'start',
                  maxWidth: '90%'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.3rem', fontSize: '0.76rem', opacity: 0.85 }}>
                  <strong>{m.role === 'user' ? (isTa ? 'நீங்கள்' : 'You') : (isTa ? 'திறன்துணை AI' : 'Thiranthunai AI')}</strong>
                  <span lang="en">{m.time}</span>
                </div>
                <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.58 }}>{m.text}</p>

                {m.citations && m.citations.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.65rem' }}>
                    {m.citations.map((c) =>
                      c.external ? (
                        <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm" style={{ minHeight: 28, fontSize: '0.78rem' }}>
                          {c.label} ↗
                        </a>
                      ) : (
                        <Link key={c.href} href={c.href} className="btn btn--secondary btn--sm" style={{ minHeight: 28, fontSize: '0.78rem' }}>
                          {c.label}
                        </Link>
                      )
                    )}
                  </div>
                )}

                {m.role === 'assistant' && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.55rem' }}>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ minHeight: 26, fontSize: '0.75rem', padding: '0.1rem 0.5rem' }}
                      onClick={() => speak(m.text, prefs.lang)}
                    >
                      {isTa ? 'ஒலியில் கேட்க' : 'Listen'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ minHeight: 26, fontSize: '0.75rem', padding: '0.1rem 0.5rem' }}
                      onClick={() => copyMessage(m.id, m.text)}
                    >
                      {copiedId === m.id ? (isTa ? 'நகலானது!' : 'Copied!') : (isTa ? 'நகலெடு' : 'Copy')}
                    </button>
                  </div>
                )}

                {m.role === 'assistant' && m.suggestions && m.suggestions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                    {m.suggestions.map((s) => (
                      <button
                        key={s.en}
                        type="button"
                        className="btn btn--ghost btn--sm"
                        style={{ minHeight: 26, fontSize: '0.76rem', padding: '0.1rem 0.55rem' }}
                        onClick={() => ask(isTa ? s.ta : s.en)}
                      >
                        ↳ {isTa ? s.ta : s.en}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ padding: '0.65rem 1rem', borderRadius: 10, background: 'var(--surface-alt)', border: '1px solid var(--border)', justifySelf: 'start', fontSize: '0.88rem' }}>
                {isTa ? 'சரிபார்க்கப்பட்ட தரவுத்தளத்தில் தேடுகிறது…' : 'Checking verified knowledge base…'}
              </div>
            )}
            <div ref={logEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            style={{
              display: 'flex',
              gap: '0.5rem',
              flexWrap: 'wrap',
              padding: '0.9rem 1.15rem',
              background: 'var(--surface-alt)',
              borderTop: '1px solid var(--border)'
            }}
          >
            <label htmlFor="ai-input" className="sr-only">{isTa ? 'உங்கள் கேள்வி' : 'Your question'}</label>
            <input
              id="ai-input"
              type="text"
              className="form-control"
              style={{ flex: 1, minWidth: 200 }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTa ? 'தமிழ் அல்லது ஆங்கிலத்தில் கேள்வி கேளுங்கள்…' : 'Ask in Tamil or English…'}
            />
            {speechSupported && (
              <button
                type="button"
                className={`btn ${listening ? 'btn--emergency' : 'btn--secondary'}`}
                onClick={toggleVoiceInput}
                aria-label={isTa ? 'குரல் உள்ளீடு' : 'Voice input'}
              >
                {listening ? (isTa ? 'கேட்கிறது…' : 'Listening…') : (isTa ? 'குரல்' : 'Voice')}
              </button>
            )}
            <button type="submit" className="btn btn--primary" disabled={loading || !input.trim()}>
              {loading ? '…' : (isTa ? 'அனுப்பு' : 'Send')}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
