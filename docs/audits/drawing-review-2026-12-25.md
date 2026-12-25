# Sample drawing review, December 25, 2026

All sample drawings that PolyPDF generates for the site were reviewed for technical and drafting errors. The corrected files replace the earlier ones on branch `claude/drawing-review-2026-12`. Nothing was measured or opened in the PolyPDF app during this work.

## Scope

| Set | Files | Sheets |
| --- | --- | --- |
| Willow Creek construction library, English | 12 PDFs | 24 |
| Regional construction libraries: German, French, Spanish, Italian, Dutch, Polish, Brazilian Portuguese, Turkish | 96 PDFs | 192 |
| Metric practice plans: English, German, French, Spanish, Brazilian Portuguese, Arabic, Hindi, Japanese, Chinese | 9 PDFs | 9 |
| Guide practice files | 8 PDFs | 12 |
| Northline Studio A101, Revisions A and B | 2 PDFs | 2 |
| Takeoff practice sheets F-101 and E-101, their reference sheets and measured copies | 5 changed PDFs | 5 |
| German takeoff, area and redaction exercises | 7 changed PDFs | 7 |
| German compare, markup and OCR sources, built from the regional library | 4 PDFs | 7 |

The evaluation kit was rebuilt from the English library. The German electrical and evaluation packs were rebuilt from the German library.

## Method

AI reviewers worked by discipline: architecture and interiors; civil, structural and landscape; mechanical, electrical, plumbing and fire protection; coordination; and regional drawing language. Other AI reviewers then tried to disprove each finding, and only confirmed findings were corrected. A second round looked at the corrected sheets with fresh reviewers and fixed what they found.

No licensed architect, engineer or surveyor took part. The review does not show compliance with any code or drawing standard. The drawings remain fictional practice files and are not for construction.

## Main corrections

- **English library, architecture:** the section marks on A101 are now 3 over A201, above and below the plan, and point to the building section. The plan, elevations and section show the same roof, walls and doors. The admin office is room 105 and the lobby is room 106. The restrooms have a workable layout, and an east exit door was added.
- **English library, civil and structural:** contours, slopes, utility entries, callouts, footings, columns and joist bearing agree between plans and details.
- **English library, services:** air, power, water, drainage, vent, sprinkler and exit sign layouts connect and match their schedules and details.
- **Regional libraries:** the same types of error were corrected in the shared geometry, and the drawing terms were corrected in all eight languages. The names of rooms 105 and 106 changed places.
- **Metric plans:** exit door swings, accessible toilets, cubicles, labels, title blocks and room schedules. The Arabic plan now has separate washing areas for men and women.
- **Guide files:** doors sit in real wall openings, diffusers clear the partitions, and A-401 Revision B really removes the lower partition.
- **Northline Studio:** chairs, wall corners, the north arrow and the Revision B record.
- **Takeoff and German exercises:** door and opening symbols, dimensions, title blocks and notes.

## What did not change

Building sizes, calibration references, room areas, device counts, published route lengths, reference quantities and page sizes. The CSV files exported by the app are unchanged.

## How the site describes the change

- Records of earlier app sessions keep their results, files and original hashes. The JSON records list the corrected file separately (`correctedDrawing`, `correctedFileSha256`) with `measuredInApp` set to `false`.
- `public/images/workflows/manifest.json` keeps the captured hash in `sha256` and lists the published file in `publishedSha256`.
- Pages that show an earlier app result or screenshot carry one sentence about the correction, in every language the page has.
- The takeoff sheets, their README and their JSON records give December 24, 2026 as the date of the new background. That is when those files were built.

## To redo in the real app

Until these are redone, they show or measure the earlier drawings.

Measurements and saved files in `public/samples/evaluation/`:

- `public-mac-1.6.27-99/`: `willow-creek-a101-measured.pdf`, `willow-creek-i101-measured.pdf`, `willow-creek-e101-measured.pdf`, the three matching `-takeoff.csv` files and the ten images in `guide/`.
- `public-mac-1.6.29-101/`: the nine `metric-*-takeoff.csv` files, `polypdf-metric-practice-plan-de-measured.pdf`, `polypdf-metric-practice-plan-ar-measured.pdf`, `metric-worksheet-768.webp` and `metric-worksheet-1536.webp`. Check endpoint snapping on the Arabic sheet.
- `local-build-1.6.14-76/` is an old record of a development build. It does not need to be repeated.

