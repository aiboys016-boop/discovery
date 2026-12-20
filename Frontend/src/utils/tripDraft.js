export function buildTripDraft({ destination, origin, days, travelers, budget }) {
  const cleanDestination = String(destination || '').trim();
  const cleanOrigin = String(origin || '').trim();
  const dayCount = Number(days);
  const travelerCount = Number(travelers);
  const budgetValue = budget === '' || budget == null ? null : Number(budget);
  if (!cleanDestination || !cleanOrigin || !Number.isInteger(dayCount) || dayCount < 1 || dayCount > 14 || !Number.isInteger(travelerCount) || travelerCount < 1 || travelerCount > 20 || (budgetValue !== null && (!Number.isFinite(budgetValue) || budgetValue <= 0))) throw new Error('Please check your trip details.');
  return {
    destination: cleanDestination, origin: cleanOrigin, days: dayCount, travelers: travelerCount, budget: budgetValue,
    outline: Array.from({ length: dayCount }, (_, index) => ({
      day: index + 1,
      title: dayCount === 1 ? 'Plan your day' : index === 0 ? 'Arrival and settling in' : index === dayCount - 1 ? 'Last day and return' : 'Explore at your own pace',
      note: index === 0 ? 'Check current travel routes and arrival arrangements before departure.' : index === dayCount - 1 ? 'Leave time for your return journey; confirm transport in advance.' : 'Choose activities after checking local access, weather and travel times.',
    })),
  };
}
