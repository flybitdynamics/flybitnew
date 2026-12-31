'use client';

import React, { useState, useEffect } from 'react';
import ZoneNotice from '@/components/zone/ZoneNotice';
import { cardAsset, publicAsset } from '@/lib/public-assets';

const HERO_IMAGES = [
  '/hero_section_images/ChatGPT Image Jun 10, 2026, 04_40_14 PM (2).png',
  '/hero_section_images/ChatGPT Image Jun 10, 2026, 04_44_35 PM.png',
  '/hero_section_images/magnific_cDNqawr0eP.png',
  '/hero_section_images/magnific_exactly-150-drones-formin_5xmRn3yKxe.png',
  '/hero_section_images/magnific_exactly-150-drones-formin_ohYrGVN829.png',
  '/hero_section_images/magnific_exactly-160-drones-formin_dIGxWLeXSL.png',
  '/hero_section_images/magnific_exactly-170-drones-creati_SOqYHHwUb8.png',
  '/hero_section_images/magnific_exactly-170-drones-formin_swQWVQol8e.png',
  '/hero_section_images/magnific_hyperrealistic-drone-show_hEYZ7NRvqL.png',
  '/hero_section_images/magnific_photo-a-drone-light-show-_xgCn9HMjfW.png',
  '/hero_section_images/magnific_photo-a-large-crowd-of-pe_l7F0GEVgv9.png',
  '/hero_section_images/magnific_realistic-drone-light-sho_hEYZ1mkvqL.png',
  '/hero_section_images/magnific_swQcNohl8e.png',
  '/hero_section_images/magnific_ultrarealistic-spiritual-_UybVIJcwny.png',
].map((path) => ({ full: publicAsset(path), phone: cardAsset(path) }));

/** The two banner titles, and how long each one stays. */
const TITLES = [
  { tab: 'Welcome', ms: 7000 },
  { tab: 'Call us 6 to 7 weeks before', ms: 11000 },
];

interface HeroProps {
  onOpenModal: (title: string, description: string, city?: string) => void;
}

