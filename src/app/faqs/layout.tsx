import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Frequently Asked Questions (FAQ) | FLYBIT Dynamics",
  description: "Have questions about drone light shows? Find answers regarding pricing packages, swarm sizes, wind/weather policies, and DGCA flight approvals.",
  keywords: [
    "drone show faq",
    "frequently asked questions",
    "flybit dynamics faq"
  ],
  path: '/faqs',
});

export default function FAQsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
