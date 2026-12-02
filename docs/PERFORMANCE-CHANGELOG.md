# Performance changelog — v2.1 (technical only)

**Scope.** Technical performance only. Content, wording, data, layout, colours, interactions and print output are unchanged. A full-page pixel comparison before and after, at 1440 px desktop and 390 px mobile, gives identical page heights (41,748 px / 72,025 px). The only pixel differences are faint JPEG recompression noise inside five images.

## Root causes found
1. **Sticky header used `backdrop-filter: blur(10px)`.** The browser re-blurs everything behind the header on every scroll frame. This is the most common cause of scroll stutter on laptops and phones without strong GPUs.
2. **Scroll handler forced a layout on every scroll event.** It read `scrollHeight` and wrote the progress bar's `width`, so the browser recalculated layout many times per frame.
3. **Chapter rail called `scrollIntoView()`** each time a new chapter became active. While a chapter link was smooth-scrolling the page, this call could interrupt or redirect it. The result was the jerky or "frozen" jump between chapters, landing 57 px off target.
4. **Tooltip listener ran on every mouse move across the whole page,** even with no tooltip showing, and positioned the tooltip with `left`/`top` (layout properties).
5. **Several large images** (city map 415 KB at 1800 px wide, dashboard screens, a UGC screenshot) were decoded on the main thread as they scrolled in.

## Fixes
| Area | Change |
|---|---|
| Header | Blur removed. Background raised from 92 % to 97 % opaque paper colour (visually the same). Header promoted to its own compositor layer with `contain`. |
| Progress bar | Now animated with `transform: scaleX()` instead of `width`. Updates are batched to one per animation frame. Page height is cached (refreshed by `ResizeObserver` and on resize), so there are no layout reads during scrolling. |
| Back-to-top button | Class toggled only when its state actually changes. |
| Chapter rail | `scrollIntoView` replaced with a horizontal `scrollTo` on the rail list only, so the page's own scroll is never touched. Runs only when the active chapter changes, and is skipped when the rail is hidden (mobile). |
| Tooltip | The mouse-move listener exists only while a tooltip is visible. Tooltip positioned with `translate3d`. |
| Reveal-on-scroll | Uses `translate3d` (GPU) with the same fade/slide, 0.6 s instead of 0.7 s. |
| Images | `decoding="async"` on all 36 images, so decoding happens off the main thread. Hero image preloaded with `fetchpriority="high"`. The two chapter-opener background photos are now lazy-loaded. Existing `loading="lazy"` kept. |
| Image weight | 5 heaviest images recompressed (quality 80, progressive; city map resized 1800→1600 px, which is still above its largest display size): 1,126 KB → 809 KB. |
| Scripts | `defer` on both scripts, so HTML parsing isn't blocked. |
| 3D viewers | Unchanged. They open as separate pages and are never loaded by the report itself, so they don't affect the report's scrolling. Their render loops already pause automatically when their tab is hidden (browser `requestAnimationFrame` behaviour), and pixel ratio is already capped at 2. |

Evaluated and **not** shipped: `content-visibility: auto` on off-screen chapters. It reduced work while idle, but caused rendering bursts (long tasks up to 166 ms) on throttled mobile when a chapter entered the screen, and made the scrollbar length shift. It was rolled back.

## Measurements
Method: headless Chrome scrolling the full page, plus chapter-link navigation. Mobile run: 390×844, DPR 2, 4× CPU throttle. Figures are from the scroll pass only.

| Metric | Before | After |
|---|---|---|
| Desktop layouts during full scroll | 446 | 70 (−84 %) |
| Desktop layout + style time | 0.56 s | 0.47 s |
| Mobile layouts during full scroll | 825 | 122 (−85 %) |
| Mobile 95th-percentile frame | 33.3 ms | 16.8 ms (steady 60 fps) |
| Mobile slowest frame | 83 ms | 67 ms |
| Chapter link landing position | 177 px (overshot by rail interference) | 120 px (exact target) |

The headless benchmark uses software rendering, so it can't show the GPU cost of the removed header blur. On real devices that blur is usually the single largest saving.

## Files changed
- `index.html`: image attributes, hero preload, `defer` on scripts. No markup or text changes.
- `assets/css/report.css`: header, progress bar, tooltip, reveal transform.
- `assets/js/report.js`: scroll handler, rail sync, tooltip.
- `assets/img/{dashboard/city-map, dashboard/facilitator-screen, dashboard/hall-ranking, persona/profile-p1, ugc/before-post-repost}.jpg`: recompressed.

## v2.2 — UGC "During" and "After" galleries filled
- 10 new participant stories (3 during, 7 after) replace the "Coming soon" slots. Redacted and cropped to the same 592×1038 story frame as the "Before" items.
- Each served as WebP at 360 w and 592 w through `<picture>`/`srcset` (19–57 KB), with a progressive-JPEG fallback (36–96 KB). Explicit `width`/`height` so no layout shift; `loading="lazy"` and `decoding="async"`.
- `.ugc-item:last-child` (the wide card meant for the one feed post) is now `.ugc-item.post`, so the last story in each row keeps story width.
- Print: gallery laid out as a 5-column grid so it splits across pages cleanly (PDF stays at 59 pages).
- Text: the gallery heading now reads "Participant posts: before, during and after" (previously "…anticipation in action"), and the privacy note mentions names and faces.
- Smoke test after the update (same method): desktop and mobile both avg 16.6 ms, p95 16.8 ms, no long tasks during scroll.
