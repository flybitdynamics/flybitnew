import type { MetadataRoute } from 'next';
import { getPublishedStoriesServer } from '@/lib/stories/queries-server';
import { getPublishedBlogsServer } from '@/lib/blogs/queries-server';
import { SITE_URL as BASE } from '@/lib/seo/site';
import { CITY_INDEX } from '@/lib/seo/city-index';
import { PROJECTS } from '@/lib/projects';

export const revalidate = 3600;

/** Only real, indexable pages. Old keyword-variant addresses redirect (see next.config.ts) and are not listed. */
const STATIC_PATHS: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: '/drone-light-show-in-india', priority: 0.95, changeFrequency: 'weekly' },
  { path: '/pricing', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/services', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/stories', priority: 0.85, changeFrequency: 'weekly' },
  { path: '/blog', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/portfolio', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/technology', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/name-in-the-sky', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/faqs', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/what-is-a-drone-light-show', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/drone-light-show-near-me', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/company-profile', priority: 0.7, changeFrequency: 'yearly' },
  // Company profile brochure (PDF in /public); Google indexes PDFs as documents
  { path: '/flybit-dynamics-drone-show-company-profile.pdf', priority: 0.6, changeFrequency: 'yearly' },
  // Occasions
  { path: '/drone-show-for-wedding', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/drone-show-for-corporate', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/drone-show-for-product-launch', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/drone-show-for-government', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/drone-show-for-spiritual', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/drone-show-for-birthday', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/drone-show-for-proposing', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/drone-show-for-social-events', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/drone-show-for-sports-entertainment', priority: 0.75, changeFrequency: 'monthly' },
  // Legal
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
];

function validDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stories, blogs] = await Promise.all([getPublishedStoriesServer(), getPublishedBlogsServer()]);

  const staticRoutes: MetadataRoute.Sitemap = STATIC_PATHS.map((p) => ({
    url: `${BASE}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const cityRoutes: MetadataRoute.Sitemap = CITY_INDEX.map((c) => ({
    url: `${BASE}/${c.slug}`,
    changeFrequency: 'monthly' as const,
    priority: c.state === 'Gujarat' ? 0.85 : 0.8,
  }));

  const storyRoutes: MetadataRoute.Sitemap = stories.map((s) => ({
    url: `${BASE}/stories/${s.slug}`,
    lastModified: validDate(s.updatedAt) || validDate(s.createdAt),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
    url: `${BASE}/blog/${b.slug}`,
    lastModified: validDate(b.updatedAt) || validDate(b.date) || validDate(b.createdAt),
    changeFrequency: 'monthly' as const,
    priority: 0.65,
  }));

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((p) => ({
    url: `${BASE}/portfolio/${p.id}`,
    lastModified: validDate(p.published),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectRoutes, ...cityRoutes, ...storyRoutes, ...blogRoutes];
}
