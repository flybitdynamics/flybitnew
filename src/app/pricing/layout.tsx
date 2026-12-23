import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show Cost in India 2026–27: From ₹4 Lakh | FLYBIT",
  description: "See what 100, 150 and 200 drones can draw, and what a wedding, proposal, birthday or corporate drone show costs in your city. From ₹4 lakh, permissions included.",
  keywords: [
    "drone show cost",
    "price of drone show",
    "drone light show price",
    "drone light show cost",
    "drone show price",
    "drone show cost in india",
    "drone light show cost in india",
    "drone show pricing india"
  ],
  path: '/pricing',
});

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
