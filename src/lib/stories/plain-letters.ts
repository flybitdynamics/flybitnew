import type { ContentStory } from './types';

/**
 * Story texts pasted from Instagram captions use look-alike symbols for bold
 * and italic letters. Search engines and screen readers do not reliably read
 * those as words, so the website shows normal letters: a whole line of them
 * becomes a heading, a few words become bold. The saved story is not changed.
 */
const FANCY = '\\u{1D400}-\\u{1D7FF}\\u210A-\\u2113\\u2115\\u2119-\\u211D\\u2124\\u2128\\u212C\\u212D\\u212F-\\u2134';
const HAS_FANCY = new RegExp(`[${FANCY}]`, 'u');
const EACH_FANCY = new RegExp(`[${FANCY}]`, 'gu');
// fancy words together with the spaces and signs between them
const FANCY_RUN = new RegExp(`\\+?[${FANCY}](?:(?:[^\\p{L}\\p{N}<>]|&amp;)*[${FANCY}])*`, 'gu');

export const plainLetters = (s: string): string => s.replace(EACH_FANCY, (c) => c.normalize('NFKC'));

const bold = (html: string) => html.replace(FANCY_RUN, (run) => `<strong>${plainLetters(run)}</strong>`);

/** A line that is only fancy letters and reads as a title, not as "Client: ..." or a phone number. */
function isHeading(line: string, first: boolean): boolean {
  if (/[<>]/.test(line) || !HAS_FANCY.test(line)) return false;
  if (/[\p{L}\p{N}]/u.test(line.replace(EACH_FANCY, '').replace(/&amp;/g, ''))) return false;
  const text = plainLetters(line);
  if (/👉|www\.|\+\d/u.test(text)) return false;
  return first ? !/:\s*$/.test(text) : !text.includes(':');
}

export function plainLettersHtml(html: string): string {
  if (!HAS_FANCY.test(html)) return html;
  let first = true;
  const out = html.replace(/<p>([\s\S]*?)<\/p>/g, (_, body: string) => {
    const blocks: string[] = [];
    let lines: string[] = [];
    const flush = () => {
      // the heading's own margins replace the empty lines around it
      const text = lines.join('<br>').replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, '');
      if (text) blocks.push(`<p>${bold(text)}</p>`);
      lines = [];
    };
    for (const line of body.split(/<br\s*\/?>/)) {
      if (isHeading(line, first)) {
        flush();
        blocks.push(`<h2>${plainLetters(line).trim()}</h2>`);
      } else lines.push(line);
      if (line.trim()) first = false;
    }
    flush();
    return blocks.join('');
  });
  return bold(out);
}

export function withPlainLetters(story: ContentStory): ContentStory {
  return {
    ...story,
    title: plainLetters(story.title),
    shortDescription: plainLetters(story.shortDescription),
    content: plainLettersHtml(story.content),
    metaTitle: plainLetters(story.metaTitle),
    metaDescription: plainLetters(story.metaDescription),
    seoKeywords: story.seoKeywords.map(plainLetters),
    tags: story.tags.map(plainLetters),
  };
}
