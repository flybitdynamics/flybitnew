/**
 * The items that follow the current one, same group first, going round the list.
 *
 * Always taking the first few of a group sends every page to the same items and leaves the rest
 * without a single link. Going round gives every post and story links from others.
 */
export function nextInGroup<T extends { slug: string }>(
  items: T[],
  currentSlug: string,
  group: string,
  groupOf: (item: T) => string,
  count: number
): T[] {
  const after = (list: T[]) => {
    const i = list.findIndex((x) => x.slug === currentSlug);
    return [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0))];
  };
  const inGroup = (x: T) => x.slug === currentSlug || (groupOf(x) || '').toLowerCase() === (group || '').toLowerCase();
  const same = after(items.filter(inGroup)).slice(0, count);
  const rest = after(items).filter((x) => !inGroup(x));
  return [...same, ...rest].slice(0, count);
}
