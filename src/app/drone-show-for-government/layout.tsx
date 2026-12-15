import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show for Government & National Events | FLYBIT",
  description: "Drone light shows for Republic Day, Independence Day, state festivals and public inaugurations. Flag, map and message formations, DGCA-compliant.",
  keywords: [
    "drone show for government",
    "government drone show cost",
    "national event drone show",
    "tourism drone show india"
  ],
  path: '/drone-show-for-government',
});

export default function GovernmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
