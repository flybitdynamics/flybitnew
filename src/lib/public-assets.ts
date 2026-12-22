import manifest from './public-assets-manifest.json';

type PublicAssetManifest = Record<string, string>;

const manifestMap = manifest as PublicAssetManifest;

function extractRelativeManifestPath(targetUrl: string): string {
  if (!targetUrl) return '';
  for (const prefix of ['/public/', '/stories/', '/reelsthumbnail/']) {
    const idx = targetUrl.indexOf(prefix);
    if (idx !== -1) {
      return targetUrl.slice(idx);
    }
  }
  return targetUrl;
}

function safeDecode(str: string): string {
  let prev = str;
  try {
    let current = decodeURIComponent(str);
    while (current !== prev) {
      prev = current;
      current = decodeURIComponent(current);
    }
  } catch {
    // ignore malformed URI components
  }
  return prev;
}

/** Resolve a local path or asset path to Cloudflare R2 URL (if NEXT_PUBLIC_MEDIA_BASE_URL is set) or relative path. */
export function publicAsset(localPath: string): string {
  if (!localPath) return '';

  const baseUrl = (
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_URL ||
    ''
  ).replace(/\/$/, '');

  let relPath = localPath;

  if (/^https?:\/\//i.test(localPath)) {
    if (localPath.includes('zata.ai') || localPath.includes('r2.dev')) {
      relPath = extractRelativeManifestPath(localPath);
    } else {
      return localPath;
    }
  }

  const key = relPath.startsWith('/') ? relPath : `/${relPath}`;

  // Serve local static story thumbnails directly from local public/ directory
  if (key.startsWith('/stories/') && /\.(png|jpe?g|webp)$/i.test(key)) {
    return key;
  }

  const manifestTarget = manifestMap[key];
  const finalRel = manifestTarget ? extractRelativeManifestPath(manifestTarget) : key;

  if (baseUrl) {
    const safePath = finalRel
      .split('/')
      .map((segment) => encodeURIComponent(safeDecode(segment)))
      .join('/');
    return `${baseUrl}${safePath}`;
  }

  return finalRel;
}

/**
 * Small copy of a past-show or reel photo for cards (720px wide), or of a home-page opening
 * picture for phones (960px wide). The copies live in public/cards/
 * and their name is the original path in lower case with dashes. Other paths fall back to publicAsset.
 */
export function cardAsset(localPath: string): string {
  if (!/^\/(past_shows|reelsthumbnail|hero_section_images)\//.test(localPath)) return publicAsset(localPath);
  const name = localPath
    .replace(/\.[a-z]+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `/cards/${name}.avif`;
}

export function mapPublicAssets(paths: readonly string[]): string[] {
  return paths.map(publicAsset);
}

export const DEFAULT_BLOG_IMAGE = publicAsset('/about_hero.png');
export const DEFAULT_LOGO = publicAsset('/logo.png');
