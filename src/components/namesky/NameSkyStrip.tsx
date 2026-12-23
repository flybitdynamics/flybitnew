'use client';

import React, { useState } from 'react';

/** A one-line invitation to the "See your name in the sky" page. The name travels after the #, so it never reaches a server. */
export default function NameSkyStrip({ occasion = 'wedding' }: { occasion?: string }) {
  const [name, setName] = useState('');

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const text = name.trim();
    window.location.assign(`/name-in-the-sky${text ? `#${new URLSearchParams({ a: text, o: occasion })}` : ''}`);
  };

  return (
    <section className="border-y border-gold/15 bg-black font-sans" aria-label="See your name in the sky">
      <div className="max-w-[1440px] mx-auto px-6 md:px-20 py-10 md:py-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-center">
        <div>
          <h2 className="font-cormorant text-3xl md:text-[2.6rem] font-light text-text leading-tight">
            See your name <em className="text-gold italic">in the sky</em>
          </h2>
          <p className="mt-2 text-[0.92rem] text-text-muted leading-relaxed">Type a name and watch up to 200 drones write it in lights, then see it over your own venue with your phone camera. The preview is free.</p>
        </div>
        <form onSubmit={go} className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            autoComplete="off"
            aria-label="Name to write in the sky"
            placeholder="Your name"
            className="min-w-0 flex-1 bg-white/[0.04] border border-white/20 focus:border-gold outline-none rounded-[2px] px-4 text-[16px] text-text placeholder:text-white/55 transition-colors"
          />
          <button type="submit" className="min-h-[52px] px-6 md:px-9 bg-gold hover:bg-gold-light text-black font-semibold text-[0.88rem] rounded-[2px] transition-colors whitespace-nowrap">
            Light it up
          </button>
        </form>
      </div>
    </section>
  );
}
