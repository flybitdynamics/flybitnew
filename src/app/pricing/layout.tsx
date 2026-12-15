import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show Cost in India 2026 | Pricing Guide | FLYBIT",
  description: "How much does a drone show cost in India? See real pricing for 100 to 200 drone shows, what affects the price, and get a custom quote from FLYBIT Dynamics.",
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
