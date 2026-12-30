'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HOME_PROJECTS, coverOf, showDate } from '@/lib/projects';
import ProjectView from './ProjectView';

interface Props {
  onOpenModal: (title: string, description: string) => void;
}

/** Home page: the newest show in full. With more than one, small cards switch between them. */
export default function LatestProjects({ onOpenModal }: Props) {
  const [active, setActive] = useState(0);
  const project = HOME_PROJECTS[active];

  return (
    <section id="latest-project" aria-label="Latest projects" className="overflow-hidden border-t border-gold/15 bg-black pt-14 font-sans md:pt-20">
      {HOME_PROJECTS.length > 1 && (
        <div role="group" aria-label="Choose a show" className="[scrollbar-width:none] [&::-webkit-scrollbar]:hidden mx-auto mb-10 flex max-w-[1440px] gap-3 overflow-x-auto px-6 md:px-20">
          {HOME_PROJECTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`flex w-[250px] shrink-0 items-center gap-3 rounded-[4px] border p-2 pr-4 text-left transition-colors ${i === active ? 'border-gold bg-gold/[0.1]' : 'border-white/15 hover:border-gold/60'}`}
            >
              <span className="relative h-16 w-12 shrink-0 overflow-hidden rounded-[3px]">
                <Image src={coverOf(p)} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-[0.95rem] font-medium ${i === active ? 'text-gold' : 'text-text'}`}>{p.name}</span>
                <span className="mt-0.5 block text-[0.8rem] text-text-dim">{showDate(p.date)}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      <ProjectView key={project.id} project={project} label={active === 0 ? 'Latest project' : 'Recent project'} heading="h2" onOpenModal={onOpenModal} />

      <p className="mx-auto -mt-4 max-w-[1440px] px-6 pb-14 md:-mt-8 md:px-20 md:pb-16">
        <Link href="/portfolio" className="inline-flex min-h-11 items-center text-[0.95rem] text-gold underline-offset-4 hover:underline">
          See all our shows →
        </Link>
      </p>
    </section>
  );
}
