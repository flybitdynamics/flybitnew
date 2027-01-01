import type { Metadata } from 'next';

/** One place for the business facts and shared SEO pieces used across the site. */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flybitdynamics.com').replace(/\/$/, '');
export const SITE_NAME = 'FLYBIT Dynamics';
/** The company line, written the same everywhere: under the logo, in the footer and in the data search engines read. */
export const TAGLINE = 'The Drone Show Company';

/** Default share image (1200 × 630 JPEG; WhatsApp, Facebook and LinkedIn all show JPEG). */
export const OG_IMAGE = {
  url: `${SITE_URL}/og/flybit-drone-show-company.jpg`,
  width: 1200,
  height: 630,
  alt: 'FLYBIT, The Drone Show Company: drone light show in the night sky in India',
};

/** Our Google Business Profile on Maps, and the link that opens its "write a review" box. */
export const GOOGLE_PROFILE_URL = 'https://www.google.com/maps/place/?q=place_id:ChIJY3ne65SdXjkRygMuZxkPlLU';
export const GOOGLE_REVIEW_URL = 'https://g.page/r/CcoDLmcZD5S1EBE/review';

export const BUSINESS = {
  name: SITE_NAME,
  legalName: 'FLYBIT Dynamics',
  foundingDate: '2024',
  email: 'flybitdynamics@gmail.com',
  phones: ['+918238220357', '+918238220347'],
  address: {
    streetAddress: '511, Satyamev Eminence, Science City Road, Sola',
    addressLocality: 'Ahmedabad',
    addressRegion: 'Gujarat',
    postalCode: '380060',
    addressCountry: 'IN',
  },
  geo: { latitude: 23.0525, longitude: 72.531 },
  sameAs: [
    GOOGLE_PROFILE_URL,
    'https://www.linkedin.com/company/flybitdynamics/',
    'https://www.instagram.com/flybitdynamics',
    'https://www.youtube.com/@FlybitDynamics',
    'https://www.facebook.com/flybitdynamics/',
    'https://x.com/flybitdynamics',
  ],
};

export const ORG_ID = `${SITE_URL}/#organization`;
export const BUSINESS_ID = `${SITE_URL}/#localbusiness`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Social share images must not be AVIF/WebP-only formats some apps refuse; fall back to the default. */
export function shareImage(url?: string | null): string {
  if (!url) return OG_IMAGE.url;
  const clean = url.split('?')[0].toLowerCase();
  if (clean.endsWith('.avif') || clean.endsWith('.svg')) return OG_IMAGE.url;
  return absoluteUrl(url);
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string | null;
  type?: 'website' | 'article';
}

/** Full metadata for a page: title, description, canonical, Open Graph and Twitter card. */
export function pageMetadata({ title, description, path, keywords, image, type = 'website' }: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  const img = image ? { url: shareImage(image) } : OG_IMAGE;
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_IN',
      type,
      images: [img],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [img.url],
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export function faqJsonLd(faqs: FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

interface ServiceInput {
  name: string;
  serviceType: string;
  description: string;
  path: string;
  areaServed?: { type: 'City' | 'State' | 'Country'; name: string }[];
  audience?: string;
}

/** A Service offered by the business. Cities go in areaServed: the business has one office, in Ahmedabad. */
export function serviceJsonLd({ name, serviceType, description, path, areaServed, audience }: ServiceInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name,
    serviceType,
    description,
    url: absoluteUrl(path),
    provider: { '@id': BUSINESS_ID },
    brand: { '@id': ORG_ID },
    areaServed: (areaServed || [{ type: 'Country', name: 'India' }]).map((a) => ({ '@type': a.type, name: a.name })),
    ...(audience ? { audience: { '@type': 'Audience', audienceType: audience } } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl('/pricing'),
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      priceSpecification: {
        '@type': 'PriceSpecification',
        minPrice: 400000,
        priceCurrency: 'INR',
      },
    },
  };
}

/** Render one or more JSON-LD objects safely inside a <script> tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
