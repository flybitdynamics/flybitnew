import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Advanced Drone Show Technology | FLYBIT Dynamics",
  description: "The technology behind FLYBIT drone shows: RTK GPS positioning, in-house show design software, safety checks and synchronized music and lights.",
  keywords: [
    "drone show india",
    "Best drone show company in India",
    "premium drone show company in india",
    "drone show rajasthan",
    "drone show jaipur",
    "drone show udaipur",
    "drone show delhi",
    "drone show gujarat",
    "drone shows in jaipur",
    "drone shows in ahmedabad",
    "drone shows in gujarat",
    "drone light show india",
    "drone show technology"
  ],
  path: '/technology',
});

export default function TechnologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
