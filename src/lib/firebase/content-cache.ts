import { revalidateTag, unstable_cache } from 'next/cache';
import { FIREBASE_BLOGS_COLLECTION, FIREBASE_COLLECTION } from './config';
import { getAdminFirestore } from './admin-server';

/**
 * Public pages read stories and blogs from here instead of asking Firestore on every visit.
 * The free Firestore plan has a daily read limit that is shared with the show dashboard.
 *
 * - Saving in /admin clears the copy at once (see clearContentCache).
 * - Otherwise it is refreshed every few hours, which also picks up edits made in the Firebase console.
 * - If a refresh fails, the last good copy stays in use.
 */
const REFRESH_SECONDS = 6 * 60 * 60;
const READ_TIMEOUT_MS = 8_000;
const RETRY_AFTER_FAILURE_MS = 60_000;

type ContentCollection = typeof FIREBASE_COLLECTION | typeof FIREBASE_BLOGS_COLLECTION;
export type ContentDoc = { id: string; data: Record<string, unknown> };

const running = new Map<string, Promise<ContentDoc[]>>();
const failedAt = new Map<string, number>();

/** The cache stores JSON, so Firestore timestamps become ISO strings (the mappers accept both). */
function toPlain(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) =>
      value && typeof value === 'object' && 'toDate' in value
        ? [key, (value as { toDate: () => Date }).toDate().toISOString()]
        : [key, value]
    )
  );
}

async function readAll(collection: ContentCollection): Promise<ContentDoc[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Firestore did not answer in time')), READ_TIMEOUT_MS);
  });
  try {
    const query = getAdminFirestore().collection(collection).orderBy('createdAt', 'desc').get();
    const snap = await Promise.race([query, timeout]);
    failedAt.delete(collection);
    return snap.docs.map((d) => ({ id: d.id, data: toPlain(d.data() as Record<string, unknown>) }));
  } catch (error) {
    failedAt.set(collection, Date.now());
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function readOnce(collection: ContentCollection): Promise<ContentDoc[]> {
  // While Firestore is failing, don't make every page wait for it again.
  if (Date.now() - (failedAt.get(collection) ?? 0) < RETRY_AFTER_FAILURE_MS) {
    return Promise.reject(new Error('Firestore failed a moment ago; not asking again yet'));
  }
  const current = running.get(collection);
  if (current) return current;
  const read = readAll(collection).finally(() => running.delete(collection));
  running.set(collection, read);
  return read;
}

const cacheTagFor = (collection: ContentCollection) => `firestore-${collection}`;

const cachedReader = (collection: ContentCollection) =>
  unstable_cache(() => readOnce(collection), ['firestore-content-v1', collection], {
    tags: [cacheTagFor(collection)],
    revalidate: REFRESH_SECONDS,
  });

const readers: Record<ContentCollection, () => Promise<ContentDoc[]>> = {
  [FIREBASE_COLLECTION]: cachedReader(FIREBASE_COLLECTION),
  [FIREBASE_BLOGS_COLLECTION]: cachedReader(FIREBASE_BLOGS_COLLECTION),
};

/** Every document of a collection, newest first. Throws only if there is no copy and Firestore fails. */
export function getContentDocs(collection: ContentCollection): Promise<ContentDoc[]> {
  return readers[collection]();
}

/** Call after every change, so the website shows it on the next visit. */
export function clearContentCache(collection: ContentCollection): void {
  failedAt.delete(collection);
  revalidateTag(cacheTagFor(collection), { expire: 0 });
}
