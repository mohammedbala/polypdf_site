# PolyPDF guide and screenshot audit

December 21, 2026 · PolyPDF for Mac 1.6.43 · Unpublished site changes

These notes cover the 15 guides in `src/content/guides`, including the blueprint exercise already in progress, both current product articles in `src/lib/blogPosts.js`, the employee and plugin instructions, and six workflow pages. The 17 article covers, their share images and their metadata use the current walkthroughs. Release articles, dated public-build comparisons, source drawing previews, logo artwork and the separate videos with matching posters retain their original evidence.

## What readers can check

| Guide | Exercise and visible check |
| --- | --- |
| Calibration | On M-101, snap to the 20 ft horizontal span. The dialog reports 360 PDF points. The independent left edge measures 12 ft. |
| Wrong measurements | Measure before calibration to see PDF points. Check the sheet, units and second reference before using the result. |
| Blueprint reading | Open Willow Creek Architectural Revision A, identify A101, compare its floor plan with the finish sheet and check the same rooms in Revision B. |
| Quantity takeoff | F-101 has an edge notch. Review the existing measured worksheet for 228 + 180 = 408 sq ft. |
| Worked takeoff | Review the prepared T-101 records. One area, one length and 12 diffusers make 14 items. The area is 540 sq ft and the length is 30 ft. |
| Area, cutouts and depth | Inspect prepared paving geometry and two interior cutouts on the survey. The worksheet shows 28,801.67 sq ft and 43,202.50 cu ft at 1 ft 6 in depth. |
| Symbol count | On M-201, include the plan symbols and exclude the legend with Space. Confirm 13 matches, 12 selected and COUNT(12) in Records. |
| Markup Table | Reopen the A-301 review, select the door question and reconcile the Open, In Progress and Completed rows with the page. |
| Comparison | Inspect the saved A-401 comparison and its four editable cloud rows. The source pair is available for practice. A new end-to-end comparison was not certified. |
| Fillable forms | Inspect Forms on the checklist. Distinguish field editing, filling and Run PDF Scripts. |
| Stamps | Build the 180 × 84 pt stamp, prompt for the reviewer and check the placed date and reviewer. Add to toolset is checked in the captured builder. |
| OCR | Search the image-only scan for SURFACE before OCR and reopen the processed copy. The count changes from zero to five. |
| Issued set | Check the header and five sheet numbers. A 1.55 in bottom margin clears this title block. Confirm ISSUED-IFC-0101 through 0105 and inspect preflight warnings. |
| Redaction and sanitization | Search and extracted text checks found no CASE-ORCHID-742 in the saved redaction. In a separate sanitization test, nine metadata entries and a script were removed. A 58-byte page attachment survived even though the panel showed zero. Check the actual output before sharing. |
| Signature, visual mark and seal | Place a sample visual signature and seal. Inspect a previously signed form separately. Valid signed bytes, later changes and untrusted recipient status can coexist. No certificate was issued and no trust store was changed. |
| Plugins | Open the Plugins sidebar, inspect Manage and Pin, place the W24×55 section, and use Tools for the MUTCD sign. The authoring page shows the installation path. |
| Collaboration and Teams | Inspect the invite-file controls and the separate Company license panel. Check host and manager instructions against source. No production company was connected or enrolled. |

The five Mac measurement steps use one continuous A101 run. A 20 ft scale bar spans 360 points. The outside dimensions are 96 ft and 60 ft. Records adds them to 156 ft. The area properties report 5,760 sq ft and a 312 ft perimeter. The other workflow pages show the current revision package dialog, records, markup, count and comparison screens. The supplementary screenshots also show the Shortcuts filter and the 135 sq ft Auto Area preview with Helper Dimensions Auto enabled.

## Evidence and scope

- The existing Mac desktop build matches the runtime sources checked for this audit. It is a development build. Windows, live collaboration, company authentication, fresh certificate signing, and third-party plugin installation remain outside this run.
- The 51 English PNGs and capture receipts live in `assets-source/blog-image-validation/captures/guides-1643`. The source copies and 17 article covers retain those bytes. The 32 responsive WebPs are 768 and 1536 pixel encodings of 16 full-window captures.
- Localized captures and receipts live in `public/localized-media/{de,es,fr,pt-br}/guides-1643`. Eight German captures use the app test harness at preset viewport sizes. The other 93 captures use the full 1920 × 1050 Mac window. The German 6 m calibration has an independent 3.60 m check. Its area example gives 86 m² and 12.9 m³. The other three metric editions show 360 m² and 43.20 m³ on A101, and the review of 18 candidates with 16 selected on M101.
- Existing saved exercises retain their original verification history. Receipt actions describe the states shown. A screenshot of a dialog alone cannot establish success of a save, export, network request or credential check.
- The website translation importer supplied new public text in eight catalogs. Product labels, reference quantities and example files were checked. Native-language editorial review is still useful.
- All 16 added PDFs passed qpdf checks and object inspection for scripts, file attachments, embedded files and launch actions. The sanitization stress file is excluded from the practice downloads.

## Verification

The targeted suites passed 46 component and content tests plus 65 Node checks. Screenshot evidence covered 117 PNGs and 96 records. All 92 English routes passed static markup and JSON-LD checks. All 240 localized pages passed the international verifier. A separate pass through 137 rendered guide editions found all 50 localized captures and 16 practice files in use. The isolated layout check covered 30 routes at 390 and 1366 pixels. These were static preview checks. Production bundling, deployment and update feeds were outside this run.
