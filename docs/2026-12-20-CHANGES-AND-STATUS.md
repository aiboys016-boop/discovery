# Discovery Uttarakhand — Changes, Image Audit & Product Roadmap (20 Dec 2026)

> **Branch:** `yonex` (Local workspace: `C:\Users\Deepanshu\Desktop\discover`, uncommitted & not pushed yet)
> **Status:** P0 Fixes + P1 Cleanup + Option 2 + Option 3 (Google Reviews & Pahadi Culture Showcase) Completed & Verified

---

## 1. Image Hosting & Database Audit (Cloudinary vs MongoDB URLs)

### Where Images Are Hosted & Cost Status
1. **Cloudinary (`backend/config/cloudinary.js`):**
   - Configured (`CLOUDINARY_CLOUD_NAME=drb6...` in `backend/.env`) on Cloudinary's **free tier** for **runtime user/partner uploads** only (`uploadRoutes.js`, `partnerRoutes.js`, `partnerListingController.js`, `partnerComplianceController.js`).
   - **0** seeded catalog records currently point to Cloudinary (`cloudinary: 0` across seeded collections).
2. **MongoDB Atlas Catalog Records (Audited Directly on 20 Dec 2026):**
   | Collection | Total Docs | Unsplash | Wikimedia (`upload`) | Broken `thumb.wikimedia.org` | Local Path (`/assets/...`) | Empty / SVG | Other HTTP |
   |---|---:|---:|---:|---:|---:|---:|---:|
   | `Destination` | 131 | 26 | 212 | **1,211** | **1** | 0 | 0 |
   | `Stay` | 116 | 153 | 79 | **221** | 0 | 0 | 0 |
   | `Rental` | 11 | 5 | 20 | **80** | 0 | 0 | 0 |
   | `Activity` | 32 | 9 | 39 | **109** | 0 | 0 | 0 |
   | `Spiritual` | 56 | 0 | 40 | **304** | 0 | 0 | 0 |
   | `Culture` | 30 | 0 | 33 | **127** | 0 | 0 | 0 |
   | `Guide` | 190 | 0 | 0 | 0 | 0 | 0 | 190 |
   | `PartnerListing` | 10 | 14 | 0 | 0 | 0 | 3 | 1 |
3. **Why Images Still Work in Frontend & What Was Fixed:**
   - **Runtime Normalization (`Frontend/src/utils/onlineAssets.js`):** Rewrites the **2,052** `https://thumb.wikimedia.org/` URLs returned by the DB into `https://upload.wikimedia.org/` and replaces missing local `/assets/*.jpg` / fake green SVGs with verified online CDN photos (`images.unsplash.com`, `images.pexels.com`, `upload.wikimedia.org`).
   - **CDN Verification (20 Dec 2026):** All **34 / 34** curated fallback URLs in `ONLINE_PHOTOS` (`Frontend/src/utils/onlineAssets.js`) returned **HTTP 200** (`rate429=0`, `broken=0`).
   - **Remaining Risk Found in DB Audit:** On a 25-URL raw DB sample, **2 Wikimedia URLs** returned **`HTTP 429`** (Wikimedia rate-limiting under burst requests), and raw DB rows still store `thumb.wikimedia.org` strings. `Frontend/src/pages/Map.jsx` and `Frontend/src/components/profile/profileHelpers.jsx` also had 2 residual `/assets/kmvn-stay.svg` fallback strings, which were patched today to use `resolveOnlineAssetUrl` / `getOnlineFallbackPhoto`. `backend/services/googlePlacesService.js` (`VERIFIED_POIS`) was also updated to remove `thumb.wikimedia.org`.

---

## 2. Problems Identified & Fixes Implemented

