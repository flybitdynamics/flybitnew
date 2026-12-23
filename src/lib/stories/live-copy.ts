import { get } from 'node:https';
import type { ContentStory } from './types';

const LIVE_STORIES = 'https://www.flybitdynamics.com/api/stories';
const TIMEOUT_MS = 20_000;
const KEEP_MS = 10 * 60_000;

let kept: { at: number; stories: Promise<ContentStory[]> } | null = null;

function download(): Promise<ContentStory[]> {
  return new Promise((resolve, reject) => {
    const req = get(LIVE_STORIES, { headers: { 'User-Agent': 'FlybitSiteBuild/1.0', Accept: 'application/json' } }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`the live website answered ${res.statusCode}`));
        return;
      }
      res.setEncoding('utf8');
      let body = '';
      res.on('data', (part: string) => (body += part));
      res.on('error', reject);
      res.on('end', () => {
        try {
          const { stories } = JSON.parse(body) as { stories?: ContentStory[] };
          const ok = Array.isArray(stories) && stories.length > 0 && stories.every((s) => s.slug && s.title && typeof s.content === 'string');
          if (!ok) throw new Error('the live website sent no stories');
          resolve(stories);
        } catch (error) {
          reject(error);
        }
      });
    });
    const timer = setTimeout(() => req.destroy(new Error('the live website did not answer in time')), TIMEOUT_MS);
    req.on('close', () => clearTimeout(timer));
    req.on('error', reject);
  });
}

/**
 * The stories as the live website shows them now, or null.
 *
 * Used when the database cannot be read while the site is being published (its free plan
 * has a daily limit), and for previews on a computer without database access. Otherwise
 * those pages would start with the older backup texts in seed.ts.
 * The running website never asks itself.
 */
export async function getLiveStories(): Promise<ContentStory[] | null> {
  const publishing = process.env.NEXT_PHASE === 'phase-production-build';
  if (!publishing && process.env.VERCEL) return null;

  if (!kept || Date.now() - kept.at > KEEP_MS) kept = { at: Date.now(), stories: download() };
  try {
    return await kept.stories;
  } catch (error) {
    console.warn('No copy of the stories from the live website:', error instanceof Error ? error.message : error);
    return null;
  }
}
