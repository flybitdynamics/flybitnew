'use client';

import React from 'react';
import FadeUp from './FadeUp';
import ShowStudio from './showstudio/ShowStudio';

interface PricingProps {
  onOpenModal: (title: string, description: string) => void;
}

/* Home-page "Design your show" section: a live show studio in place of the
   old picture-and-slider pricing preview. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- props kept for the page's existing call
export default function Pricing(_props: PricingProps) {
  return (
    <section id="pricing" className="bg-black px-6 md:px-20 py-6 overflow-hidden">
      <div className="max-w-[1440px] mx-auto">
        <FadeUp className="font-sans mb-10 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-end">
          <div>
            <div className="eyebrow text-[0.62rem] tracking-[0.4em] uppercase text-gold mb-5">Show Studio · Live preview</div>
            <h2 className="font-cormorant text-4xl md:text-5xl font-light text-text leading-tight">
              Design your show. <em className="text-gold italic">Watch it fly.</em>
            </h2>
          </div>
          <p className="text-[0.9rem] text-text-muted leading-relaxed max-w-[560px]">
            Type a name, draw a shape or pick a formation, and watch up to 500 drones take off and fly it, planned the same way we plan
            every real show. This is a design preview: our own fleet flies shows of up to 200 drones. Every show is tailored to your budget and imagination: tell us what you&apos;d like and we&apos;ll quote it.
          </p>
        </FadeUp>
        <FadeUp delay={100}>
          <ShowStudio />
        </FadeUp>
      </div>
    </section>
  );
}
