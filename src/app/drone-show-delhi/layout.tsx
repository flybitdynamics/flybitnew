import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Best Drone Show Company in Delhi NCR | FLYBIT Dynamics",
  description: "Spectacular drone light shows in Delhi, Noida, and Gurugram. Safe, DGCA-approved drone shows for national events, corporate launches, and premium weddings.",
  keywords: [
    "drone show delhi",
    "drone show in delhi",
    "drone light show delhi",
    "drone show company in delhi",
    "drone show ncr cost",
    "wedding drone show delhi"
  ],
  path: '/drone-show-delhi',
}), 'drone-show-delhi', 'Delhi', 'IN-DL', 28.6139, 77.209);

export default function DelhiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
