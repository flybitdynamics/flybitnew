'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar, { COMPANY_PROFILE_PDF, COMPANY_PROFILE_PDF_PATH } from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, absoluteUrl, ORG_ID } from '@/lib/seo/site';

const INDUSTRIES = [
  {
    name: 'Weddings & social events',
    href: '/drone-show-for-wedding',
    text: 'Engagements, sangeet, receptions, proposals, anniversaries and birthdays: names, initials, rings and hearts in the sky.',
  },
  {
    name: 'Corporate & brands',
    href: '/drone-show-for-corporate',
    text: 'Logo reveals, product launches, dealer meets, award nights and real-estate launches, timed to your brand film.',
  },
  {
    name: 'Government & national events',
    href: '/drone-show-for-government',
    text: 'Republic Day, Independence Day, summits, police and defence events and public campaigns, without smoke or noise.',
  },
  {
    name: 'Spiritual gatherings & festivals',
    href: '/drone-show-for-spiritual',
    text: 'Ram Navami, Navratri and Garba, Janmashtami, Ganesh Utsav, Diwali and temple inaugurations.',
  },
  {
    name: 'Sports & entertainment',
    href: '/drone-show-for-sports-entertainment',
    text: 'Opening ceremonies, trophy nights, cricket leagues, concerts and New Year’s Eve.',
  },
  {
    name: 'Tourism & city celebrations',
    href: '/drone-light-show-in-india',
    text: 'Heritage festivals, Uttarayan, city anniversaries and tourism campaigns that fill every feed.',
  },
];

const REASONS = [
  ['Our own fleet', '200 full-colour show drones, owned and maintained by us.'],
  ['Certified and compliant', 'DGCA-certified remote pilots, with every permission handled for you.'],
  ['Our own show software', 'Every show is designed and checked on RĀGHAVA, the platform we build in-house.'],
  ['Safety built in', 'Geo-fenced flight, fail-safes on every drone and spare drones on site.'],
  ['One team, start to finish', 'Designers, animators and pilots together, from the first call to the final bow.'],
  ['Proven on big nights', 'Gujarat Police DGP Cup 2026, Ram Navami at Science City, SciKnow Fest, Khodal Dham and many weddings.'],
];

const PDF_URL = absoluteUrl(COMPANY_PROFILE_PDF_PATH);

const documentJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'DigitalDocument',
  name: 'FLYBIT Dynamics Company Profile 2026',
  description:
    'Company profile of FLYBIT Dynamics, a drone light show company in Ahmedabad, India: shows flown, services by industry, safety, technology and contact details.',
  url: PDF_URL,
  encodingFormat: 'application/pdf',
  inLanguage: 'en-IN',
  numberOfPages: 31,
  image: absoluteUrl('/profile/flybit-dynamics-drone-light-show-company-profile-2026.jpg'),
  author: { '@id': ORG_ID },
  publisher: { '@id': ORG_ID },
  datePublished: '2026-12-17',
};

