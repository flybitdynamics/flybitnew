import type { Metadata } from "next";
import { Bebas_Neue, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { REPAIR_FILES } from "@/lib/repairFiles";
import { SITE_URL, SITE_NAME, TAGLINE, OG_IMAGE, BUSINESS, ORG_ID, BUSINESS_ID, WEBSITE_ID, GOOGLE_PROFILE_URL, jsonLdString } from "@/lib/seo/site";

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas-neue",
  subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  weight: ["300", "400", "500"],
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Best Drone Show Company in India | FLYBIT Dynamics",
  description: "FLYBIT Dynamics, The Drone Show Company: drone light shows across India for weddings, corporate launches, festivals and government events. Get a quote.",
  applicationName: SITE_NAME,
  keywords: [
    "drone show india",
    "best drone show company in india",
    "drone light show india",
    "wedding drone show india",
    "corporate drone show india",
    "drone show cost in india",
    "drone show ahmedabad",
    "drone show gujarat",
    "drone show jaipur",
    "drone show udaipur",
    "drone show delhi",
    "drone show mumbai"
  ],
  // No site-wide canonical here: each page sets its own. A canonical in the root layout is
  // inherited by every page that forgets one and tells Google that page is a copy of the home page.
  openGraph: {
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: "2UdPh9itL4H4EMhqwpl5L6XuIEebz5zQ3DziAkdLRHQ",
  }
};

import WhatsAppButton from "@/components/WhatsAppButton";
import Analytics from "@/components/Analytics";
import BackToTopButton from "@/components/BackToTopButton";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        "url": SITE_URL,
        "name": SITE_NAME,
        "inLanguage": "en-IN",
        "publisher": { "@id": ORG_ID }
      },
      {
        "@type": "Organization",
        "@id": ORG_ID,
        "name": SITE_NAME,
        "alternateName": `${SITE_NAME} – ${TAGLINE}`,
        "slogan": TAGLINE,
        "url": SITE_URL,
        "logo": {
          "@type": "ImageObject",
          "url": `${SITE_URL}/logo.png`
        },
        "image": OG_IMAGE.url,
        "foundingDate": BUSINESS.foundingDate,
        "email": BUSINESS.email,
        "address": { "@type": "PostalAddress", ...BUSINESS.address },
        "sameAs": BUSINESS.sameAs,
        "knowsAbout": [
          "Drone light shows",
          "Drone swarm choreography",
          "Wedding drone shows",
          "Corporate drone shows",
          "Drone shows for festivals and government events"
        ],
        "contactPoint": [
          {
            "@type": "ContactPoint",
            "telephone": BUSINESS.phones[0],
            "contactType": "customer service",
            "areaServed": "IN",
            "availableLanguage": ["en", "hi", "gu"]
          },
          {
            "@type": "ContactPoint",
            "telephone": BUSINESS.phones[1],
            "contactType": "sales",
            "areaServed": "IN",
            "availableLanguage": ["en", "hi", "gu"]
          }
        ]
      },
      {
        "@type": "EntertainmentBusiness",
        "@id": BUSINESS_ID,
        "name": SITE_NAME,
        "slogan": TAGLINE,
        "parentOrganization": { "@id": ORG_ID },
        "image": [OG_IMAGE.url, `${SITE_URL}/logo.png`],
        "logo": `${SITE_URL}/logo.png`,
        "telephone": BUSINESS.phones[0],
        "email": BUSINESS.email,
        "url": SITE_URL,
        "address": { "@type": "PostalAddress", ...BUSINESS.address },
        "geo": { "@type": "GeoCoordinates", ...BUSINESS.geo },
        "hasMap": GOOGLE_PROFILE_URL,
        "priceRange": "From ₹4,00,000",
        "currenciesAccepted": "INR",
        "areaServed": { "@type": "Country", "name": "India" },
        "sameAs": BUSINESS.sameAs
      }
    ]
  };

  return (
    <html
      lang="en-IN"
      className={`${bebasNeue.variable} ${cormorantGaramond.variable} ${dmSans.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: REPAIR_FILES }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(schemaData) }}
        />
      </head>
      <body 
        className="bg-black text-text font-sans antialiased overflow-x-hidden md:cursor-none"
        suppressHydrationWarning
      >
        {children}
        <WhatsAppButton />
        <Analytics />
        <BackToTopButton />
      </body>
    </html>
  );
}
