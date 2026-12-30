'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import { PROJECTS, type Project } from '@/lib/projects';
import ProjectCards from './ProjectCards';
import ProjectView from './ProjectView';

export default function ProjectPageView({ project }: { project: Project }) {
  const [modal, setModal] = useState<{ title: string; description: string } | null>(null);
  const openModal = (title: string, description: string) => setModal({ title, description });
  const more = PROJECTS.filter((p) => p.id !== project.id).slice(0, 3);

  return (
    <div className="relative min-h-screen bg-black font-sans text-text selection:bg-gold selection:text-black">
      <Navbar onOpenModal={openModal} />
      <main className="overflow-hidden pt-28">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1440px] px-6 pb-6 pt-6 md:px-20">
          <Link href="/portfolio" className="inline-flex min-h-11 items-center text-[0.9rem] text-text-dim hover:text-gold">
            ← All our shows
          </Link>
        </nav>
        <ProjectView project={project} label="Drone show" heading="h1" onOpenModal={openModal} />
        {more.length > 0 && (
          <section className="mx-auto max-w-[1440px] border-t border-white/10 px-6 py-14 md:px-20">
            <h2 className="mb-8 font-cormorant text-4xl font-light">More shows</h2>
            <ProjectCards projects={more} />
          </section>
        )}
      </main>
      <Footer onOpenModal={openModal} />
      <BookingModal isOpen={modal !== null} onClose={() => setModal(null)} title={modal?.title ?? ''} description={modal?.description ?? ''} />
    </div>
  );
}
