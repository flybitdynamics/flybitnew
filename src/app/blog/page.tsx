import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/site';
import { getPublishedBlogsServer } from '@/lib/blogs/queries-server';
import BlogListingPageView from '@/components/blog/BlogListingPageView';

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: 'Drone Show Blog: Guides, Ideas & Behind the Scenes | FLYBIT',
  description:
    'Guides and stories about drone light shows in India: costs, wedding and corporate ideas, how shows are designed and flown, and drones versus fireworks.',
  keywords: [
    'drone show blog',
    'drone light show guide',
    'drone show ideas',
    'drone show vs fireworks',
    'how drone shows work',
    'drone show india',
  ],
  path: '/blog',
});

export default async function BlogPage() {
  const blogs = await getPublishedBlogsServer();

  return <BlogListingPageView blogs={blogs} />;
}
