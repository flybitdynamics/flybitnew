import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Best Drone Show Company in Mumbai | FLYBIT Dynamics",
  description: "Illuminating Mumbai skies. High-density drone shows in Mumbai for corporate milestones, weddings, sports openings, and entertainment events. DGCA certified.",
  keywords: [
    "drone show mumbai",
    "drone show in mumbai",
    "drone light show mumbai",
    "drone show company in mumbai",
    "mumbai drone show cost",
    "wedding drone show mumbai"
  ],
  path: '/drone-show-mumbai',
}), 'drone-show-mumbai', 'Mumbai', 'IN-MH', 19.076, 72.8777);

export default function MumbaiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
