/**
 * Local planning facts and show ideas for every city page. Each entry is written for that city only:
 * do not copy one to another city with the name changed, as search engines rank copied pages lower.
 * The ideas are designs we can make, not shows we have flown. Real shows live on the story pages.
 */
export interface CityExtras {
  /** Best months to fly, with the local reason. */
  season: string;
  /** Airports, air bases and zones that decide which venues work. */
  airspace: string;
  /** Scripts for names and messages. */
  scripts: string;
  /** Distance from our base, or how travel is handled. */
  crew: string;
  ideas: { title: string; body: string }[];
  /** City pages to link to: the closest or most related ones. */
  near: string[];
}

export const CITY_EXTRAS: Record<string, CityExtras> = {
  // ───────────── Gujarat ─────────────
  'drone-show-ahmedabad': {
    season: 'October to May. Uttarayan on 14 January and the nine nights of Navratri fill first.',
    airspace: 'Sardar Vallabhbhai Patel International Airport at Hansol, on the north-east side',
    scripts: 'Gujarati, Hindi and English',
    crew: 'Our office is here, on Science City Road, so a venue visit is a short drive',
    ideas: [
      { title: 'Garba circle', body: 'Dancers with dandiya turn in a ring of light above the ground, then open into Maa Amba’s face for the aarti.' },
      { title: 'Uttarayan kites', body: 'Kites climb, swoop and cut across the January sky after dark, when the real ones have come down.' },
      { title: 'Project launch', body: 'A tower rises floor by floor above the site, followed by the builder’s logo and the project name.' },
    ],
    near: ['drone-show-gandhinagar', 'drone-show-vadodara', 'drone-show-rajkot', 'drone-show-surat', 'drone-light-show-udaipur', 'drone-show-indore'],
  },
  'drone-show-gandhinagar': {
    season: 'October to March, which also covers Gujarat’s summit and exhibition calendar',
    airspace: 'Ahmedabad’s airport to the south, and the security zone around the Secretariat and Vidhan Sabha',
    scripts: 'Gujarati, Hindi and English',
    crew: 'About 25 km from our Ahmedabad office',
    ideas: [
      { title: 'Summit evening', body: 'Partner-country flags, the event emblem and a welcome line for delegates during the gala dinner.' },
      { title: 'GIFT City opening', body: 'The skyline draws itself in light and turns into your company’s mark on the night you open your office.' },
      { title: 'Gujarat Day', body: 'The Gir lion, the state map and a kite on 1 May, for a department or civic programme.' },
    ],
    near: ['drone-show-ahmedabad', 'drone-show-vadodara', 'drone-show-rajkot', 'drone-light-show-udaipur', 'drone-show-surat', 'drone-show-jaipur'],
  },
  'drone-show-surat': {
    season: 'November to May. South Gujarat gets heavier monsoon rain than the rest of the state',
    airspace: 'Surat Airport at Magdalla, close to Dumas and the Vesu side',
    scripts: 'Gujarati, Hindi and English',
    crew: 'About 265 km by road from our Ahmedabad base',
    ideas: [
      { title: 'A diamond that turns', body: 'A brilliant-cut stone rotates in 3D and scatters into sparkles: made for a jewellery or diamond house.' },
      { title: 'Thread to fabric', body: 'Lines of light weave into a sari border, then into your mill’s name, for a textile dealer meet.' },
      { title: 'Two families, one sky', body: 'Both surnames meet in Gujarati lettering above the lawn as the couple enter the reception.' },
    ],
    near: ['drone-show-vadodara', 'drone-show-mumbai', 'drone-show-ahmedabad', 'drone-show-pune', 'drone-show-rajkot', 'drone-show-goa'],
  },
  'drone-show-vadodara': {
    season: 'October to April. Navratri is the peak, so garba grounds should hold their date months ahead',
    airspace: 'Vadodara Airport at Harni, in the north-east of the city',
    scripts: 'Gujarati, Hindi and English',
    crew: 'About 110 km from our Ahmedabad base',
    ideas: [
      { title: 'Nine nights, nine forms', body: 'A different form of the goddess each evening, so regular garba-goers see something new every night.' },
      { title: 'The banyan', body: 'A vad tree grows from a single point of light, a nod to the city’s name that suits civic and college events.' },
      { title: 'Plant anniversary', body: 'Your first product, your newest one and the years between them, flown for employees and their families.' },
    ],
    near: ['drone-show-ahmedabad', 'drone-show-surat', 'drone-show-gandhinagar', 'drone-show-indore', 'drone-show-rajkot', 'drone-show-mumbai'],
  },
  'drone-show-rajkot': {
    season: 'October to May. Janmashtami falls in the monsoon, so it always needs a backup time',
    airspace: 'The new airport at Hirasar, well outside the city on the Ahmedabad side',
    scripts: 'Gujarati, Hindi and English',
    crew: 'About 215 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Krishna’s flute', body: 'A peacock feather, a matki and the flute appear in turn for a Janmashtami lok mela or temple night.' },
      { title: 'Gears and machines', body: 'Turning gears lock together and form the company name: a natural fit for Rajkot’s engineering firms.' },
      { title: 'Asiatic lion', body: 'Saurashtra’s lion walks across the sky before the couple’s names, for families proud of the region.' },
    ],
    near: ['drone-show-ahmedabad', 'drone-show-gandhinagar', 'drone-show-vadodara', 'drone-show-surat', 'drone-show-jodhpur', 'drone-show-mumbai'],
  },

  // ───────────── Rajasthan ─────────────
  'drone-show-jaipur': {
    season: 'October to March: dry, clear evenings and the main wedding dates',
    airspace: 'Jaipur International Airport at Sanganer, plus the protected forts and monuments',
    scripts: 'Hindi, English and Rajasthani-style lettering',
    crew: 'About 670 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Baraat with elephants', body: 'A caparisoned elephant and a royal umbrella lead the groom’s entry, timed to the band.' },
      { title: 'Jharokha window', body: 'A carved palace window opens in the sky to show the couple’s initials inside it.' },
      { title: 'Incentive-trip finale', body: 'Top performers’ names and the company logo close a conference or dealer trip.' },
    ],
    near: ['drone-light-show-udaipur', 'drone-show-jodhpur', 'drone-show-delhi', 'drone-show-jaisalmer', 'drone-show-chandigarh', 'drone-show-ahmedabad'],
  },
  'drone-light-show-udaipur': {
    season: 'October to March. September evenings can work too, once the lakes are full and the rain has gone',
    airspace: 'Maharana Pratap Airport at Dabok, east of the city, and rules around the lake palaces',
    scripts: 'Hindi, English and Mewari-inspired crests',
    crew: 'About 260 km by road, our closest city in Rajasthan',
    ideas: [
      { title: 'Lotus on the lake', body: 'Petals open one by one above the water, so guests see the flower twice: once in the sky, once reflected.' },
      { title: 'Mewar sun', body: 'A royal sun emblem rises behind the varmala stage, then becomes the wedding monogram.' },
      { title: 'Boat arrival', body: 'A path of light leads towards the jetty while the couple arrive by boat.' },
    ],
    near: ['drone-show-jodhpur', 'drone-show-jaipur', 'drone-show-ahmedabad', 'drone-show-jaisalmer', 'drone-show-gandhinagar', 'drone-show-indore'],
  },
  'drone-show-jodhpur': {
    season: 'October to March, before the summer heat and dust',
    airspace: 'The civil airport and the Air Force station share one site inside the city',
    scripts: 'Hindi, English and Marwari-style family crests',
    crew: 'About 450 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Blue City rooftops', body: 'Stepped blue houses light up row by row and the fort appears above them.' },
      { title: 'Turban and sword', body: 'A safa ties itself in light during the pagdi ceremony, then the family crest takes its place.' },
      { title: 'Ghoomar', body: 'A dancer’s skirt spins wider with each beat of a live folk set.' },
    ],
    near: ['drone-show-jaisalmer', 'drone-light-show-udaipur', 'drone-show-jaipur', 'drone-show-rajkot', 'drone-show-ahmedabad', 'drone-show-delhi'],
  },
  'drone-show-jaisalmer': {
    season: 'October to March. January and February evenings are cold, so guests need warm seating',
    airspace: 'An Air Force station by the city and closed airspace towards the border',
    scripts: 'Hindi, English and simple line art that reads well against a black sky',
    crew: 'More than 500 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Camel caravan', body: 'A line of camels crosses the horizon at walking pace, close to the dunes, before the show climbs.' },
      { title: 'Constellations', body: 'The couple’s star signs join the real stars, which are easy to see out here.' },
      { title: 'Golden fort', body: 'Sonar Quila is drawn in warm gold as the closing scene of a camp dinner.' },
    ],
    near: ['drone-show-jodhpur', 'drone-light-show-udaipur', 'drone-show-jaipur', 'drone-show-ahmedabad', 'drone-show-delhi', 'drone-show-amritsar'],
  },

  // ───────────── North ─────────────
  'drone-show-delhi': {
    season: 'October, November, February and March. Dense fog can stop flying in late December and January',
    airspace: 'Indira Gandhi International Airport, Hindon air base and the restricted zone over central Delhi',
    scripts: 'Hindi, English, Punjabi and Urdu',
    crew: 'About 950 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Farmhouse sangeet', body: 'Dance silhouettes swap places on every chorus of the family’s own medley.' },
      { title: 'Dealer and press launch', body: 'A car or gadget is drawn in outline, turns once in 3D and settles into the launch date.' },
      { title: 'Embassy or trade evening', body: 'Two flags and a handshake, kept short and formal for an official guest list.' },
    ],
    near: ['drone-show-chandigarh', 'drone-show-jaipur', 'drone-show-lucknow', 'drone-show-amritsar', 'drone-show-ayodhya', 'drone-show-mumbai'],
  },
  'drone-show-chandigarh': {
    season: 'February to May and September to November. Winter fog is common from mid-December to January',
    airspace: 'The airport shared with the Air Force on the Mohali side',
    scripts: 'Gurmukhi, Hindi and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Bhangra line', body: 'Five dancers jump in time with a live dhol at a Zirakpur resort.' },
      { title: 'Lohri fire', body: 'Flames, a kite and the new baby’s name for a family’s first Lohri.' },
      { title: 'Open Hand', body: 'The city’s well-known hand turns gently and lets go of a bird, for civic and college events.' },
    ],
    near: ['drone-show-amritsar', 'drone-show-delhi', 'drone-show-jaipur', 'drone-show-lucknow', 'drone-show-indore', 'drone-show-kolkata'],
  },
  'drone-show-amritsar': {
    season: 'February to April and September to November, avoiding winter fog',
    airspace: 'Sri Guru Ram Dass Jee International Airport at Rajasansi and the border zone towards Attari',
    scripts: 'Gurmukhi, Hindi and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Phulkari', body: 'Embroidery patterns bloom across the sky in the colours of the bride’s dupatta.' },
      { title: 'Wheat harvest', body: 'Golden fields sway for Baisakhi and then form a greeting in Gurmukhi.' },
      { title: 'Welcome home', body: 'A plane, a map and the family name for relatives flying in from Canada or the UK.' },
    ],
    near: ['drone-show-chandigarh', 'drone-show-delhi', 'drone-show-jaipur', 'drone-show-lucknow', 'drone-show-jaisalmer', 'drone-show-varanasi'],
  },
  'drone-show-lucknow': {
    season: 'October, November, February and March. Fog and cold make late December and January risky',
    airspace: 'The airport at Amausi, Bakshi Ka Talab air base and the state government zone',
    scripts: 'Hindi, Urdu and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Rumi Darwaza', body: 'The gateway’s arch is drawn in fine lines and guests’ names pass through it.' },
      { title: 'Chikankari', body: 'White-on-black embroidery motifs, one of the few designs that looks best in a single colour.' },
      { title: 'Shaam-e-Awadh', body: 'A poem or a line of welcome in Urdu lettering for a mehfil or reception.' },
    ],
    near: ['drone-show-ayodhya', 'drone-show-varanasi', 'drone-show-delhi', 'drone-show-kolkata', 'drone-show-indore', 'drone-show-chandigarh'],
  },
  'drone-show-ayodhya': {
    season: 'October, November and February to April, around Diwali and Ram Navami',
    airspace: 'The no-fly zone around the temple and Maharishi Valmiki International Airport',
    scripts: 'Hindi, Sanskrit shlokas and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Ram Setu', body: 'Stones float into place one after another until a bridge of light is complete.' },
      { title: 'Pushpak Viman', body: 'The return to Ayodhya, told in four scenes with narration for pilgrims.' },
      { title: 'Lakhs of diyas', body: 'Small lamps rise, gather and spell “Jai Shri Ram” for a trust or ashram programme.' },
    ],
    near: ['drone-show-lucknow', 'drone-show-varanasi', 'drone-show-delhi', 'drone-show-kolkata', 'drone-show-indore', 'drone-show-amritsar'],
  },
  'drone-show-varanasi': {
    season: 'October to March, with Dev Deepawali on Kartik Purnima the most wanted night of the year',
    airspace: 'The Kashi Vishwanath area, the ghats and the airport at Babatpur',
    scripts: 'Hindi, Sanskrit and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Damru and trishul', body: 'Shiva’s drum beats in light, in time with a live percussion group.' },
      { title: 'Ganga’s descent', body: 'A stream of light falls from the crescent moon and spreads into a river.' },
      { title: 'Banarasi weave', body: 'A brocade pattern unrolls above the lawn for a wedding or a silk brand.' },
    ],
    near: ['drone-show-ayodhya', 'drone-show-lucknow', 'drone-show-kolkata', 'drone-show-delhi', 'drone-show-indore', 'drone-show-hyderabad'],
  },

  // ───────────── West and central ─────────────
  'drone-show-mumbai': {
    season: 'November to May. The monsoon from June to September stops outdoor flying',
    airspace: 'Chhatrapati Shivaji Maharaj International Airport, Navi Mumbai’s new airport and naval areas in the south',
    scripts: 'Marathi, Hindi, Gujarati and English',
    crew: 'About 530 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Film or series premiere', body: 'The title treatment, a lead character’s silhouette and the release date, designed to be shared as a reel.' },
      { title: 'Alibaug vows', body: 'A wave rolls in, a shell opens and the couple’s names appear, planned around the sea breeze.' },
      { title: 'Annual day at Lonavala', body: 'Team names and the year’s numbers for staff staying overnight at a hill resort.' },
    ],
    near: ['drone-show-pune', 'drone-show-surat', 'drone-show-goa', 'drone-show-vadodara', 'drone-show-hyderabad', 'drone-show-ahmedabad'],
  },
  'drone-show-pune': {
    season: 'October to May, with cool, steady evenings for most of the winter',
    airspace: 'Lohegaon, where the civil airport is also an Air Force base, and the defence areas around Khadakwasla',
    scripts: 'Marathi, Hindi and English',
    crew: 'About 660 km by road, past Mumbai',
    ideas: [
      { title: 'Dhol-tasha', body: 'Drums, a bhagwa flag and Ganpati Bappa, timed to a live pathak for a mandal.' },
      { title: 'From sketch to vehicle', body: 'A car or bike is drawn line by line, the way your designers drew it, for an auto company launch.' },
      { title: 'Convocation night', body: 'A mortarboard flies up and the batch year appears above the campus ground.' },
    ],
    near: ['drone-show-mumbai', 'drone-show-goa', 'drone-show-surat', 'drone-show-hyderabad', 'drone-show-indore', 'drone-show-bengaluru'],
  },
  'drone-show-goa': {
    season: 'Mid-October to May. From June to September the rain and sea wind are too strong',
    airspace: 'Two airports: Mopa in the north and Dabolim, a Navy base, near the centre of the coast',
    scripts: 'English, Hindi, Konkani and Portuguese-style lettering',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Countdown at midnight', body: 'Ten numbers, each bursting into the next, and the new year hanging over the beach.' },
      { title: 'Turtle to the sea', body: 'A sea turtle swims slowly across the sky, a gentle opening for a sunset ceremony.' },
      { title: 'Festival drop', body: 'The artist’s logo hits exactly on the beat of the headline set.' },
    ],
    near: ['drone-show-mumbai', 'drone-show-pune', 'drone-show-bengaluru', 'drone-show-kochi', 'drone-show-hyderabad', 'drone-show-mysore'],
  },
  'drone-show-indore': {
    season: 'October to May. Malwa’s evenings stay pleasant even in early summer',
    airspace: 'Devi Ahilyabai Holkar Airport to the west, and crowd-security rules around Ujjain’s temples',
    scripts: 'Hindi, Marathi and English',
    crew: 'About 400 km by road from our Ahmedabad base',
    ideas: [
      { title: 'Rangpanchami colours', body: 'Clouds of colour mix and change overhead: one of the few festivals where the whole palette is the story.' },
      { title: 'Cleanest city', body: 'The year’s ranking and a thank-you to sanitation workers for a municipal evening.' },
      { title: 'Mahakal', body: 'A tilak, a bell and the crescent moon for a trust or yatra programme near Ujjain.' },
    ],
    near: ['drone-show-vadodara', 'drone-show-ahmedabad', 'drone-light-show-udaipur', 'drone-show-pune', 'drone-show-lucknow', 'drone-show-jaipur'],
  },

  // ───────────── South and east ─────────────
  'drone-show-bengaluru': {
    season: 'November to April. Evening thunderstorms are common in May and again in September and October',
    airspace: 'Kempegowda International, HAL Airport and Yelahanka air base cover much of the north and east',
    scripts: 'Kannada, English, Hindi and Tamil',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Scan the sky', body: 'A working QR code opens your sign-up page while the audience is still looking up.' },
      { title: 'Funding or user milestone', body: 'A counter climbs to the big number and turns into your app icon.' },
      { title: 'Rajyotsava', body: 'The red and yellow flag, a gandaberunda and a Kannada greeting on 1 November.' },
    ],
    near: ['drone-show-mysore', 'drone-show-chennai', 'drone-show-hyderabad', 'drone-show-kochi', 'drone-show-goa', 'drone-show-pune'],
  },
  'drone-show-mysore': {
    season: 'October to May, with Dasara opening the season',
    airspace: 'Mysuru Airport at Mandakalli and the heritage zone around the palace',
    scripts: 'Kannada, English and Hindi',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Palace lights', body: 'The palace outline switches on dome by dome, echoing the evening the real one lights up.' },
      { title: 'Jumbo Savari', body: 'The golden howdah moves slowly overhead for a Dasara-week dinner.' },
      { title: 'Sandalwood and silk', body: 'A flower garland and a silk fold for a wedding with a traditional theme.' },
    ],
    near: ['drone-show-bengaluru', 'drone-show-kochi', 'drone-show-chennai', 'drone-show-hyderabad', 'drone-show-goa', 'drone-show-pune'],
  },
  'drone-show-hyderabad': {
    season: 'October to May, with the clearest skies from November to February',
    airspace: 'Shamshabad and Begumpet airports, and the air bases at Hakimpet and Dundigal',
    scripts: 'Telugu, Urdu, Hindi and English',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Charminar to Cyber Towers', body: 'The old gateway changes into a glass skyline, a short story for an IT company’s anniversary.' },
      { title: 'Bathukamma', body: 'Rings of flowers stack into a cone and turn, for the festival’s final evening.' },
      { title: 'Nizami nikah', body: 'Pearls, a crescent and both names in Urdu calligraphy above a farmhouse lawn.' },
    ],
    near: ['drone-show-bengaluru', 'drone-show-chennai', 'drone-show-pune', 'drone-show-mysore', 'drone-show-mumbai', 'drone-show-kochi'],
  },
  'drone-show-chennai': {
    season: 'January to September. The north-east monsoon brings the rain here from October to December',
    airspace: 'Chennai International Airport at Meenambakkam and Tambaram air base',
    scripts: 'Tamil, English, Telugu and Hindi',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Pongal pot', body: 'The pot boils over in golden light and a kolam spreads out beneath it.' },
      { title: 'Assembly-line milestone', body: 'The vehicle that completes the count is drawn with its number, for plant teams on OMR or in Oragadam.' },
      { title: 'Temple gopuram', body: 'A gopuram builds up tier by tier before the muhurtham-eve reception.' },
    ],
    near: ['drone-show-bengaluru', 'drone-show-kochi', 'drone-show-hyderabad', 'drone-show-mysore', 'drone-show-kolkata', 'drone-show-goa'],
  },
  'drone-show-kochi': {
    season: 'December to April. Kerala has two rainy seasons, so Onam dates need a backup evening',
    airspace: 'Cochin International Airport at Nedumbassery and the naval air station on Willingdon Island',
    scripts: 'Malayalam, English and Arabic',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Snake boat race', body: 'A chundan vallam rows across the sky to the rhythm of vanchipattu.' },
      { title: 'Kathakali', body: 'Eyes, crown and mudras in green and red: a face guests recognise at once.' },
      { title: 'Backwater wedding', body: 'A houseboat, palms and the couple’s names above a lakeside lawn.' },
    ],
    near: ['drone-show-chennai', 'drone-show-bengaluru', 'drone-show-mysore', 'drone-show-goa', 'drone-show-hyderabad', 'drone-show-kolkata'],
  },
  'drone-show-kolkata': {
    season: 'November to March. Durga Puja can still see late rain, so we agree a backup evening',
    airspace: 'Netaji Subhas Chandra Bose International Airport at Dum Dum and the Fort William area',
    scripts: 'Bengali, English and Hindi',
    crew: 'Our crew brings the fleet from Ahmedabad; travel is part of your quote',
    ideas: [
      { title: 'Chokkhu daan', body: 'Maa Durga’s eyes open first, then her face, in time with the dhak.' },
      { title: 'Tram, bridge, taxi', body: 'Three icons of the city pass by before a brand’s name, for a store or product opening.' },
      { title: 'Topor and mukut', body: 'The groom’s and bride’s headpieces meet above the lawn on the boubhat evening.' },
    ],
    near: ['drone-show-varanasi', 'drone-show-lucknow', 'drone-show-ayodhya', 'drone-show-chennai', 'drone-show-hyderabad', 'drone-show-delhi'],
  },
};
