import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { publicAsset } from '@/lib/public-assets';
import { GOOGLE_PROFILE_URL } from '@/lib/seo/site';

/* Real shows FLYBIT has flown, each with its own story page. Used on the pricing and
   occasion pages so buyers see proof where they decide. Only real shows go in this list. */

interface RealShow {
  slug: string;
  title: string;
  kind: string;
}

const SHOWS: Record<string, RealShow> = {
  wedding: { slug: 'wedding', title: 'Het & Rucha Wedding', kind: 'Wedding' },
  prateek: { slug: 'prateek-jenny-wedding', title: 'Prateek & Jenny Wedding', kind: 'Wedding' },
  itc: { slug: 'itc-karai-engagement-gandhinagar', title: 'Engagement at ITC Karai, Gandhinagar', kind: 'Engagement' },
  iskcon: { slug: 'iskcon-kathwada-janmashtami', title: 'Janmashtami at ISKCON Kathwada, Ahmedabad', kind: 'Festival' },
  dgp: { slug: 'dgp-cup-2026', title: 'DGP Cup 2026, Gujarat Police', kind: 'Sports' },
  ajmer: { slug: 'dussehra-ajmer-nagar-nigam', title: 'Dussehra for Nagar Nigam Ajmer', kind: 'Civic' },
  seva: { slug: 'seva-sankalp-samarpan-abhiyan-ahmedabad', title: 'Seva, Sankalp ane Samarpan Abhiyan, Ahmedabad', kind: 'Civic' },
  govindpur: { slug: 'govindpurs-recognition-as-ahmedabads-25th-ward', title: "Govindpur, Ahmedabad's 25th Ward", kind: 'Civic' },
  namotsav: { slug: 'namotsav-gujarat', title: 'Namotsav, five cities of Gujarat', kind: 'Spiritual' },
  amrut: { slug: 'amrut-vandana', title: 'Amrut Vandana at SGVP', kind: 'Spiritual' },
  khodiyar: { slug: 'khodiyar-ma-temple-kkv', title: 'Khodiyar Maa Temple, KKV Dham', kind: 'Temple' },
  ramnavmi: { slug: 'ram-navmi', title: 'Ram Navmi, Science City', kind: 'Festival' },
  hanuman: { slug: 'hanuman-jayanti', title: 'Hanuman Jayanti', kind: 'Festival' },
  ganesh: { slug: 'ganesh-aagaman-bharuch', title: 'Ganesh Aagaman, Bharuch', kind: 'Festival' },
  navratri: { slug: 'raas-garba-navratri', title: 'Raas Navratri, Ahmedabad', kind: 'Navratri' },
  kesariya: { slug: 'kesariya-navratri-mandvi', title: 'Kesariya Navratri, Mandvi', kind: 'Navratri' },
  bhadarvi: { slug: 'khedbrahma-bhadarvi-poonam', title: 'Bhadarvi Poonam, Khedbrahma', kind: 'Festival' },
  sciknow: { slug: 'sciknow-fest', title: 'SciKnow Fest', kind: 'Education' },
  satdham: { slug: 'satdham-vidyamandir-inauguration-ahmedabad', title: 'Satdham Vidyamandir Inauguration', kind: 'Inauguration' },
  science: { slug: 'science-city-drones-show', title: 'Science City Drone Show', kind: 'Education' },
};

/** Story folders whose thumbnail is a .jpg rather than a .png. */
const JPG_THUMBS = new Set(['itc-karai-engagement-gandhinagar', 'iskcon-kathwada-janmashtami', 'dussehra-ajmer-nagar-nigam', 'ganesh-aagaman-bharuch', 'kesariya-navratri-mandvi', 'khedbrahma-bhadarvi-poonam', 'namotsav-gujarat', 'raas-garba-navratri', 'seva-sankalp-samarpan-abhiyan-ahmedabad']);

/** Which real shows to show on which page (by the page's address without the slash). */
const PICKS: Record<string, (keyof typeof SHOWS)[]> = {
  'drone-show-for-wedding': ['wedding', 'prateek', 'itc', 'iskcon'],
  'drone-show-for-proposing': ['itc', 'wedding', 'prateek', 'navratri'],
  'drone-show-for-birthday': ['itc', 'wedding', 'navratri', 'dgp'],
  'drone-show-for-social-events': ['navratri', 'ganesh', 'kesariya', 'itc'],
  'drone-show-for-corporate': ['satdham', 'sciknow', 'dgp', 'seva'],
  'drone-show-for-product-launch': ['satdham', 'sciknow', 'science', 'dgp'],
  'drone-show-for-government': ['ajmer', 'seva', 'govindpur', 'dgp'],
  'drone-show-for-spiritual': ['iskcon', 'namotsav', 'khodiyar', 'amrut'],
  'drone-show-ahmedabad': ['iskcon', 'navratri', 'seva', 'science'],
  'drone-show-for-sports-entertainment': ['dgp', 'navratri', 'ajmer', 'kesariya'],
  'drone-light-show-in-india': ['wedding', 'iskcon', 'dgp', 'ajmer'],
  pricing: ['wedding', 'iskcon', 'dgp', 'ajmer'],
};

export default function RealShows({ page, heading = 'Real shows we have flown' }: { page: string; heading?: string }) {
  if (!PICKS[page]) return null; // only pages with picked real shows get the strip
  const picks = PICKS[page].map((k) => SHOWS[k]);
  return (
    <section className="py-16 border-t border-gold/10 font-sans" aria-labelledby={`real-shows-${page}`}>
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8">
          <div>
            <span className="text-[0.62rem] tracking-[0.25em] uppercase text-gold">Proof, not renders</span>
            <h2 id={`real-shows-${page}`} className="font-cormorant text-3xl md:text-4xl text-text font-light mt-2">
              {heading}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={GOOGLE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.72rem] tracking-[0.15em] uppercase text-text-muted hover:text-gold"
            >
              Read our Google reviews ↗
            </a>
            <Link href="/stories" className="text-[0.72rem] tracking-[0.15em] uppercase text-gold hover:text-gold-light">
              See every show story →
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {picks.map((s) => {
            const src = publicAsset(`/stories/${s.slug}/thumbnail.${JPG_THUMBS.has(s.slug) ? 'jpg' : 'png'}`);
            return (
              <Link
                key={s.slug}
                href={`/stories/${s.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-[4px] border border-gold/10 hover:border-gold/50 bg-black"
              >
                <Image
                  src={src}
                  alt={`${s.title}: drone show by FLYBIT Dynamics`}
                  fill
                  sizes="(min-width: 768px) 280px, 45vw"
                  unoptimized={!src.startsWith('/')}
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <span className="text-[0.58rem] tracking-[0.22em] uppercase text-gold">{s.kind} · real show</span>
                  <p className="font-cormorant text-lg leading-snug text-white group-hover:text-gold transition-colors">{s.title}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
