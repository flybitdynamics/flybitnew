import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

export const metadata: Metadata = pageMetadata({
  title: 'Company Profile 2026 | Drone Light Show Company in India | FLYBIT Dynamics',
  description:
    'Download the FLYBIT Dynamics company profile (PDF, 31 pages): drone light shows for weddings, corporate launches, government events, festivals, sports and tourism. 200-drone fleet, DGCA-certified pilots, Ahmedabad.',
  keywords: [
    'drone show company profile',
    'drone light show company India',
    'drone show company Ahmedabad',
    'drone show Gujarat',
    'wedding drone show',
    'corporate drone show',
    'product launch drone show',
    'government drone show',
    'Navratri drone show',
    'Ram Navami drone show',
    'FLYBIT Dynamics brochure',
  ],
  path: '/company-profile',
  image: '/og/flybit-dynamics-company-profile-2026.jpg',
});

export default function CompanyProfileLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
