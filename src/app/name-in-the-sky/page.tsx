import type { Metadata } from 'next';
import NameSkyPage from '@/components/namesky/NameSkyPage';
import { HINDI_FONTS } from '@/components/showstudio/hindiFonts';
import { pageMetadata } from '@/lib/seo/site';
import './script-font.css';

export const metadata: Metadata = pageMetadata({
  title: 'See Your Name in the Sky | Free Drone Show Preview | FLYBIT',
  description:
    'Type your name and watch up to 200 drones write it in the night sky, in English or Hindi, then see it over your own venue with your phone camera. Free preview.',
  path: '/name-in-the-sky',
});

export default function Page() {
  return (
    <div data-sky className={`sky-script-font ${HINDI_FONTS}`}>
      <NameSkyPage />
    </div>
  );
}
