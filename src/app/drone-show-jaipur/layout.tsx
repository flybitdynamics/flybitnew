import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { withCityExtras } from '@/lib/seo/city-server';

export const metadata: Metadata = withCityExtras(pageMetadata({
  title: "Drone Show in Jaipur, Rajasthan | FLYBIT Dynamics",
  description: "Drone light shows in Jaipur for palace weddings, festivals and corporate events across Rajasthan. Custom designs and permissions handled by FLYBIT.",
  keywords: [
    "drone show jaipur",
    "drone show in jaipur",
    "drone light show jaipur",
    "drone light show jaipur cost",
    "drone show company in rajasthan",
    "wedding drone show jaipur"
  ],
  path: '/drone-show-jaipur',
}), 'drone-show-jaipur', 'Jaipur', 'IN-RJ', 26.9124, 75.7873);

export default function JaipurLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
