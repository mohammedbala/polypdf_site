import blueprintScreenshot from '../../assets/screenshots/guide-blueprint-1643.png';

const library = '/samples/construction/';
const architecture = '02-Architectural-Revision-A';
const interiors = '10-Interiors-Finishes-and-Millwork';
const revision = '03-Architectural-Revision-B';

const post = {
  slug: 'how-to-read-blueprints',
  title: 'How to Read Blueprints with a Free Construction Drawing Set',
  date: '2026-12-18',
  dateLabel: 'December 18, 2026',
  dateModified: '2026-12-25',
  author: 'The PolyPDF team',
  readingTime: '6 min read',
  tag: 'Measure & Takeoff',
  excerpt: 'Find a room, follow a drawing reference, read its finish tag and catch a revision that changes two rooms without changing the total floor area.',
  metaTitle: 'How to Read Blueprints with Free PDF Plans | PolyPDF',
  metaDescription: 'Practice reading construction blueprints with free PDF plans. Decode room tags, find details, check scale and catch a revision using the answer key.',
  keywords: ['how to read blueprints', 'how to read construction blueprints', 'blueprint reading', 'how to read floor plans'],
  quickAnswer: 'To read construction blueprints, start with the title block and revision. Find the room on the floor plan, check the dimensions and follow the room number to the relevant trade drawing. Use its key to decode the symbols. Check the scale of each view before measuring it.',
  lede: 'A flooring supplier asks how much porcelain tile goes into Willow Creek Community Center. Two answers on the plans look convincing. One is ten times the other. You can settle the question with two PDFs, a pencil and the room numbers.',
  lastVerified: '2026-12-21',
  productVersion: 'PolyPDF 1.6.43',
  imageCacheToken: 'guides-20261221',
  platforms: 'macOS',
  heroImage: {
    src: blueprintScreenshot,
    alt: 'PolyPDF showing Willow Creek sheet A101, the first-floor plan, beside the architectural page thumbnails',
    caption: 'Open Revision A and select the first floor in Thumbnails. Check A101 in the title block before looking for the two north rooms. This screenshot shows the sheet before it was corrected on December 25, 2026. Section marks and some room names have moved, so use the downloaded PDF for the exercise.',
    provenance: 'Willow Creek Community Center practice set, architectural Revision A.',
    width: 1920,
    height: 1050
  },
  sections: [
    {
      icon: 'document',
      title: '1. Match the project and revision',
      body: [
        { kind: 'link', href: library + architecture + '.pdf', label: 'Open the architectural plans, Revision A (PDF)' },
        { kind: 'link', href: library + interiors + '.pdf', label: 'Open the interiors plans, Revision A (PDF)' },
        { kind: 'p', text: 'Open both files side by side. Each begins on PDF page 1, but those pages show different drawings. Look down the right edge for the title block. It identifies the project, drawing title, sheet number, issue date and revision.' },
        { kind: 'p', text: 'Check for WC-26-014, Revision A and September 15, 2026 on both sheets. The project is fictional. You can finish the exercise with any PDF reader, without registering or installing a measurement tool.' },
        {
          kind: 'table',
          caption: 'Where to look in this drawing set',
          headers: ['Question', 'Sheet', 'Where to find it'],
          rows: [
            ['Where is the room?', 'A101 · Ground Floor Plan', 'Architecture, page 1'],
            ['How does the building look from the side?', 'A201 · Elevations, Section & Wall Detail', 'Architecture, page 2'],
            ['Which rooms need tile?', 'I101 · Floor Finish Plan', 'Interiors, page 1']
          ]
        },
        { kind: 'note', text: 'On an actual project, use the drawing index and issue record to confirm which sheets belong together. Disciplines can have different revision dates. Ask for clarification if the set is incomplete.' }
      ]
    },
    {
      icon: 'map',
      title: '2. Find room 107 and follow a callout',
      body: [
        { kind: 'figure', src: library + 'previews/' + architecture + '--page-01.png', width: 1440, height: 960,
          alt: 'Willow Creek ground floor plan A101 with a central corridor and two restrooms on the south side',
          caption: 'Start at corridor 111. The north arrow points up, and the two restrooms sit below the corridor between the lobby and the mechanical room.' },
        { kind: 'p', text: 'A floor plan gives a view from above. Find the north arrow near the upper right of A101. Start at the exterior door at the west end of corridor 111 and trace the corridor east. On its south side, pass the admin office and the lobby. The next two doors open into Restroom A and Restroom B. Write down their room numbers, 107 and 108.' },
        { kind: 'p', text: 'Now find the two split circles, one above the plan and one below it. In each circle the top number is 3 and the lower half says A201. The broken line between them shows where the building is cut, and the black arrows show which way you are looking, here east. Turn to sheet A201 and find view 3. The title under it reads Transverse Building Section. A section is a cut through the building that shows the spaces under the roof. View 1 on the same sheet is the North Elevation. An elevation shows one outside face of the building.' },
        { kind: 'p', text: 'For a floor finish, go back to the plan. Use the elevation or section when you need vertical information, such as the height of a wall.' }
      ]
    },
    {
      icon: 'ruler',
      title: '3. Read the dimensions before using a ruler',
      body: [
        { kind: 'p', text: 'The four spans across the top of A101 each read 24′-0″. The prime marks mean feet and inches. Add the spans to get 96 ft. Along the right edge, 24 ft, 12 ft and 24 ft add to 60 ft. The overall dimensions along the other edges give you a second way to check both sums.' },
        { kind: 'p', text: 'The plan label says ¼″ = 1′-0″. On the original 36 × 24 inch sheet, a quarter inch represents one foot. A 24 ft room would span 6 inches on that print. A reduced print or a zoomed screen changes the apparent length.' },
        { kind: 'p', text: 'To check the PDF, calibrate the graphic scale from 0 to 20 ft. Measure the full width and depth independently. Look for 96 ft and 60 ft. If either reading disagrees, check the endpoints, units and file before using the result.' },
        { kind: 'note', text: 'A201 says “As noted.” Its north elevation uses ⅛ inch per foot, the section uses ¼ inch and the enlarged wall detail uses 1½ inches. Check the scale again each time you move between these views.' },
        { kind: 'link', href: '/blog/calibrate-pdf-drawing-scale/', label: 'Practice calibrating a PDF from a known span' }
      ]
    },
    {
      icon: 'search',
      title: '4. Match the room numbers to the finish key',
      body: [
        { kind: 'p', text: 'Open I101. Find rooms 107 and 108 again. Read the code beside each number and check it against the finish key on the right. Cover the area schedule for a moment. Can you identify the tile rooms and their combined floor area from their labels alone?' },
        { kind: 'figure', src: library + 'previews/' + interiors + '--page-01.png', width: 1440, height: 960,
          alt: 'Floor Finish Plan I101 shows the two F2 tile areas below the corridor and a finish key at right',
          caption: 'Compare the room tags with A101. I101 adds the finish codes. The grid is a visual clue, and the key identifies the material.' },
        { kind: 'p', text: 'Keep the sheet number beside every code. Look up P1 on A101, then on I101. The architecture sheet calls P1 an interior partition. The finish sheet uses P1 for painted partitions. The same letters can answer different questions.' }
      ]
    },
    {
      icon: 'check',
      title: '5. Check your tile answer',
      body: [
        { kind: 'formula', label: 'F2 porcelain tile', formula: '288 + 288 = 576 sq ft',
          explanation: 'Rooms 107 and 108 each show 288 SF. SF means square feet. The schedule uses room dimension boundaries and makes no deduction for wall thickness.' },
        { kind: 'p', text: 'The 5,760 sq ft figure on the title block covers the whole building. Multiply 96 by 60 to verify it. Then open the I101 schedule and add the 5,184 sq ft of F1 resilient flooring to the 576 sq ft of F2 tile. Both checks lead back to 5,760 sq ft.' },
        { kind: 'p', text: 'If you got 576 sq ft by reading room 103, you arrived at the right number for the wrong material. That meeting room has F1 flooring. A useful answer names the rooms, finish, sheet, revision and measurement basis.' },
        { kind: 'note', text: 'Sample record — I101 Rev A · rooms 107 and 108 · F2 porcelain tile · 576 sq ft to room dimension boundaries · waste excluded. The sheet’s 10% exercise allowance would bring the planning quantity to 633.6 sq ft before box rounding.' },
        { kind: 'link', href: '/blog/quantity-takeoff/', label: 'Turn the marked rooms into a quantity takeoff' }
      ]
    },
    {
      icon: 'compare',
      title: '6. Catch a revision that the total hides',
      body: [
        { kind: 'link', href: library + revision + '.pdf', label: 'Open the architectural plans, Revision B (PDF)' },
        { kind: 'p', text: 'Put A101 Revision B beside Revision A. Both show the same 96 ft by 60 ft outline. Work along the north wall. Which two rooms changed width? Use the room numbers to match them across the two sheets before you check the answers below.' },
        { kind: 'table', caption: 'Answer key for the north rooms', headers: ['Room', 'Rev A', 'Rev B', 'Area change'],
          rows: [
            ['103 · Meeting Room', '24 × 24 ft', '30 × 24 ft', '+144 sq ft'],
            ['104 · Maker Space', '24 × 24 ft', '18 × 24 ft', '−144 sq ft']
          ] },
        { kind: 'p', text: 'The partition moved 6 ft. Room 103 grew to 720 sq ft and room 104 shrank to 432 sq ft. Together they still cover 1,152 sq ft. Checking only the total would miss the change.' },
        { kind: 'p', text: 'I101 in this exercise still says Revision A. Before assigning finishes to the revised rooms, ask which finish plan governs the new layout. Keep the earlier quantity record tied to the sheets you used.' },
        { kind: 'link', href: '/blog/compare-pdf-drawing-revisions/', label: 'Review the changes between drawing revisions' }
      ]
    }
  ],
  faqs: [
    { question: 'Which blueprint should a beginner read first?', answer: 'Start with the drawing index if the set has one, then use the floor plan to locate a single room. Follow that room number to the drawing that answers your question, such as a floor finish plan.' },
    { question: 'How do I read 3 over A201 on a blueprint?', answer: 'In this example, 3 identifies the view and A201 identifies the sheet. The arrow beside the circle shows the viewing direction. On A201, find view 3 and read its title and scale. Check the project legend for the symbols used on your own set.' },
    { question: 'Can I read a construction plan without measuring software?', answer: 'Yes. The room labels, notes, dimensions and schedules provide enough information to solve this exercise. A calibrated PDF tool lets you check drawn distances separately.' }
  ],
  relatedSlugs: ['quantity-takeoff', 'calibrate-pdf-drawing-scale', 'compare-pdf-drawing-revisions'],
  sources: [
    { label: 'Willow Creek practice drawings and sheet previews', url: '/samples/' },
    { label: 'PDF scale accuracy checker', url: '/tools/pdf-scale-checker/' },
    { label: 'Free construction takeoff spreadsheet', url: '/tools/construction-takeoff-spreadsheet/' }
  ],
  cta: {
    title: 'Check your reading of A101',
    text: 'With PolyPDF Free on Mac or Windows, calibrate the plan, check the two outside dimensions and trace the footprint. Those three manual measurements fit the free limit for one document.',
    buyLabel: 'Compare Free and Pro',
    downloadSource: 'blog_read_blueprints',
    buySource: 'website_blog_read_blueprints'
  }
};

export default post;
