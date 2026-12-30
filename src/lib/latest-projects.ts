/* The "Latest project" highlight under the home page slider. The newest project goes first; with more
   than one, visitors can switch between them. Files live in public/highlights/<folder>/. */

export interface Reel {
  title: string;
  /** Full reel with sound, opened on a tap. */
  video: string;
  /** Same reel without sound and lighter, played inside the page. */
  silent: string;
  poster: string;
}

export interface Picture {
  src: string;
  alt: string;
}

export interface LatestProject {
  id: string;
  name: string;
  tagline: string;
  date: string;
  place: string;
  text: string;
  facts: { value: string; label: string }[];
  /** Who did what, so it is clear that FLYBIT flew the drone show and did not manage the event. */
  ours: string;
  others: string;
  note: string;
  reels: Reel[];
  pictures: Picture[];
}

const anandam = (file: string) => `/highlights/anandam-2026/${file}`;

export const LATEST_PROJECTS: LatestProject[] = [
  {
    id: 'anandam-2026',
    name: 'Anandam',
    tagline: 'The Heartbeat of India',
    date: '27 December 2026',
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
    reels: [
      {
        title: "Maa Durga's eyes opened in the sky",
        video: anandam('aigiri-nandini.mp4'),
        silent: anandam('aigiri-nandini-silent.mp4'),
        poster: anandam('aigiri-nandini.webp'),
      },
      {
        title: 'Jai Shri Ram, written with drones',
        video: anandam('jai-shri-ram.mp4'),
        silent: anandam('jai-shri-ram-silent.mp4'),
        poster: anandam('jai-shri-ram.webp'),
      },
      {
        title: 'Deva Deva, written in the sky',
        video: anandam('deva-deva.mp4'),
        silent: anandam('deva-deva-silent.mp4'),
        poster: anandam('deva-deva.webp'),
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
