import type { ContentStory } from './types';
import { withPlainLetters } from './plain-letters';
import { SEED_STORIES } from './seed';

type Better = { was: string; title: string; metaTitle: string; metaDescription: string };

/**
 * Older stories were saved with rough titles ("science city drones show").
 * The website shows these instead. As soon as the title is changed in /admin
 * it no longer matches `was`, and the saved texts are used as they are.
 */
const BETTER: Record<string, Better> = {
  'dgp-cup-2026': {
    was: 'DGP Cup 2026',
    title: 'Gujarat Police DGP Cup 2026 Drone Show',
    metaTitle: 'Gujarat Police DGP Cup 2026 Drone Show | FLYBIT Dynamics',
    metaDescription: 'The trophy, a batsman and the tricolour above the stadium: watch the drone light show for the Gujarat Police DGP Cup 2026 by FLYBIT Dynamics.',
  },
  'hanuman-jayanti': {
    was: 'Hanuman Jayanti',
    title: 'Hanuman Jayanti Drone Show at Royal Rivaz Farm',
    metaTitle: 'Hanuman Jayanti Drone Show, Royal Rivaz Farm | FLYBIT',
    metaDescription: 'Lord Hanuman drawn in light above Royal Rivaz Farm: watch the Hanuman Jayanti drone light show by FLYBIT Dynamics. Shows for temples and festivals.',
  },
  'prateek-jenny-wedding': {
    was: 'Prateek & Jenny Wedding',
    title: 'Prateek & Jenny Wedding Drone Show, Ahmedabad',
    metaTitle: 'Prateek & Jenny Wedding Drone Show, Ahmedabad | FLYBIT',
    metaDescription: 'A love story told in the sky: watch the drone light show at Prateek & Jenny’s wedding in Ahmedabad by FLYBIT Dynamics. Plan your wedding drone show.',
  },
  'satdham-vidyamandir-inauguration-ahmedabad': {
    was: 'Satdham Vidyamandir Inauguration | Ahmedabad',
    title: 'Satdham Vidyamandir Inauguration Drone Show, Ahmedabad',
    metaTitle: 'Satdham Vidyamandir Drone Show, Ahmedabad | FLYBIT',
    metaDescription: 'Watch the drone light show at the inauguration of Satdham Vidyamandir, Ahmedabad, by FLYBIT Dynamics. Drone shows for schools and inaugurations.',
  },
  'ram-navmi': {
    was: 'Ram Navmi',
    title: 'Ram Navmi Drone Show at Science City, Ahmedabad',
    metaTitle: 'Ram Navmi Drone Show, Science City Ahmedabad | FLYBIT',
    metaDescription: 'Shri Ram’s legacy told in light above Science City, Ahmedabad: watch the Ram Navmi drone light show by FLYBIT Dynamics.',
  },
  'amrut-vandana': {
    was: 'amrut-vandana',
    title: 'Amrut Vandana Drone Show at SGVP, Ahmedabad',
    metaTitle: 'Amrut Vandana Drone Show, SGVP Ahmedabad | FLYBIT',
    metaDescription: 'The drone light show for the launch of AmrutVandana, a book on Pujya Shri Madhavpriyadasji Swami, organised by SGVP. Flown by FLYBIT Dynamics.',
  },
  'khodiyar-ma-temple-kkv': {
    was: 'khodiyar ma temple ( kkv )',
    title: 'Khodiyar Maa Temple, KKV Dham Drone Show',
    metaTitle: 'Khodiyar Maa Temple Drone Show, KKV Dham | FLYBIT',
    metaDescription: 'Devotion in the sky above Khodiyar Maa Temple, KKV Dham, Ahmedabad: watch the drone light show by FLYBIT Dynamics. Drone shows for temples.',
  },
  'science-city-drones-show': {
    was: 'science city drones show',
    title: 'Science City Drone Show, Ahmedabad',
    metaTitle: 'Science City Drone Show, Ahmedabad | FLYBIT Dynamics',
    metaDescription: 'Watch the drone light show above Ahmedabad Science City by FLYBIT Dynamics: synchronised formations for government events, festivals and brands.',
  },
  'govindpurs-recognition-as-ahmedabads-25th-ward': {
    was: "Govindpur's recognition as Ahmedabad's 25th Ward",
    title: "Govindpur 25th Ward Celebration Drone Show, Ahmedabad",
    metaTitle: 'Govindpur 25th Ward Drone Show, Ahmedabad | FLYBIT',
    metaDescription: "Watch the drone light show celebrating Govindpur's recognition as Ahmedabad's 25th Ward, by FLYBIT Dynamics. Drone shows for public events.",
  },
  wedding: {
    was: 'Het & Rucha Wedding',
    title: 'Het & Rucha Wedding Drone Show',
    metaTitle: 'Het & Rucha Wedding Drone Show | FLYBIT Dynamics',
    metaDescription: 'Watch the drone light show that lit up the night sky at Het & Rucha’s wedding, by FLYBIT Dynamics. Plan a drone show for your own wedding.',
  },
  'sciknow-fest': {
    was: 'SciKnow Fest',
    title: 'SciKnow Fest Drone Show',
    metaTitle: 'SciKnow Fest Drone Show | FLYBIT Dynamics',
    metaDescription: 'Technology and storytelling in the sky: watch the drone light show at SciKnow Fest by FLYBIT Dynamics. Drone shows for schools and science events.',
  },
};

// one spelling for the bride's name, as in the page address
const jenny = (s: string) => s.replace(/\bJeny\b/g, 'Jenny');
// a story saved without any text: use the article written for it in seed.ts, if there is one
const isEmpty = (html: string) => !html.replace(/<[^>]*>|&nbsp;/g, '').trim() && !/<(img|video|iframe)/i.test(html);
const writtenFor = (s: ContentStory) => (isEmpty(s.content) ? SEED_STORIES.find((x) => x.slug === s.slug) : undefined);

const byline = (author: string) => (/^(admin|flybit team)?$/i.test(author.trim()) ? 'FLYBIT Dynamics' : author);

/** A saved story the way the public website shows it. The saved copy is not changed. */
export function tidyStory(saved: ContentStory): ContentStory {
  const s = withPlainLetters(saved);
  const title = jenny(s.title).trim();
  const better = BETTER[s.slug];
  const article = writtenFor(s);
  const use = better && better.was === title ? better : null;
  return {
    ...s,
    title: use?.title ?? title,
    metaTitle: use?.metaTitle ?? jenny(s.metaTitle),
    metaDescription: use?.metaDescription ?? jenny(s.metaDescription),
    shortDescription: jenny(s.shortDescription),
    content: jenny(article?.content ?? s.content),
    readingTime: article?.readingTime ?? s.readingTime,
    seoKeywords: s.seoKeywords.map(jenny),
    tags: s.tags.map(jenny),
    author: byline(s.author),
  };
}
