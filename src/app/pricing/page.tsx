'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { RelatedLinks } from '@/components/seo/RichSections';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo/site';
import BookingModal from '@/components/BookingModal';
import Link from 'next/link';
import RealShows from '@/components/RealShows';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is a drone light show?",
    answer: "A drone light show is an aerial entertainment spectacle where a swarm of synchronized, light-emitting drones fly in coordination to form complex 2D and 3D shapes, logos, words, and animations in the night sky. This high-tech light display is controlled by specialized software and a ground control station."
  },
  {
    question: "What is the average drone show cost in India?",
    answer: "For anyone interested in the drone light show cost in india or the general drone show pricing india rates, the price starts from ₹4 Lakhs onwards. The final drone light show cost or drone show price depends on the show complexity, location, and regulatory permissions."
  },
  {
    question: "Are drone shows cheaper than fireworks?",
    answer: "While the initial cost of a drone light show can be higher than a standard display of traditional fireworks, drone shows offer massive benefits. They are eco-friendly (zero emission and noise pollution), highly customizable (can spell names, show logos, and display specific shapes), safer, and can be repeated or customized for multiple days, making them highly cost-effective for premium branding."
  },
  {
    question: "Where can I find a drone light show near me in India?",
    answer: "FLYBIT Dynamics operates pan-India, delivering custom drone light shows near you across key cities including Ahmedabad, Jaipur, Udaipur, Delhi NCR, and Mumbai. We coordinate all local site planning, logistics, and permissions to bring the show directly to your event venue."
  },
  {
    question: "What permissions are required to host a drone show in India?",
    answer: "Conducting a drone light show in India requires strictly following DGCA guidelines. This includes securing a No Permission, No Takeoff (NPNT) clearance, local police NOC, air traffic control (ATC) approvals, and ensuring the flight is operated by a DGCA-licensed pilot. FLYBIT Dynamics handles all legal and regulatory permissions end-to-end."
  }
];

export default function PricingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const openModal = (title: string, description: string) => {
    setModalTitle(title);
    setModalDesc(description);
    setModalOpen(true);
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  // Inject FAQPage Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      {/* Dynamic Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Navigation Header */}
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Drone Show Cost in India', path: '/pricing' }])} />
      <Navbar onOpenModal={openModal} />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-black">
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

      {/* Packages Section */}
      <section className="py-20 bg-dark-2/10 font-sans border-b border-gold/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20">
          <div className="text-center mb-16">
            <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">
              Our Packages
            </div>
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text">
              Tailored Swarm Displays for <em className="text-gold italic">Your Vision</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] flex flex-col justify-between min-h-[360px]">
              <div>
                <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-2">Logo &amp; Brand Displays</span>
                <span className="text-xs text-text-dim tracking-[0.1em] uppercase block mb-6">Logo reveals &amp; Names</span>
                <p className="text-[0.92rem] text-text-muted leading-relaxed mb-6 font-sans">
                  Perfect for brand logos, names, and linear geometric designs. Custom animations for launches.
                </p>
              </div>
              <div className="border-t border-gold/10 pt-6">
                <span className="text-xs text-text-dim block mb-1">Starting from</span>
                <span className="text-gold font-bebas text-2xl tracking-[0.05em] block">₹4.0 Lakhs onwards</span>
              </div>
            </div>

            <div className="p-8 border border-gold/25 rounded bg-gold/[0.01] flex flex-col justify-between min-h-[360px] relative">
              <span className="absolute top-4 right-4 bg-gold text-black text-[0.58rem] font-bold tracking-[0.15em] uppercase px-2.5 py-1 rounded">Popular</span>
              <div>
                <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-2">Dynamic 3D Animations</span>
                <span className="text-xs text-text-dim tracking-[0.1em] uppercase block mb-6">High Fidelity Transitions</span>
                <p className="text-[0.92rem] text-text-muted leading-relaxed mb-6 font-sans">
                  Stunning 3D dynamic transitions, multi-colored drone choreography, and tailored shape design.
                </p>
              </div>
              <div className="border-t border-gold/10 pt-6">
                <span className="text-xs text-text-dim block mb-1">Starting from</span>
                <span className="text-gold font-bebas text-2xl tracking-[0.05em] block">₹4.0 Lakhs onwards</span>
              </div>
            </div>

            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] flex flex-col justify-between min-h-[360px]">
              <div>
                <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-2">Grand Cinematic Spectacles</span>
                <span className="text-xs text-text-dim tracking-[0.1em] uppercase block mb-6">Large Scale Formations</span>
                <p className="text-[0.92rem] text-text-muted leading-relaxed mb-6 font-sans">
                  Unlimited animation shapes, heavy spatial layouts, and precise storytelling for grand landmarks.
                </p>
              </div>
              <div className="border-t border-gold/10 pt-6">
                <span className="text-xs text-text-dim block mb-1">Starting from</span>
                <span className="text-gold font-bebas text-2xl tracking-[0.05em] block">₹4.0 Lakhs onwards</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Factors Affecting Cost Section */}
      <section className="py-20 bg-dark-2/20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20">
          <div className="text-center mb-16">
            <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">
              Cost Breakdown
            </div>
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text">
              What Drives Drone Show <em className="text-gold italic">Pricing?</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] hover:border-gold/30 transition-all duration-300">
              <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-4">01. Drone Count</span>
              <p className="text-[0.88rem] text-text-muted leading-relaxed font-sans">
                The primary cost driver. A higher count of drones allows for richer details, high-density 3D models, and larger visual canvas visibility.
              </p>
            </div>

            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] hover:border-gold/30 transition-all duration-300">
              <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-4">02. Animation &amp; Script</span>
              <p className="text-[0.88rem] text-text-muted leading-relaxed font-sans">
                Custom storyboards require extensive design testing. Reusing stock formations is more affordable than developing a completely new 3D narrative.
              </p>
            </div>

            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] hover:border-gold/30 transition-all duration-300">
              <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-4">03. Site &amp; Permissions</span>
              <p className="text-[0.88rem] text-text-muted leading-relaxed font-sans">
                Sourcing local DGCA permissions, local airspace coordination, and flight setup varies by city, with strict requirements in heavy airspace.
              </p>
            </div>

            <div className="p-8 border border-gold/10 rounded bg-white/[0.005] hover:border-gold/30 transition-all duration-300">
              <span className="font-bebas text-gold text-3xl tracking-[0.05em] block mb-4">04. Logistics &amp; Travel</span>
              <p className="text-[0.88rem] text-text-muted leading-relaxed font-sans">
                Transporting highly sensitive technical hardware, drone swarms, batteries, and the ground crew safely via road/air to the event location.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section className="py-20 max-w-[900px] mx-auto px-6">
        <div className="text-center mb-16">
          <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">
            Got Questions?
          </div>
          <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text">
            Frequently Asked <em className="text-gold italic">Questions</em>
          </h2>
        </div>

        <div className="space-y-4 font-sans">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div 
                key={idx}
                className="border border-gold/10 rounded overflow-hidden bg-white/[0.005] transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left py-5 px-6 flex justify-between items-center text-text hover:text-gold transition-colors duration-200"
                >
                  <span className="font-medium text-[0.95rem]">{faq.question}</span>
                  <span className="text-gold text-xl font-light">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                <div 
                  className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-[250px] pb-6 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-[0.88rem] text-text-muted leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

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
