import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Birthday Drone Show in India | FLYBIT Dynamics",
  description: "A name, an age and a birthday cake drawn in light by drones. Birthday and milestone drone shows across India, designed by FLYBIT Dynamics.",
  keywords: [
    "drone show for birthday",
    "birthday drone show cost",
    "drone show birthday party",
    "private event drone show"
  ],
  path: '/drone-show-for-birthday',
});

export default function BirthdayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
