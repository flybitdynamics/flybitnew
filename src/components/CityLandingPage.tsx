'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import { TextSections, BookingSteps, FaqList, RelatedLinks } from '@/components/seo/RichSections';
import Image from 'next/image';
import RealShows from '@/components/RealShows';
import type { CityContent } from '@/lib/seo/cities';
import type { CityImage } from '@/lib/seo/city-server';
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '@/lib/seo/site';

interface CityLandingPageProps {
  city: string;
  h1: string;
  tagline: string;
  introText: string;
  landmarkDetails: string;
  popularEvents: string;
  /** Only use a real client's quote, with their permission. */
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
  /** The page's address without the slash, e.g. 'drone-show-ahmedabad'. */
  slug?: string;
  /** Local content (sections, places, FAQs). Passed from the server page so only this city's text is sent. */
  content?: CityContent;
  /** City image (a drone show over the city). Shown in the hero and beside the local section. */
  image?: CityImage;
}

export default function CityLandingPage({
  city,
  h1,
  tagline,
  introText,
  landmarkDetails,
  popularEvents,
  testimonial,
  slug,
  content,
  image,
}: CityLandingPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');

  const openModal = (title: string, description: string) => {
    setModalTitle(title);
    setModalDesc(description);
    setModalOpen(true);
  };

  // A Service offered in this city. The business itself has one address (Ahmedabad, in the root
  // layout); describing a LocalBusiness with an address in every city would misstate where we are.
  const pagePath = `/${slug || `drone-show-${city.toLowerCase()}`}`;
  const citySchema = serviceJsonLd({
    name: `Drone light shows in ${content?.city || city}`,
    serviceType: 'Drone light show',
    description: introText,
    path: pagePath,
    areaServed: [
      { type: 'City', name: content?.city || city },
      ...(content ? [{ type: 'State' as const, name: content.state }] : []),
    ],
  });

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      {/* City Specific JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(citySchema).replace(/</g, '\\u003c') }}
      />
      {content && (
        <>
          <JsonLd data={faqJsonLd(content.faqs)} />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Drone Shows in India', path: '/drone-light-show-in-india' },
              { name: `Drone Show in ${content.city}`, path: pagePath },
            ])}
          />
        </>
      )}

      <Navbar onOpenModal={openModal} />

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-black pt-32 pb-10">
        {image && (
          <>
            {/* On wide screens the picture fills the right side, so the drone formation sits beside the heading, not behind it. */}
            <div className="absolute bottom-0 top-0 lg:top-20 right-0 w-full lg:w-[64%]">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 64vw, 100vw"
                className="object-cover object-center opacity-40 lg:opacity-90"
              />
              <div className="absolute inset-y-0 left-0 w-full lg:w-2/5 bg-gradient-to-r from-black via-black/60 to-transparent pointer-events-none" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent pointer-events-none lg:from-black/60" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent pointer-events-none" />
            {image.caption && (
              <span className="absolute bottom-4 right-6 z-10 text-[0.62rem] tracking-[0.08em] text-white/45 font-sans">
                {image.caption}
              </span>
            )}
          </>
        )}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 80% 60% at 50% 85%, rgba(201, 168, 76, 0.09) 0%, transparent 60%),
              linear-gradient(rgba(201, 168, 76, 0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(201, 168, 76, 0.02) 1px, transparent 1px)
            `,
            backgroundSize: '100% 100%, 70px 70px, 70px 70px',
          }}
        />

        <div className="relative z-10 text-left px-6 md:px-20 max-w-[1440px] w-full mx-auto select-none">
          <div className="text-[0.65rem] tracking-[0.4em] uppercase text-gold mb-8 flex items-center justify-start gap-4 font-sans">
            <span className="w-10 h-[1px] bg-gold-dim" />
            {tagline}
          </div>
          <h1 className="font-bebas text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] tracking-[0.03em] mb-8 uppercase">
            <span className="text-gold block">Drone Show in</span>{' '}
            <span className="text-text block">{city}</span>
          </h1>
          <p className="text-[0.95rem] text-white max-w-[550px] mb-14 leading-[1.8] tracking-[0.02em] font-sans">
            {introText}
          </p>
          <div className="flex gap-5 justify-start flex-wrap">
            <button
              onClick={() =>
                openModal(
                  `Book a Drone Show in ${city}`,
                  `Tell us about your upcoming event in ${city} and we will craft a breathtaking aerial light show.`
                )
              }
              className="bg-gold hover:bg-gold-light text-black font-semibold px-11 py-4 text-[0.75rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-200"
            >
              Book Show in {city}
            </button>
            <Link
              href="/pricing"
              className="border border-text/18 hover:border-gold text-text hover:text-gold font-light px-11 py-4 text-[0.75rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-200"
            >
              View Pricing Guide
            </Link>
          </div>
        </div>
      </section>

      {/* Local Landmark & Context Section */}
      <section className="py-20 border-t border-gold/10 bg-white/[0.005]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="font-sans">
            <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">
              Premium Aerial Displays
            </div>
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text leading-tight mb-8">
              Illuminating the Skies of <br />
              <em className="text-gold italic">{city}</em>
            </h2>
            <p className="text-[0.92rem] text-text-muted leading-relaxed mb-6">
              {landmarkDetails}
            </p>
            <p className="text-[0.92rem] text-text-muted leading-relaxed">
              {popularEvents}
            </p>
          </div>

          {testimonial ? (
          <div className="border border-gold/15 p-10 rounded bg-black relative overflow-hidden flex flex-col justify-between min-h-[300px]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-radial-glow pointer-events-none opacity-30" />
              <span className="text-gold font-bebas text-5xl opacity-20">“</span>
              <p className="text-lg italic font-light text-text leading-relaxed font-sans mb-8 relative z-10">
                {testimonial.quote}
              </p>
              <div className="font-sans">
                <h4 className="text-gold font-medium text-[0.9rem] tracking-[0.05em]">{testimonial.author}</h4>
                <p className="text-xs text-text-dim mt-0.5">{testimonial.role}</p>
              </div>
            </div>
          ) : content || image ? (
            <div className="flex flex-col gap-6">
              {image && (
                <figure className="relative w-full aspect-[4/3] border border-gold/15 rounded-[3px] overflow-hidden">
                  <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
                  {image.caption && (
                    <figcaption className="absolute bottom-0 inset-x-0 px-4 py-2 bg-black/65 text-[0.66rem] tracking-[0.04em] text-text-dim font-sans leading-relaxed">
                      {image.caption}
                      {image.credit && (
                        <>
                          {' '}(drone formation added). Photo:{' '}
                          <a href={image.credit.source} target="_blank" rel="noopener nofollow" className="underline hover:text-gold">
                            {image.credit.author}
                          </a>
                          ,{' '}
                          <a href={image.credit.licenseUrl} target="_blank" rel="noopener nofollow license" className="underline hover:text-gold">
                            {image.credit.license}
                          </a>
                          , via Wikimedia Commons
                        </>
                      )}
                    </figcaption>
                  )}
                </figure>
              )}
              {content && (
                <div className="border border-gold/15 p-8 rounded bg-black font-sans">
                  <h3 className="text-[0.68rem] tracking-[0.3em] uppercase text-gold mb-5">Where we fly in and around {content.city}</h3>
                  <ul className="space-y-3">
                    {content.places.map((p) => (
                      <li key={p} className="text-[0.92rem] text-text-muted flex gap-3">
                        <span className="text-gold" aria-hidden="true">✦</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {content?.extras && (
        <>
          {/* Planning facts for this city only */}
          <section className="py-16 border-t border-gold/10 font-sans" aria-labelledby="city-facts">
            <div className="max-w-[1200px] mx-auto px-6 md:px-20">
              <h2 id="city-facts" className="font-cormorant text-3xl md:text-4xl font-light text-text mb-10">
                {content.city} at a glance
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
                {[
                  ['Best months', content.extras.season],
                  ['Airspace to plan around', content.extras.airspace],
                  ['Names and messages in', content.extras.scripts],
                  ['Our crew', content.extras.crew],
                ].map(([term, detail]) => (
                  <div key={term} className="border-t border-gold/30 pt-4">
                    <dt className="text-[0.68rem] tracking-[0.2em] uppercase text-gold mb-3">{term}</dt>
                    <dd className="text-[0.92rem] text-text-muted leading-relaxed">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Show ideas made for this city */}
          <section className="py-20 border-t border-gold/10 font-sans" aria-labelledby="city-ideas">
            <div className="max-w-[1200px] mx-auto px-6 md:px-20">
              <h2 id="city-ideas" className="font-cormorant text-3xl md:text-4xl font-light text-text mb-10">
                Show ideas for <em className="text-gold italic">{content.city}</em>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {content.extras.ideas.map((idea) => (
                  <div key={idea.title} className="p-8 border border-gold/10 hover:border-gold/30 rounded bg-white/[0.005] transition-colors duration-300">
                    <h3 className="font-bebas text-gold text-3xl tracking-[0.05em] mb-4">{idea.title}</h3>
                    <p className="text-[0.92rem] text-text-muted leading-relaxed">{idea.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
                <p className="text-[0.95rem] text-text">
                  From <span className="font-bebas text-gold text-2xl tracking-[0.05em]">₹4 lakh</span>, designed for you.
                </p>
                <button
                  onClick={() => openModal(`Drone show ideas for ${city}`, `Tell us your date and venue in ${city}, and we will suggest a design.`)}
                  className="self-start bg-transparent border border-gold/30 hover:border-gold text-gold hover:text-gold-light font-semibold px-8 py-3.5 text-[0.72rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200"
                >
                  Ask for a design idea
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {content && (
        <>
          {slug && <RealShows page={slug} heading={`Real shows we have flown in ${city}`} />}
          <TextSections sections={content.sections} />
          {content.stories && content.stories.length > 0 && (
            <section className="py-16 border-t border-gold/10 font-sans">
              <div className="max-w-[900px] mx-auto px-6">
                <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-6">
                  Shows we have flown in {content.city}
                </h2>
                <ul className="space-y-3">
                  {content.stories.map((st) => (
                    <li key={st.slug}>
                      <Link href={`/stories/${st.slug}`} className="text-gold hover:text-gold-light underline underline-offset-4 text-[0.95rem]">
                        {st.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
          <BookingSteps short />
          <FaqList faqs={content.faqs} heading={`Drone shows in ${content.city}: common questions`} />
          <RelatedLinks currentSlug={content.slug} near={content.extras?.near} />
        </>
      )}

      <Footer onOpenModal={openModal} />

      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        description={modalDesc}
      />
    </main>
  );
}
