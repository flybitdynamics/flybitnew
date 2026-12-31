import type { FaqEntry } from './site';
import { CITY_EXTRAS, type CityExtras } from './city-extras';

/** Extra content for each city page. FLYBIT's office is in Ahmedabad; other cities are served by the travelling crew. */
export interface CityContent {
  slug: string;
  city: string;
  state: string;
  sections: { heading: string; body: string[] }[];
  places: string[];
  stories?: { slug: string; title: string }[];
  faqs: FaqEntry[];
  /** Local planning facts and show ideas, from city-extras.ts. */
  extras?: CityExtras;
}

export const CITIES: Record<string, CityContent> = {
  'drone-show-ahmedabad': {
    slug: 'drone-show-ahmedabad',
    city: 'Ahmedabad',
    state: 'Gujarat',
    sections: [
      {
        heading: 'A local drone show team in Ahmedabad',
        body: [
          'FLYBIT Dynamics is based on Science City Road in Sola, Ahmedabad. Our fleet, design studio and crew are here, so shows in Ahmedabad, Gandhinagar and across Gujarat need no long-distance travel. That keeps planning simple and lets us visit your venue before the show.',
          'We have flown shows for temple and school inaugurations, civic celebrations, science festivals and police sports events in and around Ahmedabad. Navratri nights, Uttarayan, weddings, corporate annual days and real-estate launches are the most common requests from Gujarat.',
        ],
      },
      {
        heading: 'Planning a show in Ahmedabad',
        body: [
          'Parts of Ahmedabad lie close to Sardar Vallabhbhai Patel International Airport, so the airspace near the airport needs extra approvals and some venues are not possible. We check your venue on the Digital Sky airspace map first and tell you straight away what is needed.',
        ],
      },
    ],
    places: [
      'Ahmedabad and Gandhinagar, including GIFT City',
      'Party plots, farmhouses and hotel lawns on SG Highway and SP Ring Road',
      'Riverfront, stadium and ground events (subject to permission)',
      'Vadodara, Surat, Rajkot and the rest of Gujarat',
    ],
    stories: [
      { slug: 'science-city-drones-show', title: 'Drone show at Science City' },
      { slug: 'satdham-vidyamandir-inauguration-ahmedabad', title: 'Satdham Vidyamandir inauguration, Ahmedabad' },
      { slug: 'govindpurs-recognition-as-ahmedabads-25th-ward', title: 'Govindpura’s recognition as Ahmedabad’s 25th ward' },
      { slug: 'iskcon-kathwada-janmashtami', title: 'Janmashtami at ISKCON Kathwada, Ahmedabad' },
      { slug: 'raas-garba-navratri', title: 'Raas Navratri garba night, Ahmedabad' },
      { slug: 'seva-sankalp-samarpan-abhiyan-ahmedabad', title: 'Seva, Sankalp ane Samarpan Abhiyan, Ahmedabad' },
      { slug: 'amrut-vandana', title: 'Amrut Vandana book launch at SGVP, Ahmedabad' },
    ],
    faqs: [
      { question: 'How much does a drone show cost in Ahmedabad?', answer: 'Drone shows in Ahmedabad start from ₹4 lakh. Because our fleet and crew are based in Ahmedabad, there is little travel cost; the final price depends on drone count, design and permissions.' },
      { question: 'Can you do a drone show for Navratri in Gujarat?', answer: 'Yes. Garba dancers, dandiya, Maa Amba and festival messages are popular Navratri formations. Book early, as Navratri dates fill quickly.' },
      { question: 'Can a drone show be held near Ahmedabad airport?', answer: 'Venues close to the airport need extra approvals and some are not allowed. We check your exact location on the airspace map before confirming.' },
      { question: 'Do you fly shows in other Gujarat cities?', answer: 'Yes. We fly across Gujarat, including Gandhinagar, Vadodara, Surat and Rajkot, and anywhere in India.' },
    ],
  },

  'drone-show-jaipur': {
    slug: 'drone-show-jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    sections: [
      {
        heading: 'Drone shows for Jaipur’s palace weddings',
        body: [
          'Jaipur is one of India’s favourite destination-wedding cities, and a drone show suits its palace hotels and heritage lawns perfectly. Couples choose names, family crests, elephants, palace outlines and the Pink City’s motifs drawn above the venue.',
          'Beyond weddings, Jaipur hosts corporate offsites, tourism festivals and state events where drone shows replace fireworks with a cleaner, quieter spectacle.',
        ],
      },
      {
        heading: 'Planning a show in Jaipur',
        body: [
          'Heritage sites and the area near Jaipur International Airport have airspace restrictions. Our team checks the venue, applies for the permissions and plans the launch area with the hotel or venue management.',
        ],
      },
    ],
    places: ['Palace hotels and heritage resorts', 'Wedding lawns on Ajmer Road and Delhi Road', 'Corporate venues and convention centres', 'Udaipur, Jodhpur and the rest of Rajasthan'],
    faqs: [
      { question: 'How much does a drone show cost in Jaipur?', answer: 'Drone shows in Jaipur start from ₹4 lakh. Drone count, custom design, travel and permissions decide the final price.' },
      { question: 'Can a drone show be done at a Jaipur palace hotel?', answer: 'Often, yes. It depends on open sky above the lawn, a safe launch area and the airspace around the property. We check with the hotel and on the airspace map first.' },
      { question: 'How early should we book for a Jaipur wedding?', answer: 'Call us 6 to 7 weeks before the wedding, and earlier for peak wedding season dates. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
      { question: 'Do you travel to Jaipur from Ahmedabad?', answer: 'Yes. Our crew and fleet travel to Jaipur and across Rajasthan for each show.' },
    ],
  },

  'drone-light-show-udaipur': {
    slug: 'drone-light-show-udaipur',
    city: 'Udaipur',
    state: 'Rajasthan',
    sections: [
      {
        heading: 'Drone light shows over the City of Lakes',
        body: [
          'Udaipur’s lakes and palaces make one of the most beautiful backdrops in India for a drone show. Reflections on the water double the effect, which is why destination weddings and receptions in Udaipur increasingly end with a show in the sky.',
          'Popular formations include couple names, peacocks, lotus flowers, palace outlines and messages for guests, timed to live or recorded music.',
        ],
      },
      {
        heading: 'Planning a show in Udaipur',
        body: [
          'Shows near lakes and heritage buildings need careful planning of the launch site and the flight area, and the airspace near Maharana Pratap Airport has extra rules. We plan the show with your venue and handle the permissions.',
        ],
      },
    ],
    places: ['Lake-side palace hotels and resorts', 'Wedding venues around Udaipur', 'Corporate retreats in the Aravalli hills', 'Destination weddings across Rajasthan'],
    faqs: [
      { question: 'Can drones fly over the lakes in Udaipur?', answer: 'A show can be designed to appear above or beside a lake if the permissions allow it. We plan the launch site on land and check the flight area and approvals for each venue.' },
      { question: 'How much does a drone show in Udaipur cost?', answer: 'Drone shows in Udaipur start from ₹4 lakh. Drone count, design, travel and permissions decide the final price.' },
      { question: 'Is a drone show allowed at a heritage hotel?', answer: 'It depends on the property and the airspace. We confirm with the hotel and apply for the permissions before booking is final.' },
      { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours. Udaipur wedding season dates fill early.' },
    ],
  },

  'drone-show-delhi': {
    slug: 'drone-show-delhi',
    city: 'Delhi NCR',
    state: 'Delhi',
    sections: [
      {
        heading: 'Drone shows across Delhi NCR',
        body: [
          'Delhi NCR hosts India’s biggest weddings, corporate events and product launches. Farmhouse weddings in Chhatarpur and on the Gurugram and Noida outskirts, brand launches and conferences all use drone shows to create a moment guests film and share.',
        ],
      },
      {
        heading: 'Airspace in Delhi needs careful planning',
        body: [
          'Large parts of central Delhi and the area around Indira Gandhi International Airport are restricted airspace where drones cannot fly. Many venues on the outskirts of NCR are possible. Share your venue location and we will check it on the Digital Sky airspace map before anything else.',
        ],
      },
    ],
    places: ['Farmhouses in Chhatarpur and South Delhi outskirts', 'Gurugram and Manesar venues', 'Noida and Greater Noida', 'Faridabad and Ghaziabad'],
    faqs: [
      { question: 'Can you do a drone show in Delhi?', answer: 'Yes, at venues outside restricted airspace. Central Delhi and the area around the airport are no-fly zones, so we check each venue before confirming.' },
      { question: 'How much does a drone show cost in Delhi NCR?', answer: 'Drone shows in Delhi NCR start from ₹4 lakh. Drone count, design, travel and permissions decide the final price.' },
      { question: 'Do Gurugram and Noida venues work for drone shows?', answer: 'Many do. It depends on each venue’s distance from the airport and other restricted areas.' },
      { question: 'How long do permissions take in Delhi?', answer: 'Most of Delhi is in a red zone, which needs 45 days, so call us at least 7 weeks before your event. Venues in sensitive airspace may need more time or may not be possible.' },
    ],
  },

  'drone-show-mumbai': {
    slug: 'drone-show-mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    sections: [
      {
        heading: 'Drone shows in Mumbai and around',
        body: [
          'Mumbai’s corporate launches, film and entertainment events, beach weddings and festivals are a natural fit for drone shows. Venues in Navi Mumbai, Thane, Lonavala and Alibaug are popular for weddings and private celebrations with open sky.',
        ],
      },
      {
        heading: 'Planning a show in Mumbai',
        body: [
          'Mumbai is a dense city with two airports, so much of its airspace is controlled. We check each venue on the airspace map, plan the launch site and handle the permissions. Sea-facing and out-of-city venues often give the most freedom.',
        ],
      },
    ],
    places: ['Navi Mumbai and Thane', 'Lonavala and Khandala resorts', 'Alibaug beach venues', 'Pune and the rest of Maharashtra'],
    faqs: [
      { question: 'Can you do a drone show in Mumbai city?', answer: 'Some venues are possible, but much of Mumbai is near its airports and needs extra approvals. We check your venue first and suggest nearby alternatives if needed.' },
      { question: 'How much does a drone show cost in Mumbai?', answer: 'Drone shows in Mumbai start from ₹4 lakh. Drone count, design, travel and permissions decide the final price.' },
      { question: 'Are beach weddings in Alibaug possible?', answer: 'Often, yes, with a safe launch area and permission. Wind near the sea is checked on the day; drones fly in winds up to about 8 m/s.' },
      { question: 'How early should we book?', answer: 'Call us 6 to 7 weeks before your event so there is time for design and permissions. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours.' },
    ],
  },
};

for (const slug of Object.keys(CITIES)) CITIES[slug].extras = CITY_EXTRAS[slug];
