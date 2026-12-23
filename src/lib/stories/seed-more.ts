import type { ContentStory } from './types';

/**
 * Shows posted on Instagram (@flybitdynamics) that now have their own story pages.
 * Videos: stories-web/<slug>.mp4 on the media server, with 720/ and 480/ copies for the auto-quality player.
 * Until those files are uploaded, the pages play the Instagram reel instead (an empty videoUrl does that).
 */
export const NEW_VIDEOS_UPLOADED = false;

const contact = (what: string) => `<h2>Plan your own ${what}</h2>
<p>Every FLYBIT show is designed from scratch around your story, your venue and your date. Our team handles the design, the drone flight permissions and the crew on the night, so you can stand with your guests and look up.</p>
<p><strong>Talk to us today:</strong><br />
Yash Dave: <a href="tel:+918238220357">+91 82382 20357</a><br />
Vivek Patel: <a href="tel:+918238220347">+91 82382 20347</a><br />
WhatsApp: <a href="https://wa.me/918238220357">chat on WhatsApp</a><br />
Email: <a href="mailto:flybitdynamics@gmail.com">flybitdynamics@gmail.com</a></p>
<p>Drone shows start from ₹4 lakh. See <a href="/pricing">drone show pricing</a> or <a href="/contact">send us your date</a>.</p>`;

const tags = (list: string[]) =>
  `<p class="story-hashtags">${list.map((t) => `#${t}`).join(' ')}</p>`;

const base = {
  coverImageUrl: '',
  instagramUrl: '',
  author: 'FLYBIT Dynamics',
  readingTime: '3 min',
  featured: false,
  status: 'published' as const,
  views: 0,
  updatedAt: '2026-12-19T10:00:00.000Z',
};

function story(s: Omit<ContentStory, keyof typeof base | 'thumbnailUrl' | 'videoUrl' | 'id'> & Partial<typeof base> & { id?: string; videoUrl?: string }): ContentStory {
  const thumb = `/stories/${s.slug}/thumbnail.jpg`;
  return {
    ...base,
    id: s.id ?? `ig-${s.slug}`,
    thumbnailUrl: thumb,
    ...s,
    videoUrl: s.videoUrl ?? (NEW_VIDEOS_UPLOADED ? `/stories-web/${s.slug}.mp4` : ''),
    coverImageUrl: s.coverImageUrl || thumb,
  };
}

