'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingModal from '@/components/BookingModal';
import ServiceImageSlider from '@/components/services/ServiceImageSlider';
import { SERVICE_IMAGES, type ServiceImageCategory } from '@/lib/services/serviceImages';
import JsonLd from '@/components/seo/JsonLd';
import { TextSections, IdeasGrid, DroneTiers, BookingSteps, FaqList, RelatedLinks } from '@/components/seo/RichSections';
import { OCCASIONS } from '@/lib/seo/occasions';
import RealShows from '@/components/RealShows';
import QuickPrice from '@/components/seo/QuickPrice';
import WeddingPlan from '@/components/seo/WeddingPlan';
import NameSkyStrip from '@/components/namesky/NameSkyStrip';
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '@/lib/seo/site';

/** Pages where a name in the sky fits, and the occasion the tool opens with. */
const NAME_SKY: Record<string, string> = {
  'drone-show-for-wedding': 'wedding',
  'drone-show-for-proposing': 'proposal',
  'drone-show-for-birthday': 'birthday',
  'drone-show-for-social-events': 'birthday',
  'drone-show-for-corporate': 'brand',
  'drone-show-for-product-launch': 'brand',
};

interface CategoryLandingPageProps {
  title: string;
  keyword: string;
  eyebrow: string;
  introText: string;
  detailText: string;
  imageKey: ServiceImageCategory;
  pills: string[];
  ctaText: string;
  /** The page's address without the slash, e.g. 'drone-show-for-wedding'. Adds the rich content and schema. */
  slug?: string;
}

export default function CategoryLandingPage({
  title,
  keyword,
  eyebrow,
  introText,
  detailText,
  imageKey,
  pills,
  ctaText,
  slug,
}: CategoryLandingPageProps) {
  const isWedding = slug === 'drone-show-for-wedding';
  const content = slug ? OCCASIONS[slug] : undefined;
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');

  const openModal = (mTitle: string, mDesc: string) => {
    setModalTitle(mTitle);
    setModalDesc(mDesc);
    setModalOpen(true);
  };

  const images = SERVICE_IMAGES[imageKey] || [];

  return (
    <main className="min-h-screen bg-black text-text selection:bg-gold selection:text-black">
      {content && (
        <>
          <JsonLd
            data={serviceJsonLd({
              name: content.name,
              serviceType: content.serviceType,
              description: introText,
              path: `/${content.slug}`,
              audience: content.audience,
            })}
          />
          <JsonLd data={faqJsonLd(content.faqs)} />
          <JsonLd
            data={breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Services', path: '/services' },
              { name: content.name, path: `/${content.slug}` },
            ])}
          />
        </>
      )}
      <Navbar onOpenModal={openModal} />

      {/* Hero Section */}
      <section className="relative pt-36 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-black border-b border-gold/10">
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
          <div className="text-[0.65rem] tracking-[0.4em] uppercase text-gold mb-6 flex items-center justify-center gap-3 font-sans font-medium">
            <span className="w-6 h-[1px] bg-gold-dim" />
            {eyebrow}
            <span className="w-6 h-[1px] bg-gold-dim" />
          </div>
          <h1 className="font-cormorant text-5xl md:text-7xl font-light text-text leading-tight mb-8">
            {isWedding ? (
              <>Wedding Drone Shows <em className="text-gold italic">in India</em></>
            ) : (
              <>Bespoke <em className="text-gold italic">{title}</em></>
            )}
          </h1>
          <p className="text-[0.98rem] text-text-muted max-w-[700px] mx-auto leading-[1.8] font-sans">
            {introText}
          </p>
          {isWedding && (
            <QuickPrice
              message={"Hi Flybit, I'd like a price for a wedding drone show.\nCity: \nVenue: \nWedding date: "}
              note="Your names, a heart and the date, with design, permissions and crew"
            />
          )}
        </div>
      </section>

      {slug && NAME_SKY[slug] && <NameSkyStrip occasion={NAME_SKY[slug]} />}

      {/* Detailed Focus Grid */}
      <section className="py-20 bg-dark-2/10 font-sans">
        <div className="max-w-[1440px] mx-auto px-6 md:px-20 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column content */}
          <div>
            <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">
              Premium Sky Art
            </div>
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text leading-tight mb-8">
              Write Your Story <em className="text-gold italic">in Light</em>
            </h2>
            <p className="text-[0.92rem] text-text-muted leading-relaxed mb-8">
              {detailText}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-10">
              {pills.map((pill) => (
                <div
                  key={pill}
                  className="p-3 border border-border/30 rounded-[2px] text-[0.78rem] text-text-muted tracking-wide flex items-center gap-2 hover:border-gold/25 transition-all"
                >
                  <span className="text-gold text-[0.65rem]">⚡</span>
                  {pill}
                </div>
              ))}
            </div>

            <button
              onClick={() => openModal(ctaText, `Enquire for a customized ${keyword} display proposal.`)}
              className="bg-gold hover:bg-gold-light text-black font-semibold px-10 py-4 text-[0.75rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200"
            >
              {ctaText}
            </button>
          </div>

          {/* Right Column: Visual Frame Slider */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="relative w-full max-w-[460px] aspect-[4/3] md:aspect-square bg-black border border-gold/10 rounded-[3px] overflow-hidden isolate">
              <div className="absolute top-[-1px] left-[-1px] w-3.5 h-3.5 border-t-[1.5px] border-l-[1.5px] border-gold/40 z-10 pointer-events-none" />
              <div className="absolute top-[-1px] right-[-1px] w-3.5 h-3.5 border-t-[1.5px] border-r-[1.5px] border-gold/40 z-10 pointer-events-none" />
              <div className="absolute bottom-[-1px] left-[-1px] w-3.5 h-3.5 border-b-[1.5px] border-l-[1.5px] border-gold/40 z-10 pointer-events-none" />
              <div className="absolute bottom-[-1px] right-[-1px] w-3.5 h-3.5 border-b-[1.5px] border-r-[1.5px] border-gold/40 z-10 pointer-events-none" />
              <ServiceImageSlider images={images} alt={title} />
            </div>
          </div>

        </div>
      </section>

      {slug && <RealShows page={slug} />}

      {isWedding && <WeddingPlan />}

      {content && (
        <>
          <TextSections sections={content.sections} />
          <IdeasGrid heading={content.ideasHeading} ideas={content.ideas} />
          <DroneTiers tiers={content.tiers} name={content.name} />
          <BookingSteps />
          <FaqList faqs={content.faqs} heading={`${content.name}: common questions`} />
        </>
      )}

      {/* Booking CTA section */}
      <section className="py-20 border-t border-gold/10 bg-dark-3/10 font-sans">
        <div className="max-w-[800px] mx-auto px-6 text-center">
          <h3 className="font-cormorant text-4xl text-text font-light mb-6">
            Plan a Custom Swarm Performance
          </h3>
          <p className="text-[0.92rem] text-text-muted leading-relaxed mb-10">
            Send us your venue name or a Google Maps link and your date. We will check the site, the permissions and the drone count, and send a custom quote.
          </p>
          <button
            onClick={() => openModal('Request Custom Quote', `Book a premium ${keyword} design.`)}
            className="bg-transparent border border-gold/30 hover:border-gold text-gold hover:text-gold-light font-semibold px-8 py-3.5 text-[0.72rem] tracking-[0.15em] uppercase rounded-[2px] transition-colors duration-200"
          >
            Get Feasibility Assessment
          </button>
        </div>
      </section>

      {content && <RelatedLinks occasions={content.related} currentSlug={content.slug} />}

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
