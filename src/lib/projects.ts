/* Every show we present, in one list. Add a show here and it appears by itself on the home page
   (the newest ones), on /portfolio (all of them), on its own page /portfolio/<id> and in the sitemap.
   Its files go in public/highlights/<id>/. */

export interface Reel {
  title: string;
  /** Full reel with sound, opened on a tap. */
  video: string;
  /** Same reel without sound and lighter, played inside the page. */
  silent: string;
  poster: string;
  seconds: number;
}

export interface Picture {
  src: string;
  alt: string;
}

export interface Project {
  /** Also the address of its page: /portfolio/<id>. */
  id: string;
  name: string;
  tagline?: string;
  /** Day of the show, YYYY-MM-DD. The list is sorted by it. */
  date: string;
  /** Day it was put on the website, YYYY-MM-DD. */
  published: string;
  place: string;
  text: string;
  facts: { value: string; label: string }[];
  /** Who did what, so it is clear that FLYBIT flew the drone show and did not manage the event. */
  ours: string;
  others?: string;
  note?: string;
  /** Title and description for search engines, and a 1200 × 630 JPEG for shared links. */
  seo: { title: string; description: string; image: string };
  /** Reels, pictures or both. */
  reels: Reel[];
  pictures: Picture[];
}

/** How many of the newest shows the home page offers. */
const ON_HOME = 4;

const anandam = (file: string) => `/highlights/anandam-2026/${file}`;

const ALL: Project[] = [
  {
    id: 'anandam-2026',
    name: 'Anandam',
    tagline: 'The Heartbeat of India',
    date: '2026-12-27',
    published: '2026-12-30',
    place: 'Savanna Party Lawn, Ahmedabad',
    text: 'Shankar Mahadevan, Shaan, Bhoomi Trivedi and four more voices sang on stage. Above them, our drones drew Mahadev, Maa Durga, Hanuman ji and Jai Shri Ram in lights.',
    facts: [
      { value: '130', label: 'Drones' },
      { value: '8,000+', label: 'In the audience' },
      { value: '7', label: 'Singers' },
    ],
    ours: 'FLYBIT, Technology Partner',
    others: 'DreamSetGo and Jio Creative Labs',
    note: 'We are a drone show company, so the drone show was our part. The rest of the event was managed by DreamSetGo and Jio Creative Labs. Anandam is a Shankar Mahadevan offering, presented by Rediff.',
    seo: {
      title: 'Anandam Drone Show, Ahmedabad | FLYBIT Dynamics',
      description:
        'Watch the 130-drone show at Anandam in Ahmedabad on 27 December 2026, with Shankar Mahadevan, Shaan and Bhoomi Trivedi. Drone show by FLYBIT Dynamics.',
      image: anandam('share.jpg'),
    },
    reels: [
      {
        title: "Maa Durga's eyes opened in the sky",
        video: anandam('aigiri-nandini.mp4'),
        silent: anandam('aigiri-nandini-silent.mp4'),
        poster: anandam('aigiri-nandini.webp'),
        seconds: 29,
      },
      {
        title: 'Jai Shri Ram, written with drones',
        video: anandam('jai-shri-ram.mp4'),
        silent: anandam('jai-shri-ram-silent.mp4'),
        poster: anandam('jai-shri-ram.webp'),
        seconds: 36,
      },
      {
        title: 'Deva Deva, written in the sky',
        video: anandam('deva-deva.mp4'),
        silent: anandam('deva-deva-silent.mp4'),
        poster: anandam('deva-deva.webp'),
        seconds: 34,
      },
    ],
    pictures: [
      { src: anandam('01-cover.webp'), alt: 'Trishul made of 130 drones at Anandam, Ahmedabad, 27 December 2026' },
      { src: anandam('02-shankar-mahadevan.webp'), alt: 'Mahadev drone formation, with singer Shankar Mahadevan' },
      { src: anandam('03-shaan.webp'), alt: 'Om drone formation, with singer Shaan' },
      { src: anandam('04-durga.webp'), alt: "Lion drone formation, with Maa Durga on the stage screen" },
      { src: anandam('05-bhoomi-trivedi.webp'), alt: "Maa Durga's eyes drone formation, with singer Bhoomi Trivedi" },
      { src: anandam('06-nikhar-juneja.webp'), alt: 'Hanuman drone formation, with singer Nikhar Juneja' },
      { src: anandam('07-ramayana.webp'), alt: 'Ram, Lakshman and Sita on the Anandam stage screen' },
      { src: anandam('08-siddharth-mahadevan.webp'), alt: 'Trishul and eyes drone formation, with singer Siddharth Mahadevan' },
      { src: anandam('09-shivam-mahadevan.webp'), alt: 'Hanuman face drone formation, with singer Shivam Mahadevan' },
      { src: anandam('10-himani-kapoor.webp'), alt: 'Hanuman carrying the mountain, drone formation, with singer Himani Kapoor' },
      { src: anandam('11-stage-and-crowd.webp'), alt: 'The Anandam stage and the crowd at Savanna Party Lawn, Ahmedabad' },
      { src: anandam('12-seven-voices.webp'), alt: 'The seven singers of Anandam' },
      { src: anandam('13-maha-aarti.webp'), alt: 'Gujarat Chief Minister Bhupendra Patel at the Anandam Maha Aarti' },
      { src: anandam('14-thank-you.webp'), alt: 'The word Anandam written in the sky with drones above the crowd' },
    ],
  },
];

export const PROJECTS: Project[] = [...ALL].sort((a, b) => b.date.localeCompare(a.date));
export const HOME_PROJECTS = PROJECTS.slice(0, ON_HOME);

/** 2026-12-27 as "27 December 2026", the same on the server and in every visitor's time zone. */
export function showDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** The picture that stands for a show in small places. */
export function coverOf(p: Project): string {
  return p.reels[0]?.poster ?? p.pictures[0]?.src ?? p.seo.image;
}
