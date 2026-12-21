import shotCount768 from '../assets/screenshots/guide-symbol-count-1643-768.webp';
import shotCount1536 from '../assets/screenshots/guide-symbol-count-1643-1536.webp';
import shotCalibration768 from '../assets/screenshots/guide-calibration-check-1643-768.webp';
import shotCalibration1536 from '../assets/screenshots/guide-calibration-check-1643-1536.webp';
import shotMarkup768 from '../assets/screenshots/guide-markup-1643-768.webp';
import shotMarkup1536 from '../assets/screenshots/guide-markup-1643-1536.webp';
import shotRevisionCompare768 from '../assets/screenshots/guide-compare-1643-768.webp';
import shotRevisionCompare1536 from '../assets/screenshots/guide-compare-1643-1536.webp';
import shotRevisionPackage768 from '../assets/screenshots/guide-revision-package-1643-768.webp';
import shotRevisionPackage1536 from '../assets/screenshots/guide-revision-package-1643-1536.webp';
import shotSymbolSearch768 from '../assets/screenshots/guide-symbol-review-1643-768.webp';
import shotSymbolSearch1536 from '../assets/screenshots/guide-symbol-review-1643-1536.webp';
import shotTakeoff768 from '../assets/screenshots/guide-takeoff-1643-768.webp';
import shotTakeoff1536 from '../assets/screenshots/guide-takeoff-1643-1536.webp';
import macScale768 from '../assets/screenshots/guide-mac-scale-1643-768.webp';
import macScale1536 from '../assets/screenshots/guide-mac-scale-1643-1536.webp';
import macCalibrate768 from '../assets/screenshots/guide-mac-calibrate-1643-768.webp';
import macCalibrate1536 from '../assets/screenshots/guide-mac-calibrate-1643-1536.webp';
import macDimensions768 from '../assets/screenshots/guide-mac-dimensions-1643-768.webp';
import macDimensions1536 from '../assets/screenshots/guide-mac-dimensions-1643-1536.webp';
import macArea768 from '../assets/screenshots/guide-mac-area-1643-768.webp';
import macArea1536 from '../assets/screenshots/guide-mac-area-1643-1536.webp';
import macRecords768 from '../assets/screenshots/guide-mac-records-1643-768.webp';
import macRecords1536 from '../assets/screenshots/guide-mac-records-1643-1536.webp';
import { commercialOffer, licenseRightsText } from './commercialOffer';

const landingPage = (page) => Object.freeze(page);
const workflowImageSizes = '(max-width: 760px) calc(100vw - 40px), (max-width: 1120px) calc(100vw - 80px), 660px';
const responsiveScreenshot = (small, large) => ({
  image: small,
  imageSrcSet: `${small} 768w, ${large} 1536w`,
  imageSizes: workflowImageSizes
});

const stepScreenshot = (small, large, alt) => ({
  src: large,
  srcSet: small + ' 768w, ' + large + ' 1536w',
  alt
});

