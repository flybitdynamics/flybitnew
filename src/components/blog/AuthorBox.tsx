'use client';

import Image from 'next/image';
import { DEFAULT_LOGO } from '@/lib/public-assets';
import { SITE_NAME, TAGLINE } from '@/lib/seo/site';

interface AuthorBoxProps {
  author: string;
  authorImage?: string;
  authorBio?: string;
}

export default function AuthorBox({ author, authorImage, authorBio }: AuthorBoxProps) {
  const isCompany = /flybit/i.test(author);
  // the company's own picture is the short FLYBIT logo; the full one stays for search engines
  const picture = !authorImage || authorImage === DEFAULT_LOGO || /\/logo\.(png|avif)$/.test(authorImage) ? '/logo-flybit.png' : authorImage;
  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-6 bg-dark-3 border border-border/80 rounded-[3px] mt-12">
      <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border border-gold/30 bg-dark-2">
        <Image
          src={picture}
          alt={author}
          fill
          sizes="64px"
          className={
            (!authorImage || authorImage.includes('logo') || author.toLowerCase().includes('flybit'))
              ? 'object-contain p-1.5'
              : 'object-cover'
          }
        />
      </div>
      <div className="text-center sm:text-left space-y-2">
        <span className="text-[0.6rem] font-sans uppercase tracking-[0.2em] text-gold font-semibold block">
          About The Author
        </span>
        <h4 className="font-cormorant text-lg text-text font-medium">
          {isCompany ? `${SITE_NAME} – ${TAGLINE}` : author}
        </h4>
        <p className="font-sans text-xs text-text-muted leading-relaxed">
          {authorBio || 'FLYBIT Dynamics is a drone light show company based in Ahmedabad. We design and fly shows of 100 to 200 drones across India for weddings, companies, festivals and government events.'}
        </p>
      </div>
    </div>
  );
}
