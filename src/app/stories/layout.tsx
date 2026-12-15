import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: 'Drone Show Stories & Case Studies | FLYBIT Dynamics',
  description:
    'Real drone shows flown by FLYBIT Dynamics: weddings, temple festivals, government events and launches in Ahmedabad, Gujarat and across India, with reels.',
  keywords: [
    'drone show case study',
    'drone show video india',
    'drone show ahmedabad',
    'drone show gujarat',
    'wedding drone show video',
    'best drone show company in india',
  ],
  path: '/stories',
});

export default function StoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
