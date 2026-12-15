import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Drone Show for Sports & Entertainment Events | FLYBIT",
  description: "Drone shows for stadium openings, tournaments, concerts and fan events: team logos, trophies and messages in the sky, designed and flown by FLYBIT.",
  keywords: [
    "drone show for sports and entertainment",
    "concert drone show",
    "stadium drone show",
    "music festival drone show"
  ],
  path: '/drone-show-for-sports-entertainment',
});

export default function SportsEntertainmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
