# Destination and account refinement plan

1. Improve gallery layout, related experience/stay cards, trip CTA and footer using responsive styles, lazy-loading and source attribution. Do not present questionable images as verified property photos or fabricate availability.
2. Audit traveler, partner and admin entry points against actual API behavior. Remove unsupported product/security claims and prevent misleading authentication success. Preserve the actual password, signup, verification and recovery flows; never use real credentials or production writes in preview tests.
3. Reuse the maintained authentication flow for partner login rather than keeping a separate fake reset handler. Clearly mark Google authentication unavailable until the real provider credential path is implemented and tested.
4. Keep admin routes protected. Treat failed admin metrics as unavailable rather than zero, and test mobile layout with mocked responses only; do not claim live admin/DB tests.
5. Test destination content, links, images, failure and empty states, mobile and desktop dimensions, sign-in form state and role redirects with isolated browser mocks. Record remaining backend/payment/auth verification work.
