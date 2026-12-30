import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { coverOf, showDate, type Project } from '@/lib/projects';

/** Shows as cards that open their own page. The first is wide when it is the newest one on /portfolio. */
export default function ProjectCards({ projects, wideFirst = false }: { projects: Project[]; wideFirst?: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => {
        const wide = wideFirst && i === 0;
        const stills = wide ? [...p.reels.map((r) => r.poster), ...p.pictures.map((x) => x.src)].slice(0, 3) : [coverOf(p)];
        return (
          <li key={p.id} className={wide ? 'sm:col-span-2 lg:col-span-3' : ''}>
            <Link
              href={`/portfolio/${p.id}`}
              className={`group flex h-full flex-col overflow-hidden rounded-[6px] border border-gold/20 bg-white/[0.02] transition-colors hover:border-gold/60 ${wide ? 'lg:flex-row lg:items-stretch' : ''}`}
            >
              <span className={`flex shrink-0 gap-1 bg-black ${wide ? 'lg:w-[60%]' : ''}`}>
                {stills.map((src) => (
                  <span key={src} className={`relative block flex-1 overflow-hidden ${wide ? 'aspect-[9/16]' : 'aspect-[4/5]'}`}>
                    <Image src={src} alt="" fill sizes={wide ? '(max-width: 1024px) 33vw, 260px' : '(max-width: 640px) 90vw, 420px'} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                  </span>
                ))}
              </span>
              <span className={`flex flex-1 flex-col ${wide ? 'justify-center p-6 md:p-10' : 'p-5'}`}>
                <span className="text-[0.85rem] text-gold">{showDate(p.date)}</span>
                <span className={`mt-1 block font-bebas leading-none tracking-[0.03em] text-text ${wide ? 'text-[clamp(3rem,6vw,5rem)]' : 'text-[2.2rem]'}`}>{p.name}</span>
                <span className="mt-2 text-[0.88rem] text-text-dim">{p.place}</span>
                {wide && <span className="mt-4 max-w-[460px] text-[0.95rem] leading-[1.75] text-text-muted">{p.text}</span>}
                <span className="mt-4 text-[0.88rem] text-text">{p.facts.map((f) => `${f.value} ${f.label.toLowerCase()}`).join(', ')}</span>
                <span className="mt-5 text-[0.9rem] font-medium text-gold underline-offset-4 group-hover:underline">Watch this show →</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
