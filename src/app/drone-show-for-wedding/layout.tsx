import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Wedding Drone Show in India: Cost From ₹4 Lakh | FLYBIT",
  description: "Your names, a heart and your wedding date written by drones over the venue. Sangeet, varmala and reception drone shows across India, from ₹4 lakh.",
  keywords: [
    "drone show for wedding",
    "wedding drone show india",
    "drone light show wedding",
    "sangeet drone show"
  ],
  path: '/drone-show-for-wedding',
});

export default function WeddingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
