import { jsonLdString } from '@/lib/seo/site';

/** Structured data for search engines. Works in server and client components (rendered into the HTML). */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
