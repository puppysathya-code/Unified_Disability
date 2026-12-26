'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { OPPORTUNITY_ITEMS, OpportunityHubId } from '@/data/opportunities';

export default function OpportunitiesPage() {
  const { prefs, bi } = useA11y();
  const isTa = prefs.lang === 'ta';
  const [hub, setHub] = useState<'all' | OpportunityHubId>('all');

  const items = hub === 'all' ? OPPORTUNITY_ITEMS : OPPORTUNITY_ITEMS.filter((i) => i.hub === hub);

  const tabs: { id: 'all' | OpportunityHubId; en: string; ta: string }[] = [
    { id: 'all', en: 'All Hubs (10)', ta: 'அனைத்தும் (10)' },
    { id: 'education', en: 'Education & Scholarships', ta: 'கல்வி & உதவித்தொகை' },
    { id: 'employment', en: 'Employment & Loans', ta: 'வேலைவாய்ப்பு & கடன்' },
    { id: 'devices', en: 'Assistive Devices & Mobility', ta: 'உதவி உபகரணங்கள் & பயணம்' }
  ];

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="opp-heading" tabIndex={-1}>
            {isTa ? 'கல்வி, வேலைவாய்ப்பு & உதவி உபகரண மையங்கள்' : 'Education, Employment & Assistive Devices Hubs'}
          </h1>
          <p>
            {isTa
              ? 'மாற்றுத்திறனாளிகளுக்கான 2026 சிறப்புத் திட்டங்கள், கல்வி மானியங்கள், 4% இடஒதுக்கீடு, சுயதொழில் கடன் மற்றும் AI உதவி உபகரணத் தகவல்கள்.'
              : 'Dedicated opportunity hubs uniting Tamil Nadu’s 2026 education reforms, job/promotion protections, self-employment subsidies, and assistive technology schemes.'}
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBlock: '1.25rem 3rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }} role="tablist" aria-label={isTa ? 'வாய்ப்பு மையங்கள்' : 'Opportunity hubs'}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={hub === item.id}
              className={`btn btn--sm ${hub === item.id ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => setHub(item.id)}
            >
              {bi(item.en, item.ta)}
            </button>
          ))}
        </div>

        <div className="grid grid--2">
          {items.map((item) => (
            <article key={item.id} className="card card--interactive">
              <div className="card__meta" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span className="badge">{bi(item.badgeEn, item.badgeTa)}</span>
                <span className="badge" lang="en">{item.reference}</span>
              </div>
              <h2 className="card__title">{bi(item.titleEn, item.titleTa)}</h2>
              <div className="card__body"><p>{bi(item.descriptionEn, item.descriptionTa)}</p></div>
              <div className="card__actions">
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                  {bi(item.linkLabelEn, item.linkLabelTa)} ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/schemes" className="btn btn--secondary btn--sm">{isTa ? 'அனைத்து நலத்திட்டங்கள்' : 'Open Schemes & Finder'}</Link>
          <Link href="/niramaya" className="btn btn--ghost btn--sm">{isTa ? 'நிராமயா மருத்துவக் காப்பீடு' : 'Niramaya Health Insurance'}</Link>
          <Link href="/districts" className="btn btn--ghost btn--sm">{isTa ? 'உங்கள் மாவட்ட DDAWO' : 'Find Your DDAWO'}</Link>
        </div>
      </div>
    </>
  );
}
