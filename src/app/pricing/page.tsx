'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { FaqList, RelatedLinks } from '@/components/seo/RichSections';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/site';
import BookingModal from '@/components/BookingModal';
import RealShows from '@/components/RealShows';
import { CityCosts, FleetSizes, Included, OccasionCosts } from '@/components/pricing/PricingGuide';
import { PRICING_FAQS } from '@/lib/seo/pricing';

export default function PricingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');

  const openModal = (title: string, description: string) => {
    setModalTitle(title);
    setModalDesc(description);
    setModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      <JsonLd data={faqJsonLd(PRICING_FAQS)} />

      {/* Navigation Header */}
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Drone Show Cost in India', path: '/pricing' }])} />
      <Navbar onOpenModal={openModal} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-black">
        {/* Grid and Radial Glow Background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 70% 60% at 50% 15%, rgba(201, 168, 76, 0.08) 0%, transparent 60%),
              linear-gradient(rgba(201, 168, 76, 0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(201, 168, 76, 0.02) 1px, transparent 1px)
            `,
            backgroundSize: '100% 100%, 60px 60px, 60px 60px',
          }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-20 text-center">
          <div className="text-[0.65rem] tracking-[0.4em] uppercase text-gold mb-6 flex items-center justify-center gap-3 font-sans">
            <span className="w-6 h-[1px] bg-gold-dim" />
            Pricing &amp; Packages
            <span className="w-6 h-[1px] bg-gold-dim" />
          </div>
          <h1 className="font-cormorant text-4xl md:text-7xl font-light text-text leading-tight mb-6">
            How Much Does a Drone Show <br className="hidden md:inline" />
            <em className="text-gold italic">Cost in India?</em>
          </h1>
          <div className="font-bebas text-gold text-[clamp(2.6rem,9vw,4.5rem)] leading-none tracking-[0.03em] mb-3">
            ₹4 Lakh Onwards
          </div>
          <p className="text-[0.95rem] text-text max-w-[620px] mx-auto leading-[1.8] font-sans mb-8">
            Custom drone light shows with 100 to 200 drones, including design, permissions and crew.
            The final price depends on your date, city and design. Call or WhatsApp us and we will confirm it with you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center font-sans">
            <a
              href={`https://wa.me/918238220357?text=${encodeURIComponent("Hi Flybit, I'd like a price for a drone show.\nCity: \nDate: ")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] text-black font-semibold px-8 py-3.5 text-[0.78rem] tracking-[0.12em] uppercase rounded-[2px] hover:brightness-110 transition md:cursor-none"
            >
              WhatsApp for your price
            </a>
            <a
              href="tel:+918238220357"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-gold/40 text-gold font-semibold px-8 py-3.5 text-[0.78rem] tracking-[0.12em] uppercase rounded-[2px] hover:border-gold transition md:cursor-none"
            >
              Call 82382 20357
            </a>
          </div>
        </div>
      </section>

      <RealShows page="pricing" heading="Real shows, real clients" />

      <FleetSizes />

      <Included />

      <OccasionCosts />

      <CityCosts />

      <FaqList faqs={PRICING_FAQS} heading="Drone show price: common questions" />

      {/* Shared Footer */}
      <RelatedLinks />

      <Footer onOpenModal={openModal} />

      {/* Booking Form Modal */}
      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        description={modalDesc}
      />
    </main>
  );
}
