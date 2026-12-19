'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Google Analytics 4, property "flybit-530c5" (linked to the site's Firebase project).
 * The measurement ID is public by design (it appears in every page); NEXT_PUBLIC_GA_ID can override it.
 * Besides page views it counts the three ways a visitor reaches Flybit:
 *   whatsapp_click, call_click (any wa.me or tel: link) and generate_lead (an enquiry form sent).
 * Each event carries the page it came from, so enquiries can be traced to pages.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-5QC0Y5ZCD5';

type Gtag = (...args: unknown[]) => void;

export function trackEvent(name: string, params: Record<string, string> = {}) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (!GA_ID || typeof gtag !== 'function') return;
  gtag('event', name, { page_path: window.location.pathname, ...params });
}

export default function Analytics() {
  const pathname = usePathname() || '/';

  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.includes('wa.me/') || href.includes('api.whatsapp.com')) {
        trackEvent('whatsapp_click', { link_text: (link.textContent || link.getAttribute('aria-label') || '').trim().slice(0, 60) });
      } else if (href.startsWith('tel:')) {
        trackEvent('call_click', { link_text: (link.textContent || link.getAttribute('aria-label') || '').trim().slice(0, 60) });
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!GA_ID || pathname.startsWith('/admin')) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
