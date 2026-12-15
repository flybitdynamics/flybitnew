import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show for Religious & Spiritual Events | FLYBIT",
  description: "Deities, sacred symbols and temple outlines in light for festivals, temple openings, Ram Navami and Hanuman Jayanti. A smoke-free alternative to fireworks.",
  keywords: [
    "drone show for spiritual",
    "spiritual drone show india",
    "temple drone show",
    "cultural festival drone show"
  ],
  path: '/drone-show-for-spiritual',
});

export default function SpiritualLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