export default function Hero({ onOpenModal }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  // Highest slide shown so far. Only slides up to one ahead of it get their picture,
  // so the page downloads 2 images at first instead of all 15.
  const [furthest, setFurthest] = useState(0);
  const [title, setTitle] = useState(0);
  // The titles stop changing by themselves once the visitor picks one, and wait while one is being read.
  const [picked, setPicked] = useState(false);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    if (picked || reading) return;
    const id = setTimeout(() => setTitle((n) => (n + 1) % TITLES.length), TITLES[title].ms);
    return () => clearTimeout(id);
  }, [title, picked, reading]);

  const titleClass = (n: number) =>
    `col-start-1 row-start-1 transition-[opacity,transform] duration-700 motion-reduce:transition-none ${title === n ? 'opacity-100' : 'pointer-events-none opacity-0 translate-y-4'}`;


  // Extend images array with a clone of the first image for seamless looping
  const extendedImages = [...HERO_IMAGES, HERO_IMAGES[0]];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => prev + 1);
      // One slide further each tick; it never shrinks, so seen slides keep their picture.
      setFurthest((f) => Math.min(f + 1, HERO_IMAGES.length - 1));
    }, 4000); // Hold for 4 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (currentIndex === HERO_IMAGES.length) {
      // We've reached the clone of the first image. Wait for the slide animation to finish.
      const timeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(0);
      }, 1000); // matches the duration-1000 class
      return () => clearTimeout(timeout);
    } else if (!isTransitioning) {
      // Re-enable the transition shortly after instantly jumping back to the first image
      const timeout = setTimeout(() => setIsTransitioning(true), 50);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, isTransitioning]);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden bg-black"
    >
      {/* Ask the browser for the first picture straight away: the small copy on phones, the full one elsewhere. */}
      <link rel="preload" as="image" href={HERO_IMAGES[0].phone} media="(max-width: 767.98px)" fetchPriority="high" />
      <link rel="preload" as="image" href={HERO_IMAGES[0].full} media="(min-width: 768px)" fetchPriority="high" />

      {/* Background Image Slider — smaller frame on mobile only */}
      <div className="absolute left-1/2 -translate-x-1/2 top-20 w-[88%] max-w-[400px] h-[36vh] md:inset-0 md:left-0 md:top-0 md:translate-x-0 md:w-full md:max-w-none md:h-full pointer-events-none opacity-40 overflow-hidden">
        <div 
          className={`flex w-full h-full ${isTransitioning ? 'transition-transform duration-1000 ease-in-out' : ''}`}
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {extendedImages.map((image, idx) => {
            // The last slide is a copy of the first, already downloaded.
            const show = idx <= furthest + 1 || idx === extendedImages.length - 1;
            return (
            <div
              key={idx}
              className={`flex-shrink-0 w-full h-full ${show ? 'bg-(image:--phone) md:bg-(image:--full)' : ''}`}
              style={{
                // The browser downloads only the one that its screen size uses.
                '--phone': `url('${image.phone}')`,
                '--full': `url('${image.full}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 35%',
              } as React.CSSProperties}
            />
            );
          })}
        </div>
      </div>

      {/* Background gradients matching original design */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 90% 70% at 50% 75%, rgba(201, 168, 76, 0.07) 0%, transparent 65%),
            radial-gradient(ellipse 50% 40% at 15% 20%, rgba(201, 168, 76, 0.03) 0%, transparent 60%)
          `,
        }}
      />

      {/* Grid overlay matching original design */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(201, 168, 76, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201, 168, 76, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '70px 70px',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 85%, black 15%, transparent 65%)',
          maskImage: 'radial-gradient(ellipse at 50% 85%, black 15%, transparent 65%)',
        }}
      />

      {/* Animated SVG stars overlay */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="glow" cx="50%" cy="70%" r="40%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#C9A84C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="720" cy="630" rx="500" ry="180" fill="url(#glow)" />

        {/* Animated drone dots */}
        <g fill="rgba(201, 168, 76, 0.7)">
          <circle cx="200" cy="180" r="1.5">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="3.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="380" cy="120" r="1">
            <animate attributeName="opacity" values="1;0.2;1" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <circle cx="1100" cy="160" r="1.5">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="1280" cy="220" r="1">
            <animate attributeName="opacity" values="1;0.3;1" dur="3.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="600" cy="80" r="1">
            <animate attributeName="opacity" values="0.5;1;0.5" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="860" cy="100" r="1.5">
            <animate attributeName="opacity" values="0.2;0.8;0.2" dur="3.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="150" cy="400" r="1">
            <animate attributeName="opacity" values="0.7;0.2;0.7" dur="2.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="1350" cy="380" r="1.5">
            <animate attributeName="opacity" values="0.3;0.9;0.3" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Hero drone formation SVG */}
        <g transform="translate(660, 580)" fill="none">
          <g fill="rgba(201, 168, 76, 0.5)">
            <circle cx="0" cy="-80" r="2">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;0,-4;0,0"
                dur="4s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="50" cy="-60" r="2.5">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;2,-3;0,0"
                dur="3.5s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="-50" cy="-60" r="2.5">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;-2,-3;0,0"
                dur="3.8s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="90" cy="-30" r="2">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;3,-2;0,0"
                dur="4.2s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="-90" cy="-30" r="2">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;-3,-2;0,0"
                dur="3.9s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="120" cy="10" r="2.5">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;4,0;0,0"
                dur="4.5s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="-120" cy="10" r="2.5">
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0;-4,0;0,0"
                dur="4.1s"
                repeatCount="indefinite"
              />
            </circle>
          </g>
        </g>
      </svg>

      {/* Hero Content */}
      <div className="relative z-10 text-left px-6 md:px-20 max-w-[1440px] w-full mx-auto select-none pt-32 pb-28 md:pt-28 md:pb-10">
        {/* Always in view, so the notice is found even before the title changes */}
        <div role="group" aria-label="Banner messages" className="mb-7 flex gap-x-2 md:mb-9 md:gap-x-3 font-sans">
          {TITLES.map((x, n) => (
            <button
              key={x.tab}
              type="button"
              aria-pressed={title === n}
              onClick={() => { setTitle(n); setPicked(true); }}
              className={`min-h-11 cursor-pointer whitespace-nowrap rounded-t-[3px] bg-black/75 px-3 border-b-2 text-left text-[0.8rem] min-[400px]:text-[0.88rem] md:text-[0.95rem] transition-colors md:cursor-none ${title === n ? 'border-gold text-gold' : 'border-white/25 text-white/85 hover:border-gold hover:text-gold'}`}
            >
              {x.tab}
            </button>
          ))}
        </div>

        <div
          className="grid items-center"
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setReading(true); }}
          onPointerLeave={() => setReading(false)}
          onFocus={() => setReading(true)}
          onBlur={() => setReading(false)}
        >
        <div className={titleClass(0)} inert={title !== 0}>
        <h1 className="text-[0.65rem] tracking-[0.4em] uppercase text-gold mb-6 flex items-center justify-start gap-4 font-sans font-medium">
          <span className="w-10 h-[1px] bg-gold-dim" />
          India&apos;s Premier Drone Light Show Company
        </h1>
        <div className="font-bebas text-[clamp(4.5rem,min(13vw,20vh),12rem)] leading-[0.86] tracking-[0.03em] mb-8">
          <span className="text-gold block">FLYBIT</span>
          <span className="text-text block">DYNAMICS</span>
        </div>
        <p className="text-[0.95rem] text-white max-w-[480px] mb-10 leading-[1.9] tracking-[0.02em] font-sans">
          FLYBIT Dynamics is a drone light show company in India, based in Ahmedabad. Up to 200 drones draw your names, logo or story in the night sky, for weddings, corporate launches and festivals. Shows from ₹4 lakh.
        </p>
        <div className="flex gap-5 justify-start flex-wrap">
          <button
            onClick={() =>
              onOpenModal(
                'Book a Show',
                "Tell us about your event and we'll create the perfect aerial spectacle for you."
              )
            }
            className="bg-gold hover:bg-gold-light text-black font-medium px-11 py-4 text-[0.75rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-200 cursor-pointer md:cursor-none hover:-translate-y-1 font-sans"
          >
            Book a Show
          </button>
          <a
            href="#showcase"
            className="border border-text/18 hover:border-gold text-text hover:text-gold font-light px-11 py-4 text-[0.75rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-200 md:cursor-none hover:-translate-y-1 inline-block font-sans"
          >
            See Showcase
          </a>
        </div>
        </div>

        {/* Second title: how early to call, by zone */}
        <div className={titleClass(1)} inert={title !== 1}>
          <ZoneNotice onOpenModal={onOpenModal} onUse={() => setPicked(true)} />
        </div>
        </div>
      </div>

      {/* Scroll indicator */}
      {/* <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-text-dim text-[0.6rem] tracking-[0.2em] uppercase font-sans">
        <div
          className="w-[1px] h-11 scroll-line-animate"
          style={{
            background: 'linear-gradient(to bottom, var(--color-gold-dim), transparent)',
          }}
        />
        Scroll
      </div> */}
    </section>
  );
}
