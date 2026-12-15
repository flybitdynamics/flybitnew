import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Product Launch Drone Show | Brand Reveal | FLYBIT",
  description: "Reveal your product, logo or QR code in the sky with drones. Product launch drone shows that audiences film and share, across India.",
  keywords: [
    "drone show for product launch",
    "product launch drone show cost",
    "brand activation drone show",
    "marketing campaign drone show"
  ],
  path: '/drone-show-for-product-launch',
});

export default function ProductLaunchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
