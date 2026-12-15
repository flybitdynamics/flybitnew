import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Corporate Drone Show for Events & Launches | FLYBIT",
  description: "Your logo and brand story flown by drones. Corporate drone shows for annual days, conferences, anniversaries and launches across India.",
  keywords: [
    "drone show for corporate",
    "corporate event drone show",
    "brand drone show",
    "conference drone show"
  ],
  path: '/drone-show-for-corporate',
});

export default function CorporateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
