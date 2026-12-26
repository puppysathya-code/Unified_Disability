'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useA11y } from '@/context/A11yContext';

export default function EnglishEntryPage() {
  const { updatePref } = useA11y();
  const router = useRouter();

  useEffect(() => {
    updatePref('lang', 'en');
    router.replace('/grievance');
  }, [updatePref, router]);

  return (
    <div className="container" style={{ paddingBlock: '3rem' }}>
      <p className="results-summary">Opening English edition…</p>
    </div>
  );
}
