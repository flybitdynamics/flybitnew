'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

/** What the visitor is looking at, so the pre-filled WhatsApp message says what they want and the team knows which page sent it. */
function enquiryTopic(path: string): string {
  if (path.startsWith('/drone-show-for-wedding') || path.startsWith('/drone-show-for-proposing')) return 'a wedding drone show';
  if (path.startsWith('/drone-show-for-corporate') || path.startsWith('/drone-show-for-product-launch')) return 'a corporate or launch drone show';
  if (path.startsWith('/drone-show-for-government')) return 'a government event drone show';
  if (path.startsWith('/drone-show-for-spiritual')) return 'a festival or religious drone show';
  if (path.startsWith('/drone-show-for-birthday') || path.startsWith('/drone-show-for-social-events')) return 'a drone show for a celebration';
  if (path.startsWith('/drone-show-for-sports-entertainment')) return 'a sports or entertainment drone show';
  if (path.startsWith('/name-in-the-sky')) return 'a drone show with a name in the sky';
  if (path.startsWith('/pricing')) return 'a drone show (I saw your pricing page)';
  const city = path.match(/^\/(?:drone-show|drone-light-show)-([a-z-]+)$/);
  if (city && !['in-india', 'near-me', 'india'].includes(city[1])) {
    const name = city[1].split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    return `a drone show in ${name}`;
  }
  return 'a drone show';
}

export default function WhatsAppButton() {
  const path = usePathname() || '/';
  if (path.startsWith('/admin')) return null;

  const phoneNumber = '918238220357';
  const message = `Hi Flybit, I'd like a quote for ${enquiryTopic(path)}.\nCity: \nDate: `;
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  const callNumber = 'tel:+918238220357';

  return (
    <>
      {/* Phones: a labelled bar at the bottom of the screen, with a spacer so it never covers the page's last lines */}
      <div className="md:hidden h-[60px]" aria-hidden="true" />
      <div className="md:hidden fixed inset-x-0 bottom-0 z-[290] flex h-[56px] border-t border-gold/20 bg-black/95 backdrop-blur font-sans text-[0.8rem] font-semibold tracking-[0.04em]">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-[1.6] items-center justify-center gap-2 bg-[#25D366] text-black"
          aria-label="WhatsApp FLYBIT Dynamics for a quote"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.795 1.451 5.485.002 9.948-4.463 9.95-9.954.002-2.66-1.033-5.159-2.915-7.04C16.5 1.77 14.007.788 11.347.788 5.862.788 1.4 5.253 1.398 10.743c-.001 1.684.453 3.327 1.319 4.76l-.999 3.648 3.73-.977zm11.367-7.23c-.31-.155-1.837-.906-2.121-.997-.285-.093-.491-.137-.699.155-.207.293-.802.997-.983 1.205-.18.208-.361.23-.671.077-1.11-.51-2.014-.925-2.793-1.602-.634-.552-.962-1.206-1.066-1.361-.103-.155-.012-.239.066-.316.07-.07.155-.18.232-.27.078-.09.104-.154.156-.258.05-.103.025-.195-.013-.273-.038-.077-.492-1.189-.672-1.62-.176-.426-.37-.367-.508-.374-.13-.007-.28-.008-.429-.008-.15 0-.393.056-.598.28-.205.224-.783.766-.783 1.867 0 1.1 1.002 2.164 1.14 2.35 1.4 1.86 2.49 3.01 4.65 3.86 1.47.58 2.37.59 3.22.46.72-.1 1.838-.75 2.096-1.44.258-.69.258-1.28.18-1.4-.078-.12-.285-.2-.595-.35z" />
          </svg>
          WhatsApp us for a quote
        </a>
        <a
          href={callNumber}
          className="flex flex-1 items-center justify-center gap-2 bg-gold text-black"
          aria-label="Call FLYBIT Dynamics"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          Call
        </a>
      </div>

      <div className="hidden md:block">
      {/* Call Button - Placed above WhatsApp */}
      <a
        href={callNumber}
        className="fixed left-6 bottom-[4.8rem] z-50 flex items-center justify-center w-11 h-11 bg-gold text-black rounded-full shadow-lg hover:bg-gold-light hover:scale-110 transition-all duration-300 group md:cursor-none border border-gold/20"
        aria-label="Call FLYBIT Dynamics"
      >
        {/* Pulsing Outer Ring */}
        <span className="absolute inset-0 rounded-full bg-gold/30 animate-ping group-hover:animate-none pointer-events-none" />

        {/* Phone SVG Icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 text-black"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </a>

      {/* WhatsApp Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed left-6 bottom-6 z-50 flex items-center justify-center w-11 h-11 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20ba5a] hover:scale-110 transition-all duration-300 group md:cursor-none"
        aria-label="Contact us on WhatsApp"
      >
        {/* Pulsing Outer Ring */}
        <span className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping group-hover:animate-none pointer-events-none" />

        {/* WhatsApp SVG Icon */}
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 fill-current"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.795 1.451 5.485.002 9.948-4.463 9.95-9.954.002-2.66-1.033-5.159-2.915-7.04C16.5 1.77 14.007.788 11.347.788 5.862.788 1.4 5.253 1.398 10.743c-.001 1.684.453 3.327 1.319 4.76l-.999 3.648 3.73-.977zm11.367-7.23c-.31-.155-1.837-.906-2.121-.997-.285-.093-.491-.137-.699.155-.207.293-.802.997-.983 1.205-.18.208-.361.23-.671.077-1.11-.51-2.014-.925-2.793-1.602-.634-.552-.962-1.206-1.066-1.361-.103-.155-.012-.239.066-.316.07-.07.155-.18.232-.27.078-.09.104-.154.156-.258.05-.103.025-.195-.013-.273-.038-.077-.492-1.189-.672-1.62-.176-.426-.37-.367-.508-.374-.13-.007-.28-.008-.429-.008-.15 0-.393.056-.598.28-.205.224-.783.766-.783 1.867 0 1.1 1.002 2.164 1.14 2.35 1.4 1.86 2.49 3.01 4.65 3.86 1.47.58 2.37.59 3.22.46.72-.1 1.838-.75 2.096-1.44.258-.69.258-1.28.18-1.4-.078-.12-.285-.2-.595-.35z" />
        </svg>
      </a>
      </div>
    </>
  );
}
