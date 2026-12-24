'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '@/components/Analytics';
import { getBlogCanonicalUrl } from '@/lib/blogs/seo';
import { storyPicture } from './storyPicture';

interface BlogShareButtonsProps {
  slug: string;
  title: string;
  image: string;
}

const PATHS = {
  WhatsApp: 'M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.734-1.456L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.859-4.42 9.863-9.86.002-2.634-1.02-5.112-2.882-6.976C16.592 1.907 14.12 .882 11.5 .882 6.066.882 1.645 5.302 1.64 10.74c0 1.705.452 3.37 1.309 4.834L1.93 20.17l4.717-1.237z',
  Facebook: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  X: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  LinkedIn: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
  Telegram: 'M23.1 3.2 19.6 20c-.3 1.2-1 1.5-2 .9l-5.4-4-2.6 2.5c-.3.3-.5.5-1.1.5l.4-5.5L18.900 5.400c.4-.4-.1-.6-.7-.2L5.800 13 .5 11.300c-1.200-.4-1.200-1.200.2-1.700L21.500 1.600c1-.4 1.800.2 1.600 1.600z',
};

const box = 'flex items-center justify-center w-10 h-10 border border-border/80 hover:border-gold/60 text-text hover:text-gold rounded-[2px] transition-colors bg-transparent cursor-pointer';
const wide = 'flex items-center gap-2 h-10 px-3.5 border border-border/80 hover:border-gold/60 text-text hover:text-gold rounded-[2px] text-xs font-sans transition-colors cursor-pointer bg-transparent';

const strong = 'min-h-[46px] px-4 bg-gold hover:bg-gold-light text-black font-semibold text-[0.9rem] rounded-[2px] transition-colors cursor-pointer';

const never = () => () => {};

function Outline({ d }: { d: string }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function BlogShareButtons({ slug, title, image }: BlogShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');
  const [choosing, setChoosing] = useState(false);
  const picture = useRef<Promise<File | null> | null>(null);
  // the phone's (or computer's) own share menu, where the browser has one
  const hasMenu = useSyncExternalStore(never, () => typeof navigator.share === 'function', () => false);

  const shareUrl = getBlogCanonicalUrl(slug);
  const url = encodeURIComponent(shareUrl);
  const text = encodeURIComponent(title);

  const links: { name: keyof typeof PATHS; href: string }[] = [
    { name: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${text}%20${url}` },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { name: 'Telegram', href: `https://t.me/share/url?url=${url}&text=${text}` },
  ];

  const count = (method: string) => trackEvent('share', { method, content_type: 'blog', item_id: slug });

  const copy = () => navigator.clipboard.writeText(shareUrl).then(() => true, () => false);

  const handleCopy = async () => {
    if (!(await copy())) {
      setNote(`Copy this link: ${shareUrl}`);
      return;
    }
    count('copy_link');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // started as soon as a finger or mouse reaches the button: a share menu must open soon after the tap
  const prepare = () => (picture.current ??= storyPicture(title, image).catch(() => null));

  // Instagram lets no website put a link on a story, so a phone gets two choices:
  // a message, where the link goes along by itself, or a story, with the steps shown first.
  const handleInstagram = async () => {
    setNote('');
    if (hasMenu && window.matchMedia('(pointer: coarse)').matches) {
      setChoosing((open) => !open);
      return;
    }
    count('instagram');
    const linkCopied = await copy();
    setNote(linkCopied ? 'Link copied. Paste it in an Instagram message, or in a link sticker on your story.' : `Copy this link for Instagram: ${shareUrl}`);
    window.open('https://www.instagram.com/', '_blank', 'noopener');
  };

  const sendMessage = async () => {
    try {
      await navigator.share({ url: shareUrl });
      count('instagram_message');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Sharing did not open here. Use Copy Link instead.');
    }
  };

  const addToStory = async () => {
    const linkCopied = await copy();
    if (!linkCopied) setNote(`Copy this link for the sticker: ${shareUrl}`);
    const file = await prepare();
    try {
      if (!file || !navigator.canShare?.({ files: [file] })) throw new Error('No picture');
      await navigator.share({ files: [file] });
      count('instagram_story');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('The picture could not be shared here. Send the link in a message instead.');
    }
  };

  const handleMore = async () => {
    try {
      await navigator.share({ title, text: title, url: shareUrl });
      count('more_apps');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Sharing did not open here. Use Copy Link instead.');
    }
  };

  return (
    <div className="flex flex-col gap-4 py-6 border-y border-border/40 my-8">
      <span className="text-[0.62rem] font-sans uppercase tracking-[0.2em] text-text-dim">
        Share this article
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleCopy} className={wide}>
          <Outline d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.700 1.700M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700" />
          {copied ? 'Link Copied!' : 'Copy Link'}
        </button>

        {links.map(({ name, href }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" onClick={() => count(name.toLowerCase())} className={box} title={`Share on ${name}`} aria-label={`Share on ${name}`}>
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d={PATHS[name]} />
            </svg>
          </a>
        ))}

        <button type="button" onPointerDown={prepare} onClick={handleInstagram} aria-expanded={choosing} className={box} title="Share on Instagram" aria-label="Share on Instagram">
          <Outline d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM17.500 6.500h.01" />
        </button>

        <a href={`mailto:?subject=${text}&body=${text}%0A${url}`} onClick={() => count('email')} className={box} title="Share by email" aria-label="Share by email">
          <Outline d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 7l-10 6L2 7" />
        </a>

        {hasMenu && (
          <button type="button" onClick={handleMore} className={wide}>
            <Outline d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13" />
            More apps
          </button>
        )}
      </div>
      {choosing && (
        <div className="grid gap-5 sm:grid-cols-2 border border-gold/30 rounded-[3px] p-4 font-sans">
          <div className="flex flex-col gap-3">
            <p className="text-[0.95rem] text-text">Send in a message</p>
            <p className="text-[0.85rem] leading-relaxed text-text-muted">The link goes with it. Choose Instagram, then a friend or a group.</p>
            <button type="button" onClick={sendMessage} className={strong}>Send the link</button>
          </div>
          <div className="flex flex-col gap-3 border-t border-border/40 pt-5 sm:border-t-0 sm:pt-0">
            <p className="text-[0.95rem] text-text">Add to your story</p>
            <ol className="list-decimal pl-5 space-y-1 text-[0.85rem] leading-relaxed text-text-muted">
              <li>Choose Instagram, then Story.</li>
              <li>Tap the sticker icon at the top, then Link.</li>
              <li>Paste the link (we copy it for you) and put it under the arrow.</li>
            </ol>
            <button type="button" onClick={addToStory} className={strong}>Copy link and open</button>
          </div>
        </div>
      )}
      <p role="status" className={`text-[0.8rem] font-sans text-gold break-words ${note ? '' : 'sr-only'}`}>{note}</p>
    </div>
  );
}
