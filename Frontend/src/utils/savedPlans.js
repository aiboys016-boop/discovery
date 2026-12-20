const KEY = 'discovery:saved-plans:v1';
export function readPlans(storage) {
  try {
    const value = JSON.parse(storage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value.filter(p => p && typeof p.name === 'string' && typeof p.date === 'string' && typeof p.path === 'string' && p.path.startsWith('/') && !p.path.startsWith('//')) : [];
  } catch { return []; }
}
export function savePlan(storage, plan) {
  if (!plan || typeof plan.name !== 'string' || !plan.name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(plan.date) || typeof plan.path !== 'string' || !plan.path.startsWith('/') || plan.path.startsWith('//')) throw new Error('Choose a valid date and place.');
  const parsedDate = new Date(`${plan.date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== plan.date) throw new Error('Choose a valid date.');
  const plans = readPlans(storage).filter(p => !(p.path === plan.path && p.date === plan.date));
  const updated = [...plans, { name: plan.name.trim(), date: plan.date, path: plan.path }].sort((a, b) => a.date.localeCompare(b.date));
  storage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
export function removePlan(storage, plan) {
  const updated = readPlans(storage).filter(p => !(p.path === plan.path && p.date === plan.date));
  storage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
