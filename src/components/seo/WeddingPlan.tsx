import Link from 'next/link';

/** Wedding-only answers: which function, what the venue needs, what sets the price and where. */

const FUNCTIONS = [
  { name: 'Sangeet', when: 'As the finale, after the last performance', draws: 'Your names, a heart and a line from your song' },
  { name: 'Baraat', when: 'As the groom arrives, if it is after dark', draws: 'A welcome message, a horse or the family name' },
  { name: 'Varmala', when: 'Just after the garlands', draws: 'Two figures, a heart that opens, the wedding date' },
  { name: 'Reception', when: 'Before dinner or as the send-off', draws: 'A couple portrait, your story and a thank-you to guests' },
  { name: 'Engagement', when: 'Right after the rings', draws: 'Two rings, your initials and the date' },
];

const VENUE = [
  { q: 'Is there open sky above the lawn?', a: 'Trees, towers and wires around the lawn limit how low the picture can sit.' },
  { q: 'Is there a clear area for take-off?', a: 'We need a flat space at least 100 metres from your guests. A field, car park or second lawn often works.' },
  { q: 'Is it close to an airport?', a: 'Some venues need extra approval and a few are not possible. Send us the map pin before you print the plan.' },
  { q: 'Will it be fully dark?', a: 'The show is planned after sunset, away from bright stage lights and floodlights.' },
];

const PRICE = [
  { t: 'The design', d: 'Names, a heart and a date are the simplest. A portrait of the couple or a full love story takes more drones and more design time.' },
  { t: 'The number of drones', d: '100 drones write names clearly. 200 drones, our full fleet, give portraits and a bigger finale.' },
  { t: 'The city and venue', d: 'Our fleet and crew travel from Ahmedabad, so distance matters. So does the permissions work at your venue.' },
  { t: 'The date', d: 'Popular wedding dates fill first. Tell us your date early, even if the design is not decided.' },
];

const PLACES = [
  { slug: 'drone-light-show-udaipur', name: 'Udaipur' },
  { slug: 'drone-show-jaipur', name: 'Jaipur' },
  { slug: 'drone-show-jodhpur', name: 'Jodhpur' },
  { slug: 'drone-show-jaisalmer', name: 'Jaisalmer' },
  { slug: 'drone-show-goa', name: 'Goa' },
  { slug: 'drone-show-ahmedabad', name: 'Ahmedabad' },
  { slug: 'drone-show-mumbai', name: 'Mumbai' },
  { slug: 'drone-show-delhi', name: 'Delhi NCR' },
];

const H2 = 'font-cormorant text-3xl md:text-5xl font-light text-text leading-tight';

export default function WeddingPlan() {
  return (
    <>
      <section className="py-20 border-t border-gold/10 font-sans">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className={H2}>Wedding drone show cost in India</h2>
          <p className="mt-5 mb-10 max-w-[760px] text-[0.95rem] text-text-muted leading-[1.8]">
            A FLYBIT wedding drone show starts from ₹4 lakh, including the design, the permissions work and our crew. Four things
            decide your final price. See the{' '}
            <Link href="/pricing" className="text-gold hover:text-gold-light underline underline-offset-4">
              full pricing guide
            </Link>{' '}
            for every fleet size.
          </p>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
            {PRICE.map((p) => (
              <div key={p.t} className="py-6 border-t border-gold/15">
                <dt className="text-gold text-[1.05rem] font-medium mb-2">{p.t}</dt>
                <dd className="text-[0.95rem] text-text-muted leading-relaxed">{p.d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-20 border-t border-gold/10 bg-dark-2/10 font-sans">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className={`${H2} mb-10`}>Which function should have the drone show?</h2>
          <ul>
            {FUNCTIONS.map((f) => (
              <li key={f.name} className="grid grid-cols-1 md:grid-cols-[180px_1fr_1.2fr] gap-x-8 gap-y-1 py-5 border-t border-gold/15">
                <h3 className="font-cormorant text-2xl text-gold">{f.name}</h3>
                <p className="text-[0.95rem] text-text-muted leading-relaxed">{f.when}</p>
                <p className="text-[0.95rem] text-text leading-relaxed">{f.draws}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 border-t border-gold/10 font-sans">
        <div className="max-w-[1200px] mx-auto px-6">
          <h2 className={`${H2} mb-10`}>Will it work at our wedding venue?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {VENUE.map((v) => (
              <div key={v.q}>
                <h3 className="text-text text-[1.05rem] font-medium mb-2">{v.q}</h3>
                <p className="text-[0.95rem] text-text-muted leading-relaxed">{v.a}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-14 mb-5 text-text text-[1.05rem] font-medium">Wedding drone shows by destination</h3>
          <ul className="flex flex-wrap gap-3">
            {PLACES.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  className="inline-block px-5 py-3 border border-gold/20 hover:border-gold text-[0.92rem] text-text hover:text-gold rounded-[2px] transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
