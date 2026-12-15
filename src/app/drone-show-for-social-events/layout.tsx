import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show for Social Events & Parties | FLYBIT",
  description: "Drone light shows for anniversaries, family functions, society events and New Year parties. Custom shapes and messages over your venue, across India.",
  keywords: [
    "drone show for social events",
    "social event drone show",
    "private party drone show",
    "community drone show"
  ],
  path: '/drone-show-for-social-events',
});

export default function SocialEventsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
