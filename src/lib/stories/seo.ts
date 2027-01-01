import { absoluteUrl, ORG_ID, shareImage, SITE_NAME, SITE_URL } from '@/lib/seo/site';
import type { ContentStory } from './types';
import { getCanonicalUrl, getStoryMetaDescription, getStoryMetaTitle } from './utils';
import { publicAsset } from '@/lib/public-assets';

export function buildArticleJsonLd(story: ContentStory) {
  const url = getCanonicalUrl(story.slug);
  const image = shareImage(story.coverImageUrl || story.thumbnailUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    description: getStoryMetaDescription(story),
    image: [image],
    datePublished: story.createdAt,
    dateModified: story.updatedAt,
    author: {
      '@type': 'Organization',
      name: story.author || 'FLYBIT Dynamics',
    },
    publisher: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'FLYBIT Dynamics',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/flybit-logo.png`,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    keywords: story.seoKeywords.join(', '),
  };
}

export function buildVideoJsonLd(story: ContentStory) {
  if (!story.videoUrl) return null;

  // Google needs absolute URLs for the video file and its thumbnail.
  const contentUrl = absoluteUrl(publicAsset(story.videoUrl));
  const thumbnail = absoluteUrl(publicAsset(story.thumbnailUrl || story.coverImageUrl));

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: story.title,
    description: getStoryMetaDescription(story),
    thumbnailUrl: [thumbnail],
    uploadDate: story.createdAt,
    ...(story.videoDuration ? { duration: story.videoDuration } : {}),
    contentUrl,
    publisher: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'FLYBIT Dynamics',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/flybit-logo.png` },
    },
  };
}

export function buildBreadcrumbJsonLd(story: ContentStory) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flybitdynamics.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base },
      { '@type': 'ListItem', position: 2, name: 'Stories', item: `${base}/stories` },
      {
        '@type': 'ListItem',
        position: 3,
        name: story.title,
        item: getCanonicalUrl(story.slug),
      },
    ],
  };
}

export function buildStoryMetadata(story: ContentStory) {
  const title = getStoryMetaTitle(story);
  const description = getStoryMetaDescription(story);
  const image = shareImage(story.coverImageUrl || story.thumbnailUrl);
  const url = getCanonicalUrl(story.slug);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      publishedTime: story.createdAt,
      modifiedTime: story.updatedAt,
      authors: [story.author],
      tags: story.tags,
      siteName: SITE_NAME,
      locale: 'en_IN',
      images: [{ url: image, alt: story.title }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [image],
    },
    keywords: story.seoKeywords,
  };
}