### Phase A — Core Platform & Media Stability (Earlier on `yonex`)
| Problem Found | Fix Implemented | Primary Files Changed |
|---|---|---|
| **Map `API KEY REQUIRED` Carto Watermarks** | Switched tile providers to OpenStreetMap Standard & Esri Dark Gray (no API key watermark) | `Frontend/src/components/DestinationMap.jsx`, `LiveTrackingPage.jsx`, `Frontend/src/utils/mapConfig.js`, `mapConstants.js` |
| **199 Fake Green SVGs / Heavy Local Assets** | Replaced fake green `#14452F` SVGs & dead `/assets/*` paths with online HD URLs (`Frontend/public` reduced to `0.71 MB`) | `Frontend/src/utils/onlineAssets.js`, `imageHelpers.js`, `images.js`, `getStayImage.js`, `destinationApi.js`, `stayApi.js`, `rentalApi.js`, `placesApi.js`, `DestinationCard.jsx`, `InteractiveStayCard.jsx`, `HeroSection.jsx`, `heroSectionData.js`, `Activities.jsx`, `Culture.jsx`, `Spiritual.jsx`, `RentalDetailModal.jsx`, `verifiedReviewData.js`, `ProtectedRoute.jsx`, `backend/services/photoService.js` |
| **Admin Booking & Partner Panel Bugs** | Fixed Admin manual booking modal & partner/booking actions | `backend/controllers/adminController.js`, `bookingController.js`, `backend/routes/adminRoutes.js`, `Frontend/src/api/adminApi.js`, `AddBookingModal.jsx`, `AdminBookings.jsx`, `AdminPartners.jsx` |
| **AI Voice Call / Slow Destination UI / Reviews** | Cleaned Copilot chat flow, destination gallery & nearby cards, and review rendering | `backend/ai/workflows/agentRouter.js`, `conversationMemory.js`, `stayController.js`, `DestinationGallery.jsx`, `DestinationNearbyCards.jsx`, `GooglePlacesRadarWidget.jsx`, `ReviewSection.jsx`, `CopilotPage.jsx`, `ChatWindow.jsx`, `DetailPage.jsx`, `DestinationDetails.jsx` |

### Phase B — P1 Workspace & Bloat Cleanup (20 Dec 2026)
| Bloat Identified | Cleanup Executed |
|---|---|
| **`.kilo/worktrees/` consuming `624.34 MB` (`19,138` files)** | Verified 0 unique commits vs `yonex`, unlocked `stump-thistle`, removed all 5 worktrees (`git worktree remove` + `prune`) |
| **Archived / Duplicate Docs (`110` files, `1.3 MB`)** | Deleted `docs/archive/` & `backend/archive/` (`6` files); updated `docs/README.md` to index active docs |
| **One-off Obsolete Scripts (`54` backend, `7` frontend, `6` root)** | Removed `Frontend/scripts/`, root `scripts/`, and `41` obsolete `backend/scripts/` files while keeping active CI, `seed.js`, `seed_login_users.js`, `test_omniroute_provider.js`, and `test_phase1`–`test_phase9` |
| **Unused Experimental UI Routes** | Removed `InnovationShowcasePage.jsx`, `ProductAuditPage.jsx`, `components/audit/productAuditData.js`, and `/innovations`, `/features`, `/audit`, `/system-health` routes from `Frontend/src/App.jsx` |
| **Dummy 31-byte Upload File** | Deleted `backend/uploads/image-1789409046941-411069175.jpg` |

### Phase C — Option 2: Rentals-First, Partner Priority & Zero-Scroll Brief (20 Dec 2026)
1. **Direct Rentals Landing (`Frontend/src/App.jsx`, `Navbar.jsx`, `Rentals.jsx`):**
   - `/` opens directly on `Rentals` (`Self-Drive Bikes, Scooters & Cars` + `Intercity Taxi & Max`); `/explore` serves `Home` (`ExploreSection`); `/destinations` redirects to `/explore`.
   - Placed `Rentals` first in navbar, fixed `Explore` click navigation from `/`, and added an `"Explore Treks & Pahadi Stays →"` CTA inside `Rentals.jsx`.
2. **Pahadi Huts, Fixed-Price Camps & Cultural Listing Support (`PartnerListing.js`, `ListingFormTab.jsx`):**
   - Added `pricingDetails.isFixedPrice` (`default: true`) to `backend/models/PartnerListing.js`.
   - Added **Pahadi Hut / Village Stay** (`pahadi_hut`), **Mountain Camp / Tent Stay** (`camp`), and **Pahadi Culture & Local Feast** (`pahadi_culture`) categories + **Fixed Price Guarantee** checkbox to `ListingFormTab.jsx`.
