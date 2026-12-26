'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { CONTENT_REGISTRY, getEffectiveStatus } from '@/lib/contentRegistry';
import { VERIFIED_DPO_NGO_LISTINGS } from '@/data/dpoDirectory';
import { SCHEMES } from '@/data/schemes';
import { SNAPSHOT_2026_ORDERS } from '@/data/orders';
import type { AdminSubmission } from '@/app/api/admin/submissions/route';

const SUBMISSION_STORAGE_KEY = 'thiranthunai_admin_submissions_v1';

export default function AdminDashboardPage() {
  const { prefs, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [tab, setTab] = useState<'approvals' | 'registry'>('approvals');
  const [queue, setQueue] = useState<AdminSubmission[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | AdminSubmission['status']>('all');
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const init = async () => {
      let localItems: AdminSubmission[] = [];
      try {
        localItems = JSON.parse(localStorage.getItem(SUBMISSION_STORAGE_KEY) || '[]');
      } catch {
        localItems = [];
      }
      let seedItems: AdminSubmission[] = [];
      try {
        const res = await fetch('/api/admin/submissions', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          seedItems = Array.isArray(data?.seedQueue) ? data.seedQueue : [];
        }
      } catch {
        seedItems = [];
      }
      if (!active) return;
      const seen = new Set(localItems.map((x) => x.id));
      const merged = [...localItems, ...seedItems.filter((s) => !seen.has(s.id))];
      setQueue(merged);
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const updateDecision = (id: string, nextStatus: AdminSubmission['status']) => {
    const reviewerNote = (notes[id] || '').trim();
    setQueue((prev) => {
      const updated = prev.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, reviewerNote, reviewedAt: new Date().toISOString() }
          : item
      );
      try {
        localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    announce(isTa ? `நிலை புதுப்பிக்கப்பட்டது: ${nextStatus}` : `Submission updated to ${nextStatus}`);
  };

  const pendingCount = queue.filter((q) => q.status === 'pending_review').length;
  const approvedCount = queue.filter((q) => q.status === 'approved').length;
  const visibleQueue = statusFilter === 'all' ? queue : queue.filter((q) => q.status === statusFilter);

  const registrySummary = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return {
      total: CONTENT_REGISTRY.length,
      verified: CONTENT_REGISTRY.filter((r) => getEffectiveStatus(r, todayIso) === 'verified').length,
      reviewDue: CONTENT_REGISTRY.filter((r) => getEffectiveStatus(r, todayIso) === 'review_due').length
    };
  }, []);

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="admin-heading" tabIndex={-1}>
            {isTa ? 'நிர்வாகக் கட்டுப்பாட்டுப் பலகை & ஒப்புதல் பணிப்பாய்வு' : 'Admin Dashboard & Approval Workflow'}
          </h1>
          <p>
            {isTa
              ? 'DPO/NGO பதிவுகள், நலத்திட்டப் புதுப்பிப்புகள், சட்ட ஆவணங்கள் மற்றும் 16-புல தகவல் பதிவேட்டை நிர்வகிக்கவும்.'
              : 'Review and approve DPO/NGO submissions, scheme updates, legal library updates, and manage the 16-field Content Governance Registry.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem' }}>
        <div className="callout callout--warning" role="note" style={{ marginBottom: '1.25rem' }}>
          <strong>{isTa ? 'பாதுகாப்புக் குறிப்பு (Production Note):' : 'Security Governance Notice:'}</strong>{' '}
          {isTa
            ? 'இது உள்ளூர் / முன்னோட்ட ஒப்புதல் பணிப்பாய்வு ஆகும் (உங்கள் உலாவியின் localStorage-இல் சேமிக்கப்படுகிறது). பொது இணையத்தில் எழுதும் அணுகலைத் திறக்கும் முன் SSO / NextAuth / Supabase RLS அங்கீகாரத்தை இணைக்கவும்.'
            : 'Approval actions are currently persisted in local browser storage as a safe preview workflow. Before enabling public write access in production, gate /admin and /api/admin/* behind role-based authentication (e.g., NextAuth / Supabase Auth + RLS).'}
        </div>

        {/* KPI Cards */}
        <div className="grid grid--4" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <span className="field-hint">{isTa ? 'நிலுவை ஒப்புதல்கள்' : 'Pending Approvals'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--accent)' }}>{pendingCount}</p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'ஒப்புதல் அளிக்கப்பட்டவை' : 'Approved in Queue'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--success)' }}>{approvedCount}</p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'சரிபார்க்கப்பட்ட பதிவுகள்' : 'Verified Registry'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--primary)' }}>{registrySummary.verified} / {registrySummary.total}</p>
          </div>
          <div className="card">
            <span className="field-hint">{isTa ? 'நிறுவனங்கள் & அரசாணைகள்' : 'Apex Bodies / G.O.s'}</span>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0.25rem 0 0', color: 'var(--primary)' }}>
              {VERIFIED_DPO_NGO_LISTINGS.length} / {SNAPSHOT_2026_ORDERS.length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }} role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'approvals'} className={`btn btn--sm ${tab === 'approvals' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setTab('approvals')}>
            {isTa ? `ஒப்புதல் வரிசை (${queue.length})` : `Approval Queue (${queue.length})`}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'registry'} className={`btn btn--sm ${tab === 'registry' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setTab('registry')}>
            {isTa ? `16-புல பதிவேடு (${registrySummary.total})` : `Content Registry (${registrySummary.total})`}
          </button>
        </div>

        {tab === 'approvals' && (
          <section aria-label={isTa ? 'ஒப்புதல் வரிசை' : 'Approval queue'}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {(['all', 'pending_review', 'approved', 'needs_revision', 'rejected'] as const).map((st) => (
                <button key={st} type="button" className={`btn btn--sm ${statusFilter === st ? 'btn--secondary' : 'btn--ghost'}`} onClick={() => setStatusFilter(st)}>
                  {st}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {visibleQueue.length === 0 ? (
                <div className="callout callout--success">{isTa ? 'இந்த நிலையில் பதிவுகள் இல்லை.' : 'No submissions in this status.'}</div>
              ) : (
                visibleQueue.map((item) => (
                  <article key={item.id} className="card">
                    <div className="card__meta" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className="badge">{item.submissionType}</span>
                      <span className="badge">{item.district}</span>
                      <span className="badge" style={item.status === 'approved' ? { background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success)' } : item.status === 'rejected' ? { background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger)' } : { background: 'var(--accent-bg)', color: 'var(--text)', border: '1px solid var(--accent)' }}>
                        {item.status}
                      </span>
                    </div>
                    <h2 className="card__title">{item.title}</h2>
                    <div className="card__body">
                      <p>{item.description}</p>
                      <p className="field-hint">
                        <strong>{isTa ? 'ஆவண ஆதாரம்:' : 'Source Document:'}</strong> {item.sourceDocument}
                        {item.officialUrl && (
                          <>
                            {' • '}
                            <a href={item.officialUrl} target="_blank" rel="noopener noreferrer">{isTa ? 'மூல இணைப்பு ↗' : 'Source URL ↗'}</a>
                          </>
                        )}
                      </p>
                      {item.reviewerNote && (
                        <p className="field-hint"><strong>{isTa ? 'மதிப்பாய்வு குறிப்பு:' : 'Reviewer Note:'}</strong> {item.reviewerNote}</p>
                      )}
                    </div>
                    <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.75rem' }}>
                      <label htmlFor={`note-${item.id}`} className="sr-only">{isTa ? 'மதிப்பாய்வு குறிப்பு' : 'Reviewer note'}</label>
                      <input
                        id={`note-${item.id}`}
                        type="text"
                        className="form-control"
                        placeholder={isTa ? 'மதிப்பாய்வு குறிப்பு (விருப்பத்தேர்வு)…' : 'Add reviewer note (optional)…'}
                        value={notes[item.id] ?? item.reviewerNote ?? ''}
                        onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        <button type="button" className="btn btn--primary btn--sm" onClick={() => updateDecision(item.id, 'approved')}>
                          {isTa ? '✓ ஒப்புதல் அளி' : '✓ Approve'}
                        </button>
                        <button type="button" className="btn btn--secondary btn--sm" onClick={() => updateDecision(item.id, 'needs_revision')}>
                          {isTa ? 'திருத்தம் கோரு' : 'Needs Revision'}
                        </button>
                        <button type="button" className="btn btn--emergency btn--sm" onClick={() => updateDecision(item.id, 'rejected')}>
                          {isTa ? 'நிராகரி' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}

        {tab === 'registry' && (
          <section className="card" aria-label={isTa ? 'தகவல் பதிவேடு சுருக்கம்' : 'Content registry management'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <h2 className="card__title" style={{ margin: 0 }}>{isTa ? '16-புல சரிபார்க்கப்பட்ட பதிவேடு' : '16-Field Content Governance Registry'}</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <a href="/api/content?format=csv" className="btn btn--secondary btn--sm">{isTa ? 'CSV பதிவிறக்கு' : 'Export CSV'}</a>
                <Link href="/content-registry" className="btn btn--primary btn--sm">{isTa ? 'முழுப் பதிவேடு திற' : 'Open Full Registry'}</Link>
              </div>
            </div>
            <p className="field-hint">
              {SCHEMES.length} schemes • {SNAPSHOT_2026_ORDERS.length} 2026 G.O.s • Review due: {registrySummary.reviewDue}
            </p>
            <div className="table-wrap" style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Verified</th>
                    <th>Review Due</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {CONTENT_REGISTRY.slice(0, 15).map((r) => (
                    <tr key={r.id}>
                      <td><code lang="en">{r.id}</code></td>
                      <td>{isTa ? r.title_ta : r.title_en}</td>
                      <td>{r.category}</td>
                      <td lang="en">{r.verified_date}</td>
                      <td lang="en">{r.review_due_date}</td>
                      <td><span className="badge">{getEffectiveStatus(r)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
