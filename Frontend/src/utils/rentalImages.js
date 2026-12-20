// Wikimedia permits specific thumbnail widths; use 500px cards, not 1920px originals.
// Other providers and original image URLs are left unchanged.
export function rentalCardImage(url) {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !['thumb.wikimedia.org', 'upload.wikimedia.org'].includes(parsed.hostname)) return url;
    if (!parsed.pathname.startsWith('/wikipedia/commons/thumb/')) return url;
    parsed.pathname = parsed.pathname.replace(/\/\d+px-([^/]+)$/, '/500px-$1');
    return parsed.href;
  } catch { return url; }
}