3. **Partner-First Priority Ranking Fixed (`marketplaceService.js`, `destinationExploreController.js`, `relatedController.js`, `ExploreSection.jsx`, `DestinationNearbyCards.jsx`):**
   - Fixed the bug in `destinationExploreController.js` where `stays.sort(...)` sorted strictly by `distanceKm` and pushed verified Partner Huts/Camps below seeded stays; now sorts **`isPartnerListing` first**, then `distanceKm`, and exposes `isPartnerListing` & `isFixedPrice`.
   - Prepended `ACTIVE`/`VERIFIED` `PartnerListing` stays in `relatedController.js` (`GET /api/:resource/:slug/related`) and expanded `marketplaceService.getPublicStays` to include `Experience`, `PahadiHut`, `Camp`.
   - Added top **Verified Pahadi Huts, Fixed-Price Camps & Stays** spotlight + **Quick Picks** pills (`Pithoragarh`, `Adi Kailash`, `Munsiyari`, `Chopta`, `Nainital`, `Rishikesh`, `Kedarnath`, `Auli`) + `ITEMS_PER_PAGE = 6` in `ExploreSection.jsx`.
   - Updated `DestinationStaysNearby` cards (`DestinationNearbyCards.jsx`) to distinguish `🏡 Pahadi Partner` + `Fixed Price` badges from `🏡 KMVN / Govt`.
4. **Zero-Scroll Contextual Smart Brief (`destinationExploreController.js`, `SmartSuggestionStrip.jsx`, `DestinationDetails.jsx`):**
   - Added deterministic **`smartBrief` (`tokenCost: 0` — zero AI tokens burned)** in `GET /api/destinations/:slug/explore`:
     - Best visiting/trekking season + high-altitude acclimatization advisory (`> 3000m`)
     - Partner-first `fixedPriceStays`
     - Nearby Geoapify/Google `eateries` (dhabas/cafes/restaurants) with estimated meal pricing (`₹120 – ₹280` tea/Maggi/thali vs `₹250 – ₹550` meal, tagged `ESTIMATED`)
     - Matching `originRentals` + `googleReviews.mapsSearchUrl`
   - Built `Frontend/src/components/destinations/SmartSuggestionStrip.jsx` and mounted it immediately below the Hero on `DestinationDetails.jsx` for zero-scroll planning.

### Phase D — Option 3: Google Reviews & Instagram Pahadi Culture Showcase (20 Dec 2026)
1. **Google Maps & Explorer Reviews Widget (`Frontend/src/components/reviews/GoogleReviewsWidget.jsx`):**
   - Lightweight React 19 component inspired by `featurable/react-google-reviews` & `ShowGoogleReviews.jsx` (MIT).
   - Displays real destination ratings (`ratingVal`, `reviewCount`), verified review cards with pagination, and direct `View on Google Maps` CTA (`mapsReviewUrl`), with zero fake reviews.
2. **Instagram-Style Pahadi Culture & Stories Feed (`Frontend/src/components/culture/InstagramCultureFeed.jsx`):**
   - Lightweight React 19 stories ring + 4-card visual grid + story lightbox modal inspired by `ramonszo/zuck.js` & `OrigenStudio/react-instagram-feed` (MIT).
   - Highlights verified `PartnerListing` Pahadi huts/stays & curated Himalayan heritage on `DestinationDetails.jsx` and `ExploreSection.jsx`.

---

## 3. Product Requirements & Remaining Roadmap (What You Want Built Next)

### What Is Ready Now
- Direct `/` **Rentals Hub** (Self-drive 4–5h / Daily + Intercity Taxi / Max + origin hub selection).
- End-to-end **Partner Self-Listing → Admin 1-Click Verification (`ACTIVE`) → Top Priority Visibility**.
- **Zero-Token (`0` LLM cost)** destination discovery brief (Season + Fixed-Price Stays + Eateries/Pricing + Origin Rentals + Maps link).
- **Google Maps Rating Widget & Instagram-Style Pahadi Culture Feed** integrated on Destination & Explore pages.

### What Is Still Pending (Next Iteration)
1. **DB-Level Cleanup of `2,052` Legacy `thumb.wikimedia.org` Strings + Wikimedia `429` Resilience:**
   - Run a targeted MongoDB migration (when approved) updating `thumb.wikimedia.org` → `upload.wikimedia.org` or Cloudinary/Unsplash so backend API responses are clean even for non-Frontend clients and avoid Wikimedia `HTTP 429` rate limits.
2. **Admin Verification Speed Upgrades:**
   - Add Partner phone / KYC document quick-preview and fixed-price lock indicator directly inside `PartnerVerificationQueue.jsx`.
3. **Live Browser UI Pass & Production Deploy:**
   - Verify rendered pages in Chrome DevTools (`chrome://inspect/#remote-debugging`) and deploy updated **Backend (Render)** + **Frontend (Cloudflare Pages)** so live traffic sees `smartBrief` and Rentals-first `/` UX.
