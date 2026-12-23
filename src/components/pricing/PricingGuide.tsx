import Link from 'next/link';
import { CITY_COSTS, FLEET_SIZES, INCLUDED, OCCASION_COSTS } from '@/lib/seo/pricing';

/** The pricing page's answers: by fleet size, what is included, by occasion and by city. */

function Heading({ eyebrow, title, em, children }: { eyebrow: string; title: string; em: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-[760px]">
      <div className="text-[0.62rem] tracking-[0.35em] uppercase text-gold mb-4">{eyebrow}</div>
      <h2 className="font-cormorant text-3xl md:text-5xl font-light text-text leading-tight">
        {title} <em className="text-gold italic">{em}</em>
      </h2>
      {children && <p className="mt-5 text-[0.95rem] text-text-muted leading-[1.8]">{children}</p>}
    </div>
  );
}

/** A patch of lit drones: the dot count grows with the fleet, so the difference is visible. */
function FleetDots({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 200 80" className="w-full h-16 mb-6" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const col = i % 25;
        const row = Math.floor(i / 25);
        const y = 40 + (row - (count / 25 - 1) / 2) * 9 + Math.sin(col * 0.5) * 4;
        return <circle key={i} cx={4 + col * 8} cy={y.toFixed(1)} r="1.5" fill="#c9a84c" />;
      })}
    </svg>
  );
}

export function FleetSizes() {
  return (
    <section className="py-20 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        <Heading eyebrow="By fleet size" title="What 100, 150 and 200 drones" em="can draw">
          All our shows start from ₹4 lakh. The more detail your idea needs, the more drones and design time it takes. Tell us
          the idea and we will suggest the right size.
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FLEET_SIZES.map((f) => (
            <div key={f.drones} className="p-7 border border-gold/15 rounded-[3px] bg-white/[0.01]">
              <FleetDots count={parseInt(f.drones, 10)} />
              <h3 className="font-bebas text-gold text-3xl tracking-[0.05em] mb-5">{f.drones}</h3>
              <dl className="space-y-4 text-[0.92rem] leading-relaxed">
                <div>
                  <dt className="text-[0.78rem] text-text-dim mb-1">Can draw</dt>
                  <dd className="text-text">{f.draws}</dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] text-text-dim mb-1">Suits</dt>
                  <dd className="text-text-muted">{f.suits}</dd>
                </div>
                <div>
                  <dt className="text-[0.78rem] text-text-dim mb-1">Look</dt>
                  <dd className="text-text-muted">{f.scenes}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Included() {
  return (
    <section className="py-20 border-t border-gold/10 bg-dark-2/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-10 items-start">
        <Heading eyebrow="What you pay for" title="Included in" em="every show">
          One team does everything, so you deal with one company from the first idea to show night.
        </Heading>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
          {INCLUDED.map((i) => (
            <li key={i} className="py-4 border-b border-gold/10 text-[0.95rem] text-text leading-relaxed flex gap-3">
              <span className="text-gold" aria-hidden="true">✓</span>
              {i}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function OccasionCosts() {
  return (
    <section className="py-20 border-t border-gold/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        <Heading eyebrow="By occasion" title="Drone show cost for" em="your event">
          Every occasion starts from ₹4 lakh. This is what moves the price up or keeps it low.
        </Heading>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OCCASION_COSTS.map((o) => (
            <Link
              key={o.slug}
              href={`/${o.slug}`}
              className="group p-6 border border-gold/10 hover:border-gold/40 rounded-[3px] transition-colors"
            >
              <h3 className="text-text text-[1.05rem] font-medium mb-2 group-hover:text-gold transition-colors">{o.name}</h3>
              <p className="text-[0.92rem] text-text-muted leading-relaxed">{o.body}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CityCosts() {
  return (
    <section className="py-20 border-t border-gold/10 bg-dark-2/10 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        <Heading eyebrow="By city" title="Does the price change" em="by city?">
          A little. Every city starts from ₹4 lakh. What changes is the travel from our base in Ahmedabad and
          the permissions work at your venue.
        </Heading>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
          {CITY_COSTS.map((c) => (
            <li key={c.slug} className="border-b border-gold/10">
              <Link href={`/${c.slug}`} className="group block py-4">
                <span className="block text-text text-[1rem] group-hover:text-gold transition-colors">Drone show cost in {c.name}</span>
                <span className="block text-[0.88rem] text-text-muted mt-1">{c.note}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/drone-light-show-in-india#cities" className="inline-block mt-8 text-[0.95rem] text-gold hover:text-gold-light">
          See every city we serve →
        </Link>
      </div>
    </section>
  );
}
