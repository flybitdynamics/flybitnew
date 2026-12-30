import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectPageView from '@/components/projects/ProjectPageView';
import { PROJECTS } from '@/lib/projects';
import { ORG_ID, absoluteUrl, pageMetadata } from '@/lib/seo/site';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return {};
  return pageMetadata({ ...p.seo, path: `/portfolio/${p.id}` });
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Portfolio', item: absoluteUrl('/portfolio') },
          { '@type': 'ListItem', position: 3, name: p.name, item: absoluteUrl(`/portfolio/${p.id}`) },
        ],
      },
      ...p.reels.map((r) => ({
        '@type': 'VideoObject',
        name: `${r.title}: ${p.name} drone show`,
        description: p.seo.description,
        thumbnailUrl: [absoluteUrl(r.poster)],
        uploadDate: `${p.published}T00:00:00+05:30`,
        duration: `PT${r.seconds}S`,
        contentUrl: absoluteUrl(r.video),
        publisher: { '@id': ORG_ID },
      })),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ProjectPageView project={p} />
    </>
  );
}
