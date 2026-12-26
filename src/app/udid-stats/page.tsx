'use client';

import React from 'react';
import { useA11y } from '@/context/A11yContext';
import { UdidDashboard } from '@/components/UdidDashboard';
import { UdidAggregatedExplorer } from '@/components/UdidAggregatedExplorer';

export default function UdidStatsPage() {
  const { t } = useA11y();

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="udid-stats-heading" tabIndex={-1}>{t('udidStatsTitle')}</h1>
          <p>{t('udidStatsLead')}</p>
        </div>
      </div>

      <div className="container">
        <UdidAggregatedExplorer />
        <div style={{ marginTop: '2.5rem' }}>
          <UdidDashboard />
        </div>
      </div>
    </>
  );
}
