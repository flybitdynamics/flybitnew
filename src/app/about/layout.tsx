import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "About FLYBIT Dynamics | Premium Drone Show Company in India",
  description: "Meet FLYBIT Dynamics, the Ahmedabad drone show company flying custom drone light shows across India, with in-house show design and DGCA compliance.",
  keywords: [
    "premium drone show company in india",
    "Best drone show company in India",
    "drone show india",
    "drone show rajasthan",
    "drone show gujarat",
    "drone show delhi",
    "drone show jaipur",
    "drone show udaipur",
    "drone shows in jaipur",
    "drone shows in ahmedabad",
    "drone shows in gujarat"
  ],
  path: '/about',
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