Other saved app files:

- `public/samples/conversion/northline-studio-reviewed.pdf`
- `public/samples/guides/takeoff-review.pdf` and `public/samples/guides/markup-review.pdf`
- `public/samples/takeoff/flooring-mac-measured.pdf` and `electrical-mac-route.pdf`: the original annotations sit on the new background. Open and check them in the app.

Demo videos in `public/images/workflows/`: `takeoff`, `compare` and `review`, each as `.gif`, `.webm`, `.mp4` and `.webp`.

Screenshots in `src/assets/screenshots/`, with their `-768.webp` and `-1536.webp` copies where they exist:

- Willow Creek A101: `guide-blueprint-1643.png`, `guide-mac-scale-1643.png`, `guide-mac-calibrate-1643.png`, `guide-mac-dimensions-1643.png`, `guide-mac-area-1643.png`, `guide-mac-records-1643.png`
- F-101: `guide-quantity-1643.png`
- M-101: `guide-calibration-start-1643.png`, `guide-calibration-line-1643.png`, `guide-calibration-check-1643.png`, `guide-diagnose-1643.png`, `guide-stamp-builder-1643.png`, `guide-stamp-blank-1643.png`, `guide-stamp-prompt-1643.png`, `guide-stamp-placed-1643.png`
- T-101: `guide-takeoff-1643.png`
- M-201: `guide-symbol-review-1643.png`, `guide-symbol-count-1643.png`
- A-301: `guide-markup-1643.png`
- A-401: `guide-compare-1643.png`. Run Compare Documents on the corrected pair and record how many clouds it returns.
- Issued set: `guide-issued-1643.png`, `guide-headers-1643.png`, `guide-bates-1643.png`, `guide-preflight-1643.png`
- Traffic sign sheet: `guide-traffic-sign-1643.png`
- An earlier plan is visible behind a dialog or panel, so these are less urgent: `guide-auto-area-1643.png`, `guide-revision-package-1643.png`, `guide-shortcuts-1643.png`, `guide-collaboration-1643.png` and `guide-teams-1643.png`

The share images in `public/guides/` that are made from these captures: `calibrate-pdf-drawing-scale`, `compare-pdf-drawing-revisions`, `count-pdf-symbols`, `create-interactive-pdf-stamps`, `how-to-read-blueprints`, `pdf-markup-table-rfi-punch-list`, `pdf-takeoff-worked-example`, `prepare-issued-pdf-set`, `quantity-takeoff` and `why-pdf-measurements-are-wrong` (all `.png`).

Translated captures and app files in `public/localized-media/`:

- `es/guides-1643/`, `fr/guides-1643/` and `pt-br/guides-1643/`: `area.png`, `calibration.png`, `compare.png`, `count.png`, `markup.png`, `ocr.png`, `redaction.png` and `stamps.png` in each.
- `de/guides-1643/`: `area.png`, `calibration-start.png`, `calibration-line.png`, `calibration-check.png`, `compare.png`, `markup.png`, `ocr-before.png`, `ocr-complete.png`, `ocr-search.png`, `redact-start.png`, `redact-search.png`, `redact-mark.png`, `redact-prompt.png`, `redact-result.png`, `sanitize.png` and `sanitize-result.png`.
- `de/guides/area/`, `calibration/`, `compare/`, `markup/`, `ocr/` and `redaction/`: every image.
- `de/samples/compare/vergleich-a-b.pdf`
- `de/samples/markup/x101-pruefregister.pdf`, `pruefregister-zusammenfassung.pdf`, `pruefregister.csv` and `export-verification.json`
- `de/samples/ocr/bestandsplaene-durchsuchbar.pdf` and `export-verification.json`
- `de/samples/takeoff/app-exports/` and `de/samples/takeoff/native-roundtrip.json`
- `de/samples/redaction/pruefplan-geschwaerzt.pdf`, `pruefplan-bereinigt.pdf` and `export-verification.json`

## Still open

The German count and stamp sample `q101-symbolzaehlung.pdf` is a copy of the sample bundled with the app. Its corrections have to start in the app repository.
