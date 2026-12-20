// Keep the current identifier contract while supporting older email-only APIs.
export function compatibleLoginPayload(credentials) {
  const identifier = typeof credentials?.identifier === 'string' ? credentials.identifier.trim() : '';
  if (!identifier || !identifier.includes('@') || credentials.email) return credentials;
  return { ...credentials, email: identifier.toLowerCase() };
}