export const landingPages = Object.freeze({
  revisionPackages: landingPage({
    path: '/revision-packages',
    source: 'landing_revision_packages',
    eyebrow: 'Revision Packages · introduced in PolyPDF 1.5',
    title: 'Carry review work forward when the next drawing issue arrives.',
    lede: 'Import a new issue, reconcile every sheet, carry reviewed work forward, inspect changes and quantity impact, review references, and publish one current package with a revision report.',
    qualifier: 'Revision Packages are portable project files for controlled drawing updates. Original PDFs remain unchanged; PolyPDF preserves verified source copies inside the package workflow.',
    ...responsiveScreenshot(shotRevisionPackage768, shotRevisionPackage1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'New Revision Package dialog with a package name and Choose Location button for the .polyset file',
    audience: 'For project teams receiving addenda, bulletins, permit revisions, and other drawing issues that must be reconciled against an established review record.',
    proofPoints: [
      ['Portable record', 'Sources + revision history'],
      ['Reviewed carryover', 'Markups, scales, Spaces, links'],
      ['Controlled output', 'Current package + report']
    ],
    problemTitle: 'A new issue should not erase the work already invested in the old one.',
    problemCopy: 'A visual comparison can show that two pages differ, but an issue-wide update also has to identify each sheet, decide what replaces what, carry forward approved review work, resolve references, and publish an auditable current set. Revision Packages keep those decisions in one portable project instead of scattering them across filenames and hand-maintained notes.',
    workflow: [
      ['Import the new issue', 'Start with New Revision Package, name it and choose a location for the .polyset file. Import the baseline sheets first. When the next issue arrives, open that package and record the revision label, date and scope.'],
      ['Recognize and reconcile sheets', 'Review proposed sheet identities and replacement targets. You—not a revision code—decide which sheets replace, add, match manually, skip, or retire.'],
      ['Carry review work forward', 'For reviewed replacements, bring forward markups, page scales, Spaces, and manual links, then confirm alignment where the old and new sheet geometry differs.'],
      ['Review changes, quantities, and references', 'Inspect each current sheet against its superseded revision, review detected differences and available quantity or cost impact, and verify references before publication.'],
      ['Publish the current package', 'Create the current drawing package and revision report from the same reviewed state, with optional per-sheet change PDFs when the review requires them.']
    ],
    outcomeTitle: 'One reviewed path from incoming issue to current drawing package.',
    outcomes: [
      'Keeps source files, revision history, sheet links, and publication records together in a portable .polyset project.',
      'Supports partial updates and full reissues without treating revision codes as automatic approval.',
      'Carries forward reviewed markups, scales, Spaces, and manual links only when you approve the replacement.',
      'Surfaces drawing changes alongside measured quantity and priced-estimate impact when that project data exists.',
      'Publishes a current package and revision report from one reviewed revision state.'
    ],
    faq: [
      ['What is a Revision Package?', 'It is a portable PolyPDF project that keeps drawing sources, sheet identities, revision history, carried review work, reference decisions, and publication records together across drawing issues.'],
      ['Does PolyPDF change my original PDFs?', 'No. The workflow preserves verified source copies and leaves the original PDFs unchanged. Published outputs are created separately from the reviewed package state.'],
      ['Which Revision Package actions require Pro?', 'Free users can open, view, and navigate a Revision Package. Creating or changing package state, importing updates, reconciling sheets, and publishing require PolyPDF Pro.'],
      ['How is this different from Compare Documents?', 'Compare Documents is a focused two-PDF visual comparison. Revision Packages coordinate an issue-wide process: sheet identity, replacement decisions, reviewed carryover, change and impact review, references, and publication.'],
      ['Can recipients use the published PDFs without PolyPDF?', 'Yes. The published current package and revision report are normal PDF outputs. The .polyset project is the portable PolyPDF record used to continue the revision workflow.']
    ],
    related: [
      ['/compare-pdf-drawings', 'Compare two PDF drawings'],
      ['/blog/compare-pdf-drawing-revisions', 'Drawing revision review guide'],
      ['/blog/prepare-issued-pdf-set', 'Prepare an issued PDF set'],
      ['/construction-pdf-markup', 'Construction PDF markup'],
      ['/pdf-takeoff-software', 'PDF takeoff software'],
      ['/support', 'Get PolyPDF support']
    ]
  }),
  pdfTakeoffSoftware: landingPage({
    path: '/pdf-takeoff-software',
    source: 'landing_pdf_takeoff',
    eyebrow: 'PDF takeoff for Mac and Windows',
    title: 'Construction takeoff software for Mac and Windows.',
    lede: 'Calibrate a sheet once, measure lengths, areas, perimeters, angles, radii, diameters, and counts, then keep the results beside the drawing and export them to CSV or PDF.',
    qualifier: 'Built for estimators and contractors who receive PDFs—not perfect CAD files—and need a direct path from drawing to quantity record.',
    ...responsiveScreenshot(shotTakeoff768, shotTakeoff1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'PolyPDF takeoff worksheet showing 14 items beside a sample plan with a 540 square foot area, a 30 foot length, and 12 supply diffusers',
    audience: 'For preconstruction, estimating, and trade workflows that need quantities from architectural or engineering PDF sheets.',
    proofPoints: [
      ['Calibrate once', 'Preset or custom scale'],
      ['Measure directly', 'Length, area, radius, count'],
      ['Hand off cleanly', 'CSV and PDF export']
    ],
    problemTitle: 'Keep the quantity and its drawing context together.',
    problemCopy: 'A takeoff is easier to audit when every result still points back to the sheet it came from. PolyPDF places measurements on the drawing while the worksheet tracks subject, quantity, units, and totals in one desktop workspace.',
    workflowNote: 'The worksheet below uses T-101 from the worked takeoff guide. Check these figures only on that sheet.',
    workflow: [
      ['Confirm the page scale', 'Choose a common architectural or engineering preset, or calibrate against a known distance. Set the unit system in Settings to match the source sheet. New metric dimensions default to millimetres; a saved format is kept when the file matches that unit system.'],
      ['Create measurement subjects', 'Organize results by the material, assembly, or scope you are quantifying so repeated measurements land in a consistent worksheet row.'],
      ['Measure and count on the sheet', 'Place distance, area, perimeter, angle, and count annotations directly on the drawing while PolyPDF updates the worksheet.'],
      ['Check the worksheet before exporting', 'Open Measurements → Records on T-101. Confirm 540 sq ft of floor finish, 30 ft of partition and 12 supply diffusers. The 14 items represent three subjects. Export CSV for pricing or PDF for review.', stepScreenshot(shotTakeoff768, shotTakeoff1536, 'Takeoff Worksheet on T-101 with 14 items grouped into area, length and count')]
    ],
    outcomeTitle: 'Useful takeoff fundamentals without a recurring seat fee.',
    outcomes: [
      'Works with ordinary PDF plan sets from designers, owners, and general contractors.',
      'Supports architectural and engineering scale calibration in imperial or metric units.',
      'Keeps measurements visible on the sheet and organized in the takeoff worksheet.',
      'Exports results without requiring a CAD source file.',
      'Lets you verify the workflow free before unlocking unlimited hand-created measurements.'
    ],
    faq: [
      ['What measurements can PolyPDF create?', 'PolyPDF supports distance, area, perimeter, angle, radius, diameter, dimension, and count workflows on calibrated PDF drawings.'],
      ['Can I export takeoff results?', 'Yes. The takeoff worksheet can be exported to CSV for downstream calculations or PDF for a readable record.'],
      ['Do I need the original CAD file?', 'No. PolyPDF works from the PDF drawing. You calibrate the page using its stated scale or a known distance.'],
      ['Can PolyPDF measure scanned drawings?', 'You can measure a raster or scanned drawing when it has a reliable scale or known reference distance. The source image quality and the accuracy of that reference still matter.'],
      ['Which units does PolyPDF use?', 'Imperial or metric. Choose in Settings, under Measurements. PolyPDF starts on Imperial, and your choice applies to every PDF you open. New metric dimensions default to millimetres, and you can change Length to metres or centimetres. The publisher measured a plan drawn in metres in public Mac 1.6.29 build 101.'],
      ['Does PolyPDF include labor and material prices?', 'No. PolyPDF measures, counts, and exports drawing quantities. It does not come with labor units, material prices, or assemblies, so any rates you use come from your own estimating process.'],
      ['Is PolyPDF takeoff free?', 'PolyPDF Free has no trial timer and includes calibration, markup, review, and up to 3 hand-created measurements per document. Pro removes that measurement cap and unlocks Symbol Search and other Pro workflows.'],
      ['How much does a PolyPDF Pro license cost?', `The personal Pro license costs ${commercialOffer.price} USD in one payment, with applicable taxes shown at checkout. ${licenseRightsText} Direct website purchases have a ${commercialOffer.moneyBackGuaranteeDays}-day money-back guarantee. Organization-managed seats have separate team licensing.`]
    ],
    related: [
      ['/pdf-measuring-tool', 'Measure PDFs on Mac and Windows'],
      ['/electrical-takeoff-software', 'Electrical quantities'],
      ['/flooring-takeoff-software', 'Flooring areas and exclusions'],
      ['/bluebeam-alternative', 'Compare with Bluebeam'],
      ['/bluebeam-alternative-for-mac', 'Compare PolyPDF and Bluebeam on Mac'],
      ['/blog/pdf-takeoff-worked-example', 'PDF takeoff worked example'],
      ['/blog/calibrate-pdf-drawing-scale', 'Calibrate a drawing scale'],
      ['/blog/measure-pdf-area-cutouts-depth', 'Measure net area and cutouts'],
      ['/measure-pdf-on-mac', 'Measure PDF drawings on Mac'],
      ['/visual-search-pdf-count', 'Count repeated symbols'],
      ['/construction-pdf-markup', 'Mark up construction PDFs']
    ]
  }),
  measurePdfOnMac: landingPage({
    path: '/measure-pdf-on-mac',
    source: 'landing_measure_pdf_mac',
    eyebrow: 'Measure drawings on macOS',
    title: 'Measure a PDF on Mac without redrawing it in CAD.',
    lede: 'Open the plan, set its scale, and pull real distances, areas, perimeters, angles, radii, diameters, and counts directly from the PDF in a desktop app for macOS.',
    qualifier: 'Start with the free Mac download and validate scale accuracy on a drawing you already know. Upgrade only when you need more than 3 hand-created measurements in a document.',
    ...responsiveScreenshot(shotCalibration768, shotCalibration1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'PolyPDF for Mac showing a calibrated quarter-inch equals one-foot page scale and a second known span measured as 12 feet',
    audience: 'For architects, engineers, facilities teams, contractors, and homeowners who need dimensions from a PDF drawing on a Mac.',
    proofPoints: [
      ['Mac ready', 'Signed, notarized DMG'],
      ['Real units', 'Imperial and metric'],
      ['No conversion', 'Measure the PDF itself']
    ],
    problemTitle: 'The scale is what turns pixels into useful dimensions.',
    problemCopy: 'A PDF viewer can show a drawing, but the measurement only becomes meaningful after the page is calibrated. PolyPDF lets you use a printed scale preset or define a known distance, then applies that calibration to the measurements you place on the sheet.',
    workflowNote: 'Follow along on sheet A101 of Willow Creek Architectural Revision A. These screens show PolyPDF 1.6.43 for Mac.',
    workflow: [
      ['Open the drawing and the Measurements panel', 'Open the DMG, drag PolyPDF to Applications, and launch it. Open your PDF with File > Open, then click the Measurements icon in the left sidebar. The Scale tab says Scale not set until you set one.', stepScreenshot(macScale768, macScale1536, 'PolyPDF for Mac with the A101 practice plan open and the Measurements panel showing Scale not set')],
      ['Calibrate against a printed dimension', 'Enable snapping in the footer. Choose Calibrate by Drawing Line and drag across the full 20 ft scale bar near the bottom of A101. Check for 360 PDF points between snapped endpoints, enter 20 in Known Distance with feet active and choose OK.', stepScreenshot(macCalibrate768, macCalibrate1536, 'Calibrate Page Scale dialog with 20 entered as the known distance, after capturing 360 PDF points between snapped endpoints')],
      ['Check dimensions you did not calibrate from', 'Choose Linear Dimension (Shift-L) and drag along the outside bottom edge. Choose the tool again for the left edge. Check for 96 ft and 60 ft, then open Measurements → Records. Stop if either reading disagrees with the sheet.', stepScreenshot(macDimensions768, macDimensions1536, 'A101 plan with 96 ft and 60 ft dimensions added, and a Takeoff Worksheet showing a Linear Dimension total of 156 ft')],
      ['Trace the area', 'Choose Area, or press Shift-A. Click each corner, then click the first corner again to close the shape. On A101, the outside boundary reads 5,760 sq ft gross, which includes the walls.', stepScreenshot(macArea768, macArea1536, 'A101 outside boundary selected as an area, with a panel showing a base area of 5760.00 sq ft')],
      ['Review the worksheet and export it', 'Open the Records tab to see the Takeoff Worksheet. Its CSV and PDF buttons export the quantities. The 156 ft total adds the width and depth. Select the area to see the full 312 ft perimeter. Save with File > Save As, then reopen the copy and compare. This example uses all 3 of Free\u2019s hand-created measurements per document.', stepScreenshot(macRecords768, macRecords1536, 'Takeoff Worksheet listing an area of 5760 sq ft and a Linear Dimension total of 156 ft, with CSV and PDF export buttons')]
    ],
    outcomeTitle: 'A direct Mac workflow for everyday drawing questions.',
    outcomes: [
      'Measures from the PDF without uploading the drawing to a browser service.',
      'Supports common architectural and engineering scales plus custom calibration.',
      'Shows measurement labels directly on the sheet for visual verification.',
      'Keeps related quantities organized in the Measurements panel.',
      'Lets you evaluate calibration and up to 3 hand-created measurements per document in the free download.'
    ],
    faq: [
      ['How do I know a PDF measurement is accurate?', 'Calibrate against a reliable printed dimension, then check a different known span before using the page for quantities. Check both directions when scan distortion is possible and verify each page or detail with a different scale separately.'],
      ['Can PolyPDF measure scanned drawings?', 'You can measure a raster or scanned drawing when it has a reliable scale or known reference distance. The source image quality and the accuracy of that reference still matter.'],
      ['Does PolyPDF upload my plans?', 'The desktop app processes PDF content locally. Your files stay on your computer unless you choose to export or share them; activation, update checks, and optional support services are separate from document processing.']
    ],
    related: [
      ['/pdf-measuring-tool', 'Measure PDFs on Mac and Windows'],
      ['/electrical-takeoff-software', 'Electrical quantities'],
      ['/flooring-takeoff-software', 'Flooring areas and exclusions'],
      ['/bluebeam-alternative', 'Compare with Bluebeam'],
      ['/bluebeam-alternative-for-mac', 'Compare PolyPDF and Bluebeam on Mac'],
      ['/blog/calibrate-pdf-drawing-scale', 'Calibrate a drawing scale'],
      ['/blog/measure-pdf-area-cutouts-depth', 'Measure net area and cutouts'],
      ['/blog/why-pdf-measurements-are-wrong', 'Troubleshoot a wrong measurement'],
      ['/blog/ocr-scanned-pdf-drawings', 'OCR a scanned drawing'],
      ['/pdf-takeoff-software', 'PDF takeoff software'],
      ['/compare-pdf-drawings', 'Compare drawing revisions'],
      ['/visual-search-pdf-count', 'Count repeated PDF symbols']
    ]
  }),
  constructionPdfMarkup: landingPage({
    path: '/construction-pdf-markup',
    source: 'landing_construction_markup',
    eyebrow: 'Construction drawing review',
    title: 'Mark up construction PDFs so every comment stays tied to the sheet.',
    lede: 'Add callouts, text, highlights, shapes, interactive review stamps, and revision clouds directly to plan sets, then use the Markup Table to track what has been flagged.',
    qualifier: 'A local desktop workflow for design review, RFIs, field observations, punch notes, and drawing handoff on Mac or Windows.',
    ...responsiveScreenshot(shotMarkup768, shotMarkup1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'PolyPDF showing an open RFI callout, an in-progress revision cloud, and a completed green rectangle with three matching Markup Table rows',
    audience: 'For project teams that need comments to remain visually connected to the exact room, detail, symbol, or revision they describe.',
    proofPoints: [
      ['Clear context', 'Notes live on the sheet'],
      ['Review tools', 'Callouts, clouds, stamps'],
      ['Local files', 'Desktop PDF workflow']
    ],
    problemTitle: 'A useful markup should survive the handoff.',
    problemCopy: 'Construction comments lose value when the recipient cannot tell which part of the drawing they describe. PolyPDF keeps each annotation on the page and lists it in the sidebar, so reviewers can scan the record and jump back to the visual context.',
    workflowNote: 'Follow one door-clearance question on the A-301 coordination sheet in PolyPDF for Mac.',
    workflow: [
      ['Open the issued drawing set', 'Check the sheet number and revision before adding a comment. Save a working copy so you can return to the issued file.'],
      ['Place the comment where it belongs', 'Point a callout at the door to Room 302. Ask whether the latch side has 18 inches of clearance. In Properties, give it the subject “RFI - door clearance” and set its status to Open.'],
      ['Check the Markup Table', 'Choose Show Markup Table in the footer. Select the RFI row and check that it locates the callout at the door. The cloud is In Progress and the green rectangle is Completed.', stepScreenshot(shotMarkup768, shotMarkup1536, 'The selected door-clearance callout and three matching rows in the Markup Table on A-301')],
      ['Save and export the register', 'Save the reviewed copy. Clear filters before exporting all three rows, then check the subjects and statuses in the export. Issue the RFI through your normal project process.']
    ],
    outcomeTitle: 'Review tools built around the drawing, not a chat thread.',
    outcomes: [
      'Callouts connect a readable note to an exact point on the sheet.',
      'Revision clouds make changed or questioned regions visible at a glance.',
      'Highlights keep underlying text and linework visible; filled annotations can become highlight shapes from the style toolbar.',
      'Text sizing can be adjusted for on-screen and printed readability.',
      'The Markup Table keeps annotations discoverable across a busy page.',
      'Measurement tools remain available when a review question also needs a quantity.'
    ],
    faq: [
      ['Is construction PDF markup free in PolyPDF?', 'Yes. PolyPDF Free includes markup, review, and scale calibration with no trial timer. You can create up to 3 hand-created measurements per document. Pro adds unlimited measurements, PDF content editing, toolset placement, Symbol Search, and other advanced workflows.'],
      ['What should I send with a reviewed construction PDF?', 'Send the marked PDF with its sheet and revision identified, plus the register needed by the receiving process. Clear filters for a full register, or document the filtered scope for a focused review. Reopen the files and reconcile their issue counts before distribution.'],
      ['What construction markups does PolyPDF support?', 'The current app includes text, callouts, highlights, shapes, freehand drawing, stamps, revision clouds, and measurement annotations. In 1.5.1 you can build interactive stamps on a blank canvas, prompt for placement values, and optionally save the template to a toolset.'],
      ['Can I use PolyPDF for RFIs or punch notes?', 'You can place RFI and punch-related comments directly on the relevant sheet and save the marked PDF. PolyPDF is the drawing workspace; your project’s formal routing and approval process can remain unchanged.'],
      ['Can recipients read the marked PDF without PolyPDF?', 'PolyPDF can save and export PDF output for normal document handoff. As with any PDF workflow, verify the exported file in the recipient’s viewer when interoperability is critical.']
    ],
    related: [
      ['/blog/pdf-markup-table-rfi-punch-list', 'Build an RFI or punch register'],
      ['/blog/compare-pdf-drawing-revisions', 'Review drawing revisions'],
      ['/blog/create-interactive-pdf-stamps', 'Create an interactive review stamp'],
      ['/blog/digital-signature-vs-visual-signature-vs-seal', 'Signature and seal reference'],
      ['/compare-pdf-drawings', 'Compare drawing revisions'],
      ['/measure-pdf-on-mac', 'Measure PDF drawings on Mac'],
      ['/pdf-takeoff-software', 'PDF takeoff software']
    ]
  }),
  visualSearchPdfCount: landingPage({
    path: '/visual-search-pdf-count',
    source: 'landing_visual_search_count',
    eyebrow: 'Symbol Search (formerly Visual Search)',
    title: 'Find one drawing symbol, then count matching instances across the PDF.',
    lede: 'Capture a symbol from the sheet, let PolyPDF find visual matches, review the results, and commit the accepted set as a count series.',
    qualifier: 'Symbol Search is a PolyPDF Pro workflow. Capture one example, review every candidate, and commit the accepted matches as one linked Count series.',
    ...responsiveScreenshot(shotSymbolSearch768, shotSymbolSearch1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'M-201 in Symbol Search with 13 matches, the legend excluded and Count 12 ready',
    audience: 'For estimators and reviewers counting fixtures, devices, diffusers, outlets, symbols, or other repeated graphics on PDF drawings.',
    proofPoints: [
      ['Start with one', 'Capture a visual example'],
      ['Review matches', 'Accept the useful result set'],
      ['Commit counts', 'Linked series + worksheet']
    ],
    problemTitle: 'Auto-count is fastest when the human stays in control.',
    problemCopy: 'Drawing symbols vary with scan quality, line weight, rotation, and nearby geometry. PolyPDF treats Symbol Search as a reviewable workflow: you choose the example, inspect the candidate matches, and commit the results you are prepared to use.',
    workflowNote: 'The M-201 ceiling plan has three rows of four diffusers. A thirteenth symbol in the legend shows what to look for.',
    workflow: [
      ['Set up the count', 'On M-201, open Symbol Search, set Create to Count Series and enter Supply diffuser as the subject. Choose Current Page.'],
      ['Box one diffuser', 'Start at 84% confidence with Match rotations enabled and 15% scale tolerance. Drag around one complete square with a diagonal cross. Leave the room label outside the box.'],
      ['Review the candidates', 'Check each highlight. Use Previous or Next to focus the example in the legend and press Space to exclude it. Check for 13 matches and 12 selected.'],
      ['Check the worksheet', 'Choose Count 12. Open Measurements → Records and look for Supply diffuser with COUNT(12). If that differs from your plan count, review the markers on the sheet.', stepScreenshot(shotCount768, shotCount1536, 'Twelve linked markers on M-201 and a Supply diffuser total of 12 under Records')]
    ],
    outcomeTitle: 'A repeatable count you can check against the drawing.',
    outcomes: [
      'Works from visual symbol appearance rather than relying on searchable text.',
      'Keeps candidate matches reviewable and adjustable before the count is committed.',
      'Creates numbered count markers that can be audited against the sheet.',
      'Feeds accepted counts into the same worksheet as lengths and areas.',
      'Included with PolyPDF Pro, with no separate per-search count cap.'
    ],
    faq: [
      ['Is Symbol Search the same as OCR?', 'No. OCR looks for text. Symbol Search looks for regions that resemble the symbol example you capture from the drawing.'],
      ['Will it find every symbol perfectly?', 'Not on every drawing. Match quality depends on the source PDF, symbol consistency, rotation, scan quality, and the capture selection. Review the candidates before committing a count.'],
      ['Is Symbol Search included in the free version?', 'No. Symbol Search is a Pro workflow in the current PolyPDF release. The same Pro license also removes the limit on hand-created measurements, unlocks installed plugins, and enables Revision Package updates and publishing.']
    ],
    related: [
      ['/blog/count-pdf-symbols', 'Count symbols with Symbol Search'],
      ['/blog/pdf-takeoff-worked-example', 'PDF takeoff worked example'],
      ['/blog/calibrate-pdf-drawing-scale', 'Calibrate before measuring'],
      ['/pdf-takeoff-software', 'PDF takeoff software'],
      ['/measure-pdf-on-mac', 'Measure a PDF on Mac'],
      ['/construction-pdf-markup', 'Construction PDF markup']
    ]
  }),
  comparePdfDrawings: landingPage({
    path: '/compare-pdf-drawings',
    source: 'landing_drawing_comparison',
    eyebrow: 'Drawing revision comparison',
    title: 'Compare PDF drawings and make revision changes easier to inspect.',
    lede: 'Bring drawing versions into one desktop review workflow, inspect their differences, and mark the areas that need a decision, RFI, or handoff note.',
    qualifier: 'Built for the review that follows an addendum or revised issue: compare the two sheets, then record the decision, RFI, or coordination note on the drawing.',
    ...responsiveScreenshot(shotRevisionCompare768, shotRevisionCompare1536),
    imageWidth: 1920,
    imageHeight: 1050,
    imageAlt: 'PolyPDF comparison result showing four editable purple revision clouds and four matching rows in the Markup Table',
    audience: 'For architects, engineers, contractors, and owners reviewing addenda, coordination updates, redlines, and issued drawing revisions.',
    proofPoints: [
      ['See change', 'Revision-aware review'],
      ['Add context', 'Clouds and callouts'],
      ['Keep a record', 'Save the marked PDF']
    ],
    problemTitle: 'A detected change still needs project context.',
    problemCopy: 'A comparison can show that pixels differ, but the reviewer decides whether the change affects scope, constructability, pricing, or coordination. PolyPDF pairs visual comparison with markup tools so the next action can be recorded on the drawing.',
    workflowNote: 'The video demonstrates Overlay Pages. Use the steps below for Compare Documents, which produces a separate review file.',
    workflow: [
      ['Confirm the two source sheets', 'Open revision A of A-401. Check the sheet number, page size, orientation and scale against revision B.'],
      ['Run the drawing comparison', 'Choose Document → Compare Documents. Check Current File, choose Browse under Revised File and select revision B. Choose Compare and wait for the result to open in a new tab.'],
      ['Inspect each marked region', 'Show the Markup Table. On the A-401 example, select each of the four cloud rows and inspect the page. Check the title-block change separately from the plan changes.', stepScreenshot(shotRevisionCompare768, shotRevisionCompare1536, 'Comparison of A-401 revisions with four violet clouds and four rows in the Markup Table')],
      ['Record the required response', 'Add comments to the clouds that need clarification. Save the comparison under a new name and open it again to check the comments.']
    ],
    outcomeTitle: 'Move from “something changed” to a reviewable action.',
    outcomes: [
      'Supports a local desktop workflow for sensitive drawing sets.',
      'Keeps comparison findings beside normal PDF navigation and review tools.',
      'Lets reviewers add clouds and callouts around meaningful revision areas.',
      'Preserves a marked PDF that can enter the existing project record.',
      'Works on Mac and Windows for mixed-platform project teams.'
    ],
    faq: [
      ['Is PDF drawing comparison free in PolyPDF?', 'Compare Documents is available in Free and Pro on Mac and Windows. Free also includes markup and review. Colored overlays require Pro, as do creating, updating, and publishing Revision Packages. Free can view and navigate existing Revision Packages.'],
      ['How is a PDF comparison different from an overlay?', 'Compare Documents detects rendered differences and creates a separate comparison PDF, normally with editable revision clouds. Overlay Pages superimposes page snapshots for visual inspection with color and opacity controls; it does not automatically list detected changes.'],
      ['Why does nearly the whole drawing look changed?', 'Check page identity and order, crop, rotation, plot scale, and alignment. Shifted or stretched scans can create widespread visual differences. Resolve those mismatches before treating detected regions as design changes.'],
      ['What should I check before comparing two drawings?', 'Confirm the sheet identity, revision, orientation, page size, and scale. A shifted scan or differently cropped sheet can create visual differences that are not design changes.'],
      ['Does comparison replace a formal revision review?', 'No. It helps focus attention, but the issued revision record and a qualified reviewer remain authoritative. Every detected difference still needs context.'],
      ['Can I mark up the differences afterward?', 'Yes. Use revision clouds, callouts, text, shapes, and stamps to record what the team needs to review or act on.'],
      ['Should I use Compare Documents or a Revision Package?', 'Use Compare Documents for a focused visual diff between two PDFs. Use a Revision Package when a complete drawing issue needs sheet reconciliation, carried review work, change and impact review, references, and controlled publication.']
    ],
    related: [
      ['/revision-packages', 'Manage a complete drawing issue'],
      ['/blog/compare-pdf-drawing-revisions', 'Drawing revision review guide'],
      ['/blog/pdf-markup-table-rfi-punch-list', 'Turn findings into a review register'],
      ['/blog/prepare-issued-pdf-set', 'Prepare an issued PDF set'],
      ['/construction-pdf-markup', 'Construction PDF markup'],
      ['/visual-search-pdf-count', 'Count repeated PDF symbols'],
      ['/measure-pdf-on-mac', 'Measure PDF drawings on Mac']
    ]
  })
});

export const landingPageRoutes = Object.values(landingPages);
