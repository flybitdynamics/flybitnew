import type { FaqEntry } from './site';

/** Facts for the "drone show company in India" page. Keep in step with public/llms.txt. */

export const COMPANY_FACTS: { k: string; v: string }[] = [
  { k: 'Base', v: 'Science City Road, Sola, Ahmedabad' },
  { k: 'We fly', v: 'Across India. The crew and fleet travel to you.' },
  { k: 'Fleet', v: '200 drones of our own' },
  { k: 'Show', v: 'Usually 5 to 10 minutes, timed to music' },
  { k: 'Price', v: 'From ₹4 lakh, confirmed on a call' },
  { k: 'Pilots', v: 'DGCA remote pilot certificate holders' },
  { k: 'Languages', v: 'Names and messages in English, Hindi, Gujarati and more' },
  { k: 'Events', v: 'Weddings, festivals, corporate, government and sports' },
];

export const COMPANY_CHECKS: { q: string; why: string; us: string }[] = [
  {
    q: 'Can I see real footage, not renders?',
    why: 'Many websites show computer pictures. Ask for video of shows the company flew itself, with the event named.',
    us: 'our stories page shows real events with their names and videos. Design concepts on our site are labelled as concepts.',
  },
  {
    q: 'Do you own the drones?',
    why: 'If the fleet is rented for your date, you depend on two companies instead of one.',
    us: 'we fly our own fleet of 200 drones with our own crew.',
  },
  {
    q: 'Who arranges the permissions?',
    why: 'A show needs flight permission under DGCA rules, plus coordination with air traffic control and the police. It should be clear who is responsible.',
    us: 'we do. We check your venue’s airspace first and tell you early if it is not possible.',
  },
  {
    q: 'Will I see the show before the night?',
    why: 'You should know exactly what will fly over your guests, and in what order.',
    us: 'you get a storyboard and a 3D preview, and you ask for changes until it feels right.',
  },
  {
    q: 'What is included in the price?',
    why: 'Low quotes can leave out design, travel or permissions.',
    us: 'our price covers design, permissions work and crew. We confirm the final figure with you before booking.',
  },
  {
    q: 'What happens if the weather is bad?',
    why: 'Drones should not fly in rain or strong wind, so agree on a plan before the day.',
    us: 'we do not fly in rain, or in wind above 8 metres a second. If weather stops the show, we offer another date or a slot credit, as our terms explain.',
  },
];

export const INDIA_FAQS: FaqEntry[] = [
  {
    question: 'Which company does drone light shows in India?',
    answer: 'Several companies fly drone light shows in India. FLYBIT Dynamics is one of them, based in Ahmedabad, with its own fleet of 200 drones. We fly for weddings, festivals, corporate launches, government events and sports across the country.',
  },
  {
    question: 'Do you fly outside Gujarat?',
    answer: 'Yes. Our crew and fleet travel from Ahmedabad to venues across India. Tell us the city and the venue, and we check the airspace and the travel before we confirm.',
  },
  {
    question: 'How much does it cost to book a drone show company?',
    answer: 'FLYBIT shows start from ₹4 lakh for 100 to 200 drones, including design, permissions work and crew. The final price depends on the design, the number of drones, the city and the date.',
  },
  {
    question: 'How early should I book?',
    answer: 'Call us 6 to 7 weeks before your event. A red zone needs 45 days for permission, a yellow zone 15 days, and a green zone 48 hours. If your event is sooner, call us and we will tell you what is possible.',
  },
  {
    question: 'How many drones do I need?',
    answer: '100 drones are enough for names, a heart or a simple logo. 150 to 200 drones suit detailed logos, portraits, deities and longer stories.',
  },
  {
    question: 'Can I book a drone show for a small private event?',
    answer: 'Yes. Proposals, birthdays, engagements and house functions are all possible if the venue has open sky and a safe take-off area at least 100 metres from guests.',
  },
];
