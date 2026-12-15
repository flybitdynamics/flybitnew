import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "What is a Drone Light Show? Swarm Tech & Guide | FLYBIT",
  description: "What is a drone light show, how does it work, how long does it last and what does it cost in India? A clear guide from FLYBIT Dynamics.",
  keywords: [
    "what is a drone light show",
    "drone light show",
    "drone show",
    "drone light show company",
    "drone show company",
    "drone show technology",
    "how do drone shows work"
  ],
  path: '/what-is-a-drone-light-show',
});

export default function WhatIsDroneShowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
