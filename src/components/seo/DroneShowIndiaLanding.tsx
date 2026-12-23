'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import RealShows from '@/components/RealShows';
import QuickPrice from '@/components/seo/QuickPrice';
import { BookingSteps, CityDirectory, FaqList, RelatedLinks } from '@/components/seo/RichSections';
import { COMPANY_FACTS, COMPANY_CHECKS, INDIA_FAQS } from '@/lib/seo/india';
import { GOOGLE_PROFILE_URL } from '@/lib/seo/site';

/** The page for people looking for a drone show company in India. Only true, checkable facts. */
export default function DroneShowIndiaLanding() {
  const [modal, setModal] = useState<{ title: string; description: string } | null>(null);
  const openModal = (title: string, description: string) => setModal({ title, description });

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      <Navbar onOpenModal={openModal} />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-black">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 50% 15%, rgba(201, 168, 76, 0.1) 0%, transparent 60%)' }}
        />
        <div className="relative z-10 max-w-[1000px] mx-auto px-6 text-center">
          <h1 className="font-cormorant text-4xl md:text-7xl font-light text-text leading-tight mb-7">
            Drone Light Show Company <em className="text-gold italic">in India</em>
          </h1>
          <p className="text-[1rem] text-text max-w-[660px] mx-auto leading-[1.8] font-sans">
            FLYBIT Dynamics designs and flies drone light shows across India with its own fleet of 200 drones. Our base is in
            Ahmedabad, and the crew and drones travel to your venue.
          </p>
          <QuickPrice
            message={"Hi Flybit, I'd like a drone show.\nCity: \nDate: \nOccasion: "}
            note="100 to 200 drones, with design, permissions and crew"
          />
        </div>
      </section>

      <section className="py-16 border-t border-gold/10 bg-dark-2/10 font-sans" aria-labelledby="at-a-glance">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 id="at-a-glance" className="font-cormorant text-3xl md:text-4xl font-light text-text mb-8">
            FLYBIT at a glance
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12">
            {COMPANY_FACTS.map((f) => (
              <div key={f.k} className="grid grid-cols-[110px_1fr] gap-4 py-4 border-t border-gold/15">
                <dt className="text-[0.92rem] text-gold">{f.k}</dt>
                <dd className="text-[0.95rem] text-text leading-relaxed">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <RealShows page="drone-light-show-in-india" heading="Shows we have flown" />

      <section className="py-20 border-t border-gold/10 font-sans">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className="font-cormorant text-3xl md:text-5xl font-light text-text leading-tight mb-5">
            How to choose a drone show company
          </h2>
          <p className="text-[0.95rem] text-text-muted leading-[1.8] max-w-[760px] mb-12">
            Ask these questions to every company on your list, including us. The answers tell you more than a showreel.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10">
            {COMPANY_CHECKS.map((c) => (
              <div key={c.q}>
                <h3 className="text-text text-[1.1rem] font-medium mb-3">{c.q}</h3>
                <p className="text-[0.95rem] text-text-muted leading-relaxed mb-3">{c.why}</p>
                <p className="text-[0.95rem] text-text leading-relaxed">
                  <span className="text-gold">Our answer: </span>
                  {c.us}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-12 text-[0.95rem] text-text-muted leading-relaxed">
            You can also{' '}
            <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="text-gold hover:text-gold-light underline underline-offset-4">
              read our Google reviews
            </a>{' '}
            or see the{' '}
            <Link href="/company-profile" className="text-gold hover:text-gold-light underline underline-offset-4">
              company profile
            </Link>
            .
          </p>
        </div>
      </section>

      <BookingSteps />

      <CityDirectory />

      <FaqList faqs={INDIA_FAQS} heading="Booking a drone show in India: common questions" />

      <section className="py-20 border-t border-gold/10 bg-dark-3/10 font-sans">
        <div className="max-w-[800px] mx-auto px-6 text-center">
          <h2 className="font-cormorant text-3xl md:text-4xl text-text font-light mb-5">Tell us your city and date</h2>
          <p className="text-[0.95rem] text-text-muted leading-relaxed mb-8">
            We check the venue and the airspace first, then suggest a design and confirm the price.
          </p>
          <button
            onClick={() => openModal('Request a Drone Show', 'Tell us your city, venue and date.')}
            className="bg-gold hover:bg-gold-light text-black font-semibold px-8 py-3.5 text-[0.78rem] tracking-[0.12em] uppercase rounded-[2px] transition-colors"
          >
            Request a quote
          </button>
        </div>
      </section>

      <RelatedLinks />

      <Footer onOpenModal={openModal} />

      <BookingModal isOpen={!!modal} onClose={() => setModal(null)} title={modal?.title ?? ''} description={modal?.description ?? ''} />
    </main>
  );
}
