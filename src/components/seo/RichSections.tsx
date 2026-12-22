import Link from 'next/link';
import type { FaqEntry } from '@/lib/seo/site';
import type { DroneTier } from '@/lib/seo/occasions';
import { BOOKING_STEPS, OCCASION_LINKS } from '@/lib/seo/occasions';
import { CITY_INDEX, nearbyCities, citiesByState } from '@/lib/seo/city-index';

/** Shared, crawlable content blocks for occasion and city pages, in the site's visual style. */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">{children}</div>;
}

export function TextSections({ sections }: { sections: { heading: string; body: string[] }[] }) {
  if (!sections.length) return null;
  return (
    <section className="py-20 border-t border-gold/10 font-sans">
      <div className="max-w-[900px] mx-auto px-6 space-y-14">
        {sections.map((s) => (
          <div key={s.heading}>
            <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text leading-tight mb-6">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p.slice(0, 40)} className="text-[0.95rem] text-text-muted leading-[1.85] mb-5">
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function IdeasGrid({ heading, ideas }: { heading: string; ideas: string[] }) {
  if (!ideas.length) return null;
  return (
    <section className="py-20 bg-dark-2/10 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6 md:px-20">
        <Eyebrow>Formation Ideas</Eyebrow>
        <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-10">{heading}</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ideas.map((idea) => (
            <li key={idea} className="p-5 border border-gold/10 rounded-[2px] text-[0.9rem] text-text-muted leading-relaxed flex gap-3">
              <span className="text-gold" aria-hidden="true">✦</span>
              {idea}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DroneTiers({ tiers, name }: { tiers: DroneTier[]; name: string }) {
  if (!tiers.length) return null;
  return (
    <section className="py-20 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6 md:px-20">
        <Eyebrow>Fleet Size</Eyebrow>
        <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-4">
          How many drones does a {name.toLowerCase()} need?
        </h2>
        <p className="text-[0.92rem] text-text-muted leading-relaxed mb-10 max-w-[760px]">
          More drones mean finer detail and bigger shapes. Prices start from ₹4 lakh; see the{' '}
          <Link href="/pricing" className="text-gold hover:text-gold-light underline underline-offset-4">
            drone show pricing guide
          </Link>{' '}
          for what affects the cost.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div key={t.drones} className="p-8 border border-gold/10 rounded bg-white/[0.005]">
              <h3 className="font-bebas text-gold text-2xl tracking-[0.05em] mb-3">{t.drones}</h3>
              <p className="text-[0.88rem] text-text-muted leading-relaxed">{t.fits}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BookingSteps({ short = false }: { short?: boolean }) {
  // City pages show the steps by name only: the same long text on every city page reads as copied.
  if (short) {
    return (
      <section className="py-14 bg-dark-2/10 border-t border-gold/10 font-sans" aria-label="How it works">
        <ol className="max-w-[1200px] mx-auto px-6 md:px-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BOOKING_STEPS.map((s, i) => (
            <li key={s.title} className="flex items-baseline gap-4">
              <span className="font-bebas text-gold text-3xl">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-text text-[0.95rem]">{s.title}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <section className="py-20 bg-dark-2/10 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6 md:px-20">
        <Eyebrow>How It Works</Eyebrow>
        <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-10">From enquiry to show night</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BOOKING_STEPS.map((s, i) => (
            <li key={s.title} className="p-6 border border-gold/10 rounded">
              <span className="font-bebas text-gold text-3xl block mb-3">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-text text-[0.95rem] font-medium mb-2">{s.title}</h3>
              <p className="text-[0.85rem] text-text-muted leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FaqList({ faqs, heading }: { faqs: FaqEntry[]; heading: string }) {
  if (!faqs.length) return null;
  return (
    <section className="py-20 border-t border-gold/10 font-sans">
      <div className="max-w-[900px] mx-auto px-6">
        <Eyebrow>Questions</Eyebrow>
        <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-8">{heading}</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.question} className="group border border-gold/10 rounded-[2px] p-5 open:border-gold/30">
              <summary className="cursor-pointer list-none flex justify-between gap-4 text-text text-[0.95rem]">
                <h3 className="font-medium">{f.question}</h3>
                <span className="text-gold group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
              </summary>
              <p className="mt-4 text-[0.9rem] text-text-muted leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Links to related occasions and cities: helps visitors explore and spreads link value across the site. */
export function RelatedLinks({ occasions, currentSlug, near }: { occasions?: string[]; currentSlug?: string; near?: string[] }) {
  const occ = (occasions && occasions.length ? occasions : Object.keys(OCCASION_LINKS)).filter((s) => s !== currentSlug);
  const cities = near?.length ? near.flatMap((s) => CITY_INDEX.find((c) => c.slug === s) ?? []) : nearbyCities(currentSlug, 8);
  return (
    <section className="py-16 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6 md:px-20 grid grid-cols-1 md:grid-cols-3 gap-10">
        <nav aria-label="Drone shows by occasion">
          <h2 className="text-[0.68rem] tracking-[0.3em] uppercase text-gold mb-4">By occasion</h2>
          <ul className="space-y-2">
            {occ.map((s) => (
              <li key={s}>
                <Link href={`/${s}`} className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">
                  {OCCASION_LINKS[s]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Drone shows by city">
          <h2 className="text-[0.68rem] tracking-[0.3em] uppercase text-gold mb-4">By city</h2>
          <ul className="space-y-2">
            {cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">
                  Drone show in {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/drone-light-show-in-india#cities" className="text-[0.9rem] text-gold hover:text-gold-light transition-colors">
                All cities we serve →
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Plan your show">
          <h2 className="text-[0.68rem] tracking-[0.3em] uppercase text-gold mb-4">Plan your show</h2>
          <ul className="space-y-2">
            <li><Link href="/pricing" className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">Drone show cost in India</Link></li>
            <li><Link href="/stories" className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">Shows we have flown</Link></li>
            <li><Link href="/what-is-a-drone-light-show" className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">How drone light shows work</Link></li>
            <li><Link href="/faqs" className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">Frequently asked questions</Link></li>
            <li><Link href="/contact" className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">Get a quote</Link></li>
          </ul>
        </nav>
      </div>
    </section>
  );
}

/** Every city page, grouped by state. Used on the India page as the city directory. */
export function CityDirectory() {
  return (
    <section id="cities" className="py-20 border-t border-gold/10 font-sans scroll-mt-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-20">
        <Eyebrow>Cities We Serve</Eyebrow>
        <h2 className="font-cormorant text-3xl md:text-4xl font-light text-text mb-4">Drone shows across India</h2>
        <p className="text-[0.92rem] text-text-muted leading-relaxed mb-10 max-w-[760px]">
          Our crew travels with the fleet from Ahmedabad to every state. Choose your city for local venues, airspace notes and prices.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-8">
          {citiesByState().map((g) => (
            <div key={g.state}>
              <h3 className="text-[0.68rem] tracking-[0.3em] uppercase text-gold mb-3">{g.state}</h3>
              <ul className="space-y-2">
                {g.cities.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${c.slug}`} className="text-[0.9rem] text-text-muted hover:text-gold transition-colors">
                      Drone show in {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
