import { absoluteUrl, ORG_ID, shareImage, SITE_NAME, SITE_URL } from '@/lib/seo/site';
import type { BlogPost } from './types';
import { DEFAULT_BLOG_IMAGE } from '@/lib/public-assets';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.flybitdynamics.com';

export function getBlogCanonicalUrl(slug: string): string {
  return `${BASE}/blog/${slug}`;
}

export function buildBlogPostingJsonLd(blog: BlogPost) {
  const url = getBlogCanonicalUrl(blog.slug);
  const image = blog.image || DEFAULT_BLOG_IMAGE;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.description,
    image: [absoluteUrl(image)],
    datePublished: blog.date || blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
    author: {
      // Company bylines ("FLYBIT Dynamics", "FLYBIT Team") are an organisation, not a person.
      '@type': !blog.author || /flybit/i.test(blog.author) ? 'Organization' : 'Person',
      name: blog.author || 'FLYBIT Dynamics Team',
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
    keywords: blog.tags.join(', '),
  };
}

export function buildBreadcrumbJsonLd(blog: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: blog.title,
        item: getBlogCanonicalUrl(blog.slug),
      },
    ],
  };
}

export function buildFAQPageJsonLd(blog: BlogPost) {
  if (!blog.faqs || blog.faqs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: blog.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

const TITLE_MAX = 60;
const TITLE_WHOLE_MAX = 70;
const DESCRIPTION_MAX = 160;

/** Cut text at the last word break that fits, without a dangling joining word or comma. */
function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  let cut = text.slice(0, max + 1);
  cut = cut.slice(0, cut.lastIndexOf(' ')).trim();
  return cut.replace(/[\s,;:–—-]+(and|or|for|of|the|a|an|to|in|with|&)?$/i, '').replace(/[\s,;:–—-]+$/, '');
}

/** Search result title: the post's own words first, the brand only when it still fits in ~60 characters. */
export function blogSearchTitle(raw: string): string {
  const t = raw.trim().replace(/[.\s]+$/, '');
  for (const suffix of [' | FLYBIT Dynamics Blog', ' | FLYBIT']) {
    if (t.length + suffix.length <= TITLE_MAX) return t + suffix;
  }
  // A whole title a little over 60 reads better in results than one cut mid-phrase.
  if (t.length <= TITLE_WHOLE_MAX) return t;
  // Long title with a main part before a dash or colon: keep that part whole.
  const head = t.split(/\s[–—-]\s|:\s/)[0].trim();
  if (head.length >= 20 && head.length < t.length) return blogSearchTitle(head);
  return cutAtWord(t, TITLE_MAX);
}

/** Search result description: whole sentences up to ~160 characters, else a clean cut with an ellipsis. */
export function blogSearchDescription(raw: string): string {
  const d = (raw || '').replace(/\s+/g, ' ').trim();
  if (d.length <= DESCRIPTION_MAX) return d;
  const sentences = d.match(/[^.!?]+[.!?]+/g) || [];
  let out = '';
  for (const s of sentences) {
    const next = (out + s).trim();
    if (next.length > DESCRIPTION_MAX) break;
    out = next + ' ';
  }
  out = out.trim();
  if (out.length >= 110) return out;
  return cutAtWord(d, DESCRIPTION_MAX - 1) + '…';
}

/** Shorter search-result titles for posts whose own title is too long for Google to show whole. */
const SEARCH_TITLES: Record<string, string> = {
  'drone-light-shows-are-the-most-sustainable-alternative-to-fireworks': 'Drone Shows: A Sustainable Alternative to Fireworks',
  'introducing-flybit-dynamics-redefining-aerial-entertainment-in-india': 'Introducing Flybit Dynamics, Drone Shows in India',
};

export function buildBlogMetadata(blog: BlogPost) {
  // `absolute` stops the site-wide title template from adding the brand a second time.
  const title = { absolute: blogSearchTitle(SEARCH_TITLES[blog.slug] ?? blog.title) };
  const socialTitle = blog.title.trim().replace(/[.\s]+$/, '');
  const description = blogSearchDescription(blog.description);
  // Social apps do not show AVIF previews; shareImage() falls back to the default JPEG.
  const image = shareImage(blog.image);
  const url = getBlogCanonicalUrl(blog.slug);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description,
      url,
      type: 'article',
      publishedTime: blog.date || blog.createdAt,
      modifiedTime: blog.updatedAt || blog.createdAt,
      authors: [blog.author],
      tags: blog.tags,
      siteName: SITE_NAME,
      locale: 'en_IN',
      images: [{ url: image, alt: blog.title }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: socialTitle,
      description,
      images: [image],
    },
    keywords: blog.tags,
  };
}
