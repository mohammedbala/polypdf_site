import builderImage from '../../assets/screenshots/guide-stamp-builder-1643.png';
import blankImage from '../../assets/screenshots/guide-stamp-blank-1643.png';
import promptImage from '../../assets/screenshots/guide-stamp-prompt-1643.png';
import placedImage from '../../assets/screenshots/guide-stamp-placed-1643.png';

const figure = (src, alt, caption) => ({ kind: 'figure', src, alt, caption, width: 1920, height: 1050 });

const interactiveStampGuide = {
  slug: 'create-interactive-pdf-stamps',
  title: 'Create Interactive PDF Review Stamps',
  date: '2026-09-07',
  dateLabel: 'September 7, 2026',
  dateModified: '2026-12-25',
  author: 'The PolyPDF team',
  readingTime: '6 min read',
  tag: 'Markup & Review',
  excerpt: 'Build a review stamp from a blank canvas, arrange its fields, ask for details when placing it, and choose whether to save it for reuse.',
  metaTitle: 'Create Interactive PDF Review Stamps | PolyPDF',
  metaDescription: 'Build interactive PDF stamps in PolyPDF. Arrange fields, prompt for a reviewer, add an automatic date, and save reusable stamps on Mac or Windows.',
  keywords: ['create interactive PDF stamps', 'reusable PDF review stamp', 'PDF stamp with date and reviewer', 'PDF stamps Mac Windows'],
  quickAnswer: 'Open a PDF, open the arrow beside Stamp, and choose Create Interactive Stamp… Start with the empty canvas, add fields, set their values and appearance, and arrange them in the preview. Clear Add to toolset for a one-off stamp, or leave it checked to save a reusable template. Choose Insert on Page, click the drawing, complete the placement prompt, and choose Place Stamp.',
  lede: 'A review stamp can keep a fixed heading while asking for a different reviewer on every placement. This example builds a simple REVIEWED stamp with a reviewer and an automatic date on the M-101 practice sheet.',
  lastVerified: '2026-12-21',
  productVersion: 'PolyPDF 1.6.43',
  imageCacheToken: 'guides-20261221',
  platforms: 'macOS',
  practiceFiles: ['measurement-diagnostics.pdf'],
  drawingsCorrected: true,
  heroImage: { src: builderImage, alt: 'PolyPDF interactive stamp builder showing a REVIEWED heading, Morgan Lee reviewer, automatic date, and checked Add to toolset option', caption: 'Drawing Review uses a 180 × 84 pt canvas and three fields. REVIEWED is fixed, Reviewer is prompted, and Review date uses Current date. Morgan Lee is fictional sample data.', width: 1920, height: 1050 },
  sections: [
    {
      icon: 'seal', title: 'Start with a blank canvas',
      body: [
        { kind: 'ol', items: ['Open the PDF that will receive the stamp.', 'Open the arrow beside the Stamp toolbar button and choose Create Interactive Stamp…', 'Name it Drawing Review. Set Width (pt) to 180 and Height (pt) to 84. Choose the fill and border.', 'Choose Add Field to start the layout. A new stamp needs at least one field before it can be inserted.'] },
        figure(blankImage, 'PolyPDF new interactive stamp with a blank square canvas, no fields, and Add to toolset checked', 'Every new stamp starts with an empty 240 × 240 pt square. The open PDF and any selected annotation are not copied into the new stamp. Add to toolset is checked here.'),
        { kind: 'p', text: 'The canvas dimensions are PDF points, not the calibrated real-world units of the drawing. A rectangular review stamp is simply a canvas with different width and height values.' }
      ]
    },
    {
      icon: 'table', title: 'Give each field a clear job',
      body: [
        { kind: 'p', text: 'Select a field to edit its Label, Type, default value, placement behavior, position, size, font, ink color, alignment, bold, and italic settings. Labels identify the field in the editor and placement prompt; the field value is what appears in the stamp.' },
        { kind: 'table', caption: 'The three fields in this example', headers: ['Field', 'Value', 'Ask when placing'], rows: [['Review status', 'Custom value: REVIEWED', 'Off; this heading stays fixed'], ['Reviewer', 'Custom value: Morgan Lee for this sample', 'On, with Required checked'], ['Review date', 'Current date', 'Off; refreshed automatically']] },
        { kind: 'p', text: 'For your own template, leave the reviewer default empty when every placement should require a fresh answer. Use Required for a prompted value that must be filled before placement.' },
        { kind: 'p', text: 'Default value can use a custom value, current user, current date, current time, document name, or page number. Automatic values are resolved for each new placement; they are not a promise that an already placed stamp will change later.' }
      ]
    },
    {
      icon: 'steps', title: 'Arrange and inspect the artwork',
      body: [
        { kind: 'ul', items: ['Drag a field to move it. Drag a side or corner handle to resize it.', 'Use Left, Top, Width, and Height for precise positions in PDF points.', 'Use Select all fields and Align fields… to align or distribute a group. Check whether alignment is relative to the stamp or the selection.', 'Use Focus field for close inspection and Fit stamp to check the complete layout.', 'Allow room for longer names and multiline answers. A preview with a short sample value does not establish that every future answer will fit.'] },
        { kind: 'p', text: 'Selection outlines, field labels, and resize handles belong to the editor. They are not part of the stamp that is placed or saved into the PDF.' }
      ]
    },
    {
      icon: 'seal', title: 'Choose one-off placement or a reusable tool',
      body: [
        { kind: 'p', text: 'In this session Add to toolset was checked and Save in toolset showed Custom Stamps. Clear the checkbox for a single placement. For reuse, leave it checked and choose a destination.' },
        { kind: 'ol', items: ['Choose Insert on Page.', 'Click the intended location on the PDF.', 'Review the values shown in the placement dialog. Fill every required prompted field.', 'Choose Place Stamp. Inspect the result and move or resize it as needed.', 'For another placement of a saved template, select it from the Stamp menu or its toolset and enter the new placement details.'] },
        figure(promptImage, 'PolyPDF Drawing Review placement dialog with required Reviewer entry, fixed REVIEWED heading, and automatic review date', 'The placement prompt asks for Reviewer. The fixed heading and automatic date are shown but disabled because Ask when placing is off for those fields.')
      ]
    },
    {
      icon: 'check', title: 'Save, reopen, and check the delivered PDF',
      body: [
        figure(placedImage, 'PolyPDF showing the completed review stamp selected below the sample floor plan with stamp style controls visible', 'The placed stamp is an ordinary PDF stamp annotation with a saved appearance. The editor’s field outlines are gone; the selection handles here are the normal controls for moving or resizing the placed annotation.'),
        { kind: 'p', text: 'Save your working copy, close it, and reopen the saved file. Check the text, size, orientation, and position. Open the same saved PDF in the viewer your recipient uses before relying on a project-specific exchange workflow.' },
        { kind: 'p', text: 'Use Properties to edit the values of a placed interactive stamp in PolyPDF. Editing a saved template changes future placements; it does not rewrite every stamp you have already placed. A recipient can view the saved appearance in a PDF viewer, but the PolyPDF template editor is not a cross-application feature.' },
        { kind: 'note', text: 'An interactive review stamp is visual annotation artwork. It does not create a certificate signature, execute imported PDF JavaScript, or calculate arbitrary stamp formulas. Certificate-backed signing remains a separate workflow.' }
      ]
    }
  ],
  faqs: [
    { question: 'Does a new stamp copy the open PDF page?', answer: 'No. Create Interactive Stamp starts with an empty canvas and no fields. It does not copy the page, selected artwork, or form fields from the PDF.' },
    { question: 'Do I have to save every stamp to a toolset?', answer: 'No. Clear Add to toolset for a single placement. Leave it checked and choose a destination to reuse the stamp.' },
    { question: 'Can I use a different reviewer and date for each placement?', answer: 'Yes. Turn on Ask when placing for the reviewer, and choose Current date for the date field. Automatic values refresh for each placement; existing stamps retain their saved values.' },
    { question: 'Is a review stamp a digital signature?', answer: 'A review stamp supplies visible artwork and field values. It does not create a certificate-backed signature or prove who approved the drawing. Use the separate digital signature workflow when cryptographic verification is required.' }
  ],
  relatedSlugs: ['pdf-markup-table-rfi-punch-list', 'digital-signature-vs-visual-signature-vs-seal', 'create-fillable-pdf-form'],
  sources: [{ label: 'PolyPDF 1.5.1 release notes', url: 'https://www.polypdf.com/downloads/PolyPDFMac-v1.5.1-23.html', note: 'Interactive stamps shipped for Mac and Windows in version 1.5.1, build 23.' }]
};

export default interactiveStampGuide;
