'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { LATEST_PROJECTS, type Reel } from '@/lib/latest-projects';
import MediaViewer, { type ViewerItem } from './MediaViewer';

interface Props {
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

export default function LatestProjects({ onOpenModal }: Props) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const project = LATEST_PROJECTS[active];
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
  }, [viewing, move, active]);

  return (
    <section id="latest-project" aria-labelledby="latest-project-title" className="overflow-hidden border-t border-gold/15 bg-black font-sans">
      <div className="mx-auto max-w-[1440px] px-6 py-14 md:px-20 md:py-20">
        {LATEST_PROJECTS.length > 1 && (
          <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Choose a project">
            {LATEST_PROJECTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={i === active}
                onClick={() => { setActive(i); strip.current?.scrollTo({ left: 0 }); }}
                className={`min-h-11 rounded-[2px] border px-5 text-[0.88rem] transition-colors ${i === active ? 'border-gold bg-gold text-black' : 'border-white/20 text-text hover:border-gold'}`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] xl:grid-rows-[1fr_auto_auto_1fr] xl:gap-x-12">
          <div className="xl:row-start-2">
            <p className="text-[0.88rem] text-gold">Latest project, {project.date}</p>
            <h2 id="latest-project-title" className="mt-3">
              <span className="block font-bebas text-[clamp(4rem,9vw,8rem)] leading-[0.88] tracking-[0.03em] text-text">{project.name}</span>
              <span className="block font-cormorant text-3xl font-light italic text-gold md:text-4xl">{project.tagline}</span>
            </h2>
          </div>

          <div className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 xl:col-start-2 xl:row-span-4 xl:row-start-1">
            {project.reels.map((r, i) => (
              <ReelCard key={r.silent} reel={r} paused={viewing} onOpen={() => setOpen(i)} />
            ))}
          </div>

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
                <dt className="text-text-dim">Event</dt>
                <dd className="font-medium text-text">{project.others}</dd>
                <dt className="text-text-dim">Venue</dt>
                <dd className="text-text">{project.place}</dd>
              </dl>
              <p className="mt-3 border-t border-white/12 pt-3 text-text-muted">{project.note}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => setOpen(0)} className="min-h-[52px] rounded-[2px] bg-gold px-8 text-[0.88rem] font-semibold text-black transition-colors hover:bg-gold-light">
                Watch the show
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

      <div
        className="pb-14 md:pb-20"
        onPointerEnter={() => { hold.current = true; }}
        onPointerLeave={() => { hold.current = false; }}
        onFocus={() => { hold.current = true; }}
        onBlur={() => { hold.current = false; }}
      >
        <div className="mx-auto mb-4 flex max-w-[1440px] items-center justify-between px-6 md:px-20">
          <h3 className="text-[1rem] font-medium text-text">{project.name} in pictures</h3>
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

      {open !== null && <MediaViewer items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
