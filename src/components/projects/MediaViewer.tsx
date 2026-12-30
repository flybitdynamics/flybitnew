'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export type ViewerItem = { kind: 'video' | 'picture'; src: string; label: string; poster?: string };

interface Props {
  items: ViewerItem[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}

/** Full-screen viewer for reels (with sound) and pictures: arrows, swipe, arrow keys and Escape. */
export default function MediaViewer({ items, index, onChange, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const item = items[index];
  const go = (d: number) => onChange((index + d + items.length) % items.length);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab') {
        const all = [...(box.current?.querySelectorAll<HTMLElement>('button, video') ?? [])];
        const edge = e.shiftKey ? all[0] : all[all.length - 1];
        if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const round = 'flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white transition-colors hover:border-gold hover:text-gold';

  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={item.label}
      className="fixed inset-0 z-[700] flex flex-col items-center justify-center bg-black/95 px-4 py-4 font-sans"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        // Dragging along a video's own time bar must not change the slide.
        if (Math.abs(dx) > 60 && (e.target as HTMLElement).tagName !== 'VIDEO') go(dx < 0 ? 1 : -1);
      }}
    >
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className={`absolute right-4 top-4 z-10 ${round}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
      {item.kind === 'video' ? (
        <video key={item.src} src={item.src} poster={item.poster} controls autoPlay playsInline className="aspect-[9/16] h-auto max-h-[calc(100dvh-7.5rem)] max-w-full rounded-[4px] bg-black" />
      ) : (
        // Already a small WebP at its display size.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.src} alt={item.label} className="max-h-[calc(100dvh-7.5rem)] max-w-full rounded-[4px] object-contain" />
      )}
      <div className="mt-4 flex w-full max-w-[560px] items-center justify-between gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous" className={round}>
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <p className="text-center text-[0.88rem] leading-snug text-white/85">{item.label}</p>
        <button type="button" onClick={() => go(1)} aria-label="Next" className={round}>
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>,
    document.body,
  );
}
