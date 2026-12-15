import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: 'Drone Show Portfolio: Photos & Videos | FLYBIT Dynamics',
  description:
    'Photos, show reels and behind-the-scenes videos of FLYBIT drone light shows: weddings, festivals, corporate launches and public events across India.',
  keywords: [
    'drone show portfolio',
    'drone show photos',
    'drone light show video',
    'drone show gallery india',
  ],
  path: '/portfolio',
});

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