export const MORE_STORIES: ContentStory[] = [
  story({
    title: 'Janmashtami Drone Show at ISKCON Kathwada, Ahmedabad',
    slug: 'iskcon-kathwada-janmashtami',
    showType: 'Spiritual',
    featured: true,
    instagramUrl: 'https://www.instagram.com/reel/Dc78dOmxn1c/',
    shortDescription:
      'On Janmashtami night, the sky above ISKCON Kathwada became a canvas for Shri Krishna. FLYBIT Dynamics told His story in light, from the temple to the flute, as devotees chanted below. Our most watched show, with over 2.8 lakh views on Instagram.',
    content: `<h2>When faith met the night sky</h2>
<p>Janmashtami at ISKCON Kathwada is always full of devotion: kirtan, the crowd, the temple glowing in the dark. This year the temple asked us for something more, a way to tell the story of Shri Krishna that every devotee could see at once, from the front row to the far end of the grounds.</p>
<p>We answered with a drone light show. As the chanting rose, the drones lifted off and the sky above the temple began to move.</p>
<h2>What the devotees saw</h2>
<ul>
<li><strong>Hare Rama</strong> written across the sky in Gujarati, as the mantra echoed below.</li>
<li>The outline of the <strong>temple</strong> itself, drawn in light above the real building.</li>
<li>Krishna's <strong>flute</strong> and a <strong>peacock feather</strong>, the symbols every child in the crowd knew.</li>
<li><strong>ISKCON</strong> spelled out in light to close the story.</li>
</ul>
<p>The reel of this show has been watched more than 2.8 lakh times on Instagram, and devotees still share it every Janmashtami.</p>
<h2>Why temples choose drone shows</h2>
<p>A drone show carries a festival's message without smoke, noise or fire risk near the crowd, which matters at a temple full of families. Every formation is designed with the temple team so the symbols are right and the timing follows the aarti and the music.</p>
<p>See more of our <a href="/drone-show-for-spiritual">drone shows for religious festivals</a> and <a href="/drone-show-ahmedabad">drone shows in Ahmedabad</a>.</p>
${contact('festival drone show')}
${tags(['Janmashtami', 'ISKCON', 'ISKCONKathwada', 'Krishna', 'DroneShow', 'DroneLightShow', 'Ahmedabad', 'FlybitDynamics', 'JanmashtamiDroneShow', 'HareKrishna'])}`,
    videoDuration: 'PT1M8S',
    metaTitle: 'Janmashtami Drone Show, ISKCON Kathwada Ahmedabad | FLYBIT',
    metaDescription:
      'Krishna, His flute and the temple drawn in light: watch the Janmashtami drone light show at ISKCON Kathwada, Ahmedabad by FLYBIT Dynamics.',
    seoKeywords: ['janmashtami drone show', 'iskcon drone show', 'iskcon kathwada', 'krishna drone show', 'temple drone show ahmedabad', 'religious drone show gujarat'],
    tags: ['Spiritual', 'Janmashtami', 'Ahmedabad'],
    createdAt: '2026-09-05T20:00:00.000Z',
  }),
  story({
    title: 'Engagement Drone Show at ITC Karai, Gandhinagar',
    slug: 'itc-karai-engagement-gandhinagar',
    showType: 'Social Events',
    instagramUrl: 'https://www.instagram.com/reel/De1yC2QooPh/',
    shortDescription:
      'Two hearts, one sky. At ITC Karai, Gandhinagar, FLYBIT Dynamics turned an engagement night into a love story written in light: rings, hearts, an infinity sign and a "Marry Me" that brought the guests to their feet.',
    content: `<h2>Two hearts, one sky</h2>
<p>Some moments deserve more than a celebration. For this engagement at ITC Karai in Gandhinagar, the family wanted the night their children promised each other forever to feel bigger than any stage could hold. So we gave them the sky.</p>
<p>Guests had settled in on the lawns when the music changed and the first lights rose over the hotel. Phones went up. Nobody sat down again until the last drone landed.</p>
<h2>A love story in light</h2>
<ul>
<li><strong>Folded hands</strong> welcoming every guest, in the Indian way.</li>
<li>The couple's <strong>initials inside a heart</strong>, and a glowing <strong>"Be Mine"</strong>.</li>
<li>A pair of <strong>engagement rings</strong> and a <strong>heart made of two hands</strong>.</li>
<li>An <strong>infinity sign</strong>, a forever written in light, and a <strong>"Marry Me"</strong> that drew cheers from every table.</li>
<li>A tiered <strong>celebration cake</strong> to close the night.</li>
</ul>
<h2>Your wedding, your story</h2>
<p>Names, a proposal, a date that matters, a baraat entry or a surprise for the bride: every wedding show we design is personal. We work with your planner and the venue, check the site and arrange the flight permissions, so your family only has to enjoy the moment.</p>
<p>See our <a href="/drone-show-for-wedding">wedding drone shows</a>, <a href="/drone-show-for-proposing">proposal drone shows</a> and <a href="/drone-show-gandhinagar">drone shows in Gandhinagar</a>.</p>
${contact('wedding or engagement drone show')}
${tags(['EngagementDroneShow', 'WeddingDroneShow', 'ITCKarai', 'Gandhinagar', 'DroneShow', 'MarryMe', 'TwoHeartsOneSky', 'FlybitDynamics', 'GujaratWedding', 'DroneLightShow'])}`,
    videoDuration: 'PT1M9S',
    metaTitle: 'Engagement Drone Show at ITC Karai, Gandhinagar | FLYBIT',
    metaDescription:
      'Rings, hearts and "Marry Me" in the sky: watch the engagement drone light show at ITC Karai, Gandhinagar by FLYBIT Dynamics. Plan your wedding drone show.',
    seoKeywords: ['engagement drone show', 'wedding drone show gandhinagar', 'itc karai', 'marry me drone show', 'proposal drone show india', 'drone show for wedding gujarat'],
    tags: ['Social Events', 'Wedding', 'Gandhinagar'],
    createdAt: '2026-10-23T20:00:00.000Z',
  }),
  story({
    title: 'Seva, Sankalp ane Samarpan Abhiyan Drone Show, Ahmedabad',
    slug: 'seva-sankalp-samarpan-abhiyan-ahmedabad',
    showType: 'Social Events',
    instagramUrl: 'https://www.instagram.com/reel/De03nLSowtc/',
    shortDescription:
      'An evening of service, resolve and dedication. For the Seva, Sankalp ane Samarpan Abhiyan in Ahmedabad, FLYBIT Dynamics lit the sky with a salute to women\'s empowerment, after self-defence training for young women and ration-kit distribution for women in need.',
    content: `<h2>Lighting up the sky for a cause that matters</h2>
<p>The Seva, Sankalp ane Samarpan Abhiyan brought young women together for self-defence training, along with ration-kit distribution for women in need, and an evening celebrating service, women's empowerment and community welfare. The organisers wanted the evening to end with a message the whole crowd would carry home.</p>
<p>When the training ended and the lights dimmed, the drones rose above the ground and turned that message into pictures in the sky.</p>
<h2>What the sky said</h2>
<ul>
<li>An <strong>open book held in two hands</strong>, for education and opportunity.</li>
<li>A <strong>martial-arts kick</strong>, saluting the young women who had just finished their training.</li>
<li>A <strong>lotus</strong> and the <strong>map of India</strong>, a nation that rises with its daughters.</li>
<li>The closing line: <em>when her dreams soar, the nation shines</em>.</li>
</ul>
<p>Our sincere thanks to <strong>Kamleshbhai Patel</strong> for being associated with this meaningful initiative, which put service and social responsibility at the front.</p>
<h2>Drone shows for public campaigns</h2>
<p>For awareness drives, government programmes and community campaigns, a drone show gathers a crowd and makes the message unforgettable, with no fire risk and no smoke. We design each formation around the campaign's theme and handle the permissions.</p>
<p>See our <a href="/drone-show-for-government">drone shows for government and public events</a>.</p>
${contact('campaign or community drone show')}
${tags(['SevaSankalpSamarpan', 'WomenEmpowerment', 'NariShakti', 'DroneShow', 'Ahmedabad', 'SelfDefence', 'FlybitDynamics', 'DroneLightShow', 'Gujarat', 'Seva'])}`,
    videoDuration: 'PT1M24S',
    metaTitle: 'Seva Sankalp Samarpan Abhiyan Drone Show, Ahmedabad | FLYBIT',
    metaDescription:
      'A drone light show saluting women\'s empowerment at the Seva, Sankalp ane Samarpan Abhiyan, Ahmedabad, by FLYBIT Dynamics. Shows for public campaigns.',
    seoKeywords: ['women empowerment drone show', 'seva sankalp samarpan abhiyan', 'campaign drone show', 'government drone show ahmedabad', 'social awareness drone show'],
    tags: ['Social Events', 'Campaign', 'Ahmedabad'],
    createdAt: '2026-10-22T20:00:00.000Z',
  }),
  story({
    title: 'Bhadarvi Poonam Drone Show in Khedbrahma',
    slug: 'khedbrahma-bhadarvi-poonam',
    showType: 'Spiritual',
    instagramUrl: 'https://www.instagram.com/reel/DezCGoJoAw-/',
    shortDescription:
      'When devotion meets innovation, the sky becomes a celebration. On Bhadarvi Poonam in Khedbrahma, FLYBIT Dynamics wrote "Jai Ambe" across the night sky for thousands of devotees of Maa Ambe.',
    content: `<h2>A night to remember in Khedbrahma</h2>
<p>Bhadarvi Poonam is one of the most loved nights of the year for devotees of Maa Ambe. In Khedbrahma the streets fill, the temple shines, and families stay up late together. This year, the celebration rose into the sky.</p>
<p>From above, the town glowed with lights around the temple. Then the drones climbed over it, and the crowd looked up.</p>
<h2>What lit up the sky</h2>
<ul>
<li><strong>Jai Ambe</strong>, written in Gujarati in glowing pink and violet.</li>
<li><strong>Maa</strong> in Devanagari, the simplest word and the one that moved the crowd most.</li>
<li>Sacred symbols of the Goddess, timed to the devotional music.</li>
</ul>
<h2>Bring your festival to the sky</h2>
<p>Poonam fairs, temple anniversaries and yatras draw huge crowds, and a drone show lets everyone see the same moment, wherever they stand. We design the symbols with the temple trust and keep the launch area well away from the devotees.</p>
<p>See our <a href="/drone-show-for-spiritual">drone shows for religious festivals</a>.</p>
${contact('temple or festival drone show')}
${tags(['BhadarviPoonam', 'Khedbrahma', 'JaiAmbe', 'MaaAmbe', 'DroneShow', 'Gujarat', 'FlybitDynamics', 'DroneLightShow', 'Poonam', 'Navratri'])}`,
    videoDuration: 'PT1M23S',
    metaTitle: 'Bhadarvi Poonam Drone Show in Khedbrahma | FLYBIT Dynamics',
    metaDescription:
      '"Jai Ambe" across the sky: watch the Bhadarvi Poonam drone light show in Khedbrahma, Gujarat, by FLYBIT Dynamics. Drone shows for temples and festivals.',
    seoKeywords: ['bhadarvi poonam drone show', 'khedbrahma drone show', 'jai ambe drone show', 'temple drone show gujarat', 'festival drone show'],
    tags: ['Spiritual', 'Festival', 'Khedbrahma'],
    createdAt: '2026-10-22T19:00:00.000Z',
  }),
  story({
    title: 'Dussehra Drone Show in Ajmer for Nagar Nigam Ajmer',
    slug: 'dussehra-ajmer-nagar-nigam',
    showType: 'Government',
    instagramUrl: 'https://www.instagram.com/reel/DewGaZyxbSk/',
    shortDescription:
      'The triumph of good, illuminated in the sky. For Nagar Nigam Ajmer, FLYBIT Dynamics told the story of Shri Ram in light on Dussehra night, before the Ravan Dahan lit up the grounds below.',
    content: `<h2>The triumph of good, written in light</h2>
<p>Dussehra in Ajmer is a citywide celebration, and Nagar Nigam Ajmer wanted this year's to be one the city would talk about. Alongside the traditional Ravan Dahan, they asked FLYBIT Dynamics to bring the story of the day into the sky.</p>
<p>As the giant Ravan effigy stood over the grounds, the drones rose behind it and the story began.</p>
<h2>The story the crowd watched</h2>
<ul>
<li>A <strong>lotus</strong> opening over the city.</li>
<li><strong>Hanuman</strong> in flight, carrying the hope of the story.</li>
<li>Shri Ram's <strong>bow and arrow</strong>, drawn in light.</li>
<li><strong>Jai Shri Ram</strong>, answered by the whole crowd, just before Ravan fell to the flames.</li>
</ul>
<h2>Drone shows for cities and municipal corporations</h2>
<p>Municipal corporations and city councils choose drone shows for festivals, foundation days and public celebrations because one show reaches the whole city safely and leaves no smoke or debris behind. We work with the city's teams on the ground, the timing and the permissions.</p>
<p>See our <a href="/drone-show-for-government">drone shows for government events</a>.</p>
${contact('city festival drone show')}
${tags(['Dussehra', 'Ajmer', 'NagarNigamAjmer', 'RavanDahan', 'JaiShriRam', 'DroneShow', 'Rajasthan', 'FlybitDynamics', 'DroneLightShow', 'Vijayadashami'])}`,
    videoDuration: 'PT1M25S',
    metaTitle: 'Dussehra Drone Show in Ajmer for Nagar Nigam | FLYBIT',
    metaDescription:
      'Shri Ram\'s bow, Hanuman and "Jai Shri Ram" in the sky: the Dussehra drone light show in Ajmer for Nagar Nigam Ajmer by FLYBIT Dynamics.',
    seoKeywords: ['dussehra drone show', 'ajmer drone show', 'nagar nigam ajmer', 'ravan dahan drone show', 'drone show rajasthan', 'government drone show'],
    tags: ['Government', 'Dussehra', 'Ajmer'],
    createdAt: '2026-10-21T20:00:00.000Z',
  }),
  story({
    title: 'Kesariya Navratri Drone Show in Mandvi',
    slug: 'kesariya-navratri-mandvi',
    showType: 'Spiritual',
    instagramUrl: 'https://www.instagram.com/reel/DerCuhQIFn3/',
    shortDescription:
      'A night of divinity, written across the sky. At Kesariya Navratri in Mandvi, FLYBIT Dynamics joined the garba with a drone show for Maa Durga, as thousands danced beneath the lights.',
    content: `<h2>A night of divinity</h2>
<p>Kesariya Navratri in Mandvi is nine nights of colour, music and garba. On one of those nights the dancers looked up mid-step: the sky had joined the celebration.</p>
<p>Above the stage and the circling crowd, FLYBIT drones drew the Goddess in light, timed to the garba beats.</p>
<h2>What the garba crowd saw</h2>
<ul>
<li><strong>Maa</strong> written in light above the ground.</li>
<li>The form of <strong>Maa Durga</strong> and her sacred symbols.</li>
<li>A bright, multicoloured <strong>bird in flight</strong>, the most photographed moment of the night.</li>
<li>A message in Gujarati for the dancers before the drones bowed out.</li>
</ul>
<h2>Make your Navratri unforgettable</h2>
<p>Garba organisers use drone shows as the high point of a Navratri night, a sponsor moment and a reason for people to come back. We fly safely over open ground beside the venue and fit the show between garba rounds.</p>
<p>See our <a href="/drone-show-for-spiritual">festival drone shows</a>, <a href="/drone-show-surat">drone shows in Surat</a> and our guide to a <a href="/blog/navratri-drone-show">Navratri drone show</a>.</p>
${contact('Navratri drone show')}
${tags(['KesariyaNavratri', 'Navratri', 'Mandvi', 'Garba', 'MaaDurga', 'DroneShow', 'Gujarat', 'FlybitDynamics', 'NavratriDroneShow', 'DroneLightShow'])}`,
    videoDuration: 'PT1M9S',
    metaTitle: 'Kesariya Navratri Drone Show in Mandvi | FLYBIT Dynamics',
    metaDescription:
      'Maa Durga in the sky above the garba: watch the Kesariya Navratri drone light show in Mandvi by FLYBIT Dynamics. Plan your Navratri drone show.',
    seoKeywords: ['navratri drone show', 'kesariya navratri', 'mandvi drone show', 'garba drone show', 'drone show surat', 'durga drone show'],
    tags: ['Spiritual', 'Navratri', 'Mandvi'],
    createdAt: '2026-10-19T20:00:00.000Z',
  }),
  story({
    title: 'Raas Navratri Drone Show, Ahmedabad',
    slug: 'raas-garba-navratri',
    showType: 'Sports & Entertainment',
    instagramUrl: 'https://www.instagram.com/reel/Del-sakRYrR/',
    shortDescription:
      'Navratri, but make it sky-high. For Raas in Ahmedabad, FLYBIT Dynamics drew the Raas logo itself across the night sky, with garba below and a sky full of wonder above, turning Gujarati culture into a spectacle over the city.',
    content: `<h2>When tradition meets the future</h2>
<p>Raas is where Navratri gets loud: dhol, chaniya choli, friends dancing until late. For this night, the organisers wanted a moment that would stop the dancing for just a minute, and then make it louder.</p>
<p>The whole show was themed on Raas. From the venue's lawns in Ahmedabad, the crowd watched the drones climb over the city lights and draw the event's own logo in the sky, then fill it with Navratri.</p>
<h2>The show above the garba</h2>
<ul>
<li>The <strong>Raas logo</strong>, drawn in light above the city, the theme of the night.</li>
<li>A Navratri greeting in Gujarati across the sky.</li>
<li>A glowing <strong>diya</strong> and festive symbols over the skyline.</li>
<li>Crowds of dancers lifting their phones, a moment shared thousands of times that night.</li>
</ul>
<h2>Drone shows for garba and live events</h2>
<p>For ticketed garba nights, concerts and festivals, a drone show is the moment people film and post, which brings more people next year. Like Raas, you can have your own event logo, brand or sponsors drawn in the sky. We fit the show into your event schedule.</p>
<p>See more <a href="/drone-show-ahmedabad">drone shows in Ahmedabad</a>.</p>
<p>See our <a href="/drone-show-for-sports-entertainment">drone shows for entertainment events</a> and our guide to a <a href="/blog/navratri-drone-show">Navratri drone show</a>.</p>
${contact('garba or event drone show')}
${tags(['Raas', 'RaasGarba', 'Navratri', 'GarbaAhmedabad', 'DroneShow', 'Ahmedabad', 'FlybitDynamics', 'NavratriDroneShow', 'DroneLightShow', 'Dandiya'])}`,
    videoDuration: 'PT37S',
    metaTitle: 'Raas Navratri Drone Show, Ahmedabad | FLYBIT Dynamics',
    metaDescription:
      'The Raas logo drawn in the sky above the garba: watch the Raas Navratri drone light show in Ahmedabad by FLYBIT Dynamics. Shows for garba nights and events.',
    seoKeywords: ['raas navratri drone show', 'garba drone show ahmedabad', 'navratri drone show', 'raas garba', 'logo drone show', 'event drone show gujarat'],
    tags: ['Sports & Entertainment', 'Navratri', 'Ahmedabad'],
    createdAt: '2026-10-17T20:00:00.000Z',
  }),
  story({
    title: 'Ganesh Aagman Drone Show for Golwal Ka Dada, Vyara',
    slug: 'golwal-ka-dada-ganesh-aagman-vyara',
    showType: 'Spiritual',
    instagramUrl: 'https://www.instagram.com/reel/DdbMoOcoo2Y/',
    shortDescription:
      'When devotion takes over the streets, the sky joins the celebration. For the Ganesh Aagman of Golwal Ka Dada in Vyara, FLYBIT Dynamics choreographed the sky above a sea of devotees welcoming Bappa home.',
    content: `<h2>A sky choreographed for Bappa</h2>
<p>The Ganesh Aagman of Golwal Ka Dada is one of the biggest nights in Vyara. Thousands fill the streets with music, colour and gulal to welcome Ganpati Bappa. This year, the welcome reached the sky.</p>
<p>As the procession moved through the crowd, FLYBIT drones rose above it and turned the night into a moving picture of devotion.</p>
<h2>What lit up Vyara</h2>
<ul>
<li>A colourful <strong>Ganesh</strong> formation over the procession.</li>
<li>Bappa's companion, the <strong>mouse</strong>, and festive symbols.</li>
<li>A thank-you to <strong>Tapi Police</strong> written in light, for keeping the celebration safe.</li>
<li><strong>Bal Krishna</strong> and devotional messages timed to the music.</li>
</ul>
<h2>Make your Ganesh Utsav bigger</h2>
<p>For Ganesh mandals, an aagman or visarjan with a drone show becomes the talk of the town, and the reel travels far beyond it. We plan the flight around the procession route and arrange the permissions with local authorities.</p>
<p>See our <a href="/drone-show-for-spiritual">drone shows for festivals</a>.</p>
${contact('Ganesh Utsav drone show')}
${tags(['GaneshAagman', 'GolwalKaDada', 'Vyara', 'GaneshChaturthi', 'GanpatiBappaMorya', 'DroneShow', 'Tapi', 'FlybitDynamics', 'GaneshUtsav', 'DroneLightShow'])}`,
    videoDuration: 'PT1M16S',
    metaTitle: 'Ganesh Aagman Drone Show, Golwal Ka Dada, Vyara | FLYBIT',
    metaDescription:
      'Watch the Ganesh Aagman drone light show for Golwal Ka Dada in Vyara: Ganesh, the procession and the sky by FLYBIT Dynamics. Plan your Ganesh Utsav show.',
    seoKeywords: ['ganesh aagman drone show', 'golwal ka dada', 'vyara drone show', 'ganesh chaturthi drone show', 'ganpati drone show gujarat'],
    tags: ['Spiritual', 'Ganesh Utsav', 'Vyara'],
    createdAt: '2026-09-18T20:00:00.000Z',
  }),
  story({
    title: 'Ganesh Utsav Drone Show for Fata Talav Yuvak Mandal, Bharuch',
    slug: 'fata-talav-yuvak-mandal-bharuch',
    showType: 'Spiritual',
    instagramUrl: 'https://www.instagram.com/reel/DdY45VpJbIu/',
    shortDescription:
      'Where tradition meets technology, the sky becomes the canvas. For Fata Talav Yuvak Mandal in Bharuch, FLYBIT Dynamics lit the sky above Bappa\'s procession as the crowd raised its lights in reply.',
    content: `<h2>A moment designed to be remembered</h2>
<p>Fata Talav Yuvak Mandal's Ganesh celebration fills Bharuch with devotees every year. The mandal wanted this year's to rise above the ordinary, so they brought FLYBIT Dynamics to light the sky above Bappa.</p>
<p>From above, the idol shone in the middle of a sea of people. Then the drones rose, and thousands of phone lights rose with them.</p>
<h2>What the night held</h2>
<ul>
<li>Formations for <strong>Ganpati Bappa</strong> drawn above the procession.</li>
<li>Devotional messages timed to the music and the crowd's chants.</li>
<li>A crowd lit by sparklers and phones, answering the sky.</li>
</ul>
<h2>For every mandal with a big dream</h2>
<p>Ganesh mandals across Gujarat now book drone shows for the aagman and the visarjan. We size the show to your budget and your ground, and our crew handles everything on the night.</p>
<p>See our <a href="/drone-show-for-spiritual">drone shows for festivals</a>.</p>
${contact('Ganesh Utsav drone show')}
${tags(['FataTalavYuvakMandal', 'Bharuch', 'GaneshUtsav', 'GanpatiBappaMorya', 'GaneshChaturthi', 'DroneShow', 'Gujarat', 'FlybitDynamics', 'DroneLightShow', 'Bappa'])}`,
    videoDuration: 'PT1M8S',
    metaTitle: 'Ganesh Utsav Drone Show, Fata Talav, Bharuch | FLYBIT',
    metaDescription:
      'The Ganesh Utsav drone light show for Fata Talav Yuvak Mandal, Bharuch, by FLYBIT Dynamics. Drone shows for Ganesh mandals across Gujarat.',
    seoKeywords: ['bharuch drone show', 'fata talav yuvak mandal', 'ganesh utsav drone show', 'ganpati drone show', 'mandal drone show gujarat'],
    tags: ['Spiritual', 'Ganesh Utsav', 'Bharuch'],
    createdAt: '2026-09-17T20:00:00.000Z',
  }),
  story({
    title: 'Ganesh Aagaman Drone Show in Bharuch',
    slug: 'ganesh-aagaman-bharuch',
    showType: 'Spiritual',
    instagramUrl: 'https://www.instagram.com/reel/DcniH0WxZYc/',
    shortDescription:
      'Devotion, energy and a spectacular welcome above the city. FLYBIT Dynamics brought Ganesh Aagaman in Bharuch to the skies, with Bappa and his mouse drawn in light over the celebration.',
    content: `<h2>Welcoming Bappa from the sky</h2>
<p>Every Ganesh Aagaman is a homecoming. In Bharuch this year, the welcome began on the ground with music and a packed stage, and then rose into the night sky above the city.</p>
<p>From our control desk, the crew launched the drones and the celebration took flight.</p>
<h2>What Bharuch saw</h2>
<ul>
<li>Greetings in Gujarati written across the sky.</li>
<li>Bappa's <strong>mouse</strong> and the outline of <strong>Ganesh</strong>, drawn in light.</li>
<li>A finale over a stage dressed in the tricolour.</li>
</ul>
<h2>Plan your aagman or visarjan show</h2>
<p>A drone show turns a mandal's celebration into a citywide moment. Tell us your date and ground, and we will design the formations with you and take care of the permissions.</p>
<p>See our <a href="/drone-show-for-spiritual">drone shows for festivals</a>.</p>
${contact('Ganesh Aagaman drone show')}
${tags(['GaneshAagaman', 'Bharuch', 'GaneshChaturthi', 'GanpatiBappaMorya', 'DroneShow', 'Gujarat', 'FlybitDynamics', 'GaneshUtsav', 'DroneLightShow', 'Bappa'])}`,
    videoDuration: 'PT1M12S',
    metaTitle: 'Ganesh Aagaman Drone Show in Bharuch | FLYBIT Dynamics',
    metaDescription:
      'Ganesh and his mouse in the sky over Bharuch: watch the Ganesh Aagaman drone light show by FLYBIT Dynamics. Plan your aagman or visarjan show.',
    seoKeywords: ['ganesh aagaman drone show', 'bharuch drone show', 'ganesh chaturthi drone show', 'ganpati aagman', 'drone show gujarat'],
    tags: ['Spiritual', 'Ganesh Utsav', 'Bharuch'],
    createdAt: '2026-08-29T20:00:00.000Z',
  }),
  story({
    title: 'Namotsav Drone Shows Across Five Cities of Gujarat',
    slug: 'namotsav-gujarat',
    showType: 'Government',
    videoUrl: '/stories-web/namotsav.mp4',
    instagramUrl: 'https://www.instagram.com/reel/DVs2gC7gMh3/',
    shortDescription:
      'The skies of Gujarat lit up like never before. For Namotsav, celebrating the life journey of Prime Minister Narendra Modi, FLYBIT Dynamics flew drone shows in Mehsana, Bhuj, Gandhinagar, Rajkot and Ahmedabad.',
    content: `<h2>One celebration, five skies</h2>
<p>Namotsav celebrated the inspiring life journey of Prime Minister Narendra Modi, and its organisers wanted every corner of Gujarat to share in it. FLYBIT Dynamics took the show on the road, to <strong>Mehsana, Bhuj, Gandhinagar, Rajkot and Ahmedabad</strong>.</p>
<p>It began in Mehsana, our first-ever show, where the city saw a drone light show for the very first time. Packed grounds, families on their feet, and a sky that told a story.</p>
<h2>What the crowds saw</h2>
<ul>
<li>Messages in Gujarati and Hindi written across the sky.</li>
<li>Scenes from a life journey, drawn in light and timed to the music.</li>
<li>A finale above the stage, with the crowd lit up below.</li>
</ul>
<h2>Drone shows for state and national programmes</h2>
<p>For state celebrations, national days and public programmes, we can repeat a show across several cities on a tight schedule. Our team plans the logistics, the permissions and the crew for each venue.</p>
<p>See our <a href="/drone-show-for-government">drone shows for government events</a>.</p>
${contact('government drone show')}
${tags(['Namotsav', 'Gujarat', 'Mehsana', 'Bhuj', 'Gandhinagar', 'Rajkot', 'Ahmedabad', 'DroneShow', 'FlybitDynamics', 'DroneLightShow'])}`,
    videoDuration: 'PT1M47S',
    metaTitle: 'Namotsav Drone Shows in 5 Gujarat Cities | FLYBIT Dynamics',
    metaDescription:
      'Namotsav drone light shows in Mehsana, Bhuj, Gandhinagar, Rajkot and Ahmedabad by FLYBIT Dynamics. Drone shows for state and government programmes.',
    seoKeywords: ['namotsav drone show', 'government drone show gujarat', 'mehsana drone show', 'rajkot drone show', 'bhuj drone show', 'gandhinagar drone show'],
    tags: ['Government', 'Namotsav', 'Gujarat'],
    createdAt: '2025-09-12T20:00:00.000Z',
  }),
];
