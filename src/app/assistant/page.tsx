'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import type { AssistantCitation } from '@/lib/assistantEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: AssistantCitation[];
}

const SAMPLE_PROMPTS = [
  { en: 'Madurai Collector and DDAWO email?', ta: 'மதுரை ஆட்சியர் & DDAWO மின்னஞ்சல்?' },
  { en: 'What are the Niramaya insurance fees?', ta: 'நிராமயா காப்பீட்டுக் கட்டணம் என்ன?' },
  { en: 'Free bus travel G.O. 18 details', ta: 'இலவசப் பேருந்து அரசாணை 18 விவரம்' },
  { en: 'Who receives a Section 92 abuse complaint?', ta: 'பிரிவு 92 வன்முறைப் புகார் யாருக்குச் செல்லும்?' },
  { en: 'Reader’s allowance 2× and AI devices subsidy', ta: 'வாசிப்பாளர் உதவி 2× & AI உபகரண மானியம்' },
  { en: 'How to file an RTI in Tamil Nadu?', ta: 'RTI விண்ணப்பிப்பது எப்படி?' }
];

export default function AssistantPage() {
  const { prefs, speak, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: isTa
        ? 'வணக்கம்! நான் திறன்துணை தமிழ்நாடு சரிபார்க்கப்பட்ட AI உதவியாளர். 38 மாவட்ட மின்னஞ்சல்கள், நலத்திட்டங்கள், நிராமயா காப்பீடு, 2026 அரசாணைகள், RTI மற்றும் RPwD சட்டப் புகார்கள் குறித்துக் கேளுங்கள். (உங்கள் தகவல் எந்த வெளிப்புற AI சேவையகத்திற்கும் அனுப்பப்படாது.)'
        : 'Welcome! I am the Thiranthunai Tamil Nadu Verified-Knowledge Assistant. Ask about all 38 district emails, welfare schemes, Niramaya insurance, 2026 G.O.s, RTI, or complaint routing. (Powered locally from verified portal data — zero data leaves this server.)'
    }
  ]);

  const ask = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;
    const userMsg: ChatMessage = { id: `u_${Date.now()}`, role: 'user', text: q };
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
        text: data?.answer || (isTa ? 'பதில் பெற முடியவில்லை.' : 'Could not retrieve answer.'),
        citations: Array.isArray(data?.citations) ? data.citations : []
      };
      setMessages((prev) => [...prev, reply]);
      announce(isTa ? 'பதில் பெறப்பட்டது.' : 'Verified answer ready.');
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: isTa ? 'இணைப்புப் பிழை. மீண்டும் முயற்சிக்கவும்.' : 'Connection error. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="assistant-heading" tabIndex={-1}>
            {isTa ? 'திறன்துணை AI உதவியாளர் (சரிபார்க்கப்பட்ட அறிவுத்தளம்)' : 'Thiranthunai AI Assistant (Verified Knowledge Base)'}
          </h1>
          <p>
            {isTa
              ? 'அனைத்துப் பதில்களும் தளத்தின் சரிபார்க்கப்பட்ட சட்டங்கள், நலத்திட்டங்கள், 2026 அரசாணைகள் & 38 மாவட்டத் தரவுகளிலிருந்து ஆதார இணைப்புகளுடன் வழங்கப்படுகின்றன.'
              : 'Every answer is grounded strictly in verified Tamil Nadu disability laws, schemes, 2026 G.O.s, and 38-district records — with direct source citations and complete privacy.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem', maxWidth: 920 }}>
        <div style={{ marginBottom: '1rem' }}>
          <strong style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.9rem' }}>
            {isTa ? 'விரைவு கேள்விகள்:' : 'Quick Verified Prompts:'}
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {SAMPLE_PROMPTS.map((p) => (
              <button
                key={p.en}
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => ask(isTa ? p.ta : p.en)}
              >
                {isTa ? p.ta : p.en}
              </button>
            ))}
          </div>
        </div>

        <div className="card" role="log" aria-live="polite" style={{ display: 'grid', gap: '0.9rem', marginBottom: '1rem' }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                padding: '0.9rem 1rem',
                borderRadius: 10,
                background: m.role === 'user' ? 'var(--primary)' : 'var(--surface-alt)',
                color: m.role === 'user' ? '#FFFFFF' : 'var(--text)',
                border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                justifySelf: m.role === 'user' ? 'end' : 'start',
                maxWidth: '92%'
              }}
            >
              <strong style={{ fontSize: '0.78rem', opacity: 0.85, display: 'block', marginBottom: '0.3rem' }}>
                {m.role === 'user' ? (isTa ? 'நீங்கள்' : 'You') : (isTa ? 'திறன்துணை உதவியாளர் (சரிபார்க்கப்பட்ட தரவு)' : 'Thiranthunai Assistant (Verified KB)')}
              </strong>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.55 }}>{m.text}</p>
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
                <div style={{ marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ minHeight: 26, fontSize: '0.75rem', padding: '0.1rem 0.45rem' }}
                    onClick={() => speak(m.text, prefs.lang)}
                  >
                    {isTa ? 'ஒலியில் கேட்க' : 'Listen'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}
        >
          <label htmlFor="ai-input" className="sr-only">{isTa ? 'உங்கள் கேள்வி' : 'Your question'}</label>
          <input
            id="ai-input"
            type="text"
            className="form-control"
            style={{ flex: 1, minWidth: 240 }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isTa ? 'தமிழ் அல்லது ஆங்கிலத்தில் கேள்வி கேளுங்கள்…' : 'Ask in Tamil or English…'}
          />
          <button type="submit" className="btn btn--primary" disabled={loading || !input.trim()}>
            {loading ? (isTa ? 'தேடுகிறது…' : 'Checking…') : (isTa ? 'கேளுங்கள்' : 'Ask')}
          </button>
        </form>
      </div>
    </>
  );
}
