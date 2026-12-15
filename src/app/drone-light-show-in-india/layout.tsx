import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flybitdynamics.com';
const PAGE_PATH = '/drone-light-show-in-india';

export const metadata: Metadata = pageMetadata({
  title: 'Drone Light Show in India | Drone Show Company | FLYBIT',
  description:
    'Book a drone light show anywhere in India. FLYBIT Dynamics designs and flies DGCA-compliant drone shows for weddings, corporate events, festivals and public events.',
  keywords: [
    'drone light show',
    'drone show',
    'drone light show india',
    'drone show india',
    'drone light show company india',
    'best drone light show india',
    'drone show company in india',
    'wedding drone light show india',
    'corporate drone light show india',
  ],
  path: PAGE_PATH,
});

const pageSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}${PAGE_PATH}#webpage`,
      url: `${SITE_URL}${PAGE_PATH}`,
      name: 'Drone Light Show India | FLYBIT Dynamics',
      description:
        'Book a spectacular drone light show in India. FLYBIT Dynamics delivers DGCA-certified synchronized drone light shows nationwide.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}${PAGE_PATH}#service`,
      name: 'Drone Light Show India',
      serviceType: 'Drone Light Show',
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: {
        '@type': 'Country',
        name: 'India',
      },
      description:
        'Premium drone light show services across India — synchronized aerial displays for weddings, corporate events, festivals, and government celebrations.',
      url: `${SITE_URL}${PAGE_PATH}`,
    },
  ],
};

export default function DroneLightShowInIndiaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      {children}
    </>
  );
}
