import type { CityContent } from './cities';
import { CITY_EXTRAS } from './city-extras';

/**
 * City landing pages added in December 2026. Cities were chosen from real demand (Google Ads search
 * volume and Google Trends for India, plus FLYBIT's keyword map) and business fit: high-search cities,
 * the Gujarat home market, destination-wedding cities and large event markets.
 *
 * Every city has its own facts (venues, festivals, airspace, season, travel), so no page is a copy of
 * another with the name swapped. Do not add a city without writing real local content for it.
 */

export interface CityPage {
  slug: string;
  city: string;
  state: string;
  /** ISO 3166-2 code for geo meta tags, e.g. IN-GJ. */
  region: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
  keywords: string[];
  tagline: string;
  introText: string;
  landmarkDetails: string;
  popularEvents: string;
  content: Omit<CityContent, 'slug' | 'city' | 'state'>;
}

export const CITY_PAGES: CityPage[] = [
  // ───────────────────────── High-demand cities ─────────────────────────
  {
    slug: 'drone-show-hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    region: 'IN-TG',
    lat: 17.385,
    lng: 78.4867,
    title: 'Drone Show in Hyderabad | Price & Booking | FLYBIT',
    description: 'Book a private drone show in Hyderabad for weddings, corporate events and launches. Custom designs, permissions handled, from ₹4 lakh. Get a quote.',
    keywords: ['drone show hyderabad', 'drone show in hyderabad', 'hyderabad drone show', 'drone show price hyderabad', 'wedding drone show hyderabad', 'corporate drone show hyderabad', 'drone show company hyderabad', 'ड्रोन शो हैदराबाद'],
    tagline: 'Private & Corporate Drone Shows in Telangana',
    introText: 'Hyderabad is one of India’s fastest-rising drone show cities: searches for drone shows here grew several times over in 2026 after large public shows lit up the city. FLYBIT Dynamics brings that same spectacle to your own event: a wedding at a palace hotel, a tech company’s annual day in HITEC City or a launch in Gachibowli.',
    landmarkDetails: 'From the old city’s heritage hotels to the glass towers of HITEC City and the Financial District, Hyderabad offers spectacular backdrops. Lakeside venues and large farmhouse wedding lawns on the city’s edges are especially good for drone shows, because they combine open sky with room for a safe launch area.',
    popularEvents: 'Grand Hyderabadi weddings and receptions, IT and pharma company annual days, real-estate launches, college fests, Ramzan and festival nights, and Telangana state celebrations.',
    content: {
      sections: [
        {
          heading: 'Looking for public drone show tickets?',
          body: [
            'Many people in Hyderabad search for drone show tickets and timings for public shows at stadiums and lakes. Those shows are run by their own organisers. FLYBIT Dynamics designs private shows: your names, your logo or your message, flown for your guests at your venue.',
          ],
        },
        {
          heading: 'Airspace in Hyderabad',
          body: [
            'Hyderabad has Rajiv Gandhi International Airport at Shamshabad, the older Begumpet airport inside the city, and Air Force stations at Hakimpet and Dundigal. Venues near any of these need extra approval or may not be possible. We check your exact venue on the DGCA Digital Sky airspace map before quoting, then apply for the permissions ourselves.',
            'Our crew travels to Hyderabad with the fleet. Travel is included in your quote, and shows fly through most of the year, with the monsoon months (June to September) planned around the weather.',
          ],
        },
      ],
      places: ['Farmhouses and wedding lawns on the city outskirts', 'Corporate venues in HITEC City, Gachibowli and the Financial District', 'Resorts and convention centres around Shamshabad', 'Secunderabad and the wider Telangana region'],
      faqs: [
        { question: 'How much does a drone show cost in Hyderabad?', answer: 'Private shows in Hyderabad start from ₹4 lakh. A 100-drone wedding finale sits near the start of the range; a 200-drone corporate show with a custom 3D logo costs more. Travel from Ahmedabad is included in the quote.' },
        { question: 'Do you sell tickets for the Hyderabad public drone shows?', answer: 'No. Public shows at stadiums and lakes are run by their own organisers. FLYBIT designs private shows for weddings, companies and events.' },
        { question: 'Can a drone show be held in HITEC City?', answer: 'Some venues are possible and some are not, depending on the airspace and the space for launch. Send us the venue location and we will check it.' },
        { question: 'How early should we book in Hyderabad?', answer: 'Call us 6 to 7 weeks before your event so there is time for the design, the flight permissions and travel planning. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-kolkata',
    city: 'Kolkata',
    state: 'West Bengal',
    region: 'IN-WB',
    lat: 22.5726,
    lng: 88.3639,
    title: 'Drone Show in Kolkata | Price, Weddings & Events | FLYBIT',
    description: 'Drone light shows in Kolkata for weddings, Durga Puja committees, corporate events and launches. Custom designs and permissions handled, from ₹4 lakh.',
    keywords: ['drone show kolkata', 'kolkata drone show', 'drone show in kolkata', 'drone show price kolkata', 'durga puja drone show', 'wedding drone show kolkata', 'corporate drone show kolkata'],
    tagline: 'Drone Light Shows in West Bengal',
    introText: 'Kolkata has become one of India’s most searched cities for drone shows, with interest rising sharply through 2026. From Durga Puja pandal committees to grand Bengali weddings and corporate celebrations, FLYBIT Dynamics designs drone shows that tell your story above the City of Joy.',
    landmarkDetails: 'Kolkata’s festivals are its heartbeat. A drone show can draw Maa Durga’s face, a dhunuchi dance, the Howrah Bridge or a pandal theme in light, timed to dhak beats. Open grounds, club fields, New Town and Rajarhat venues and riverside lawns give the room a show needs.',
    popularEvents: 'Durga Puja and Kali Puja celebrations, Bengali weddings and receptions, corporate events in Salt Lake and New Town, product launches, Christmas and New Year events and college festivals.',
    content: {
      sections: [
        {
          heading: 'Drone shows for Puja committees',
          body: [
            'Big Puja committees compete for crowds and media attention. A short drone show on a chosen evening, showing the committee’s theme, Maa Durga and the club’s name, gives visitors a reason to come and a video that travels on every phone. We design the show around your theme and the dates of your Puja.',
          ],
        },
        {
          heading: 'Airspace in Kolkata',
          body: [
            'Netaji Subhas Chandra Bose International Airport at Dum Dum and the Army’s Fort William area have controlled airspace, and parts of north Kolkata are close to the airport. We check each venue on the Digital Sky airspace map and handle the permissions. Festival dates in October fill early, so plan well ahead.',
          ],
        },
      ],
      places: ['Puja grounds and club fields across the city', 'New Town, Rajarhat and Salt Lake venues', 'Wedding lawns and resorts on the city outskirts', 'Howrah and the wider West Bengal region'],
      faqs: [
        { question: 'How much does a drone show cost in Kolkata?', answer: 'Shows in Kolkata start from ₹4 lakh. Puja committees often share the cost with sponsors, whose logos can appear as a scene in the show.' },
        { question: 'Can a Durga Puja committee book a drone show?', answer: 'Yes. We design shows around your Puja theme and dates, and work with your committee on the venue, crowd safety and permissions.' },
        { question: 'When should we book for Durga Puja?', answer: 'Call us at least 7 weeks before Puja. Festival dates are in high demand and permissions take time.' },
        { question: 'Is the show safe in a crowded pandal area?', answer: 'Drones launch from a marked area at least 100 metres from the crowd and never fly over people. We need an open ground or field near the pandal, which we check during planning.' },
      ],
    },
  },
  {
    slug: 'drone-show-mysore',
    city: 'Mysuru',
    state: 'Karnataka',
    region: 'IN-KA',
    lat: 12.2958,
    lng: 76.6394,
    title: 'Drone Show in Mysore (Mysuru) | Weddings & Events | FLYBIT',
    description: 'Private drone shows in Mysore for palace weddings, corporate events and celebrations, inspired by the famous Dasara drone show. From ₹4 lakh.',
    keywords: ['drone show mysore', 'mysore drone show', 'drone show mysuru', 'mysore dasara drone show', 'drone show in mysore', 'wedding drone show mysore', 'drone show price karnataka'],
    tagline: 'Drone Shows in the City of Palaces',
    introText: 'The Mysuru Dasara drone show has made Mysore one of the most searched drone show cities in India. FLYBIT Dynamics brings that experience to private events in and around Mysuru: palace-style weddings, heritage hotel receptions, corporate retreats and family celebrations.',
    landmarkDetails: 'Mysuru’s royal heritage gives a drone show a natural theme: palace outlines, the Ambari elephant, the Chamundi Hills and the colours of Dasara can all be drawn in light. Heritage hotels, resorts on the Bengaluru–Mysuru highway and large lawns outside the city suit private shows.',
    popularEvents: 'Destination and palace-style weddings, receptions at heritage hotels, corporate offsites from Bengaluru, Dasara-season celebrations and institutional events.',
    content: {
      sections: [
        {
          heading: 'About the Mysuru Dasara drone show',
          body: [
            'The large drone show during Mysuru Dasara is a public event organised for the festival, and its dates and timings are announced by the festival organisers. FLYBIT Dynamics does not sell tickets for it. What we offer is a private show designed for your own event, with your names, logo or message in the sky over Mysuru.',
          ],
        },
        {
          heading: 'Planning a show in Mysuru',
          body: [
            'Mysuru’s heritage zone around the palace has strict rules, and Mysore Airport at Mandakalli has its own controlled airspace. We check every venue on the Digital Sky airspace map. Resorts and private lawns outside the central area usually give the most freedom. Our crew travels via Bengaluru, and the dry months from October to May are the best season.',
          ],
        },
      ],
      places: ['Heritage hotels and palace-style venues', 'Resorts on the Bengaluru–Mysuru highway', 'Private lawns and farmhouses outside the city', 'Coorg and nearby Karnataka destinations'],
      faqs: [
        { question: 'Can I book tickets for the Mysore Dasara drone show here?', answer: 'No. The Dasara drone show is a public festival event and its timings come from the festival organisers. We design private drone shows for weddings and events.' },
        { question: 'How much does a private drone show in Mysore cost?', answer: 'Private shows start from ₹4 lakh. Our crew travels via Bengaluru, and palace-style weddings often choose 150 to 200 drones.' },
        { question: 'Can you fly a show at a Mysore heritage hotel?', answer: 'It depends on the property, the heritage-zone rules and the airspace. We check with the hotel and on the airspace map before confirming.' },
        { question: 'What is the best season for a drone show in Mysuru?', answer: 'October to May, outside the monsoon. Drones cannot fly in rain and handle winds up to about 8 m/s.' },
      ],
    },
  },
  {
    slug: 'drone-show-bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    region: 'IN-KA',
    lat: 12.9716,
    lng: 77.5946,
    title: 'Drone Show in Bangalore (Bengaluru) | Price | FLYBIT',
    description: 'Drone shows in Bangalore for tech company events, product launches, weddings and festivals. Logo reveals and custom designs, from ₹4 lakh. Get a quote.',
    keywords: ['drone show bangalore', 'drone show bengaluru', 'drone show in bangalore', 'corporate drone show bangalore', 'product launch drone show bangalore', 'wedding drone show bangalore', 'drone show price bangalore'],
    tagline: 'Drone Shows for India’s Tech Capital',
    introText: 'Bengaluru’s tech companies, start-ups and brands launch more products and host more company events than almost any city in India. FLYBIT Dynamics designs drone shows that put your logo, product or milestone in the sky, and plans weddings and celebrations across the city too.',
    landmarkDetails: 'Drone shows suit Bengaluru’s large corporate campuses, convention centres, Palace Grounds-style event spaces and the resorts on the city’s outskirts, where open sky and space for a safe launch are easier to find than in the dense centre.',
    popularEvents: 'Tech company annual days and offsites, product and app launches, start-up milestones, weddings and receptions, Kannada Rajyotsava and festival events, and college fests.',
    content: {
      sections: [
        {
          heading: 'Made for tech and brand events',
          body: [
            'For a company event, the show can be built from your logo files, product renders and brand colours. A QR code formation can link the audience to your launch page, and the 3D preview we make for approval doubles as a teaser for social media.',
          ],
        },
        {
          heading: 'Airspace in Bengaluru',
          body: [
            'Bengaluru has Kempegowda International Airport at Devanahalli, HAL Airport in the east and the Yelahanka Air Force Station in the north, which hosts Aero India. Large parts of the city fall in controlled airspace. We check every venue on the Digital Sky map and apply for permissions; venues to the south and west are often easier.',
          ],
        },
      ],
      places: ['Corporate campuses on Outer Ring Road, Whitefield and Electronic City', 'Convention centres and large event grounds', 'Resorts on Kanakapura Road and the Mysuru highway', 'Mysuru, Coorg and the rest of Karnataka'],
      faqs: [
        { question: 'How much does a drone show cost in Bangalore?', answer: 'Shows in Bengaluru start from ₹4 lakh. Product launches with detailed 3D models or a QR code take more design time than a simple logo, which is reflected in the quote.' },
        { question: 'Can a tech park host a drone show?', answer: 'Some can, depending on the airspace and an open area for launch away from buildings and people. We check each campus first.' },
        { question: 'Can you show our app or product in the sky?', answer: 'Yes. We design formations from your product images or 3D files and share a preview for approval.' },
        { question: 'How early should we book in Bengaluru?', answer: 'Call us 6 to 7 weeks before your event. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },

  // ───────────────────────── Gujarat home market ─────────────────────────
  {
    slug: 'drone-show-surat',
    city: 'Surat',
    state: 'Gujarat',
    region: 'IN-GJ',
    lat: 21.1702,
    lng: 72.8311,
    title: 'Drone Show in Surat, Gujarat | Price & Booking | FLYBIT',
    description: 'Drone shows in Surat for weddings, diamond and textile company events, Navratri and launches, by a Gujarat team from Ahmedabad. From ₹4 lakh.',
    keywords: ['drone show surat', 'drone show in surat', 'surat drone show', 'wedding drone show surat', 'drone show price surat', 'navratri drone show surat', 'ડ્રોન શો સુરત'],
    tagline: 'A Gujarat Drone Show Team for Surat',
    introText: 'Surat celebrates big: lavish weddings, diamond and textile industry events and some of Gujarat’s grandest Navratri nights. FLYBIT Dynamics is a Gujarati team based in Ahmedabad, about four hours away, so planning a drone show in Surat is quick and simple.',
    landmarkDetails: 'Party plots and farmhouses around Dumas, Vesu and the city’s growing edges, riverside venues along the Tapi and large corporate campuses make good drone show locations, with open sky and room for a safe launch area.',
    popularEvents: 'Weddings and receptions, diamond and textile company celebrations, dealer meets, real-estate launches, Navratri garba events and Uttarayan.',
    content: {
      sections: [
        {
          heading: 'For Surat’s business celebrations',
          body: [
            'Diamond, textile and real-estate businesses in Surat use drone shows for anniversaries, dealer and employee events and project launches. Your company logo, founding year and message in Gujarati or English can all be part of the show.',
          ],
        },
        {
          heading: 'Planning a show in Surat',
          body: [
            'Surat Airport lies to the south-west of the city near Dumas, so some venues on that side need extra approval. We check the venue on the Digital Sky airspace map and handle all permissions. Because we are in Gujarat, our team can visit your venue before the show, and travel costs stay low.',
          ],
        },
      ],
      places: ['Party plots and farmhouses in Vesu, Dumas and Pal', 'Corporate venues and hotels across Surat', 'Navsari, Valsad and South Gujarat', 'Daman and nearby destinations'],
      faqs: [
        { question: 'How much does a drone show cost in Surat?', answer: 'Shows in Surat start from ₹4 lakh. The drive from Ahmedabad is short, so travel is a small part of the price; most of it is drone count and design.' },
        { question: 'Can the drones write names in Gujarati?', answer: 'Yes. Names, messages and greetings can be written in Gujarati, Hindi or English.' },
        { question: 'Do you do Navratri drone shows in Surat?', answer: 'Yes. Garba dancers, dandiya, Maa Amba and festival greetings are popular. Navratri dates fill early, so book well ahead.' },
        { question: 'How far in advance should we book?', answer: 'Call us 6 to 7 weeks before your event, and earlier for Navratri and wedding-season dates. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-vadodara',
    city: 'Vadodara',
    state: 'Gujarat',
    region: 'IN-GJ',
    lat: 22.3072,
    lng: 73.1812,
    title: 'Drone Show in Vadodara (Baroda) | Price & Booking | FLYBIT',
    description: 'Drone shows in Vadodara for Navratri, weddings and corporate events, by a Gujarat team just 110 km away in Ahmedabad. From ₹4 lakh. Get a quote.',
    keywords: ['drone show vadodara', 'drone show baroda', 'drone show in vadodara', 'navratri drone show vadodara', 'wedding drone show vadodara', 'drone show price vadodara', 'ડ્રોન શો વડોદરા'],
    tagline: 'Drone Shows in Gujarat’s Cultural Capital',
    introText: 'Vadodara is famous for some of the biggest Navratri garba in the world, royal heritage and a strong industrial base. FLYBIT Dynamics, based just 110 km away in Ahmedabad, designs drone shows for Vadodara’s festivals, weddings and companies.',
    landmarkDetails: 'Garba grounds, palace-style heritage venues, wedding lawns and industrial campuses around the city give good space for drone shows. Ekta Nagar, home of the Statue of Unity, is also within easy reach for events.',
    popularEvents: 'Navratri garba nights, weddings and receptions, corporate events for Vadodara’s industries, college and university events and Uttarayan.',
    content: {
      sections: [
        {
          heading: 'Navratri in the sky',
          body: [
            'For a Vadodara garba organiser, a drone show is a headline moment: dancers with dandiya, Maa Amba, the event’s name and sponsors in light above the ground, timed to the music. It brings crowds back night after night and fills social media.',
          ],
        },
        {
          heading: 'Planning a show in Vadodara',
          body: [
            'Vadodara Airport at Harni sits in the north-east of the city, so nearby venues need extra approval. We check each venue on the Digital Sky map and apply for permissions. Our team can drive down from Ahmedabad for a site visit before the event.',
          ],
        },
      ],
      places: ['Garba grounds and large event venues', 'Wedding lawns and heritage-style hotels', 'Industrial campuses around Vadodara', 'Ekta Nagar, Anand and Central Gujarat'],
      faqs: [
        { question: 'How much does a drone show cost in Vadodara?', answer: 'Shows in Vadodara start from ₹4 lakh. Garba organisers who book several nights of Navratri can ask for a multi-night quote.' },
        { question: 'Can you do a drone show at a Navratri garba ground?', answer: 'Yes, if there is a safe launch area at least 100 metres from the crowd. We plan the layout with the organisers.' },
        { question: 'Can sponsor logos be shown during a garba event?', answer: 'Yes. Sponsor scenes can be designed and approved before the event.' },
        { question: 'How early should we book for Navratri?', answer: 'Call us at least 7 weeks before Navratri. Dates fill early.' },
      ],
    },
  },
  {
    slug: 'drone-show-rajkot',
    city: 'Rajkot',
    state: 'Gujarat',
    region: 'IN-GJ',
    lat: 22.3039,
    lng: 70.8022,
    title: 'Drone Show in Rajkot, Saurashtra | Price & Booking | FLYBIT',
    description: 'Drone shows in Rajkot and Saurashtra for weddings, Navratri, company events and launches, by a Gujarat team from Ahmedabad. From ₹4 lakh.',
    keywords: ['drone show rajkot', 'drone show in rajkot', 'drone show saurashtra', 'wedding drone show rajkot', 'navratri drone show rajkot', 'drone show price rajkot', 'ડ્રોન શો રાજકોટ'],
    tagline: 'Drone Shows across Saurashtra',
    introText: 'Rajkot is the heart of Saurashtra, with big weddings, lively Navratri nights and a busy engineering and manufacturing industry. FLYBIT Dynamics, a Gujarat team from Ahmedabad, brings custom drone shows to Rajkot and towns across Saurashtra.',
    landmarkDetails: 'Party plots, farmhouses and open grounds around Rajkot have the space a drone show needs. Rajkot’s new Hirasar international airport is well outside the city, which leaves more room for venues closer to town than in many cities.',
    popularEvents: 'Weddings and receptions, Navratri garba, industry anniversaries and dealer meets, temple events across Saurashtra and Janmashtami fairs.',
    content: {
      sections: [
        {
          heading: 'Saurashtra’s celebrations, in light',
          body: [
            'From Rajkot weddings with names in Gujarati to temple celebrations in Saurashtra and Janmashtami fairs, drone shows add a modern spectacle without the smoke and noise of fireworks. Factories and family businesses also use them for anniversaries and dealer meets.',
          ],
        },
        {
          heading: 'Planning a show in Rajkot',
          body: [
            'Every venue is still checked on the Digital Sky airspace map, and we handle the permissions. Our crew drives from Ahmedabad with the fleet, so a site visit before the event is easy to arrange.',
          ],
        },
      ],
      places: ['Party plots and farmhouses around Rajkot', 'Industrial areas and company campuses', 'Jamnagar, Junagadh, Morbi and Saurashtra towns', 'Temple and pilgrimage events in Saurashtra'],
      faqs: [
        { question: 'How much does a drone show cost in Rajkot?', answer: 'Shows in Rajkot start from ₹4 lakh, with the crew driving the fleet from Ahmedabad. Bookings that combine two events in Saurashtra on nearby dates can share travel costs.' },
        { question: 'Do you fly shows in other Saurashtra towns?', answer: 'Yes, including Jamnagar, Junagadh and Morbi, subject to the airspace at each venue.' },
        { question: 'Can a temple event in Saurashtra have a drone show?', answer: 'Yes. Sacred symbols and deities can be designed with the temple trust and approved before the show.' },
        { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event, and earlier for Navratri and wedding-season dates. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-gandhinagar',
    city: 'Gandhinagar',
    state: 'Gujarat',
    region: 'IN-GJ',
    lat: 23.2156,
    lng: 72.6369,
    title: 'Drone Show in Gandhinagar & GIFT City | FLYBIT Dynamics',
    description: 'Drone shows in Gandhinagar and GIFT City for government events, summits, corporate launches and weddings. A local team, 25 km away in Ahmedabad.',
    keywords: ['drone show gandhinagar', 'drone show gift city', 'drone show in gandhinagar', 'government drone show gujarat', 'corporate drone show gift city', 'ડ્રોન શો ગાંધીનગર'],
    tagline: 'Drone Shows for Gujarat’s Capital',
    introText: 'Gandhinagar hosts Gujarat’s state celebrations, international summits and a growing number of companies in GIFT City. FLYBIT Dynamics is based about 25 km away in Ahmedabad, so we can plan, visit and fly in Gandhinagar with very little travel.',
    landmarkDetails: 'Wide roads, planned green spaces, convention venues and the new business district of GIFT City give Gandhinagar a modern backdrop for drone shows, from state and summit events to company launches.',
    popularEvents: 'State government celebrations and campaigns, summits and conferences, GIFT City company launches, weddings at farmhouses and party plots, and Navratri.',
    content: {
      sections: [
        {
          heading: 'For government and summit events',
          body: [
            'Gandhinagar’s government departments and summit organisers use drone shows for state days, campaign launches and the evenings of large conferences. We provide the safety plan, flight permissions and technical specifications that public events and tenders require.',
          ],
        },
        {
          heading: 'Airspace between Ahmedabad and Gandhinagar',
          body: [
            'Ahmedabad’s Sardar Vallabhbhai Patel International Airport lies between the two cities, and security zones apply around the state government complex. Some locations are possible and some need special approval. We check every venue on the Digital Sky map first and tell you quickly what can be done.',
          ],
        },
      ],
      places: ['GIFT City offices and event spaces', 'Convention centres and summit venues', 'Farmhouses and party plots around Gandhinagar', 'Ahmedabad and North Gujarat'],
      faqs: [
        { question: 'Can you do a drone show in GIFT City?', answer: 'Often, yes, subject to the airspace and space for launch. We check the exact location before confirming.' },
        { question: 'Do you support government tenders in Gujarat?', answer: 'Yes. We provide technical specifications, safety procedures and show concepts for tenders and proposals.' },
        { question: 'How much does a drone show in Gandhinagar cost?', answer: 'Shows start from ₹4 lakh. Gandhinagar is next door to our Ahmedabad base, so the price is almost entirely drone count, design and permissions.' },
        { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event. Places near the airport or secure areas are often in a red zone, which needs 45 days. A yellow zone needs 15 days and a green zone 48 hours.' },
      ],
    },
  },

  // ───────────────────────── Wedding destinations ─────────────────────────
  {
    slug: 'drone-show-goa',
    city: 'Goa',
    state: 'Goa',
    region: 'IN-GA',
    lat: 15.4909,
    lng: 73.8278,
    title: 'Drone Show in Goa | Beach Weddings & Events | FLYBIT',
    description: 'Drone light shows for Goa beach weddings, New Year parties, festivals and brand events. Custom designs and permissions handled, from ₹4 lakh.',
    keywords: ['drone show goa', 'drone show in goa', 'goa wedding drone show', 'beach wedding drone show', 'new year drone show goa', 'drone show price goa'],
    tagline: 'Drone Shows for Beach Weddings & Parties',
    introText: 'Goa is India’s favourite place for beach weddings, New Year’s Eve and music festivals. A drone show over the sea gives your guests a moment they will film from every angle. FLYBIT Dynamics designs and flies shows for weddings, resorts and brands across Goa.',
    landmarkDetails: 'Beach resorts in North and South Goa, cliff-top venues, private villas and riverside lawns make beautiful show settings. Shows over or beside the water need careful planning of the launch site on land and of the sea breeze on the night.',
    popularEvents: 'Destination and beach weddings, New Year’s Eve parties, music festivals, brand events and launches, Carnival and Christmas celebrations.',
    content: {
      sections: [
        {
          heading: 'The Goa season',
          body: [
            'Goa’s event season runs from October to May. The monsoon (June to September) brings rain and strong winds, so drone shows are not planned then. New Year’s Eve is the busiest night of the year and is booked first.',
          ],
        },
        {
          heading: 'Airspace in Goa',
          body: [
            'Goa has two airports: Manohar International Airport at Mopa in the north and Dabolim in the south, which is also a Navy air station. Venues near either need extra approval, and coastal areas are checked carefully. We check each resort on the Digital Sky map and handle the permissions.',
          ],
        },
      ],
      places: ['Beach resorts in North and South Goa', 'Private villas and cliff-top venues', 'Riverside and hotel lawns', 'Brand and festival venues'],
      faqs: [
        { question: 'How much does a drone show cost in Goa?', answer: 'Shows in Goa start from ₹4 lakh. Peak dates such as Christmas week and New Year’s Eve fill first, and resort venues sometimes add their own event charges.' },
        { question: 'Can drones fly over the sea at a beach wedding?', answer: 'The formation can appear above the beach or the sea where permissions allow. The drones launch from land, and we check the wind on the day; they handle winds up to about 8 m/s.' },
        { question: 'Can we book a New Year’s Eve drone show in Goa?', answer: 'Yes, but New Year’s Eve is the most requested night of the year. Book as early as possible.' },
        { question: 'Can a show be done in the monsoon?', answer: 'Drones cannot fly in rain or strong winds, so we do not plan Goa shows from June to September.' },
      ],
    },
  },
  {
    slug: 'drone-show-jodhpur',
    city: 'Jodhpur',
    state: 'Rajasthan',
    region: 'IN-RJ',
    lat: 26.2389,
    lng: 73.0243,
    title: 'Drone Show in Jodhpur | Palace Weddings | FLYBIT Dynamics',
    description: 'Drone light shows for Jodhpur’s palace and fort weddings, receptions and corporate events. Custom royal-themed designs, from ₹4 lakh. Get a quote.',
    keywords: ['drone show jodhpur', 'drone show in jodhpur', 'jodhpur wedding drone show', 'palace wedding drone show', 'drone show price jodhpur', 'royal wedding drone show rajasthan'],
    tagline: 'Royal Drone Shows in the Blue City',
    introText: 'Jodhpur’s palaces and forts host some of India’s grandest destination weddings. A drone show adds a royal finale: family crests, elephants, palace outlines and the couple’s names in light above the Blue City. FLYBIT Dynamics plans shows for weddings, receptions and corporate events here.',
    landmarkDetails: 'Palace hotels, heritage havelis, desert resorts and large lawns outside the old city give dramatic settings. Royal-themed designs, such as turbans, peacocks, jharokhas and the fort silhouette, suit Jodhpur’s style.',
    popularEvents: 'Palace and destination weddings, sangeet and reception nights, corporate retreats and award nights, and Rajasthan tourism festivals.',
    content: {
      sections: [
        {
          heading: 'Airspace in Jodhpur needs early planning',
          body: [
            'Jodhpur’s airport shares its runway with an Indian Air Force station, so a large area around it is controlled airspace, and heritage sites have their own rules. Some venues are possible and some are not. We check your venue on the Digital Sky map at the first enquiry and plan permissions early.',
            'Our crew travels with the fleet to Rajasthan, and the best season is October to March, when evenings are clear and cool.',
          ],
        },
      ],
      places: ['Palace hotels and heritage havelis', 'Desert and countryside resorts around Jodhpur', 'Wedding lawns outside the old city', 'Udaipur, Jaisalmer and the rest of Rajasthan'],
      faqs: [
        { question: 'How much does a drone show in Jodhpur cost?', answer: 'Shows in Jodhpur start from ₹4 lakh. Palace weddings often choose 150 to 200 drones for detailed royal designs, and travel to Rajasthan is included in the quote.' },
        { question: 'Can a drone show be done at a Jodhpur palace hotel?', answer: 'It depends on the property and the airspace, as Jodhpur’s airport is also an Air Force station. We check with the hotel and the airspace map before confirming.' },
        { question: 'When is the best time for a Jodhpur drone show?', answer: 'October to March, during the wedding season, when skies are clear.' },
        { question: 'How early should we book?', answer: 'Call us at least 7 weeks before your event. Venues near controlled airspace are often in a red zone, which needs 45 days for permission.' },
      ],
    },
  },
  {
    slug: 'drone-show-jaisalmer',
    city: 'Jaisalmer',
    state: 'Rajasthan',
    region: 'IN-RJ',
    lat: 26.9157,
    lng: 70.9083,
    title: 'Drone Show in Jaisalmer | Desert Weddings | FLYBIT Dynamics',
    description: 'Drone light shows over the Jaisalmer desert for destination weddings, desert camp events and festivals. Dark desert skies, custom designs, from ₹4 lakh.',
    keywords: ['drone show jaisalmer', 'drone show in jaisalmer', 'desert wedding drone show', 'jaisalmer wedding drone show', 'sam sand dunes drone show', 'drone show price jaisalmer'],
    tagline: 'Drone Shows under Desert Skies',
    introText: 'Jaisalmer’s dark desert skies make drone shows look brighter than almost anywhere in India. Destination weddings at the Golden City’s palace hotels and desert camps, festivals and corporate retreats all end beautifully with a show above the dunes. FLYBIT Dynamics plans and flies them.',
    landmarkDetails: 'The golden fort, luxury desert camps and resorts near the sand dunes give a cinematic setting, with very little city light to compete with the drones. Desert themes such as camels, the fort, folk dancers and the moon over the dunes work well.',
    popularEvents: 'Destination weddings at palace hotels and desert camps, the winter desert festival season, corporate retreats and luxury travel events.',
    content: {
      sections: [
        {
          heading: 'Planning a desert show',
          body: [
            'Desert evenings can bring wind and blowing sand, so we check the forecast and plan the launch area on firm ground. Jaisalmer has an Air Force station, and the international border lies to the west, where the airspace is closed. Venues are checked on the Digital Sky map and permissions applied for early.',
            'The season runs from October to March. Summer heat and dust storms make shows difficult from April to June.',
          ],
        },
      ],
      places: ['Palace hotels in Jaisalmer', 'Luxury desert camps and resorts near the dunes', 'Heritage havelis and outdoor venues', 'Jodhpur and western Rajasthan'],
      faqs: [
        { question: 'How much does a drone show in Jaisalmer cost?', answer: 'Shows in Jaisalmer start from ₹4 lakh. Western Rajasthan is the longest drive for our crew, so travel is a larger part of the quote than in Gujarat.' },
        { question: 'Can drones fly in desert wind?', answer: 'Our drones fly in winds up to about 8 m/s. We watch the forecast and agree a backup time in case of strong wind or sand.' },
        { question: 'Are there airspace limits near Jaisalmer?', answer: 'Yes. There is an Air Force station and the international border area is closed to drones. We check each venue on the airspace map before confirming.' },
        { question: 'When is the best season?', answer: 'October to March, during the wedding and desert festival season.' },
      ],
    },
  },
  {
    slug: 'drone-show-kochi',
    city: 'Kochi & Kerala',
    state: 'Kerala',
    region: 'IN-KL',
    lat: 9.9312,
    lng: 76.2673,
    title: 'Drone Show in Kochi & Kerala | Weddings & Events | FLYBIT',
    description: 'Drone light shows in Kochi and across Kerala for backwater weddings, Onam, corporate events and launches. Custom designs, from ₹4 lakh. Get a quote.',
    keywords: ['drone show kochi', 'drone show kerala', 'drone show in kerala', 'kerala wedding drone show', 'backwater wedding drone show', 'onam drone show', 'drone show price kerala'],
    tagline: 'Drone Shows in God’s Own Country',
    introText: 'Kerala’s backwater resorts, beaches and hill stations are favourite places for destination weddings, and Kochi is the state’s business hub. FLYBIT Dynamics designs drone shows for weddings, Onam and Christmas celebrations, and company events across Kerala.',
    landmarkDetails: 'Backwater resorts in Kumarakom and Alappuzha, beach venues, Kochi’s hotels and convention centres and hill resorts make lovely show settings. Kerala themes such as houseboats, Kathakali faces, the Chinese fishing nets, coconut palms and elephants come alive in light.',
    popularEvents: 'Destination weddings and receptions, Onam and Christmas celebrations, corporate events in Kochi, product launches and tourism events.',
    content: {
      sections: [
        {
          heading: 'Weather and airspace in Kerala',
          body: [
            'Kerala has two monsoon seasons, so the best months for drone shows are roughly December to April. Kochi has Cochin International Airport at Nedumbassery and a large Navy presence around Willingdon Island, where airspace is controlled. We check every venue on the Digital Sky map and handle permissions.',
          ],
        },
      ],
      places: ['Backwater resorts in Kumarakom and Alappuzha', 'Kochi hotels and convention centres', 'Beach venues in Kovalam and Varkala', 'Thiruvananthapuram and the rest of Kerala'],
      faqs: [
        { question: 'How much does a drone show cost in Kerala?', answer: 'Shows in Kerala start from ₹4 lakh. The fleet travels a long way from Gujarat, so combining a Kerala wedding with nearby dates can lower the cost.' },
        { question: 'Can a drone show be done at a backwater resort?', answer: 'Often, yes, with a launch area on land and permission for the flight area. We check each resort first.' },
        { question: 'What is the best season for a show in Kerala?', answer: 'December to April, outside the monsoons. Drones cannot fly in rain.' },
        { question: 'Can the show include Malayalam text?', answer: 'Yes. Names and messages can be designed in Malayalam, English and other scripts.' },
      ],
    },
  },
  {
    slug: 'drone-show-amritsar',
    city: 'Amritsar',
    state: 'Punjab',
    region: 'IN-PB',
    lat: 31.634,
    lng: 74.8723,
    title: 'Drone Show in Amritsar | Punjabi Weddings & Events | FLYBIT',
    description: 'Drone light shows for grand Punjabi weddings, receptions and celebrations in Amritsar and Punjab. Custom designs, permissions handled, from ₹4 lakh.',
    keywords: ['drone show amritsar', 'drone show punjab', 'punjabi wedding drone show', 'drone show in amritsar', 'wedding drone show punjab', 'drone show price punjab'],
    tagline: 'Drone Shows for Punjabi Celebrations',
    introText: 'Punjabi weddings are among the most joyful in India, and a drone show makes the celebration even bigger. FLYBIT Dynamics designs shows for weddings, receptions and family celebrations in Amritsar and across Punjab, with names in Gurmukhi, English or Hindi.',
    landmarkDetails: 'Marriage palaces, resorts and farmhouse lawns around Amritsar have the open space shows need. Designs such as bhangra dancers, the couple’s names and a heart, or a dhol beat in light suit Punjabi celebrations.',
    popularEvents: 'Weddings, sangeet and reception nights, Lohri and Baisakhi celebrations, NRI family functions and corporate events.',
    content: {
      sections: [
        {
          heading: 'Airspace around Amritsar',
          body: [
            'Amritsar is close to the international border, where the airspace is closed to drones, and the Golden Temple area and Sri Guru Ram Dass Jee International Airport have their own restrictions. Many marriage palaces and resorts are still possible. We check your venue on the Digital Sky map at the first enquiry and plan permissions early.',
            'Many guests at Amritsar weddings are NRI family members, so the show is often filmed for relatives abroad; we can share the 3D preview video with the family before the day.',
          ],
        },
      ],
      places: ['Marriage palaces and resorts around Amritsar', 'Farmhouse wedding lawns', 'Jalandhar, Ludhiana and the rest of Punjab', 'Chandigarh tricity'],
      faqs: [
        { question: 'How much does a drone show cost in Amritsar?', answer: 'Shows in Amritsar start from ₹4 lakh. Many Punjabi weddings book a show for the reception night; the drone count and the travel to Punjab decide most of the price.' },
        { question: 'Can drones fly near the Golden Temple or the border?', answer: 'No. Those areas are restricted. Shows are planned at venues outside the restricted zones, which we check on the airspace map.' },
        { question: 'Can the names be written in Gurmukhi?', answer: 'Yes. Names and messages can be designed in Gurmukhi, Hindi or English.' },
        { question: 'How early should we book?', answer: 'Call us at least 7 weeks before your event. Venues near restricted areas are often in a red zone, which needs 45 days for permission.' },
      ],
    },
  },

  // ───────────────────────── Large event markets ─────────────────────────
  {
    slug: 'drone-show-pune',
    city: 'Pune',
    state: 'Maharashtra',
    region: 'IN-MH',
    lat: 18.5204,
    lng: 73.8567,
    title: 'Drone Show in Pune | Price, Weddings & Corporate | FLYBIT',
    description: 'Drone shows in Pune for weddings, IT company events, Ganeshotsav and product launches. Custom designs and permissions handled, from ₹4 lakh.',
    keywords: ['drone show pune', 'drone show in pune', 'pune drone show', 'corporate drone show pune', 'wedding drone show pune', 'ganpati drone show', 'drone show price pune'],
    tagline: 'Drone Shows across Pune & Maharashtra',
    introText: 'Pune combines a huge IT and automotive industry with lively festivals and big weddings. FLYBIT Dynamics designs drone shows for company annual days in Hinjewadi and Kharadi, Ganeshotsav celebrations and weddings in Pune’s resorts and lawns.',
    landmarkDetails: 'Large lawns and resorts on the city’s edges, corporate campuses, college grounds and the hill resorts towards Lonavala and Mulshi offer open sky for drone shows, away from the dense centre.',
    popularEvents: 'IT and automotive company events, Ganeshotsav, weddings and receptions, college festivals, real-estate and car launches.',
    content: {
      sections: [
        {
          heading: 'Airspace in Pune',
          body: [
            'Pune Airport at Lohegaon is shared with the Indian Air Force, and defence areas such as the National Defence Academy at Khadakwasla have strict rules. Many venues in the east and north of the city are in controlled airspace. We check each venue on the Digital Sky map and suggest alternatives if needed.',
          ],
        },
      ],
      places: ['Corporate campuses in Hinjewadi, Kharadi and Magarpatta', 'Wedding lawns and resorts around Pune', 'Mulshi, Lonavala and hill resorts', 'Mumbai and the rest of Maharashtra'],
      faqs: [
        { question: 'How much does a drone show cost in Pune?', answer: 'Shows in Pune start from ₹4 lakh. Company annual days usually pick 100 to 150 drones with a logo reveal; bigger festival shows use the full 200.' },
        { question: 'Can you do a drone show for Ganeshotsav?', answer: 'Yes. Ganpati Bappa, modak and festival greetings are popular formations. The venue must allow a safe launch away from the crowd.' },
        { question: 'Can a corporate campus in Hinjewadi host a show?', answer: 'Often, yes, subject to the airspace and an open launch area. We check each campus first.' },
        { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event, and earlier for festival dates. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-chennai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    region: 'IN-TN',
    lat: 13.0827,
    lng: 80.2707,
    title: 'Drone Show in Chennai | Weddings & Corporate | FLYBIT',
    description: 'Drone light shows in Chennai for weddings, corporate events, product launches and Pongal celebrations. Custom designs in Tamil or English, from ₹4 lakh.',
    keywords: ['drone show chennai', 'drone show in chennai', 'chennai drone show', 'wedding drone show chennai', 'corporate drone show chennai', 'drone show price chennai', 'drone show tamil nadu'],
    tagline: 'Drone Shows across Chennai & Tamil Nadu',
    introText: 'Chennai’s car makers, IT companies and big family weddings make it a strong city for drone shows. FLYBIT Dynamics designs shows for launches on OMR, annual days, beach-side receptions on ECR and festival celebrations, with names and messages in Tamil or English.',
    landmarkDetails: 'Beach resorts along East Coast Road, convention centres, corporate campuses on Old Mahabalipuram Road and large wedding halls with open grounds give good space for drone shows.',
    popularEvents: 'Weddings and receptions, automotive and IT company events, product launches, Pongal and Deepavali celebrations, and college cultural festivals.',
    content: {
      sections: [
        {
          heading: 'Weather and airspace in Chennai',
          body: [
            'Chennai’s north-east monsoon brings heavy rain from October to December, so the best months are January to September, with sea breeze checked on the night. Chennai International Airport at Meenambakkam and the Tambaram Air Force Station have controlled airspace. We check each venue on the Digital Sky map and handle permissions.',
          ],
        },
      ],
      places: ['Beach resorts along East Coast Road', 'Corporate campuses on OMR and in Guindy', 'Convention centres and wedding venues', 'Coimbatore, Madurai and the rest of Tamil Nadu'],
      faqs: [
        { question: 'How much does a drone show cost in Chennai?', answer: 'Shows in Chennai start from ₹4 lakh. Car and product launches with custom 3D models take longer to design than names or logos, which affects the quote.' },
        { question: 'Can the show include Tamil text?', answer: 'Yes. Names, greetings and messages can be designed in Tamil, English or other scripts.' },
        { question: 'When is the best time for a show in Chennai?', answer: 'January to September. The north-east monsoon from October to December brings heavy rain.' },
        { question: 'Can a show be held at an ECR beach resort?', answer: 'Often, yes, with a launch area on land, permission and acceptable wind on the night.' },
      ],
    },
  },
  {
    slug: 'drone-show-lucknow',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    region: 'IN-UP',
    lat: 26.8467,
    lng: 80.9462,
    title: 'Drone Show in Lucknow | Weddings & Public Events | FLYBIT',
    description: 'Drone shows in Lucknow for weddings, government and public events, corporate launches and festivals in Uttar Pradesh. From ₹4 lakh. Get a quote.',
    keywords: ['drone show lucknow', 'drone show in lucknow', 'drone show uttar pradesh', 'wedding drone show lucknow', 'government drone show up', 'drone show price lucknow', 'ड्रोन शो लखनऊ'],
    tagline: 'Drone Shows in the City of Nawabs',
    introText: 'Lucknow is Uttar Pradesh’s capital, with grand weddings, state celebrations and a fast-growing business scene. FLYBIT Dynamics designs drone shows for weddings, government and public events, and company launches in Lucknow and across UP.',
    landmarkDetails: 'Wedding lawns and resorts on Faizabad Road, Sultanpur Road and the city’s outskirts, large public grounds and the Gomti riverfront area offer open sky. Awadhi themes such as domes, arches and calligraphy-style names suit Lucknow’s style.',
    popularEvents: 'Weddings and receptions, UP government celebrations and campaigns, real-estate launches, Diwali and Eid celebrations, and university events.',
    content: {
      sections: [
        {
          heading: 'Planning a show in Lucknow',
          body: [
            'Chaudhary Charan Singh International Airport at Amausi and the Bakshi Ka Talab Air Force Station have controlled airspace, and government areas have security zones. We check every venue on the Digital Sky map and handle permissions, and we provide the safety plan public events need.',
          ],
        },
      ],
      places: ['Wedding lawns and resorts around Lucknow', 'Public grounds and government event venues', 'Corporate venues in Gomti Nagar', 'Ayodhya, Kanpur and the rest of Uttar Pradesh'],
      faqs: [
        { question: 'How much does a drone show cost in Lucknow?', answer: 'Shows in Lucknow start from ₹4 lakh. Government events may also need a formal technical proposal, which we prepare at no extra charge.' },
        { question: 'Do you do government drone shows in Uttar Pradesh?', answer: 'Yes. We provide permissions, safety plans and technical specifications for government events and tenders.' },
        { question: 'Can the drones write names in Hindi or Urdu style?', answer: 'Yes. Names and messages can be designed in Hindi, Urdu or English.' },
        { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event, and earlier for wedding-season dates. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-indore',
    city: 'Indore',
    state: 'Madhya Pradesh',
    region: 'IN-MP',
    lat: 22.7196,
    lng: 75.8577,
    title: 'Drone Show in Indore | Weddings, Festivals & Events | FLYBIT',
    description: 'Drone shows in Indore for weddings, festivals, corporate and civic events in Madhya Pradesh, including Ujjain. Custom designs, from ₹4 lakh.',
    keywords: ['drone show indore', 'drone show in indore', 'drone show madhya pradesh', 'wedding drone show indore', 'drone show ujjain', 'drone show price indore', 'ड्रोन शो इंदौर'],
    tagline: 'Drone Shows across Madhya Pradesh',
    introText: 'Indore, India’s cleanest city many years running, loves to celebrate, from big weddings to festivals and civic events. FLYBIT Dynamics designs drone shows for weddings, companies and public celebrations in Indore, Ujjain and across Madhya Pradesh.',
    landmarkDetails: 'Resorts and wedding gardens on the city’s ring roads, public grounds and corporate venues give open space. Nearby Ujjain, home of Mahakaleshwar, hosts large religious events where a drone show can be a smoke-free alternative to fireworks.',
    popularEvents: 'Weddings and receptions, Diwali and Rangpanchami celebrations, civic and cleanliness campaigns, religious events in Ujjain and corporate launches.',
    content: {
      sections: [
        {
          heading: 'Planning a show in Indore',
          body: [
            'Devi Ahilyabai Holkar Airport lies on Indore’s western side, so venues there need extra approval. We check every venue on the Digital Sky map and handle permissions. Indore is a convenient drive from Gujarat for our crew and fleet.',
          ],
        },
      ],
      places: ['Wedding gardens and resorts around Indore', 'Public grounds and civic event venues', 'Ujjain and Omkareshwar religious events', 'Bhopal and the rest of Madhya Pradesh'],
      faqs: [
        { question: 'How much does a drone show cost in Indore?', answer: 'Shows in Indore start from ₹4 lakh. Indore is a short drive from Gujarat for our fleet, which keeps travel costs lower than for cities further away.' },
        { question: 'Do you fly shows in Ujjain?', answer: 'Yes, for religious and public events at venues that the airspace and security rules allow. We check each location first.' },
        { question: 'Can civic campaigns use a drone show?', answer: 'Yes. Campaign messages and logos can be flown for municipal and government events.' },
        { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      ],
    },
  },
  {
    slug: 'drone-show-chandigarh',
    city: 'Chandigarh',
    state: 'Chandigarh',
    region: 'IN-CH',
    lat: 30.7333,
    lng: 76.7794,
    title: 'Drone Show in Chandigarh, Mohali & Panchkula | FLYBIT',
    description: 'Drone light shows across the Chandigarh tricity for Punjabi weddings, corporate events and celebrations. Custom designs and permissions, from ₹4 lakh.',
    keywords: ['drone show chandigarh', 'drone show mohali', 'drone show panchkula', 'drone show in chandigarh', 'wedding drone show chandigarh', 'drone show price chandigarh'],
    tagline: 'Drone Shows across the Tricity',
    introText: 'Chandigarh, Mohali and Panchkula host grand Punjabi weddings, corporate events and celebrations all year. FLYBIT Dynamics designs drone shows for weddings in Zirakpur and New Chandigarh resorts, company events and family celebrations across the tricity.',
    landmarkDetails: 'Wedding resorts on the Zirakpur and Kharar roads, farmhouses and club grounds have the space shows need. Designs can include bhangra dancers, the couple’s names in Gurmukhi and a dhol-timed finale.',
    popularEvents: 'Weddings and receptions, Lohri and Diwali celebrations, corporate events, college festivals and NRI family functions.',
    content: {
      sections: [
        {
          heading: 'Airspace in the tricity',
          body: [
            'Chandigarh’s airport is shared with a major Indian Air Force station, so a large area of the tricity is controlled airspace. Venues further from the airport, in New Chandigarh, Kharar or the foothills, are often easier. We check every venue on the Digital Sky map at the first enquiry.',
          ],
        },
      ],
      places: ['Wedding resorts in Zirakpur, Kharar and New Chandigarh', 'Farmhouses and club grounds', 'Corporate venues in Mohali', 'Amritsar, Ludhiana and Punjab, Himachal foothills'],
      faqs: [
        { question: 'How much does a drone show cost in Chandigarh?', answer: 'Shows in the tricity start from ₹4 lakh. Because much of Chandigarh is controlled airspace, the venue choice can affect both the permissions and the price.' },
        { question: 'Can a show be done near Chandigarh airport?', answer: 'Venues close to the airport and Air Force station are restricted. We check each venue and suggest options further away if needed.' },
        { question: 'Can the names be in Gurmukhi?', answer: 'Yes. Names and messages can be designed in Gurmukhi, Hindi or English.' },
        { question: 'How early should we book?', answer: 'Call us at least 7 weeks before your event, because red zones near controlled airspace need 45 days for permission.' },
      ],
    },
  },

  // ───────────────────────── Pilgrimage cities ─────────────────────────
  {
    slug: 'drone-show-ayodhya',
    city: 'Ayodhya',
    state: 'Uttar Pradesh',
    region: 'IN-UP',
    lat: 26.7922,
    lng: 82.1998,
    title: 'Drone Show in Ayodhya | Religious & Public Events | FLYBIT',
    description: 'Drone light shows in Ayodhya for religious events, Deepotsav-season celebrations, hotels and institutions. Ram-themed designs, from ₹4 lakh.',
    keywords: ['drone show ayodhya', 'ayodhya drone show', 'drone show in ayodhya', 'deepotsav drone show', 'ram mandir drone show', 'religious drone show', 'ड्रोन शो अयोध्या'],
    tagline: 'Devotional Drone Shows in Ram Nagari',
    introText: 'Ayodhya has become one of India’s great pilgrimage destinations, and its Deepotsav celebrations, with drone shows above the Saryu, are watched across the country. FLYBIT Dynamics designs devotional drone shows for religious organisations, hotels and institutions in Ayodhya.',
    landmarkDetails: 'Shows can draw Lord Ram, Sita, Hanuman, the bow and arrow, diyas and temple shikhars in light, timed to bhajans and chanting. Hotels, ashrams and open grounds away from the high-security temple zone are the usual venues.',
    popularEvents: 'Religious and spiritual events, Ram Navami and Diwali celebrations, hotel and tourism events, institutional programmes and government-organised festivals through tenders.',
    content: {
      sections: [
        {
          heading: 'Security and airspace in Ayodhya',
          body: [
            'The temple area in Ayodhya is a high-security zone where drones cannot fly, and Maharishi Valmiki International Airport has controlled airspace. Shows are planned at approved venues outside these areas, with permissions from the DGCA Digital Sky platform, air traffic control and local police. Large public festivals such as Deepotsav are organised by the government through their own process.',
          ],
        },
      ],
      places: ['Hotels and ashrams in Ayodhya', 'Open grounds for religious gatherings', 'Institutional and trust events', 'Lucknow, Varanasi and the rest of Uttar Pradesh'],
      faqs: [
        { question: 'Can a drone show be done near the Ram Mandir?', answer: 'No. The temple area is a high-security no-fly zone. Shows are planned at approved venues outside it.' },
        { question: 'How much does a drone show in Ayodhya cost?', answer: 'Shows start from ₹4 lakh. Devotional shows with detailed deity designs need more design time, and travel to Uttar Pradesh is included.' },
        { question: 'Can you design Lord Ram and Hanuman in the sky?', answer: 'Yes. Devotional imagery is designed with your organisation and approved before the show.' },
        { question: 'Do you take part in government festival tenders?', answer: 'We can provide technical specifications, safety plans and show concepts for tenders.' },
      ],
    },
  },
  {
    slug: 'drone-show-varanasi',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    region: 'IN-UP',
    lat: 25.3176,
    lng: 82.9739,
    title: 'Drone Show in Varanasi | Dev Deepawali & Events | FLYBIT',
    description: 'Drone light shows in Varanasi for religious events, Dev Deepawali-season celebrations, weddings and hotels on the Ganga. Custom designs, from ₹4 lakh.',
    keywords: ['drone show varanasi', 'drone show in varanasi', 'drone show kashi', 'dev deepawali drone show', 'religious drone show varanasi', 'wedding drone show varanasi', 'ड्रोन शो वाराणसी'],
    tagline: 'Drone Shows in Kashi',
    introText: 'Varanasi, one of the world’s oldest living cities, glows during Dev Deepawali when its ghats are lit with countless diyas. FLYBIT Dynamics designs devotional and celebration drone shows for religious organisations, hotels, weddings and institutions in Kashi.',
    landmarkDetails: 'Shows can draw Lord Shiva, the trishul and damru, the Ganga, diyas and temple shikhars, timed to aarti and chanting. Hotels and open grounds on the outskirts and across the river give space for a safe launch.',
    popularEvents: 'Religious events and Dev Deepawali-season celebrations, Ganga aarti programmes, weddings and receptions at hotels, and institutional and tourism events.',
    content: {
      sections: [
        {
          heading: 'Planning a show in Varanasi',
          body: [
            'The Kashi Vishwanath temple area and the crowded ghats have strict security rules, and Lal Bahadur Shastri International Airport at Babatpur has controlled airspace. Shows are planned at approved venues with permissions from the DGCA Digital Sky platform, air traffic control and police. Dev Deepawali dates are in very high demand, so plan early.',
          ],
        },
      ],
      places: ['Hotels and lawns in Varanasi', 'Open grounds on the outskirts and across the Ganga', 'Religious trust and institutional events', 'Prayagraj, Ayodhya and eastern Uttar Pradesh'],
      faqs: [
        { question: 'Can drones fly over the Varanasi ghats?', answer: 'The ghats and temple areas have strict security rules and crowds, so shows are planned at approved venues where the flight and launch area are safe and permitted.' },
        { question: 'How much does a drone show in Varanasi cost?', answer: 'Shows start from ₹4 lakh. Dev Deepawali week is the most requested time, and travel to Uttar Pradesh is included.' },
        { question: 'Can the show be timed to Ganga aarti?', answer: 'Yes. Every show is choreographed to the audio you choose, including aarti and chanting.' },
        { question: 'How early should we book for Dev Deepawali?', answer: 'Call us at least 7 weeks before, and earlier if you can. It is one of the busiest nights of the year in Varanasi.' },
      ],
    },
  },
];

export const CITY_PAGE_BY_SLUG: Record<string, CityPage> = Object.fromEntries(CITY_PAGES.map((c) => [c.slug, c]));

/** Geo meta tags for a city page (used by some search engines and local tools). */
export function geoMeta(region: string, place: string, lat: number, lng: number): Record<string, string> {
  return {
    'geo.region': region,
    'geo.placename': place,
    'geo.position': `${lat};${lng}`,
    ICBM: `${lat}, ${lng}`,
  };
}

export function cityContent(c: CityPage): CityContent {
  return { slug: c.slug, city: c.city, state: c.state, ...c.content, extras: CITY_EXTRAS[c.slug] };
}
