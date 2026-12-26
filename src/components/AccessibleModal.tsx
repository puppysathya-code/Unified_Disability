'use client';

import React, { useEffect, useRef } from 'react';
import { useA11y } from '@/context/A11yContext';

interface AccessibleModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function AccessibleModal({ open, title, onClose, children }: AccessibleModalProps) {
  const { t, isSpeaking, stopSpeech, toggleReadElement } = useA11y();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeBtnRef.current?.focus(), 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stopSpeech();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      stopSpeech();
      lastFocusedRef.current?.focus?.();
    };
  }, [open, onClose, stopSpeech]);

  if (!open) return null;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="accessible-modal-title">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__dialog" role="document" ref={dialogRef}>
        <div className="modal__header">
          <h2 id="accessible-modal-title" className="modal__title">{title}</h2>
          <div className="modal__header-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => toggleReadElement(dialogRef.current)}
            >
              <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>{isSpeaking ? t('stopReading') : t('readAloud')}</span>
            </button>
            <button ref={closeBtnRef} type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
              {t('close')}
            </button>
          </div>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
