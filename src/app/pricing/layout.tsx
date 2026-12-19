import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show Cost in India 2026: From ₹4 Lakh | FLYBIT",
  description: "How much does a drone show cost in India? FLYBIT drone shows start from ₹4 lakh for 100 to 200 drones. See what changes the price and get your price on a call.",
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