export default function CompanyProfilePage() {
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
      <JsonLd data={documentJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Company Profile', path: '/company-profile' }])} />
      <Navbar onOpenModal={openModal} />

      {/* Hero */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 border-b border-gold/10">
        <div className="max-w-[1240px] mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-[0.65rem] tracking-[0.4em] uppercase text-gold mb-6 flex items-center gap-3 font-sans font-medium">
              <span className="w-6 h-[1px] bg-gold-dim" />
              Company Profile 2026
            </div>
            <h1 className="font-cormorant text-5xl md:text-6xl font-light leading-tight mb-6">
              Your story. Written <em className="text-gold italic">in light.</em>
            </h1>
            <p className="text-[0.95rem] text-text-muted leading-[1.8] font-sans mb-8">
              FLYBIT Dynamics is a drone light show company from Ahmedabad, Gujarat. We design and fly custom drone
              shows across India: hundreds of LED drones draw names, logos, deities, maps and stories in the night sky,
              timed to your music. Our 31-page profile shows the shows we have flown, what we can fly for you, and how we
              do it safely.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href={COMPANY_PROFILE_PDF}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-black font-semibold px-8 py-3.5 text-[0.75rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200 no-underline"
              >
                Download profile (PDF, 7 MB)
              </a>
              <button
                onClick={() => openModal('Book a Show', "Tell us your event details and we'll craft the perfect aerial spectacle.")}
                className="border border-text/20 hover:border-gold text-text hover:text-gold px-8 py-3.5 text-[0.75rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200"
              >
                Book a Show
              </button>
            </div>
          </div>
          <a href={COMPANY_PROFILE_PDF} target="_blank" rel="noopener" className="block">
            <Image
              priority
              quality={90}
              sizes="(min-width: 1240px) 548px, (min-width: 1024px) 46vw, 92vw"
              src="/profile/flybit-dynamics-drone-light-show-company-profile-2026.jpg"
              alt="Cover of the FLYBIT Dynamics drone light show company profile 2026, with a map of India drawn by drones at the Gujarat Police DGP Cup 2026"
              width={1600}
              height={1131}
              className="w-full h-auto rounded-[4px] border border-gold/15 shadow-2xl"
            />
          </a>
        </div>
      </section>

      {/* Industries */}
      <section className="py-20 font-sans">
        <div className="max-w-[1240px] mx-auto px-6 md:px-12">
          <h2 className="font-cormorant text-4xl md:text-5xl font-light mb-4">
            Drone shows for <em className="text-gold italic">every industry</em>
          </h2>
          <p className="text-text-muted text-[0.95rem] leading-[1.8] mb-12 max-w-[720px]">
            Every show is designed from scratch around the occasion, the venue and the audience.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {INDUSTRIES.map((i) => (
              <Link
                key={i.name}
                href={i.href}
                className="block border border-gold/15 hover:border-gold/50 rounded-[4px] p-6 transition-colors duration-200 no-underline"
              >
                <h3 className="text-gold text-[0.8rem] tracking-[0.14em] uppercase font-medium mb-3">{i.name}</h3>
                <p className="text-text-muted text-[0.9rem] leading-[1.7]">{i.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Shows flown */}
      <section className="py-20 bg-dark-2 border-y border-gold/10 font-sans">
        <div className="max-w-[1240px] mx-auto px-6 md:px-12">
          <h2 className="font-cormorant text-4xl md:text-5xl font-light mb-10">
            Shows we have <em className="text-gold italic">flown</em>
          </h2>
          <Image
            quality={90}
            sizes="(min-width: 1240px) 1144px, 92vw"
            src="/profile/flybit-dynamics-drone-shows-flown-india.jpg"
            alt="Real FLYBIT Dynamics drone show formations: Gujarat Police DGP Cup 2026, Ram Navami at Science City, SciKnow Fest, Khodal Dham, Kesariya Rangratri, Hanuman Jayanti and weddings"
            width={1600}
            height={1131}
            loading="lazy"
            className="w-full h-auto rounded-[4px] border border-gold/15"
          />
        </div>
      </section>

      {/* Why Flybit */}
      <section className="py-20 font-sans">
        <div className="max-w-[1240px] mx-auto px-6 md:px-12">
          <h2 className="font-cormorant text-4xl md:text-5xl font-light mb-12">
            Why <em className="text-gold italic">FLYBIT Dynamics</em>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {REASONS.map(([title, text]) => (
              <div key={title} className="border-l border-gold/40 pl-5">
                <h3 className="text-[1rem] font-medium mb-2">{title}</h3>
                <p className="text-text-muted text-[0.9rem] leading-[1.7]">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-4">
            <a
              href={COMPANY_PROFILE_PDF}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-black font-semibold px-8 py-3.5 text-[0.75rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200 no-underline"
            >
              Download the full profile
            </a>
            <a
              href="https://wa.me/918238220357?text=Hi%2C%20I%20saw%20your%20company%20profile%20and%20want%20to%20enquire%20about%20a%20drone%20show."
              target="_blank"
              rel="noopener"
              className="border border-text/20 hover:border-gold text-text hover:text-gold px-8 py-3.5 text-[0.75rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200 no-underline"
            >
              WhatsApp +91 82382 20357
            </a>
          </div>
        </div>
      </section>

      <Footer onOpenModal={openModal} />

      <BookingModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={modalTitle} description={modalDesc} />
    </main>
  );
}
