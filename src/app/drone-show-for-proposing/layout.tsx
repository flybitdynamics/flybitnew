import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Marriage Proposal Drone Show in India | FLYBIT",
  description: "Ask the question in the sky: a ring, a heart and “Will you marry me?” flown by drones and planned in secret with you. Proposal drone shows across India.",
  keywords: [
    "drone show for proposing",
    "proposal drone show cost",
    "will you marry me drone show",
    "surprise proposal drone show"
  ],
  path: '/drone-show-for-proposing',
});

export default function ProposingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
