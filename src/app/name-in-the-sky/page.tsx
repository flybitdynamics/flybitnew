import type { Metadata } from 'next';
import { Dancing_Script } from 'next/font/google';
import NameSkyPage from '@/components/namesky/NameSkyPage';
import { hindi, hindiScript } from '@/components/showstudio/hindiFonts';
import { pageMetadata } from '@/lib/seo/site';

// handwriting for the letters in the sky; only this page downloads it
const script = Dancing_Script({ weight: '500', subsets: ['latin'], variable: '--font-sky-script', preload: false });

export const metadata: Metadata = pageMetadata({
  title: 'See Your Name in the Sky | Free Drone Show Preview | FLYBIT',
  description:
    'Type your name and watch up to 200 drones write it in the night sky, in English or Hindi, then see it over your own venue with your phone camera. Free preview.',
  path: '/name-in-the-sky',
});

export default function Page() {
  return (
    <div data-sky className={`${script.variable} ${hindi.variable} ${hindiScript.variable}`}>
      <NameSkyPage />
    </div>
  );
}
