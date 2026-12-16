import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Drone Show in Mumbai | Price & Booking | FLYBIT",
  description: "Custom drone light shows in and around Mumbai for weddings, brand launches and corporate events. Venue airspace checked, permissions handled, from ₹4 lakh.",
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
