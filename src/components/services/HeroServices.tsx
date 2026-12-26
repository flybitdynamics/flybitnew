'use client';
import React from 'react';
import SkyFormation from './SkyFormation';

export default function HeroServices() {
  return (
    <section id="hero" className="relative pt-36 pb-16 px-6 md:px-20 overflow-hidden bg-black">
      {/* Background Radiance */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          background: 'radial-gradient(ellipse 70% 60% at 60% 40%, rgba(201,168,76,0.06) 0%, transparent 65%)'
        }}
      />
      
      {/* Grid overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(201,168,76,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.025) 1px, transparent 1px)',
          backgroundSize: '70px 70px',
          maskImage: 'radial-gradient(ellipse at 70% 50%, black 10%, transparent 60%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 70% 50%, black 10%, transparent 60%)'
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        {/* Left Info Column */}
        <div className="fade-up hero-inner max-w-[700px]">
          <div className="text-[0.62rem] tracking-[0.22em] md:tracking-[0.4em] uppercase text-gold mb-6 flex items-center gap-4 font-sans">
            <span className="w-10 h-[1px] bg-gold-dim" />
            One Technology. Infinite Possibilities.
          </div>
          
          <h1 className="font-bebas text-[clamp(3.5rem,8vw,7.5rem)] leading-[0.88] tracking-[0.03em] mb-8 text-text">
            <span className="text-gold">DRONE LIGHT</span>{' '}<br />
            SHOWS{' '}
            <span className="block mt-4 text-[clamp(1.7rem,3.4vw,3.1rem)] leading-[1] tracking-[0.04em]">
              FOR WEDDINGS, LAUNCHES &amp; FESTIVALS ACROSS INDIA
            </span>
          </h1>
          
          <p className="text-[0.95rem] text-text-muted leading-[1.9] max-w-[480px] font-sans">
            From our base in Ahmedabad, FLYBIT Dynamics transforms your vision into breathtaking aerial experiences. From corporate drone shows to cultural spectacles, our teams deliver certified operations nationwide—from a drone show delhi to a drone show rajasthan.
          </p>
        </div>

        {/* Right column: live drone formation */}
        <div className="flex justify-center md:justify-end">
          <SkyFormation />
        </div>
      </div>
    </section>
  );
}
