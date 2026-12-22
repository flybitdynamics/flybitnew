import type { Metadata } from 'next';
import { Dancing_Script, Kalam, Poppins } from 'next/font/google';
import NameSkyPage from '@/components/namesky/NameSkyPage';
import { pageMetadata } from '@/lib/seo/site';

// handwriting for the letters in the sky; only this page downloads it
const script = Dancing_Script({ weight: '500', subsets: ['latin'], variable: '--font-sky-script', preload: false });
const hindi = Poppins({ weight: '200', subsets: ['devanagari'], variable: '--font-sky-hindi', preload: false });
const hindiScript = Kalam({ weight: '300', subsets: ['devanagari'], variable: '--font-sky-hindi-script', preload: false });

export const metadata: Metadata = pageMetadata({
  title: 'See Your Name in the Sky | Free Drone Show Preview | FLYBIT',
  description:
    'Type your name and watch up to 200 drones write it in the night sky, in English or Hindi. Free preview for weddings, proposals, birthdays and brands.',
  path: '/name-in-the-sky',
});

export default function Page() {
  return (
    <div data-sky className={`${script.variable} ${hindi.variable} ${hindiScript.variable}`}>
      <NameSkyPage />
    </div>
  );
}
