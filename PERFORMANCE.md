# Performance audit — September 2026

Full audit of the production build, following the measurement protocol
established in [`PERF.md`](./PERF.md). Four changes shipped; two were tried,
measured, and reverted. **No Core Web Vital moved.** The reasons are below.

## Summary

The headline finding is negative and worth stating first: **mobile LCP is
~6.1 s and nothing in this pass moved it.** That number is not a network or
bundle problem — TTFB is 7 ms and the text is in the server-rendered HTML. It
is 1,534 ms of *element render delay*, caused by the hero entrance choreography
waiting on hydration. `PERF.md` reached this conclusion already; this audit
confirms it and adds a measured attempt at the obvious fix, which failed.

What did ship: a per-frame re-render removed, a real SEO bug fixed, five dead
dependencies dropped, and a missing `prefers-reduced-motion` branch added.

## Measurement method

Production build, `next start -p 3111`, Lighthouse mobile
(`--form-factor=mobile --screenEmulation.mobile --throttling-method=simulate`),
median of 3 runs. For the one A/B that mattered, the interleaved protocol from
`PERF.md:38-42` was used: both builds kept side by side and measured
alternately on the same port, 5 cycles, so both absorb the same machine drift.

`PERF.md:33` sets the bar: **any mobile delta smaller than ~200 ms is noise.**
That rule is what rejected the hero change below.

## Before / after

| Route | Perf | LCP | CLS | TBT | Transferred |
|---|---|---|---|---|---|
| `/` before | 56 | 6,096 ms | 0.009 | 819 ms | 0.83 MB |
| `/` after | 60 | 6,070 ms | 0.009 | 664 ms | 0.83 MB |
| `/projects/askar` before | 81 | 4,500 ms | 0 | 180 ms | 0.50 MB |
| `/projects/askar` after | 87 | 3,763 ms | 0 | 131 ms | 0.50 MB |
| `/performancetest` before | 63 | 3,800 ms | 0.002 | 1,440 ms | 0.80 MB |
| `/performancetest` after | 63 | 3,767 ms | 0.002 | 1,323 ms | 0.80 MB |
| `/donut` before | 62 | 3,500 ms | 0.001 | 2,840 ms | 0.74 MB |
| `/donut` after | 62 | 3,440 ms | 0.001 | 2,484 ms | 0.74 MB |

**Read these deltas with suspicion.** The home TBT spread across three runs of
the *same* build was 601–820 ms — an amplitude of 219 ms, wider than every
delta in this table. Only the `/projects/askar` improvement (perf 81→87,
TBT 180→131 ms) is plausibly real, and it is a single run, not a median.
Treat it as indicative, not proven.

## Applied

### `perf(render)` — MagneticButton off React state

`MagneticButton` called `setPosition()` on every `mousemove`, re-rendering its
subtree once per pointer sample. It wraps both hero CTAs, both Lab CTAs and the
navbar. Now uses `useMotionValue` + `useSpring` with the identical spring
(stiffness 150, damping 15, mass 0.1), matching `TiltCard`. Motion goes
straight to the transform; React does not re-render.

Visually identical. Not separately A/B-measured — the win is structural
(N re-renders per second → 0) and does not show up in a cold Lighthouse run,
which never moves the cursor.

### `fix(seo)` — canonical per route, on the apex

Every page declared `canonical = https://www.nguyen-minh.dev`: the home URL,
on the `www` host. Sub-pages pointed search engines at the home page.

Both hosts answer 200 and neither redirects, **so there was no redirect cost
and this is not a performance fix.** It is a correctness fix. `/performancetest`,
`/donut` and `/projects/[slug]` now each declare their own canonical and
`og:url` on the apex, verified against a local production build.

### `chore(deps)` — five unimported dependencies

`depcheck` plus a grep over `app/`, `components/`, `lib/`, `hooks/` and
`scripts/` agree these have zero imports: `@radix-ui/react-dialog`,
`@radix-ui/react-tooltip`, `@react-three/postprocessing`,
`@studio-freight/lenis` (a duplicate of `lenis`, the one actually used) and
`lucide-react`. `npm install` removed 42 packages.

**Zero effect on First Load JS** — none of them reached the client bundle. The
win is install time and `node_modules` size, and it is listed here for
completeness, not as a performance result.

### `a11y(hero)` — prefers-reduced-motion

The hero entrance had no reduced-motion branch; the letter fall, subtitle fade
and scene reveal ran for everyone. Under `(prefers-reduced-motion: reduce)` the
timeline is now skipped and the finished state set directly.

Measured with `--force-prefers-reduced-motion`, and the result is the most
interesting number in this document: **LCP 5,379 ms, render delay 524 ms**,
versus 6,070 ms / 1,534 ms normally. Skipping the entrance is worth ~700 ms of
LCP — which is precisely why the next section failed.

## Tried and reverted

### Shortening the hero entrance timeline

The one change aimed squarely at LCP. All offsets roughly halved
(0.2/0.5/0.8/1.2/1.4/1.6/1.8 → 0.1/0.25/0.4/0.5/0.65/0.8/0.95), durations,
easings and transforms untouched.

