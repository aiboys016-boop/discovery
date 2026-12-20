// Reload at most once in a short window; a persistent network/deployment error
// must fall through to the error boundary rather than causing a reload loop.
export function shouldReloadChunk(storage, now = Date.now()) {
  const key = 'discovery:last-chunk-reload';
  try {
    const last = Number(storage.getItem(key) || 0);
    if (last > 0 && now - last < 60_000) return false;
    storage.setItem(key, String(now));
    return true;
  } catch {
    // Without session storage, a reload could loop forever.
    return false;
  }
}
