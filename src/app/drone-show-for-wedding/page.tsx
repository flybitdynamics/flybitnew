'use client';

import React from 'react';
import CategoryLandingPage from '@/components/CategoryLandingPage';

export default function WeddingDroneShowPage() {
  return (
    <CategoryLandingPage
      slug="drone-show-for-wedding"
      title="Wedding Drone Shows"
      keyword="drone show for wedding"
      eyebrow="Weddings & Celebrations"
      introText="Your names, a heart and your wedding date, drawn by up to 200 drones above your venue and timed to your song. We fly wedding drone shows across India, and design each one for the couple."
      detailText="Tell us how you met, what you both love and which song matters. We turn it into a short show in the sky, share a 3D preview for your approval, and take care of the permissions and safety."
      imageKey="weddings"
      pills={[
        "Couple Initials & Monograms",
        "Animated Love Timelines",
        "Airspace & Safety Approvals",
        "Custom Music Synchronization",
        "Varmala & Sangeet Finales",
        "Bespoke 3D Sky Portraits"
      ]}
      ctaText="Book Wedding Show"
    />
  );
}
