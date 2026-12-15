import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { CITY_PAGE_BY_SLUG, geoMeta } from './city-pages';
import { pageMetadata } from './site';

/**
 * City images live in public/cities:
 *   {slug}.photo.jpg  a real photo of a FLYBIT show (no caption)
 *   {slug}.jpg        a concept illustration (captioned as such, so it is never mistaken for a real show)
 * A real photo, when present, always wins.
 *
 * When the illustration is built on someone else's photo (free licence, e.g. Wikimedia Commons), its
 * credit goes in public/cities/credits.json, keyed by slug. The licence requires showing it.
 */
export interface ImageCredit {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

export interface CityImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: ImageCredit;
}

function readCredits(dir: string): Record<string, ImageCredit> {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'credits.json'), 'utf8'));
  } catch {
    return {};
  }
}

export function cityImage(slug: string, city: string): CityImage | undefined {
  const dir = path.join(process.cwd(), 'public', 'cities');
  if (fs.existsSync(path.join(dir, `${slug}.photo.jpg`))) {
    return { src: `/cities/${slug}.photo.jpg`, alt: `FLYBIT Dynamics drone show in ${city}` };
  }
  if (fs.existsSync(path.join(dir, `${slug}.jpg`))) {
    return {
      src: `/cities/${slug}.jpg`,
      alt: `Illustration of a drone light show in the night sky over ${city}`,
      caption: `Concept illustration: a drone show over ${city}`,
      credit: readCredits(dir)[slug],
    };
  }
  return undefined;
}

/** Metadata for the new city pages: title, description, canonical, share image and geo tags. */
export function cityPageMetadata(slug: string): Metadata {
  const c = CITY_PAGE_BY_SLUG[slug];
  const img = cityImage(c.slug, c.city);
  const meta = pageMetadata({ title: c.title, description: c.description, keywords: c.keywords, path: `/${c.slug}`, image: img?.src });
  return { ...meta, other: geoMeta(c.region, c.city, c.lat, c.lng) };
}

/** Adds the city's share image and geo tags to an existing page's metadata (used by the first five city pages). */
export function withCityExtras(meta: Metadata, slug: string, city: string, region: string, lat: number, lng: number): Metadata {
  const img = cityImage(slug, city);
  const withImage: Metadata = img
    ? {
        ...meta,
        openGraph: { ...(meta.openGraph || {}), images: [{ url: img.src, alt: img.alt }] },
        twitter: { ...(meta.twitter || {}), images: [img.src] },
      }
    : meta;
  return { ...withImage, other: geoMeta(region, city, lat, lng) };
}
