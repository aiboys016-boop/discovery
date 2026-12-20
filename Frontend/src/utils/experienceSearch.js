const clean = value => typeof value === 'string' ? value.trim() : '';
export const experienceText = clean;
export function experienceOptions(items, key) {
  return [...new Set(items.map(item => clean(item?.[key])).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}
export function filterExperiences(items, { query = '', region = '', category = '', sort = 'catalog' } = {}) {
  const terms = clean(query).toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const result = items.filter(item => {
    const searchable = [item.name, item.title, item.category, item.city, item.district, item.region, item.shortDescription, item.description, ...(Array.isArray(item.experiences) ? item.experiences : [])].map(clean).join(' ').toLocaleLowerCase();
    const matchesQuery = terms.every(term => searchable.includes(term));
    const matchesRegion = !region || [item.region, item.district, item.city].some(value => clean(value).toLocaleLowerCase() === region.toLocaleLowerCase());
    const matchesCategory = !category || clean(item.category).toLocaleLowerCase() === category.toLocaleLowerCase();
    return matchesQuery && matchesRegion && matchesCategory;
  });
  if (sort === 'name') result.sort((a, b) => clean(a.name || a.title).localeCompare(clean(b.name || b.title)));
  return result;
}
export function experienceImage(item) {
  const photo = item?.coverImage;
  const value = typeof photo === 'string' ? photo : photo?.url;
  try {
    const parsed = new URL(value);
    if (!['https:', 'http:'].includes(parsed.protocol)) return null;
    return { url: parsed.href, attribution: clean(photo?.attribution || photo?.source), license: clean(photo?.license), source: clean(photo?.sourcePage) };
  } catch { return null; }
}
export function safeExternalUrl(value) {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
}