Mechanically it worked: **render delay fell 1,534 ms → 813 ms**, and the LCP
element stayed the same subtitle rather than promoting a different element
(the failure mode `PERF.md:358-363` predicted).

But the metric did not follow. Interleaved A/B, 5 cycles, min/median/max:

| | perf | LCP | TBT |
|---|---|---|---|
| A — baseline offsets | 57 / **60** / 62 | 6,062 / **6,103** / 6,114 ms | 587 / **624** / 758 ms |
| B — shortened | 57 / **61** / 62 | 6,031 / **6,043** / 6,104 ms | 624 / **643** / 774 ms |

**Median LCP delta −60 ms, against an intra-variant amplitude of 74 ms and a
200 ms significance threshold. TBT was 19 ms *worse*.** Reverted.

Why it failed, given that reduced-motion (which skips the entrance entirely)
buys ~700 ms: halving the offsets moves the reveal earlier *within* the
timeline, but the timeline still cannot start until gsap is imported and
hydration completes. The floor is set by hydration, not by the offsets. Only
removing the wait — not shortening what happens after it — moves LCP.

### Recompressing the PNG sources

`public/photo/` holds 27 MB of PNG. Resampling everything wider than 2400 px
with `sips -Z 2400` was expected to cut that substantially.

It did the opposite: **26.5 MB → 31.4 MB, +4.9 MB.** `sips` re-encodes with its
own encoder, and on already well-optimised files it inflated them badly —
`grilli.png` 1.1 MB → 5.0 MB, `art.png` 1.1 MB → 3.7 MB, `askar.png` 0.5 MB →
2.7 MB. It also rewrote files already under the width cap. Reverted via
`git checkout`.

This is worth retrying with a real encoder (`sharp`, `oxipng`, `pngquant`), but
it is a repo-size and build-time win only: **end users never download these.**
Next.js serves resized AVIF/WebP, and a 412 px mobile viewport fetches
`w=640` variants at 10–39 KB each.

## Checked and already correct

Verified during the audit; no action needed:

- **three.js is not in the home's initial bundle.** Both heavy chunks (98 KB,
  84 KB) start at ~256 ms at `Low` priority, absent from the initial HTML —
  `next/dynamic` is working.
- **GSAP is dynamically imported everywhere**, plugin by plugin
  (`gsap/ScrollTrigger`). No static `import { gsap }` in the repo.
- **Lenis and ScrollTrigger share one RAF** via `gsap.ticker`
  (`LenisProvider.tsx:28-31`). No competing loops.
- **The three Lab demos are already lazy**, mounted via IntersectionObserver
  (`rootMargin: 200px`), paused on `visibilitychange`, and disposed on unmount.
- **CLS is 0.009** on the home, 0 on project pages.
- **`sizes` is correct.** The `w=3840` visible in the HTML is Next's `src`
  fallback attribute; browsers use `srcset` + `sizes` and fetch `w=640` on
  mobile. Confirmed in the network log. No fix needed.
- **No duplicated JavaScript**, and `font-display` / `cache` both score 1.
- The 80 ms forced reflow comes from **ScrollTrigger internals**, not from the
  app's scroll hooks.

## Not applicable

No API routes, server actions or database exist in this project
(`find app -name route.ts` and `grep -r "use server"` both return nothing).
Load balancing, database indexing, connection pooling, N+1 queries and list
pagination are therefore out of scope for a statically generated portfolio.
The only non-static route is `/opengraph-image` (`runtime = 'edge'`), which is
correct for on-demand OG image generation.

Note also that **`/lab` does not exist** (404 in local and production); the
three demos live in `components/lab/LabSection.tsx`, a section of the home.

## Targets vs reality

| Metric | Target | Actual | |
|---|---|---|---|
| Perf (home, mobile) | ≥ 90 | 60 | ✗ |
| LCP | < 2.5 s | 6.07 s | ✗ |
| CLS | < 0.1 | 0.009 | ✓ |
| TBT | < 200 ms | 664 ms | ✗ (131 ms on `/projects/*` ✓) |
| First Load JS | < baseline | unchanged | — |

Being straight about this: **the home targets are not reachable without a
design decision.** 664 ms of TBT is React hydration plus GSAP plus Framer
Motion, and LCP is pinned by the entrance animation waiting for hydration. The
measured lever is worth ~700 ms of LCP and requires the hero to paint its
finished text at first paint — which changes how the site feels on arrival.
That is the author's call, not an optimisation to apply unilaterally.

`/donut` (2,484 ms TBT) and `/performancetest` (1,323 ms) are WebGPU
demonstrations; their blocking time *is* the demo. Not worth "fixing".

## Still open

- **Hero entrance as a whole** — the real LCP lever, quantified at ~700 ms by
  the reduced-motion measurement. A design decision.
- **PNG recompression with a real encoder** — repo size and build time, not
  user-facing transfer.
- **WOFF2 conversion** and **font weight reconciliation** — both carried over
  unresolved from `PERF.md:396-405`.
