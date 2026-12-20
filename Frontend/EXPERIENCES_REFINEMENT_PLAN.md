# Experiences and account navigation plan

## Findings
- The current hero promotes unverified adventure claims and uses unrelated stock imagery. Filtering happens on every change but an “Apply Search” button suggests otherwise; active-filter pills are never populated. The seasonal filter searches literal season words, so month-only data is silently excluded. Duration sorting is lexicographic rather than chronological. “Recommended” is merely source order. Descriptions and photos use generic fallback content, and pagination can become unwieldy. Cards do not consistently credit imagery.
- Experiences come from `useActivities` → `/api/activities`, including backend partner listings, and details use the shared `/:category/:slug` page. Add-to-trip saves on this device; it is not a booking. Preserve that behavior and partner IDs.
- `/login` is the main traveler/admin login. `/partner/login` is the same flow initially set to partner. `/admin` requires role admin. On widths 801–1020px the sign-in link is hidden while the mobile menu is also hidden. There are separate rescue and live admin routes outside the usual guard; the rescue UI mixes demo/local data with live language. Backend SOS routes also need independent access-control review, and client guards are not security boundaries.

## Plan
1. Replace the promotional carousel with a concise editorial introduction, real catalog filtering, visible results, useful categories, honest sort, accessible pagination, loading/error/empty/retry states, responsive cards and credits. No synthetic provider or safety claims; no unrelated stock-image fallback.
2. Keep search state and URL query in sync for shareable searches, use typed defensive data normalization and reliable category/region filters. Remove season/duration filters that cannot be applied accurately to present data; provide local save and detail actions.
3. Make sign-in discoverable across breakpoints and explain traveler/partner/admin entry clearly; preserve role checks. Remove unsafe demo rescue claims from admin route, guard admin aliases and identify backend follow-up.
4. Test live-read-only and mocked API data/failure cases, URL/back navigation, filters, pagination, modal, partner identifiers, login route, mobile and keyboard; run unit tests, lint and build. No production writes/deploy.
