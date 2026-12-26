'use client';
import React from 'react';
import DroneViewer from './drone3d/DroneViewer';

export default function HeroTechnology() {
  return (
    <section id="hero" className="relative pt-36 pb-16 px-6 md:px-20 overflow-hidden bg-black min-h-[75vh] flex items-center">
      {/* Background Radiance */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 55% 45%, rgba(201,168,76,0.055) 0%, transparent 65%)'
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

      <div className="relative z-10 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center w-full">
        {/* Left Column Text Info */}
        <div className="fade-up hero-inner max-w-[640px]">
          <div className="text-[0.62rem] tracking-[0.4em] uppercase text-gold mb-6 flex items-center gap-4 font-sans">
            <span className="w-10 h-[1px] bg-gold-dim" />
            The Brains Behind The Beauty
          </div>
          
          <h1 className="font-bebas text-[clamp(3.5rem,8vw,7.5rem)] leading-[0.88] tracking-[0.03em] mb-8 text-text">
            <span className="text-gold">DRONE SHOW</span>{' '}<br />
            TECHNOLOGY{' '}
            <span className="block mt-4 text-[clamp(1.7rem,3.4vw,3.1rem)] leading-[1] tracking-[0.04em]">
              THE DRONES, SOFTWARE &amp; SAFETY BEHIND EVERY SHOW
            </span>
          </h1>
          
          <p className="text-[0.95rem] text-text-muted leading-[1.9] max-w-[480px] font-sans mb-10">
            At the heart of every FLYBIT show lies military-grade hardware, proprietary software, and synchronized choreography that pushes the boundaries of what&apos;s possible in the sky.
          </p>

          <div className="flex gap-4 flex-wrap">
            <a 
              href="#hardware" 
              className="bg-gold hover:bg-gold-light text-black font-semibold px-8 py-3.5 text-[0.72rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-300 hover:-translate-y-0.5 inline-block cursor-none border-none text-center"
            >
              Explore Hardware
            </a>
            <a 
              href="#software" 
              className="bg-transparent border border-border hover:border-gold hover:text-gold text-text font-light px-8 py-3.5 text-[0.72rem] tracking-[0.18em] uppercase rounded-[2px] transition-all duration-300 hover:-translate-y-0.5 inline-block cursor-none text-center"
            >
              View Software Suite
            </a>
          </div>
        </div>

        {/* Right Column: interactive 3D show drone */}
        <div className="flex justify-center lg:justify-end w-full">
          <DroneViewer />
        </div>
      </div>
    </section>
  );
}
