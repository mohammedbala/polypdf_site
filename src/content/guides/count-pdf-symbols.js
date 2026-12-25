import symbolSearchReviewImage from '../../assets/screenshots/guide-symbol-review-1643.png';
import committedCountImage from '../../assets/screenshots/guide-symbol-count-1643.png';

const committedCountCaption =
  'After Count 12, the same M-201 sheet has 12 linked Supply diffuser markers. Open Measurements › Records and check that COUNT(12) agrees with the plan.';

const countPdfSymbolsGuide = {
  slug: 'count-pdf-symbols',
  title: 'How to Count Symbols in a PDF Drawing',
  date: '2026-08-19',
  dateLabel: 'August 19, 2026',
  dateModified: '2026-12-25',
  author: 'The PolyPDF team',
  readingTime: '9 min read',
  tag: 'Review & Markup',
  excerpt:
    'Use PolyPDF Pro Symbol Search to find repeated plan symbols, review every candidate, and commit the accepted matches as one linked Count series.',
  metaTitle: 'How to Count Symbols in a PDF Drawing | PolyPDF',
  metaDescription:
    'Count repeated symbols with PolyPDF Pro Symbol Search, including setup, candidate review, false-positive checks, and takeoff QA.',
  lede:
    'Symbol Search can turn one boxed example into a reviewable set of count candidates. The useful result comes from pairing that automation with a deliberate human check before anything is added to the PDF.',
  quickAnswer:
    'Choose Symbol Search, set the pages and matching options, then drag a close box around one clean example. PolyPDF highlights candidate matches without changing the document. Include or exclude each candidate, then choose Count to create one linked Count series. Treat the result as assisted counting: legends, schedules, similar symbols, and low-quality scans can all need manual correction.',
  lastVerified: '2026-12-21',
  productVersion: 'PolyPDF 1.6.43',
  imageCacheToken: 'guides-20261221',
  platforms: 'macOS',
  practiceFiles: ['symbol-count-demo.pdf'],
  drawingsCorrected: true,
  heroImage: {
    src: symbolSearchReviewImage,
    alt: 'M-201 in Symbol Search with 13 matches, 12 selected, the legend excluded and Count 12 ready',
    caption:
      'The legend contains a thirteenth diffuser. Excluding that match leaves three rows of four in the plan. The button reads Count 12.',
    width: 1920,
    height: 1050,
    provenance:
      'The drawing is our demo sheet rather than a real project.'
  },
  keywords: [
    'count symbols in PDF',
    'PDF symbol counter',
    'construction drawing symbol count',
    'PDF auto count',
    'plan takeoff count',
    'Symbol Search'
  ],
  sections: [
    {
      icon: 'search',
      title: 'What Symbol Search actually does',
      body: [
        {
          kind: 'p',
          text:
            'Symbol Search compares the visual sample you box with rendered regions of the pages you choose. It is useful for repeated plan marks such as diffusers, receptacles, fixtures, valves, or keyed details. It does not read the designer\'s intent, understand a legend, or decide which candidates belong in an estimate. The output is a set of proposed matches for you to review.'
        },
        {
          kind: 'p',
          text:
            'Matching runs on the device. You can search the current page, all pages, or a page range and adjust confidence, rotation matching, and scale tolerance. Until you press Count, the candidates are only a review overlay: the document and its takeoff records have not changed.'
        },
        {
          kind: 'note',
          text:
            'Use a human check even when every highlight looks plausible at first glance. A title-block symbol can be graphically identical to a plan symbol while representing no installed quantity.'
        }
      ]
    },
    {
      icon: 'steps',
      title: 'Step by step: run a symbol count',
      body: [
        {
          kind: 'ol',
          items: [
            'Open M-201 and locate the first supply diffuser in the upper left of the reflected ceiling plan.',
            'Choose Symbol Search on the toolbar. In Search › Symbol, set Create to Count Series.',
            'Set Subject to Supply diffuser. Use a separate series for each type of fixture.',
            'Choose Current Page, All Pages, or a specific page range. Start narrow when title blocks and legends repeat across many sheets.',
            'For this example use Current Page, 84% confidence, Match rotations on and 15% scale tolerance.',
            'Drag a tight box around one complete symbol. Avoid including its identifier, nearby walls, or dimension lines when those elements vary between placements.',
            'Use Previous or Next to focus the legend match, then press Space to exclude it. Check the selected total before committing.',
            'Choose Count only after the selected total matches what you can defend. PolyPDF converts the accepted candidates into one linked Count series under the subject you entered.'
          ]
        }
      ]
    },
    {
      icon: 'document',
      title: 'Worked example on M-201',
      body: [
        {
          kind: 'p',
          text:
            'The sample is the square with a diagonal cross. The circular return air symbol belongs to a different series. Inspect each room and the legend at the right.'
        },
        {
          kind: 'p',
          text:
            'Check for “13 matches — 12 selected”. Choose Count 12, then open Measurements › Records. If you see 13, check the legend before using the quantity.'
        },
        {
          kind: 'formula',
          label: 'What the run produced',
          formula: '13 − 1 = 12',
          explanation:
            'A count is only as good as its scope. Check for legend and detail copies of the symbol before the total goes anywhere.'
        },
        {
          kind: 'figure',
          src: committedCountImage,
          alt: 'PolyPDF dark mode showing 12 committed Supply diffuser count markers and a worksheet total of 12 with the legend excluded',
          caption: committedCountCaption,
          width: 1920,
          height: 1050
        }
      ]
    },
    {
      icon: 'table',
      title: 'Tune the search without hiding uncertainty',
      body: [
        {
          kind: 'table',
          caption: 'Symbol Search controls and their review tradeoffs',
          headers: ['Control', 'When to change it', 'What to re-check'],
          rows: [
            [
              'Confidence',
              'Lower it when real symbols are being missed; raise it when many look-alikes appear.',
              'A lower threshold usually increases both recall and false positives.'
            ],
            [
              'Match rotations',
              'Turn it on when the same mark appears at different orientations.',
              'Rotated linework or directional symbols may still need closer inspection.'
            ],
            [
              'Scale tolerance',
              'Broaden it when the same symbol is plotted at slightly different sizes.',
              'Similar symbols at other sizes can enter the candidate set.'
            ],
            [
              'Page scope',
              'Use a range for the discipline and revision you are actually counting.',
              'Legends, schedules, cover sheets, and duplicated details can inflate totals.'
            ]
          ]
        },
        {
          kind: 'p',
          text:
            'A cleaner sample is usually more valuable than repeatedly moving the confidence slider. If the box contains a room boundary, label, or hatch, the search may favor those pixels instead of the symbol. Capture one complete mark with as little changing context as practical.'
        }
      ]
    },
    {
      icon: 'shield',
      title: 'Quality checks before and after Count',
      body: [
        {
          kind: 'ul',
          items: [
            'Scan every highlighted location at a readable zoom, especially dense areas where candidates overlap other linework.',
            'Check legends, key plans, schedules, enlarged details, and title blocks for non-installation copies of the symbol.',
            'Compare the accepted total with room-by-room or zone-by-zone expectations instead of trusting one sheet-wide number.',
            'Look for already-counted markers before adding a second series over the same items.',
            'After committing, inspect the linked Count series in the takeoff and Markup Table and give it a specific subject.',
            'Save a review copy and preserve the source drawing so the basis of the count remains auditable.'
          ]
        },
        {
          kind: 'note',
          text:
            'Scanned, faint, skewed, compressed, or heavily marked-up sheets can reduce match quality. When the candidate set cannot be reviewed confidently, use manual Count or split the work into smaller page regions and reconcile the totals.'
        }
      ]
    },
    {
      icon: 'export',
      title: 'Free-tier behavior and downstream use',
      body: [
        {
          kind: 'p',
          text:
            'Symbol Search is a PolyPDF Pro workflow in the current release. Once Pro access admits a search, the accepted candidates can be committed as one linked Count series without a separate per-search count cap. The Free app separately supports up to three hand-created measurements per document.'
        },
        {
          kind: 'p',
          text:
            'Once committed, the matches behave as one linked Count series. Use a subject that survives export, then review the rows with the rest of the document\'s markups. If the total will support procurement or pricing, export the relevant takeoff or markup data and retain the reviewed PDF with it; the exported number should never be separated from its scope and revision.'
        }
      ]
    }
  ],
  faqs: [
    {
      question: 'Does Symbol Search change the PDF while it is searching?',
      answer:
        'No. Search results are candidates in a review overlay. The document changes only after you choose Count to commit the selected candidates.'
    },
    {
      question: 'Is PDF symbol counting fully automatic?',
      answer:
        'No. PolyPDF proposes visual matches, but a person must decide whether each match belongs in the requested scope. Legends and similar graphics are common reasons to exclude a candidate.'
    },
    {
      question: 'Can the free version run Symbol Search?',
      answer:
        'No. Symbol Search requires PolyPDF Pro in the current release. Free still includes markup, review, calibration, and up to three hand-created measurements per document.'
    },
    {
      question: 'Why did Symbol Search miss or over-count symbols?',
      answer:
        'The sample box, page scope, confidence, rotation setting, scale tolerance, scan quality, and surrounding linework all affect the candidate set. Capture a cleaner sample and review the matching controls one at a time.'
    }
  ],
  relatedSlugs: [
    'pdf-markup-table-rfi-punch-list',
    'compare-pdf-drawing-revisions'
  ],
  sources: [
    {
      label: 'PolyPDF Symbol Search',
      note: 'On-device matching and review controls in the Pro workflow.'
    },
    {
      label: 'M-201 · Supply diffuser',
      note: '13 − 1 = 12'
    }
  ],
  cta: {
    title: 'Review a symbol count on your own drawing',
    body:
      'Download PolyPDF for macOS or Windows, activate Pro, and run Symbol Search on your own drawing. Verify every candidate against the scope before using the total.',
    downloadSource: 'blog_count_pdf_symbols',
    buySource: 'website_blog_count_pdf_symbols',
    buyLabel: 'Unlock Symbol Search'
  }
};

export default countPdfSymbolsGuide;
