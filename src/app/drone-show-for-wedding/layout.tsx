import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Wedding Drone Show Cost in India: From ₹4 Lakh | FLYBIT",
  description: "Your names, a heart and your wedding date drawn by drones. See what a wedding drone show costs, which function suits it and what your venue needs. From ₹4 lakh.",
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
