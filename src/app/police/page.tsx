'use client';

import React, { Suspense } from 'react';
import { useA11y } from '@/context/A11yContext';
import { PoliceDirectory } from '@/components/PoliceDirectory';

export default function PolicePage() {
  const { t } = useA11y();

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="police-heading" tabIndex={-1}>{t('policeTitle')}</h1>
          <p>{t('policeLead')}</p>
        </div>
      </div>

      <div className="container">
        <Suspense fallback={<p className="results-summary">Loading police directory…</p>}>
          <PoliceDirectory />
        </Suspense>
      </div>
    </>
  );
}
