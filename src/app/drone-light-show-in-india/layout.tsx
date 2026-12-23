import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { INDIA_FAQS } from '@/lib/seo/india';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo/site';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flybitdynamics.com';
const PAGE_PATH = '/drone-light-show-in-india';

export const metadata: Metadata = pageMetadata({
  title: 'Drone Light Show Company in India | FLYBIT Dynamics',
  description:
    'FLYBIT is a drone light show company in India with its own 200 drones. See real shows, what to ask before you book, cities we serve and prices from ₹4 lakh.',
  keywords: [
    'drone light show',
    'drone show',
    'drone light show india',
    'drone show india',
    'drone light show company india',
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
      name: 'Drone Light Show Company in India | FLYBIT Dynamics',
      description:
        'FLYBIT Dynamics is a drone light show company in Ahmedabad that flies shows across India with its own fleet of 200 drones.',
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
        'Drone light shows across India for weddings, corporate events, festivals, government events and sports, with 100 to 200 drones.',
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
      <JsonLd data={faqJsonLd(INDIA_FAQS)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Drone Light Show Company in India', path: PAGE_PATH }])} />
      {children}
    </>
  );
}
