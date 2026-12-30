'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { coverOf, showDate, type Project, type Reel } from '@/lib/projects';
import MediaViewer, { type ViewerItem } from './MediaViewer';

interface Props {
  project: Project;
  /** Small gold line above the name. */
  label: string;
  /** h1 on the show's own page, h2 where it is one section of a page. */
  heading: 'h1' | 'h2';
  onOpenModal: (title: string, description: string) => void;
}

/** Visitors who ask for less motion or less data get still pictures until they tap. */
function wantsStill() {
  const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(c?.saveData);
}

/** Plays without sound while on screen, so a reel is downloaded only when the visitor reaches it. */
function ReelCard({ reel, paused, onOpen }: { reel: Reel; paused: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || wantsStill()) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (seen && !paused) v.play().catch(() => {});
    else v.pause();
  }, [seen, paused]);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Watch with sound: ${reel.title}`}
      className="group flex w-[68vw] flex-col justify-start max-w-[300px] shrink-0 snap-center text-left md:w-auto md:max-w-none"
    >
      <span className="relative block aspect-[9/16] overflow-hidden rounded-[6px] border border-gold/20 bg-black transition-colors group-hover:border-gold/60 group-focus-visible:border-gold">
        <video ref={ref} src={reel.silent} poster={reel.poster} muted loop playsInline preload="none" tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-gold text-black transition-colors group-hover:bg-gold-light">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true"><path d="M6 4l14 8-14 8z" /></svg>
        </span>
      </span>
      <span className="mt-3 block text-[0.95rem] font-medium leading-snug text-text">{reel.title}</span>
      <span className="mt-1 block text-[0.8rem] text-text-dim">Watch with sound</span>
    </button>
  );
}

/** Two reels must not grow as wide as three, and one must not fill the page. */
const REEL_COLUMNS: Record<number, string> = {
  1: 'md:grid-cols-1 md:max-w-[340px] xl:mx-auto',
  2: 'md:grid-cols-2 md:max-w-[620px] xl:mx-auto',
};

/** One show in full: reels, facts, who did what, and its pictures. Used on the home page and on /portfolio/<id>. */
export default function ProjectView({ project, label, heading: Heading, onOpenModal }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const viewing = open !== null;

  const items: ViewerItem[] = [
    ...project.reels.map((r) => ({ kind: 'video' as const, src: r.video, poster: r.poster, label: r.title })),
    ...project.pictures.map((p) => ({ kind: 'picture' as const, src: p.src, label: p.alt })),
  ];

  const move = useCallback((dir: 1 | -1) => {
    const el = strip.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + 12;
    const max = el.scrollWidth - el.clientWidth;
    const atEnd = dir === 1 ? el.scrollLeft >= max - 4 : el.scrollLeft <= 4;
    el.scrollTo({ left: atEnd ? (dir === 1 ? 0 : max) : el.scrollLeft + dir * step, behavior: 'smooth' });
  }, []);

  // The strip moves on by itself while it is on screen and nobody is touching it.
  useEffect(() => {
    const el = strip.current;
    if (!el || viewing || wantsStill()) return;
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    const id = window.setInterval(() => { if (onScreen && !hold.current) move(1); }, 3000);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [viewing, move]);

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-6 pb-14 md:px-20 md:pb-20">
        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] xl:grid-rows-[1fr_auto_auto_1fr] xl:gap-x-12">
          <div className="xl:row-start-2">
            <p className="text-[0.88rem] text-gold">{label}, {showDate(project.date)}</p>
            <Heading className="mt-3">
              <span className={`block font-bebas tracking-[0.03em] text-text ${project.name.length > 10 ? 'text-[clamp(2.8rem,5vw,4.4rem)] leading-[0.95]' : 'text-[clamp(4rem,9vw,8rem)] leading-[0.88]'}`}>{project.name}</span>
              {project.tagline && <span className="block font-cormorant text-3xl font-light italic text-gold md:text-4xl">{project.tagline}</span>}
            </Heading>
          </div>

          {project.reels.length > 0 ? (
            <div className={`[scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 md:mx-0 md:grid md:w-full md:gap-4 md:overflow-visible md:px-0 xl:col-start-2 xl:row-span-4 xl:row-start-1 ${REEL_COLUMNS[project.reels.length] ?? 'md:grid-cols-3'}`}>
              {project.reels.map((r, i) => (
                <ReelCard key={r.silent} reel={r} paused={viewing} onOpen={() => setOpen(i)} />
              ))}
            </div>
          ) : (
            <button type="button" onClick={() => setOpen(0)} aria-label={`Open pictures of ${project.name}`} className="relative aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-[6px] border border-gold/20 hover:border-gold/60 xl:col-start-2 xl:row-span-4 xl:row-start-1 xl:mx-auto">
              <Image src={coverOf(project)} alt="" fill sizes="(max-width: 768px) 90vw, 560px" className="object-cover" />
            </button>
          )}

          <div className="xl:col-start-1 xl:row-start-3">
            <p className="max-w-[520px] text-[1rem] leading-[1.8] text-text-muted">{project.text}</p>
            <dl className="mt-8 flex gap-8 md:gap-12">
              {project.facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-[0.82rem] text-text-dim">{f.label}</dt>
                  <dd className="font-bebas text-[2.6rem] leading-none tracking-[0.02em] text-gold md:text-[3.2rem]">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 max-w-[520px] rounded-[4px] border border-gold/35 bg-gold/[0.06] p-5 text-[0.88rem] leading-relaxed">
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1.5">
                <dt className="text-text-dim">Drone show</dt>
                <dd className="font-semibold text-gold">{project.ours}</dd>
                {project.others && (
                  <>
                    <dt className="text-text-dim">Event</dt>
                    <dd className="font-medium text-text">{project.others}</dd>
                  </>
                )}
                <dt className="text-text-dim">Venue</dt>
                <dd className="text-text">{project.place}</dd>
              </dl>
              {project.note && <p className="mt-3 border-t border-white/12 pt-3 text-text-muted">{project.note}</p>}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => setOpen(0)} className="min-h-[52px] rounded-[2px] bg-gold px-8 text-[0.88rem] font-semibold text-black transition-colors hover:bg-gold-light">
                {project.reels.length > 0 ? 'Watch the show' : 'See the pictures'}
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('Plan a show like this', `Tell us about your event. You can mention ${project.name} and what you liked about it.`)}
                className="min-h-[52px] rounded-[2px] border border-white/25 px-8 text-[0.88rem] text-text transition-colors hover:border-gold hover:text-gold"
              >
                Plan a show like this
              </button>
            </div>
          </div>
        </div>
      </div>

      {project.pictures.length > 0 && (
      <div
        className="pb-14 md:pb-20"
        onPointerEnter={() => { hold.current = true; }}
        onPointerLeave={() => { hold.current = false; }}
        onFocus={() => { hold.current = true; }}
        onBlur={() => { hold.current = false; }}
      >
        <div className="mx-auto mb-4 flex max-w-[1440px] items-center justify-between px-6 md:px-20">
          <p className="text-[1rem] font-medium text-text">{project.name} in pictures</p>
          <div className="hidden gap-2 md:flex">
            {([-1, 1] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => move(d)}
                aria-label={d === 1 ? 'Next pictures' : 'Previous pictures'}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-text transition-colors hover:border-gold hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true"><path d={d === 1 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>
              </button>
            ))}
          </div>
        </div>
        <div ref={strip} className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex gap-3 overflow-x-auto px-6 md:px-20">
          {project.pictures.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setOpen(project.reels.length + i)}
              aria-label={`Open picture: ${p.alt}`}
              className="relative aspect-[4/5] w-[56vw] max-w-[230px] shrink-0 overflow-hidden rounded-[4px] border border-white/10 transition-colors hover:border-gold/60 focus-visible:border-gold md:w-[260px] md:max-w-none"
            >
              <Image src={p.src} alt={p.alt} fill sizes="260px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>
      )}

      {open !== null && <MediaViewer items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
