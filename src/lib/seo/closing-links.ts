/**
 * One closing sentence for older posts and stories whose own text links to none of our show pages.
 * Written as [link text](/path). Nothing is added when the text already links to a show page,
 * so a story or post that gets its own links later does not end up with two sets.
 */
const BLOG_CLOSING: Record<string, string> = {
  'how-many-drones-needed-for-drone-light-show':
    'Planning a date already? See our [drone show pricing](/pricing), or look at ideas for [weddings](/drone-show-for-wedding) and [corporate events](/drone-show-for-corporate).',
  'drone-light-shows-for-brand-promotion-and-product-launches':
    'See what we do for [product launches](/drone-show-for-product-launch) and [corporate events](/drone-show-for-corporate), and check our [drone show pricing](/pricing).',
  'drone-light-shows-for-indian-weddings':
    'See our [wedding drone shows](/drone-show-for-wedding) and [proposal drone shows](/drone-show-for-proposing), or check our [drone show pricing](/pricing).',
  'why-drone-light-shows-are-the-future-of-event-entertainment':
    'See our [drone light shows across India](/drone-light-show-in-india), with ideas for [weddings](/drone-show-for-wedding) and [corporate events](/drone-show-for-corporate).',
  'the-future-of-event-entertainment-is-drone-light-shows':
    'Planning an event? See our [corporate drone shows](/drone-show-for-corporate), [festival drone shows](/drone-show-for-spiritual) and [pricing](/pricing).',
  'fireworks-vs-drone-shows-which-is-the-future-of-event-entertainment':
    'Comparing the two for your own event? See our [drone show pricing](/pricing), or ideas for [weddings](/drone-show-for-wedding) and [festivals](/drone-show-for-spiritual).',
  'introducing-flybit-dynamics-redefining-aerial-entertainment-in-india':
    'See where we fly on our [drone light shows in India](/drone-light-show-in-india) page, or start with [drone shows in Ahmedabad](/drone-show-ahmedabad), our home city.',
  'imagine-your-brand-logo-floating-in-the-sky':
    'Want to see your logo in lights? Look at our [corporate drone shows](/drone-show-for-corporate) and [product launch drone shows](/drone-show-for-product-launch).',
  'drone-light-shows-are-the-most-sustainable-alternative-to-fireworks':
    'Planning a celebration without fireworks? See our [festival drone shows](/drone-show-for-spiritual) and [wedding drone shows](/drone-show-for-wedding).',
  'technology-meets-storytelling-in-the-sky':
    'Have a story to tell? See our [wedding drone shows](/drone-show-for-wedding), [festival drone shows](/drone-show-for-spiritual) and [the technology behind them](/technology).',
  'how-150-drones-can-transform-an-event':
    'To plan a show of this size, see our [drone show pricing](/pricing), or ideas for [corporate events](/drone-show-for-corporate) and [weddings](/drone-show-for-wedding).',
  'the-sky-is-becoming-the-biggest-digital-screen':
    'Put your message in the sky: see our [product launch drone shows](/drone-show-for-product-launch) and [government event drone shows](/drone-show-for-government).',
  'india-is-entering-the-era-of-aerial-entertainment':
    'See our [drone light shows across India](/drone-light-show-in-india), including [festivals](/drone-show-for-spiritual) and [government events](/drone-show-for-government).',
  'how-drone-shows-are-programmed':
    'New to drone shows? Read [what a drone light show is](/what-is-a-drone-light-show), see [our technology](/technology), or check [pricing](/pricing).',
  'testing-drone-formations-before-a-show':
    'See [the technology we fly with](/technology), or plan your own [corporate](/drone-show-for-corporate) or [wedding drone show](/drone-show-for-wedding).',
  'what-happens-behind-the-scenes-of-a-drone-show':
    'Ready to plan one? See our [drone show pricing](/pricing), or ideas for [social events](/drone-show-for-social-events) and [weddings](/drone-show-for-wedding).',
  'drone-calibration-before-flight':
    'See [the technology behind our shows](/technology), or read [what a drone light show is](/what-is-a-drone-light-show).',
  'inside-the-technology-powering-drone-light-shows':
    'Read more about [our drone show technology](/technology), or see how it is used for [corporate events](/drone-show-for-corporate) and [sports events](/drone-show-for-sports-entertainment).',
  'drone-swarm-synchronization-explained':
    'See [our drone show technology](/technology), or watch it at work in our [festival drone shows](/drone-show-for-spiritual).',
  'how-we-design-aerial-animations':
    'Have a design in mind? See ideas for [weddings](/drone-show-for-wedding) and [product launches](/drone-show-for-product-launch), or check [pricing](/pricing).',
  'drone-show-rehearsal-process':
    'Planning an event? See our [government event drone shows](/drone-show-for-government), [corporate drone shows](/drone-show-for-corporate) and [pricing](/pricing).',
  'every-drone-has-a-role-in-the-sky':
    'Wondering how many drones your event needs? See our [drone show pricing](/pricing), or ideas for [social events](/drone-show-for-social-events).',
  'building-precision-in-drone-formations':
    'See [the technology behind our formations](/technology), or how we use them for [sports events](/drone-show-for-sports-entertainment) and [brand launches](/drone-show-for-product-launch).',
  'how-brands-can-use-drone-shows-for-product-launches':
    'See our [product launch drone shows](/drone-show-for-product-launch) and [corporate drone shows](/drone-show-for-corporate), or check [pricing](/pricing).',
};

const STORY_CLOSING: Record<string, string> = {
  'satdham-vidyamandir-inauguration-ahmedabad':
    'Planning an inauguration? See our [drone shows for social events](/drone-show-for-social-events) and [drone shows in Ahmedabad](/drone-show-ahmedabad).',
  'govindpurs-recognition-as-ahmedabads-25th-ward':
    'Planning a community celebration? See our [drone shows for social events](/drone-show-for-social-events) and [drone shows in Ahmedabad](/drone-show-ahmedabad).',
  'science-city-drones-show':
    'Planning a public event? See our [drone shows for government events](/drone-show-for-government) and [drone shows in Ahmedabad](/drone-show-ahmedabad).',
  'sciknow-fest':
    'Planning a fest or a school event? See our [drone shows for social events](/drone-show-for-social-events).',
  'ram-navmi':
    'Planning a festival? See our [drone shows for religious festivals](/drone-show-for-spiritual).',
  'prateek-jenny-wedding':
    'Planning your own wedding? See our [wedding drone shows](/drone-show-for-wedding).',
  'khodiyar-ma-temple-kkv':
    'Planning a temple celebration? See our [drone shows for religious festivals](/drone-show-for-spiritual).',
  'wedding':
    'Planning your own wedding? See our [wedding drone shows](/drone-show-for-wedding).',
  'hanuman-jayanti':
    'Planning a festival? See our [drone shows for religious festivals](/drone-show-for-spiritual).',
  'dgp-cup-2026':
    'Planning a tournament or an official event? See our [sports drone shows](/drone-show-for-sports-entertainment) and [drone shows for government events](/drone-show-for-government).',
};

const SHOW_LINK = /href="(?:https:\/\/www\.flybitdynamics\.com)?\/drone-(?:light-)?show-/;

function closingHtml(sentence: string | undefined, content: string): string {
  if (!sentence || SHOW_LINK.test(content)) return '';
  return `<p>${sentence.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')}</p>`;
}

export const blogClosingHtml = (slug: string, content: string) => closingHtml(BLOG_CLOSING[slug], content);
export const storyClosingHtml = (slug: string, content: string) => closingHtml(STORY_CLOSING[slug], content);
