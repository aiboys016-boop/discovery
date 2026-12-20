# Map module implementation plan

## Product goals
- Let travellers search known destination, spiritual, activity, stay and rental listings by name, town, district or region.
- Show only records with valid map coordinates; clearly label approximate locations and incomplete data.
- Keep map and list in sync, allow a user to open details or add a dated place to the device-local trip plan, and never present the map as live routing or road safety guidance.
- Provide usable mobile map/list controls without unmounting the map and avoid automatic or repeated map style resets.

## Implementation
1. Normalize public catalog records, deduplicate rental businesses and use type-prefixed IDs to avoid collisions.
2. Load catalog categories independently and show results progressively; report a partial outage without hiding working categories.
3. Use one MapLibre map instance, one clustered GeoJSON source, stable callbacks, manual layer selection and an accessible list for keyboard navigation. External map tiles require network access.
4. Provide text search, category filters, an empty state and mobile map/list switching. Do not invent coordinates or approximate an unknown listing.
5. Style map and spiritual pages consistently with the editorial homepage; keep the shared responsive navigation clear and usable.
6. Test normalization, searches, partial failures, modal/planner handoff, mobile controls, layer changes and responsive widths. Do not run writes against production data.

## Before large-scale production
This change alone cannot guarantee any traffic volume or zero maintenance. Load and soak tests on an isolated production-like environment are required; measure API latency, error rate, CDN/tile-provider quotas, caching, database indexes, capacity, costs, abuse controls and incident recovery. Use a supported tile service with appropriate terms and capacity, monitor dependency failures and keep security/dependencies updated. Validate private/authenticated flows separately.
