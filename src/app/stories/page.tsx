import StoriesPageView from '@/components/stories/StoriesPageView';
import JsonLd from '@/components/seo/JsonLd';
import { getPublishedStoriesServer } from '@/lib/stories/queries-server';
import { absoluteUrl, breadcrumbJsonLd } from '@/lib/seo/site';

export const revalidate = 60;

export default async function StoriesPage() {
  const stories = await getPublishedStoriesServer();

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'FLYBIT Dynamics drone show stories',
    itemListElement: stories.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absoluteUrl(`/stories/${s.slug}`),
      name: s.title,
    })),
  };

  return (
    <>
      <JsonLd data={listLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Stories', path: '/stories' }])} />
      <StoriesPageView initialStories={stories} />
    </>
  );
}
