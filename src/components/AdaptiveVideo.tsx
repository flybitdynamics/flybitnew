'use client';

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

/**
 * A video that picks High / Medium / Low quality by itself and changes it while playing.
 *
 * Show reels live on the media server as stories-web/<name>.mp4 (1080p, "High"), with lower copies
 * at stories-web/720/<name>.mp4 ("Medium") and stories-web/480/<name>.mp4 ("Low").
 *  - Start: from the connection the browser reports (Save-Data, 2G/3G, measured speed); Medium when unknown.
 *  - Down: when playback stalls (twice within 15 s, or one stall longer than 2.5 s), one step lower.
 *  - Up: when plenty is buffered ahead at the current quality, one step higher (at most every 10 s).
 *  - Switching keeps the position and the play/pause state. If a lower copy is missing, it falls back to High.
 * Videos outside stories-web play as a plain video.
 */

export const ADAPTIVE_COPIES_UPLOADED = false;

type Level = 0 | 1 | 2; // 0 = Low (480p), 1 = Medium (720p), 2 = High (1080p)
const LABELS = ['Low', 'Medium', 'High'] as const;

function variantsFor(src: string): string[] | null {
  const m = src.match(/^(.*\/stories-web\/)([^/]+\.mp4)$/i);
  if (!m || !ADAPTIVE_COPIES_UPLOADED) return null;
  return [`${m[1]}480/${m[2]}`, `${m[1]}720/${m[2]}`, src];
}

type NetInfo = { saveData?: boolean; effectiveType?: string; downlink?: number };

function startLevel(): Level {
  if (typeof navigator === 'undefined') return 1;
  const c = (navigator as unknown as { connection?: NetInfo }).connection;
  if (!c) return 1;
  if (c.saveData) return 0;
  if (c.effectiveType && /(^|-)(2g|3g)$/.test(c.effectiveType)) return 0;
  // Chrome's speed figure is a rough estimate (often low on a first visit), so a 4G connection starts at
  // Medium at least, and only a clearly fast one starts at High. The player steps up within seconds if it can.
  if (typeof c.downlink === 'number' && c.downlink >= 6) return 2;
  if (typeof c.downlink === 'number' && c.downlink > 0 && c.downlink < 1 && c.effectiveType !== '4g') return 0;
  return 1;
}

type Props = Omit<React.VideoHTMLAttributes<HTMLVideoElement>, 'src'> & {
  src: string;
  /** Show a small quality label in the corner (off: quality is chosen automatically, nothing for the visitor to pick). */
  showQuality?: boolean;
};

const AdaptiveVideo = forwardRef<HTMLVideoElement, Props>(function AdaptiveVideo(
  { src, showQuality = false, className, ...rest },
  ref,
) {
  const variants = useMemo(() => variantsFor(src), [src]);
  const videoRef = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement);

  const [level, setLevel] = useState<Level>(2);
  // With copies, wait until the starting quality is chosen so the browser does not fetch High first.
  const [chosen, setChosen] = useState(false);
  const levelRef = useRef<Level>(2);
  const resume = useRef<{ time: number; play: boolean } | null>(null);
  const stalls = useRef<number[]>([]);
  const stallStart = useRef<number | null>(null);
  const lastSwitch = useRef(0);
  const failed = useRef<Set<number>>(new Set());

  // Choose the starting quality on the visitor's device (after mount, so server and browser HTML match).
  useEffect(() => {
    if (!variants) return;
    const l = startLevel();
    levelRef.current = l;
    setLevel(l);
    setChosen(true);
    lastSwitch.current = Date.now();
    stalls.current = [];
    failed.current = new Set();
  }, [variants]);

  const switchTo = useCallback((next: Level) => {
    const v = videoRef.current;
    if (!variants || !v || next === levelRef.current) return;
    if (failed.current.has(next) && next !== 2) return;
    resume.current = { time: v.currentTime || 0, play: !v.paused };
    levelRef.current = next;
    lastSwitch.current = Date.now();
    stalls.current = [];
    stallStart.current = null;
    setLevel(next);
  }, [variants]);

  // After a quality change, continue from the same moment.
  const onLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    const r = resume.current;
    if (r) {
      resume.current = null;
      try { v.currentTime = Math.min(r.time, Math.max(0, (v.duration || r.time) - 0.2)); } catch { /* ignore */ }
      if (r.play) v.play().catch(() => {});
    }
    rest.onLoadedMetadata?.(e);
  };

  const onWaiting = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (variants && v.currentTime > 0.5 && !v.seeking) {
      const now = Date.now();
      stallStart.current = now;
      stalls.current = [...stalls.current.filter((t) => now - t < 15000), now];
      if (stalls.current.length >= 2 && levelRef.current > 0) switchTo((levelRef.current - 1) as Level);
    }
    rest.onWaiting?.(e);
  };

  const onPlaying = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    stallStart.current = null;
    rest.onPlaying?.(e);
  };

  const onError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    // A lower copy that is not there yet: remember it and play High instead.
    if (variants && levelRef.current !== 2) {
      failed.current.add(levelRef.current);
      resume.current = { time: e.currentTarget.currentTime || 0, play: true };
      levelRef.current = 2;
      setLevel(2);
      return;
    }
    rest.onError?.(e);
  };

  // A long single stall steps down; a healthy buffer steps up.
  useEffect(() => {
    if (!variants) return;
    const id = window.setInterval(() => {
      const v = videoRef.current;
      if (!v) return;
      const now = Date.now();
      if (stallStart.current && now - stallStart.current > 2500 && levelRef.current > 0) {
        switchTo((levelRef.current - 1) as Level);
        return;
      }
      if (v.paused || levelRef.current === 2 || now - lastSwitch.current < 10000) return;
      let ahead = 0;
      for (let i = 0; i < v.buffered.length; i++) {
        if (v.buffered.start(i) <= v.currentTime + 0.1 && v.buffered.end(i) > v.currentTime) {
          ahead = v.buffered.end(i) - v.currentTime;
        }
      }
      const remaining = (v.duration || 0) - v.currentTime;
      if (ahead >= 15 && remaining > 20 && stalls.current.length === 0) {
        const up = (levelRef.current + 1) as Level;
        if (!failed.current.has(up) || up === 2) switchTo(up);
      }
    }, 2000);
    return () => window.clearInterval(id);
  }, [variants, switchTo]);

  const currentSrc = variants ? (chosen ? variants[level] : undefined) : src;

  return (
    <>
      <video
        {...rest}
        ref={videoRef}
        src={currentSrc}
        className={className}
        onLoadedMetadata={onLoadedMetadata}
        onWaiting={onWaiting}
        onPlaying={onPlaying}
        onError={onError}
      />
      {variants && showQuality && (
        <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-black/60 px-2.5 py-1 font-sans text-[0.6rem] tracking-[0.14em] uppercase text-white/80">
          {LABELS[level]} quality
        </span>
      )}
    </>
  );
});

export default AdaptiveVideo;
