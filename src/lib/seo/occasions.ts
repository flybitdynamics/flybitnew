import type { FaqEntry } from './site';

/**
 * Extra content for each occasion page. Facts used here come from the site's own pricing and
 * FAQ pages (from ₹4 lakh, 5–10 minutes in the air, call 6 to 7 weeks ahead (red zone 45 days, yellow 15 days, green 48 hours), winds up to 8 m/s,
 * 100 m safety zone, DGCA / Digital Sky, ATC and police permissions handled by FLYBIT).
 */

export interface DroneTier {
  drones: string;
  fits: string;
}

export interface OccasionContent {
  slug: string;
  name: string;
  serviceType: string;
  audience: string;
  sections: { heading: string; body: string[] }[];
  ideasHeading: string;
  ideas: string[];
  tiers: DroneTier[];
  faqs: FaqEntry[];
  related: string[];
}

export const OCCASION_LINKS: Record<string, string> = {
  'drone-show-for-wedding': 'Wedding drone shows',
  'drone-show-for-corporate': 'Corporate drone shows',
  'drone-show-for-product-launch': 'Product launch drone shows',
  'drone-show-for-government': 'Government & national events',
  'drone-show-for-spiritual': 'Religious & spiritual events',
  'drone-show-for-birthday': 'Birthday drone shows',
  'drone-show-for-proposing': 'Proposal drone shows',
  'drone-show-for-social-events': 'Social events & parties',
  'drone-show-for-sports-entertainment': 'Sports & entertainment',
};

/** The same four steps for every booking, so clients know what happens and when. */
export const BOOKING_STEPS: { title: string; body: string }[] = [
  {
    title: 'Tell us the date, city and venue',
    body: 'Share your event date, venue location and guest count on WhatsApp, phone or the enquiry form. We check the airspace around the venue and whether the fleet is free that night.',
  },
  {
    title: 'Approve your storyboard',
    body: 'Our in-house design team turns your idea into a scene-by-scene storyboard and a 3D preview, timed to your music. You request changes until it feels right.',
  },
  {
    title: 'We handle permissions',
    body: 'We apply for the flight permission on the DGCA Digital Sky platform and coordinate with air traffic control and the local police. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours. Call us 6 to 7 weeks before your event and there is time for any of them.',
  },
  {
    title: 'Show night',
    body: 'Our crew arrives early, marks a launch zone at least 100 metres from guests, runs pre-flight checks on every drone and flies the show. Most shows are 5 to 10 minutes in the air.',
  },
];

