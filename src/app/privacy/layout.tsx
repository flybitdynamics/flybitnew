import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | FLYBIT Dynamics",
  description: "Read the Privacy Policy for FLYBIT Dynamics. Review our practices regarding data privacy, contact forms, cookies, and protection measures.",
  keywords: [
    "privacy policy",
    "flybit dynamics privacy",
    "data protection"
  ],
  path: '/privacy',
});

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
