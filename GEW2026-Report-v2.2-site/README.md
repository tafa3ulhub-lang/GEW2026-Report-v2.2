# GEW 2026 Basra — Experience & Impact Report (v2.0)

A self-contained static website. It needs no build step, server code or database.

## Folder structure

```
index.html                    the report
assets/css/report.css         design system, responsive and print styles
assets/js/report.js           charts and interactions (vanilla JS)
assets/data/report-data.js    ALL metrics, with sources (edit this to update numbers)
assets/img/…                  photos, logos, renders, persona cards, document pages
3d/…                          six interactive 3D concept viewers (self-contained)
docs/                         internal registers (not linked from the report), incl. PERFORMANCE-CHANGELOG.md (v2.1)
```

## Preview locally

Open `index.html` in a browser. Or, for a local server, run `python3 -m http.server 8080` in this folder and visit http://localhost:8080.

## Host and share

Upload the whole folder to any static host: Netlify (drag and drop the folder), GitHub Pages, Vercel, Cloudflare Pages or an S3 bucket. The single URL to share is the site root. Keep `docs/` out of the public upload if you don't want the internal registers visible.

## Update content and metrics

- **Numbers and charts:** edit `assets/data/report-data.js`. Leave anything unknown as `null`, which shows as "Awaiting data", never 0.
- **Media analytics:** edit `media.platforms[]` (pieces, views, likes, comments, shares, saves, followers, engagement), `media.source` and `media.period`. KPI cards, charts and the table rebuild automatically, and `null` values are simply left out. Add `media.phases[]` or `media.topContent[]` to show extra sections; they stay hidden while empty.
- **UGC screenshots:** put images in `assets/img/ugc/`, blurring handles first, and add `{img, phase:"before|during|after", platform, date, caption}` entries to `ugc`. A phase with no items shows a subtle "Coming soon" row.
- **Investors:** edit `people.investors` and `people.investorsTotal`.
- **Interactive 3D:** `meta.interactive3d: true` shows "Open the interactive 3D model" links to `3d/…`. Set it to `false` if you deploy without the `3d/` folder.
- **Text:** edit `index.html` directly. Each chapter is a `<section>` with an id (`opening`, `glance`, … `credits`).

## Replace images

Keep the same file name in `assets/img/…` and the page picks up the new image. For new images, aim for about 1200 px on the long side and JPEG quality 80.

## Export the PDF

Open the report in Chrome or Edge and press Ctrl+P (Cmd+P on Mac). Choose "Save as PDF", A4, and turn on "Background graphics". The print stylesheet removes navigation, expands collapsed sections, shows every product panel and keeps charts with their labels. A pre-rendered PDF of this version, with page numbers and running header, is supplied separately. Build steps: none.

## Reading modes

The header toggle switches between **Executive**, a condensed path through the key chapters, and **Full report**. The choice is remembered in the viewer's browser.

## Arabic / RTL

Arabic strings carry `lang="ar"` and use Readex Pro. Layout uses logical CSS properties where practical, so an Arabic edition can set `<html lang="ar" dir="rtl">` and translate the copy.
