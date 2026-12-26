import type { BlogPost } from './types';

/** "120 drones to 150+ drones", also when the saved text breaks the line inside it. */
const GAP = '(?:\\s|&nbsp;|</p>\\s*<p[^>]*>)+';
const OLD_RANGE = new RegExp(`\\b120${GAP}drones${GAP}to${GAP}150\\+?${GAP}drones\\b`, 'g');

/**
 * Older posts in the database give our shows as 120 to 150 drones. The website shows 100 to 200,
 * as on every other page. Posts whose text is corrected in /admin no longer match and stay as saved.
 */
export function tidyBlog(blog: BlogPost): BlogPost {
  const content = blog.content.replace(OLD_RANGE, '100 drones to 200 drones');
  return content === blog.content ? blog : { ...blog, content };
}
