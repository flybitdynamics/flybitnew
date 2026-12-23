'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import JsonLd from '@/components/seo/JsonLd';
import { FaqList, RelatedLinks } from '@/components/seo/RichSections';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/site';
import NameSkyTool from './NameSkyTool';

const FAQS = [
  {
    question: 'Can drones really write my name in the sky?',
    answer: 'Yes. Each drone carries a light and flies to its own place, so together they draw the letters. We fly shows of up to 200 drones, and this preview uses the same number.',
  },
  {
    question: 'Can we have both our names and a heart?',
    answer: 'Yes. The preview shows two names and a symbol together. In a real show they can also appear one after the other, so all the drones draw one name at a time and every letter is sharper.',
  },
  {
    question: 'Can the name be in Hindi or Gujarati?',
    answer: 'Yes. Choose हिन्दी, type the name in English letters, and the drones write it in Hindi. You can also type directly in Hindi, Gujarati or another Indian script. Our designers then draw the final lettering by hand for your show.',
  },
  {
    question: 'How much does it cost to write a name with drones?',
    answer: 'Drone shows start from ₹4 lakh. The final price depends on your city, venue, date and design, and we confirm it on a call.',
  },
  {
    question: 'Can I see the drones over my own venue?',
    answer: 'Yes. Tap "See it over my own venue", allow the camera and point your phone at the sky, or use a photo of the place. You can record a short clip and share it. The camera picture stays on your phone.',
  },
  {
    question: 'Will the real show look exactly like this?',
    answer: 'This is a design preview. Our designers rebuild your idea as a full show with movement and music, and check your venue and the flying permissions before the show.',
  },
];

export default function NameSkyPage() {
  const [modal, setModal] = useState({ open: false, title: '', desc: '' });
  const openModal = (title: string, desc: string) => setModal({ open: true, title, desc });

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      <JsonLd data={faqJsonLd(FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'See Your Name in the Sky', path: '/name-in-the-sky' }])} />
      <Navbar onOpenModal={openModal} />

      <section className="pt-28 md:pt-36 pb-16 md:pb-24">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20">
          <h1 className="font-cormorant text-[2.6rem] md:text-6xl font-light leading-[1.05] mb-3">
            See your name <em className="text-gold italic">in the sky</em>
          </h1>
          <p className="font-sans text-[0.95rem] text-text-muted leading-relaxed max-w-[620px] mb-8">
            Type a name and watch up to 200 drones write it in lights, in English or हिन्दी. Then see it over your own venue through your phone camera. Like it? Send us the design on WhatsApp.
          </p>
          <NameSkyTool />
        </div>
      </section>

      <section className="py-16 md:py-20 border-t border-gold/10 font-sans">
        <div className="max-w-[900px] mx-auto px-6">
          <h2 className="font-cormorant text-3xl md:text-4xl font-light mb-6">From this preview to your event</h2>
          <p className="text-[0.95rem] text-text-muted leading-[1.85] mb-5">
            A name in lights suits a <Link href="/drone-show-for-wedding" className="text-gold underline underline-offset-4">wedding</Link>, a{' '}
            <Link href="/drone-show-for-proposing" className="text-gold underline underline-offset-4">proposal</Link>, a{' '}
            <Link href="/drone-show-for-birthday" className="text-gold underline underline-offset-4">birthday</Link> or a{' '}
            <Link href="/drone-show-for-product-launch" className="text-gold underline underline-offset-4">product launch</Link>. Send us your design with your city
            and date. We check the venue and the flying permissions, turn your idea into a full show set to music, and share the design with you before the night.
          </p>
          <p className="text-[0.95rem] text-text-muted leading-[1.85]">
            Want to see real ones first? Watch the <Link href="/stories" className="text-gold underline underline-offset-4">shows we have flown</Link>, or prefer a
            form?{' '}
            <button
              type="button"
              onClick={() => openModal('Book a Show', "Tell us about your event and the name you'd like in the sky.")}
              className="text-gold underline underline-offset-4"
            >
              Send us the details here
            </button>
            .
          </p>
        </div>
      </section>

      <FaqList faqs={FAQS} heading="Names in the sky: common questions" />
      <RelatedLinks />
      <Footer onOpenModal={openModal} />
      <BookingModal isOpen={modal.open} onClose={() => setModal((m) => ({ ...m, open: false }))} title={modal.title} description={modal.desc} />
    </main>
  );
}
