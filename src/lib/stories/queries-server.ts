import {
  getPublishedStoriesDb,
  getStoryBySlugDb,
} from './admin-db';
import type { ContentStory } from './types';
import { nextInGroup } from '@/lib/related';

export async function getPublishedStoriesServer(limitCount?: number): Promise<ContentStory[]> {
  return getPublishedStoriesDb(limitCount);
}

export async function getStoryBySlugServer(slug: string): Promise<ContentStory | null> {
  return getStoryBySlugDb(slug);
}

export async function getRelatedStoriesServer(
  currentSlug: string,
  showType: string,
  limitCount = 3
): Promise<ContentStory[]> {
  const published = await getPublishedStoriesServer();
  return nextInGroup(published, currentSlug, showType, (s) => s.showType, limitCount);
}

export async function getAllPublishedSlugsServer(): Promise<string[]> {
  const stories = await getPublishedStoriesServer();
  return stories.map((s) => s.slug);
}
