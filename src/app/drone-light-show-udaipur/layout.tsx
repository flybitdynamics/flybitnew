import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Best Drone Light Show in Udaipur | Cost & Booking | FLYBIT",
  description: "Drone light shows over Udaipur's lakes and palaces for destination weddings and royal celebrations. Designed and flown by FLYBIT Dynamics.",
  keywords: [
    "drone light show udaipur",
    "drone show udaipur",
    "drone show in udaipur",
    "udaipur drone show cost",
    "wedding drone show udaipur",
    "destination wedding drone show"
  ],
  path: '/drone-light-show-udaipur',
}), 'drone-light-show-udaipur', 'Udaipur', 'IN-RJ', 24.5854, 73.7125);

export default function UdaipurLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