export const OCCASIONS: Record<string, OccasionContent> = {
  'drone-show-for-wedding': {
    slug: 'drone-show-for-wedding',
    name: 'Wedding Drone Show',
    serviceType: 'Wedding drone light show',
    audience: 'Couples and families planning a wedding',
    sections: [
      {
        heading: 'A wedding moment every guest films',
        body: [
          'A drone show turns the sky above your venue into part of the wedding. Up to 200 lit drones rise together and draw the couple’s names, a heart, the wedding date or a family monogram, timed to the song you choose. It is the moment guests remember and share long after the night.',
          'Couples book us most often for the sangeet finale, the baraat arrival, the varmala and the reception send-off. Palace lawns, beach resorts, farmhouses and hotel gardens all work, as long as there is open sky above and a safe launch area away from guests.',
        ],
      },
      {
        heading: 'Better than fireworks for a wedding',
        body: [
          'Fireworks are loud, leave smoke and debris over the mandap, and cannot spell a name. Drones are quiet enough for elders and children, leave nothing behind, and can tell your story: how you met, your city, your first trip together. Many families now pair a short drone show with cold pyro on stage.',
        ],
      },
    ],
    ideasHeading: 'Wedding drone show ideas',
    ideas: [
      'Couple names or initials in Hindi, Gujarati or English',
      'A heart that beats and opens to reveal the wedding date',
      'Rings, kalash, shehnai or a doli drawn in light',
      'A love-story timeline: the city you met in, a flight, the proposal',
      'Family monogram or a portrait outline of the couple',
      '“Thank you for coming” as the closing scene for guests',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Names, a heart and the date. Ideal for a sangeet or a garden reception.' },
      { drones: '150 drones', fits: 'Smoother 3D shapes, a short love-story sequence and brighter colour effects.' },
      { drones: '200 drones', fits: 'Detailed portraits, palace or venue outlines and a cinematic finale for large guest lists.' },
    ],
    faqs: [
      { question: 'How much does a wedding drone show cost in India?', answer: 'Wedding drone shows start from ₹4 lakh. The final price depends on the number of drones, how much custom animation you want, the venue city and the permissions needed. Send us your date and venue for an exact quote.' },
      { question: 'Can the drones write our names in Hindi or Gujarati?', answer: 'Yes. Names, initials and short messages can be designed in English, Hindi, Gujarati and other scripts, along with symbols such as hearts, rings and kalash.' },
      { question: 'Which wedding function is best for a drone show?', answer: 'Most couples choose the sangeet finale or the reception, when all guests are outdoors after dark. The baraat arrival and the varmala are also popular. The show needs a dark sky, so it is planned after sunset.' },
      { question: 'Is a drone show safe at a crowded wedding?', answer: 'Yes. The drones launch from a marked area at least 100 metres from guests, fly a pre-tested path and carry no explosives. There is no smoke, fire or falling debris.' },
      { question: 'How early should we book a wedding drone show?', answer: 'Call us 6 to 7 weeks before the wedding. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours. Peak wedding dates fill early.' },
    ],
    related: ['drone-show-for-proposing', 'drone-show-for-social-events', 'drone-show-for-birthday'],
  },

  'drone-show-for-corporate': {
    slug: 'drone-show-for-corporate',
    name: 'Corporate Drone Show',
    serviceType: 'Corporate event drone light show',
    audience: 'Companies, event agencies and brand teams',
    sections: [
      {
        heading: 'Your brand, 100 metres tall',
        body: [
          'A corporate drone show puts your logo, tagline and milestone in the night sky in front of employees, partners and the press. It works for annual days, dealer meets, conferences, anniversaries, award nights and office inaugurations.',
          'Every show is designed in-house from your brand guide: exact logo shape, brand colours and a short story such as your founding year, your growth or the product you are celebrating. The result is a few minutes your audience films and posts, carrying your brand far beyond the venue.',
        ],
      },
      {
        heading: 'Built for event agencies and brand teams',
        body: [
          'We work directly with companies or through your event agency. You get a storyboard and 3D preview for internal approval, a clear technical brief for the venue, and permissions handled by our team so the event plan stays on schedule.',
        ],
      },
    ],
    ideasHeading: 'Corporate drone show ideas',
    ideas: [
      'Company logo reveal in brand colours',
      'Anniversary number: 10, 25 or 50 years',
      'Tagline or campaign line written across the sky',
      'A growth story: from the first office to today',
      'Award night or dealer meet theme in light',
      'A QR code in the sky that opens your website or offer',
    ],
    tiers: [
      { drones: '100 drones', fits: 'A clean logo reveal and a short message for an annual day or office opening.' },
      { drones: '150 drones', fits: 'Detailed logos, a brand story sequence and animated transitions.' },
      { drones: '200 drones', fits: 'Large conferences and anniversaries: complex 3D shapes and a full show script.' },
    ],
    faqs: [
      { question: 'Can you recreate our exact company logo with drones?', answer: 'Yes. We build the formation from your logo file and brand colours. Very fine details are simplified so the shape stays sharp from the audience, and you approve a 3D preview before the show.' },
      { question: 'What does a corporate drone show cost?', answer: 'Corporate drone shows start from ₹4 lakh. Price depends on drone count, custom animation, the city and permissions. We give an itemised quote after seeing your brief.' },
      { question: 'Do you work with event management companies?', answer: 'Yes. Many of our corporate shows are booked through event agencies. We share a technical brief, preview videos for client approval and coordinate directly with the venue team.' },
      { question: 'Can the show be held at a hotel or convention centre?', answer: 'Often, yes, if there is open sky above and a safe launch area. We check the venue and the airspace around it before confirming. Venues very close to an airport need extra permissions.' },
    ],
    related: ['drone-show-for-product-launch', 'drone-show-for-sports-entertainment', 'drone-show-for-government'],
  },

  'drone-show-for-product-launch': {
    slug: 'drone-show-for-product-launch',
    name: 'Product Launch Drone Show',
    serviceType: 'Product launch drone light show',
    audience: 'Brands launching a product, store or project',
    sections: [
      {
        heading: 'Reveal it in the sky',
        body: [
          'A launch needs one moment people talk about. With a drone show, the product itself appears in the sky: a car outline, a phone, a bottle, a building or your new logo, followed by the launch date or offer. Media and guests film it, and the videos keep spreading after the event.',
          'Real-estate project launches, car and bike reveals, store openings, app launches and new collections all suit a drone reveal. The show can also end with a QR code that guests scan to visit your site or register their interest.',
        ],
      },
      {
        heading: 'Planned with your launch team',
        body: [
          'We work with your marketing and PR team on the reveal script, the timing with stage lighting and music, and the angles your photographers need. You approve a 3D preview video, which can also serve as a teaser before the launch.',
        ],
      },
    ],
    ideasHeading: 'Product launch ideas',
    ideas: [
      'Product outline that rotates in 3D',
      'Countdown from 10 that ends in the logo reveal',
      'Launch date, price or offer written in the sky',
      'Real-estate tower rising floor by floor',
      'QR code that opens your launch page',
      'Brand colours sweeping across the formation',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Logo reveal, launch date and a short message.' },
      { drones: '150 drones', fits: 'A recognisable product outline and a short reveal sequence.' },
      { drones: '200 drones', fits: 'Detailed 3D products, a countdown and a full launch story for big audiences.' },
    ],
    faqs: [
      { question: 'Can drones show our product shape?', answer: 'Yes. We design the formation from your product images or 3D files. Simple, bold outlines read best from the ground, and you see a 3D preview before approving.' },
      { question: 'Can a QR code in the sky really be scanned?', answer: 'Yes, when it is large and bright enough. We size the code for your audience’s distance and test it in the preview so phones can read it.' },
      { question: 'How long before the launch should we book?', answer: 'Call us 6 to 7 weeks before the launch so there is time for the design, your approvals and the flight permissions. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      { question: 'What does a product launch drone show cost?', answer: 'Launch shows start from ₹4 lakh. The drone count, the amount of custom 3D design and the city decide the final price.' },
    ],
    related: ['drone-show-for-corporate', 'drone-show-for-sports-entertainment', 'drone-show-for-social-events'],
  },

  'drone-show-for-government': {
    slug: 'drone-show-for-government',
    name: 'Government & National Event Drone Show',
    serviceType: 'Drone light show for government and public events',
    audience: 'Government departments, municipal bodies and public event organisers',
    sections: [
      {
        heading: 'Public celebrations without smoke or noise',
        body: [
          'Drone shows suit Republic Day, Independence Day, state foundation days, tourism festivals, public inaugurations and awareness campaigns. Thousands of people can watch at once, and the show leaves no smoke, noise or debris over the crowd.',
          'Shows can carry a message as well as a spectacle: the national flag, a state map, a leader’s vision, a scheme name, or a campaign such as voter awareness, clean cities or water saving.',
        ],
      },
      {
        heading: 'Paperwork and safety handled',
        body: [
          'We prepare the flight permission on the DGCA Digital Sky platform, coordinate with air traffic control and the police, and provide the safety plan, launch zone layout and crew details that public events need. Our team can also support tender and proposal documents.',
        ],
      },
    ],
    ideasHeading: 'Government and national event ideas',
    ideas: [
      'National flag and Ashoka Chakra in light',
      'State or city map with landmarks',
      'Scheme or campaign name and logo',
      'Monuments and heritage sites of the region',
      'Tributes to freedom fighters and armed forces',
      'Messages in Hindi, English and the state language',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Flag, logo and a short message for a local or district event.' },
      { drones: '150 drones', fits: 'Maps, monuments and a sequence of messages.' },
      { drones: '200 drones', fits: 'Large public festivals: detailed 3D monuments and a full narrative show.' },
    ],
    faqs: [
      { question: 'Do you handle permissions for government events?', answer: 'Yes. We apply on the DGCA Digital Sky platform and coordinate with air traffic control and the local police, and we share our safety plan with the organising department.' },
      { question: 'Can the show include a government scheme logo or message?', answer: 'Yes. Logos, scheme names and messages in Hindi, English or the state language can be designed and approved before the event.' },
      { question: 'How big an audience can watch a drone show?', answer: 'Drone shows fly high above the venue, so very large crowds can watch at once from a stadium, ground or riverfront. We plan the formation size for the viewing distance.' },
      { question: 'Can you support tender documents?', answer: 'Yes. We can provide technical specifications, safety procedures and show concepts for tenders and proposals.' },
    ],
    related: ['drone-show-for-spiritual', 'drone-show-for-sports-entertainment', 'drone-show-for-corporate'],
  },

  'drone-show-for-spiritual': {
    slug: 'drone-show-for-spiritual',
    name: 'Religious & Spiritual Event Drone Show',
    serviceType: 'Drone light show for religious and spiritual events',
    audience: 'Temples, trusts, religious organisations and festival committees',
    sections: [
      {
        heading: 'Devotion, drawn in light',
        body: [
          'Drone shows bring sacred imagery to the sky for temple inaugurations, pran pratishtha, Ram Navami, Hanuman Jayanti, Janmashtami, Navratri, Diwali and gatherings of religious organisations. Deities, symbols, temple shikhars and mantras can be drawn in light above the devotees.',
          'Because drones use no fire or explosives, they are a calm, clean alternative to fireworks near temples, crowds and heritage structures.',
        ],
      },
      {
        heading: 'Designed with respect',
        body: [
          'Every sacred image is designed with your trust or committee and approved before the show. We take care with proportions, colours and the order of scenes, and time the show to bhajans, aarti or chanting.',
        ],
      },
    ],
    ideasHeading: 'Spiritual event ideas',
    ideas: [
      'Om, swastik, trishul or kalash in light',
      'Outline of the deity or temple shikhar',
      'Lord Ram’s bow, Hanuman’s gada or Krishna’s flute',
      'Lotus that opens slowly to bhajan music',
      'Mantras or the festival name in Sanskrit, Hindi or Gujarati',
      'Diya formation for Diwali',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Sacred symbols and the festival name.' },
      { drones: '150 drones', fits: 'Deity outlines, a temple shikhar and a short devotional sequence.' },
      { drones: '200 drones', fits: 'Large festivals: detailed deity portraits and a full story such as the Ramayana.' },
    ],
    faqs: [
      { question: 'Are drone shows suitable near temples?', answer: 'Yes. Drones use no fire, explosives or smoke, so they are safer than fireworks near temples and crowds. We check the site and keep the launch zone at least 100 metres from devotees.' },
      { question: 'Can you show our deity or temple?', answer: 'Yes. We design the outline from your references and share it for approval by your trust or committee before the event.' },
      { question: 'Can the show be timed to aarti or bhajans?', answer: 'Yes. Every show is choreographed to the audio you choose, so scenes change with the music.' },
      { question: 'What does a drone show for a religious event cost?', answer: 'Shows start from ₹4 lakh, depending on drone count, design and location.' },
    ],
    related: ['drone-show-for-government', 'drone-show-for-social-events', 'drone-show-for-wedding'],
  },

  'drone-show-for-birthday': {
    slug: 'drone-show-for-birthday',
    name: 'Birthday Drone Show',
    serviceType: 'Birthday drone light show',
    audience: 'Families planning a birthday or milestone celebration',
    sections: [
      {
        heading: 'A birthday surprise in the sky',
        body: [
          'A drone show makes a birthday unforgettable: the guest of honour’s name, their age, a cake with candles and a personal message, all appearing above the party. It is especially loved for first birthdays, sweet sixteens, 50th and 60th birthdays and grand milestone celebrations.',
          'The show can be a surprise. We coordinate the timing with your event planner so the lights go off, the music starts and everyone looks up at the same moment.',
        ],
      },
    ],
    ideasHeading: 'Birthday drone show ideas',
    ideas: [
      'Name and age with a cake and candles',
      '“Happy Birthday” in any language',
      'Favourite cartoon character or sport for children',
      'Photos-to-outline portrait of the guest of honour',
      'Milestone number for a 50th, 60th or 75th birthday',
      'A message from the family to close the show',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Name, age, a cake and a short message.' },
      { drones: '150 drones', fits: 'Characters, animated scenes and a longer story.' },
      { drones: '200 drones', fits: 'Large milestone parties with detailed portraits and a full show.' },
    ],
    faqs: [
      { question: 'Can a drone show be done at a farmhouse or private lawn?', answer: 'Usually, yes, if there is open sky and a launch area at least 100 metres from guests. We check the location and the airspace before confirming.' },
      { question: 'How much does a birthday drone show cost?', answer: 'Birthday drone shows start from ₹4 lakh. Drone count, design and location decide the final price.' },
      { question: 'Can it be kept a surprise?', answer: 'Yes. We plan quietly with whoever is organising the party, and the crew sets up out of sight.' },
      { question: 'How long is the show?', answer: 'Most shows are 5 to 10 minutes in the air, designed around the music you choose.' },
    ],
    related: ['drone-show-for-proposing', 'drone-show-for-social-events', 'drone-show-for-wedding'],
  },

  'drone-show-for-proposing': {
    slug: 'drone-show-for-proposing',
    name: 'Marriage Proposal Drone Show',
    serviceType: 'Marriage proposal drone light show',
    audience: 'People planning a surprise marriage proposal',
    sections: [
      {
        heading: 'Ask the question in the sky',
        body: [
          'A drone proposal is planned in secret with you. While you stand together at a terrace, beach, lawn or resort, the sky lights up with your partner’s name, a ring, a heart and the words “Will you marry me?”. It is a moment they will never forget, and one your photographer will be glad to capture.',
          'We help you plan the whole moment: the place, the time, how to get your partner there without suspicion, the music and a signal to start the show.',
        ],
      },
    ],
    ideasHeading: 'Proposal drone show ideas',
    ideas: [
      '“Will you marry me?” with a ring',
      'Your partner’s name inside a heart',
      'The date you met or the place of your first date',
      'A ring box opening to reveal the ring',
      'Your initials joined together',
      '“She said yes!” as a second scene',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Name, ring, heart and the question: everything a proposal needs.' },
      { drones: '150 drones', fits: 'A short story of your relationship before the question.' },
      { drones: '200 drones', fits: 'A grand proposal with detailed portraits and a longer show.' },
    ],
    faqs: [
      { question: 'How do you keep a proposal drone show a secret?', answer: 'We plan everything with you privately, set up out of sight and start the show on your signal.' },
      { question: 'What does a proposal drone show cost?', answer: 'Proposal shows start from ₹4 lakh, depending on drone count, design and location.' },
      { question: 'Where can a proposal drone show be done?', answer: 'Open places with sky above: resort lawns, beaches, farmhouses, rooftops with clear surroundings and private grounds. We check the airspace and the launch area first.' },
      { question: 'Can it be added to an existing event?', answer: 'Yes. Many proposals happen at a family function or a party. We coordinate with the venue and the event planner.' },
    ],
    related: ['drone-show-for-wedding', 'drone-show-for-birthday', 'drone-show-for-social-events'],
  },

  'drone-show-for-social-events': {
    slug: 'drone-show-for-social-events',
    name: 'Social Event Drone Show',
    serviceType: 'Drone light show for social events and parties',
    audience: 'Families, housing societies, clubs and community groups',
    sections: [
      {
        heading: 'The highlight of the evening',
        body: [
          'Anniversaries, family reunions, society festivals, club nights, school and college events and New Year’s Eve parties all become memorable with a drone show. Your message, your community’s name or the year appears in light above the gathering.',
          'Shows can be designed for a mixed crowd of children and elders, with bright colours, animated characters and the music your guests love.',
        ],
      },
    ],
    ideasHeading: 'Social event ideas',
    ideas: [
      'Anniversary years with a couple’s initials',
      'New Year countdown ending in the new year',
      'Society, club or school name and logo',
      'Garba dancers and dandiya for Navratri nights',
      'Kite festival scene for Uttarayan',
      'A thank-you message for guests',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Names, numbers and a few animated scenes.' },
      { drones: '150 drones', fits: 'Festival scenes, characters and smoother 3D shapes.' },
      { drones: '200 drones', fits: 'Big community events with a full narrative show.' },
    ],
    faqs: [
      { question: 'Can a housing society or club book a drone show?', answer: 'Yes. Society festivals, club events and community celebrations are a good fit if there is open ground and sky. We check the space and permissions.' },
      { question: 'Can you do a New Year countdown?', answer: 'Yes. The show can count down to midnight and reveal the new year, timed to the clock and your music.' },
      { question: 'What does a social event drone show cost?', answer: 'Shows start from ₹4 lakh, depending on drone count, design and location.' },
      { question: 'What happens if it rains?', answer: 'Drones cannot fly in rain or strong gusts; they handle winds up to about 8 m/s. We watch the forecast and agree a backup time or date with you in advance.' },
    ],
    related: ['drone-show-for-birthday', 'drone-show-for-wedding', 'drone-show-for-spiritual'],
  },

  'drone-show-for-sports-entertainment': {
    slug: 'drone-show-for-sports-entertainment',
    name: 'Sports & Entertainment Drone Show',
    serviceType: 'Drone light show for sports and entertainment events',
    audience: 'Leagues, stadiums, concert and festival organisers',
    sections: [
      {
        heading: 'Stadium-sized moments',
        body: [
          'Drone shows open tournaments, celebrate trophy wins, entertain crowds at half-time and close concerts and music festivals. Team logos, mascots, trophies, players’ numbers and sponsor names can all appear above the arena.',
          'Because the formation flies high above the venue, every seat in a stadium gets a clear view, and broadcast cameras capture it easily.',
        ],
      },
      {
        heading: 'Sponsor value',
        body: [
          'A sponsor logo in the sky is seen by everyone at the venue and in every phone video posted afterwards. We design sponsor scenes to brand guidelines and can schedule them at the moment of highest attention.',
        ],
      },
    ],
    ideasHeading: 'Sports and entertainment ideas',
    ideas: [
      'Team logos and mascots',
      'Trophy rising for the winners',
      'Player numbers and names',
      'Sponsor logos and taglines',
      'Artist name and album art for concerts',
      'Countdown to the first ball or the headline act',
    ],
    tiers: [
      { drones: '100 drones', fits: 'Logos, numbers and short messages.' },
      { drones: '150 drones', fits: 'Mascots, trophies and animated scenes.' },
      { drones: '200 drones', fits: 'Stadium openings with complex 3D shapes and a full show.' },
    ],
    faqs: [
      { question: 'Can drones fly over a stadium full of people?', answer: 'Drones never fly directly over the crowd. The formation is placed beside or behind the venue and the launch zone is kept at least 100 metres from spectators, following the approved flight plan.' },
      { question: 'Can sponsor logos be included?', answer: 'Yes. Sponsor scenes are designed to brand guidelines and approved by the sponsor before the event.' },
      { question: 'Can the show be timed with stadium lights and music?', answer: 'Yes. We coordinate with the production team so the venue lights dim and the music starts as the drones take off.' },
      { question: 'What does a stadium drone show cost?', answer: 'Shows start from ₹4 lakh. Large stadium events usually use our full 200-drone fleet; we quote after seeing the venue and brief.' },
    ],
    related: ['drone-show-for-corporate', 'drone-show-for-product-launch', 'drone-show-for-government'],
  },
};
