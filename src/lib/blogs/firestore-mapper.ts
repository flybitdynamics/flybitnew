import type { Timestamp } from 'firebase/firestore';
import type { BlogPost, BlogPostFaq, BlogStatus } from './types';
import { DEFAULT_BLOG_IMAGE, DEFAULT_LOGO, publicAsset } from '@/lib/public-assets';

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    return (value as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function toLocalPath(url: unknown, prefix: string, fallback: string): string {
  const str = String(url || '');
  if (!str) return fallback;
  const idx = str.indexOf(`/${prefix}/`);
  const relativePath = idx !== -1 ? str.substring(idx) : str;
  return publicAsset(relativePath) || fallback;
}

export function mapFirestoreDoc(id: string, data: Record<string, unknown>): BlogPost {
  return {
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    description: String(data.description || ''),
    content: String(data.content || ''),
    date: String(
      data.date ||
        (data.createdAt && typeof data.createdAt === 'object' && 'toDate' in data.createdAt
          ? (data.createdAt as Timestamp).toDate().toISOString().split('T')[0]
          : typeof data.createdAt === 'string'
            ? data.createdAt.split('T')[0]
            : new Date().toISOString().split('T')[0])
    ),
    author: String(data.author || 'Admin'),
    authorImage: toLocalPath(data.authorImage, 'blogs', DEFAULT_LOGO),
    authorBio: String(data.authorBio || ''),
    category: String(data.category || 'Technology'),
    // some posts were saved with "#DroneShow"; the pages add the # themselves
    tags: Array.isArray(data.tags) ? [...new Set(data.tags.map((t) => String(t).replace(/^[#\s]+/, '').trim()).filter(Boolean))] : [],
    image: toLocalPath(data.image, 'blogs', DEFAULT_BLOG_IMAGE),
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    status: (data.status === 'draft' ? 'draft' : 'published') as BlogStatus,
    views: typeof data.views === 'number' ? data.views : 0,
    readingTime: String(data.readingTime || '3 min'),
    faqs: Array.isArray(data.faqs) ? (data.faqs as BlogPostFaq[]) : [],
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function blogToFirestore(blog: Partial<BlogPost>): Record<string, unknown> {
  return {
    title: blog.title ?? '',
    slug: blog.slug ?? '',
    description: blog.description ?? '',
    content: blog.content ?? '',
    date: blog.date ?? new Date().toISOString().split('T')[0],
    author: blog.author ?? 'Admin',
    authorImage: blog.authorImage ?? DEFAULT_LOGO,
    authorBio: blog.authorBio ?? '',
    category: blog.category ?? 'Technology',
    tags: blog.tags ?? [],
    image: blog.image ?? DEFAULT_BLOG_IMAGE,
    featured: blog.featured ?? false,
    published: blog.published ?? false,
    status: blog.status ?? 'draft',
    views: blog.views ?? 0,
    readingTime: blog.readingTime ?? '3 min',
    faqs: blog.faqs ?? [],
  };
}
