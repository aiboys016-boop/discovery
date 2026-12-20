# Local traffic and failure test — no API or staging required

## What was tested
A test-only Node server bound to `127.0.0.1` served the actual built frontend HTML, JavaScript and CSS, plus synthetic in-memory destination API responses. It did not proxy or contact any outside service. A local client started simulated HTTP journeys at controlled rates; each journey requested six resources. Each synthetic API response had an artificial 25 ms delay. This tests the local mock and static asset delivery only: it does **not** execute the application JavaScript in a browser, exercise the real backend or database, validate authentication/booking, or measure a deployed site.

## Observed results
| Stage | Scheduled arrivals | Journeys completed | HTTP requests | Unexpected HTTP failures | Journey p95 |
|---|---:|---:|---:|---:|---:|
| Baseline | 2/second for 3 seconds | 6/6 | 36 | 0 | 86 ms |
| Example peak | 12/second for 5 seconds | 60/60 | 360 | 0 | 82 ms |
| Short burst | 100/second for 5 seconds | 500/500 | 3,000 | 0 | 80 ms |
| Injected failure | 25/second for 4 seconds | 100/100 | 600 | 0 unexpected; 10 intentional 503 responses | 81 ms |

Across the four stages: **666 synthetic journeys, 3,996 local HTTP requests**, 10 intentionally injected 503s, and zero other HTTP failures. Peak in-flight journeys in the 100-arrivals/second stage was 9 because the mock responds very quickly. Small samples and shared-machine timing make the percentiles illustrative, not service-level guarantees. Completion of a journey in the failure stage does not mean its deliberately failing response succeeded.

## Browser failure checks
Separately, isolated Chromium tests with all API responses mocked and external network blocked passed these four cases:
1. Experiences receives a 429, shows Retry, and renders results after a successful retry.
2. Destination receives a 403 and does not continue showing the saved fallback.
3. Slow Experiences response shows a slow notice and then renders data.
4. Checkout shows its unavailable message rather than claiming a reservation.

Earlier local audit coverage also included 124 route/role initial-render checks, 12 mocked interaction scenarios, 22 frontend unit tests and seven backend tests. Those results are recorded in `SITEWIDE_REAL_USER_AUDIT.md`. The separate 100,000 repeated in-process filter operations from that audit were not users or concurrent requests.

## What this does and does not prove
- It proves the test-only local mock responded during these short, limited runs, and the specified mocked failure states behaved as described.
- It does **not** prove the site supports 100,000 daily users or 100,000 simultaneous users. Real-world traffic shape, slow mobile networks, caching, real API/database behavior, third-party providers, identity, sustained load, infrastructure costs and concurrent writes were not tested.
- No real accounts, data writes, payments, live emergency services, production traffic, deployment or GitHub push were used.
- For a meaningful 100,000-daily-user readiness test, a production-like isolated environment and realistic workload/monitoring are still required. That is an engineering dependency, not something the local mock can manufacture. A daily-user count alone does not determine peak requests per second or concurrent sessions.

## Reproduce locally
From `Frontend`, run `npm run build`, then `python3 audit/local_mock_traffic.py` and `python3 audit/local_fault_cases.py`. Scripts bind to or call loopback only; the Node mock does not forward requests. Results are saved in `audit/local-mock-traffic-results.json` and `audit/local-fault-results.json`.
