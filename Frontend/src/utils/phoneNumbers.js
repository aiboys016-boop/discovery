// Split explicitly separated contacts; never join multiple phone numbers into one dial string.
export function phoneNumbers(value) {
  if (typeof value !== 'string') return [];
  const numbers = value.split(/[,;\/\n]+/).map(part => part.trim())
    .filter(part => /^[+\d\s().-]+$/.test(part))
    .map(part => part.replace(/[\s().-]/g, ''))
    .filter(part => /^\+?\d{7,15}$/.test(part));
  return [...new Set(numbers)];
}
