import type { FaqEntry } from './site';

/**
 * Text for the pricing page. The only price stated is the approved one, "from ₹4 lakh";
 * the exact figure is always confirmed on a call. The fleet is 200 drones.
 */

export const FLEET_SIZES: { drones: string; draws: string; suits: string; scenes: string }[] = [
  {
    drones: '100 drones',
    draws: 'Names, initials, a date, a heart or a simple logo',
    suits: 'Proposals, birthdays, sangeet nights and office openings',
    scenes: 'Clean outline shapes and short words',
  },
  {
    drones: '150 drones',
    draws: 'Longer names, detailed logos and smoother 3D shapes',
    suits: 'Weddings, brand events, school and temple functions',
    scenes: 'Moving scenes with a short story',
  },
  {
    drones: '200 drones',
    draws: 'Portraits, deities, monuments and large 3D figures',
    suits: 'Festivals, government events, launches and big weddings',
    scenes: 'The finest detail, with a full story and finale',
  },
];

export const INCLUDED: string[] = [
  'Show design, with a storyboard and a 3D preview you approve',
  'Drones, ground equipment and our flight crew',
  'Flight permission work on the DGCA Digital Sky platform',
  'Coordination with air traffic control and the local police',
  'Safety zone, pre-flight checks and the show itself',
  'Timing to the song or voice-over you choose',
];

export const OCCASION_COSTS: { slug: string; name: string; body: string }[] = [
  {
    slug: 'drone-show-for-wedding',
    name: 'Wedding drone show cost',
    body: 'Names, a heart and the date need fewer drones than a couple portrait or a full love story. The venue city and the wedding date also change the price.',
  },
  {
    slug: 'drone-show-for-proposing',
    name: 'Proposal drone show cost',
    body: 'A proposal is usually short: a name, a ring and “Will you marry me?”. A simple design helps keep the price down.',
  },
  {
    slug: 'drone-show-for-birthday',
    name: 'Birthday drone show cost',
    body: 'A name, an age and one favourite character or hobby make a complete show. More characters mean more design time.',
  },
  {
    slug: 'drone-show-for-corporate',
    name: 'Corporate drone show cost',
    body: 'A clean logo and tagline is the simplest brief. Product shapes, a growth story or a QR code in the sky need more drones and more design.',
  },
  {
    slug: 'drone-show-for-spiritual',
    name: 'Temple and festival show cost',
    body: 'Deities, temples and symbols look best with more drones, because faces and ornaments need fine detail.',
  },
  {
    slug: 'drone-show-for-government',
    name: 'Government event show cost',
    body: 'Public grounds need wider safety zones and more coordination with the authorities, so tell us the ground and the expected crowd first.',
  },
];

export const CITY_COSTS: { slug: string; name: string; note: string }[] = [
  { slug: 'drone-show-ahmedabad', name: 'Ahmedabad', note: 'Our base, so no long-distance travel' },
  { slug: 'drone-show-mumbai', name: 'Mumbai', note: 'Busy airspace: venue check comes first' },
  { slug: 'drone-show-delhi', name: 'Delhi NCR', note: 'Large restricted areas: venue decides a lot' },
  { slug: 'drone-show-jaipur', name: 'Jaipur', note: 'Palace and resort lawns outside the centre' },
  { slug: 'drone-light-show-udaipur', name: 'Udaipur', note: 'Lakeside and hill venues need a site plan' },
  { slug: 'drone-show-bengaluru', name: 'Bengaluru', note: 'Longer travel for crew and fleet' },
  { slug: 'drone-show-chennai', name: 'Chennai', note: 'Longer travel, and sea wind to plan for' },
  { slug: 'drone-show-hyderabad', name: 'Hyderabad', note: 'Longer travel for crew and fleet' },
  { slug: 'drone-show-goa', name: 'Goa', note: 'Beach wind and airspace checks' },
];

export const PRICING_FAQS: FaqEntry[] = [
  {
    question: 'How much does a drone show cost in India?',
    answer: 'A FLYBIT drone show starts from ₹4 lakh, with 100 to 200 drones. That includes the design, the permissions work and our crew. The final price depends on the number of drones, the design, your city and your date, and we confirm it on a call.',
  },
  {
    question: 'What does a 100-drone show cost?',
    answer: 'Our shows start from ₹4 lakh. With 100 drones we can draw names, initials, a date, a heart or a simple logo, which is enough for most proposals, birthdays and smaller weddings.',
  },
  {
    question: 'What does a 200-drone show cost?',
    answer: '200 drones is our full fleet. It suits portraits, deities, monuments and longer stories, so it needs more design work and costs more than a simple show. Send us your idea, city and date and we will give you the price on a call.',
  },
  {
    question: 'Do I need 500 or 1,000 drones for my event?',
    answer: 'Usually not. Names, logos, hearts, deities and portraits are clear with 100 to 200 drones when the audience is at one venue. Very large fleets are made for city-wide crowds. We fly up to 200 drones per show.',
  },
  {
    question: 'How much does a wedding drone show cost?',
    answer: 'Wedding drone shows also start from ₹4 lakh. The names, a heart and the date are the simplest design. A couple portrait, a love story or a venue far from Ahmedabad adds to the price.',
  },
  {
    question: 'How long does the show last?',
    answer: 'Most shows are 5 to 10 minutes in the air. That is enough for a series of scenes and a finale.',
  },
  {
    question: 'Are drone shows cheaper than fireworks?',
    answer: 'A small fireworks display can cost less. A drone show gives you things fireworks cannot: names, logos and pictures in the sky, no smoke or debris, and very little noise.',
  },
  {
    question: 'What permissions are needed, and who arranges them?',
    answer: 'A drone show needs flight permission under DGCA rules and coordination with air traffic control and the local police. FLYBIT handles this for you. Some places close to airports or in restricted zones cannot be used, so we check your venue first.',
  },
  {
    question: 'How do I get an exact price?',
    answer: 'Send your city, venue, date and idea on WhatsApp or call +91 82382 20357. We check the venue and the date, then confirm the price with you.',
  },
];
