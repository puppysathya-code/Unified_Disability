'use client';

import React from 'react';
import { useA11y } from '@/context/A11yContext';
import { LiveOrdersSection } from '@/components/LiveOrdersSection';

export default function OrdersPage() {
  const { t } = useA11y();

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="orders-heading" tabIndex={-1}>{t('ordersTitle')}</h1>
          <p>{t('ordersLead')}</p>
        </div>
      </div>

      <div className="container">
        <LiveOrdersSection />
      </div>
    </>
  );
}
