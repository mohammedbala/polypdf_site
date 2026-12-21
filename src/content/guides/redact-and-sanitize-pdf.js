import redactionSearchResultScreenshot from '../../assets/screenshots/guide-redact-search-1643.png';
import redactionBeforeScreenshot from '../../assets/screenshots/guide-redact-start-1643.png';
import redactionMarkedScreenshot from '../../assets/screenshots/guide-redact-mark-1643.png';
import redactionConfirmationScreenshot from '../../assets/screenshots/guide-redact-prompt-1643.png';
import redactionAppliedScreenshot from '../../assets/screenshots/guide-redact-result-1643.png';
import sanitizeOptionsScreenshot from '../../assets/screenshots/guide-sanitize-1643.png';
import sanitizeResultScreenshot from '../../assets/screenshots/guide-sanitize-result-1643.png';

const captureProvenance = '';

const post = {
  slug: 'redact-and-sanitize-pdf',
  title: 'How to Redact and Sanitize a PDF: Limits to Know',
  date: '2026-08-19',
  dateLabel: 'August 19, 2026',
  dateModified: '2026-12-21',
  author: 'The PolyPDF team',
  readingTime: '12 min read',
  tag: 'Document Security',
  excerpt:
    'Use PolyPDF redaction for supported searchable text, understand what sanitation can miss, and independently inspect the saved copy before release.',
  metaTitle: 'Redact and Sanitize a PDF: PolyPDF Limits',
  metaDescription:
    'Learn what PolyPDF redaction and sanitation can remove, what can survive, and how to verify a saved PDF before deciding whether it is safe to share.',
  lede:
    'A black rectangle is not redaction, and a finished sanitation pass does not mean every hidden object was found. PolyPDF removes ordinary searchable text under a marked region and clears the structures you select, but confidential release still needs checks that match the content actually inside the PDF.',
  quickAnswer:
    'Removing ordinary searchable text does not generalize to every PDF structure. Save a copy, reopen it and check search, extraction and page objects. Inspect images and outlines separately because the black area is never the check. Sanitize Document removed metadata and a script in our test. A page attachment survived.',
  lastVerified: '2026-12-21',
  productVersion: 'PolyPDF 1.6.43',
  imageCacheToken: 'guides-20261221',
  platforms: 'macOS',
  practiceFiles: ['Redaction-baseline.pdf'],
  heroImage: {
    src: redactionSearchResultScreenshot,
    alt: 'PolyPDF showing a reopened redaction result with a black region and Search reporting no matches for CASE-ORCHID-742',
    caption:
      'After saving and reopening the test copy, Search finds no matches for CASE-ORCHID-742. The black area covers the former text position. The separate image below remains intact.',
    width: 1920,
    height: 1050,
    provenance: captureProvenance
  },
  keywords: [
    'redact PDF safely',
    'sanitize PDF metadata',
    'remove hidden data from PDF',
    'PDF redaction limitations',
    'PDF redaction verification'
  ],
  sections: [
    {
      icon: 'shield',
      title: 'What redaction and Sanitize Document each handle',
      body: [
        {
          kind: 'p',
          text:
            'Redact targets supported searchable text under the marked area. Sanitize Document targets selected data elsewhere in the PDF. Check both outcomes separately. An opaque rectangle can hide text or graphics that remain in the file.'
        },
        {
          kind: 'figure',
          src: redactionBeforeScreenshot,
          alt: 'PolyPDF showing the text CASE-ORCHID-742 before redaction with a separate raster image below it',
          caption:
            'Before redaction: CASE-ORCHID-742 sits on the page as ordinary searchable text, with a raster image below it. Those are two different problems.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'note',
          text:
            'If PolyPDF reports that no text was removed, nothing was redacted — however black the page looks. Stop there and move that material to an approved content-removing workflow.'
        },
        {
          kind: 'table',
          caption: 'How each kind of content behaves',
          headers: ['Content or structure', 'What happens', 'What to do'],
          rows: [
            ['Searchable text', 'Removed when the marked region maps to the text-show operation', 'Reopen the saved copy, then search and extract to confirm'],
            ['Outlined or vector lettering', 'Can remain under the black fill while the command completes', 'Do not treat the black area as removal'],
            ['Raster and nested images', 'Top-level placements are detected; images nested in form content may not be', 'Use an image-aware workflow and inspect the output'],
            ['Metadata and catalog structures', 'Sanitize Document targets the categories you select', 'Inspect the saved file rather than assuming a full sweep'],
            ['Attachments and actions', 'An attachment placed directly on the page can survive the pass', 'Use structural inspection or a specialist sanitation process']
          ]
        },
        {
          kind: 'note',
          text:
            'PolyPDF declines pages it cannot rewrite safely — a page that draws its text through a reusable Form XObject, for example. A refusal is not a failure to work around; it means that page needs a different tool.'
        }
      ]
    },
    {
      icon: 'steps',
      title: 'A conservative workflow for supported searchable text',
      body: [
        {
          kind: 'ol',
          items: [
            'Duplicate the source PDF and keep the original where the working process cannot overwrite it.',
            'Confirm the target is ordinary searchable text by finding and selecting it. If it is a scan, an image, an outline, or a vector path, this workflow will not remove it.',
            'Choose Redact, then drag a tight box around CASE-ORCHID-742. Releasing the mouse opens Apply redaction. Check the region before continuing.',
            'Choose Redact to confirm. Stop if an image overlaps, the app refuses the operation or it reports no text removed. Check each occurrence separately.',
            'Save under a new candidate filename, close it, and reopen that exact saved file.',
            'Search and extract text from the whole saved file. Try selecting and copying across the former region and inspect it in a second recipient-style viewer.',
            'For confidential, regulated, privileged, or legally sensitive content, follow the organization’s approved redaction and inspection process even when these checks pass.'
          ]
        },
        {
          kind: 'figure',
          src: redactionMarkedScreenshot,
          alt: 'PolyPDF with a redaction region marked tightly over the text CASE-ORCHID-742',
          caption:
            'Drag over the identifier alone. Releasing the pointer opens the confirmation dialog.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'figure',
          src: redactionConfirmationScreenshot,
          alt: 'PolyPDF confirmation dialog for applying one marked redaction region',
          caption:
            'PolyPDF states what it is about to do before it touches the page, because applying a redaction rewrites content rather than covering it.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'figure',
          src: redactionAppliedScreenshot,
          alt: 'PolyPDF showing an applied black redaction region while the separate raster image remains visible',
          caption:
            'PolyPDF removed one text run. The adjacent image remains. Save a new copy and check the result after reopening.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'p',
          text:
            'For a token like this one, the saved file comes back empty under all three checks a reviewer can run: in-app Search, text extraction, and a byte search of the uncompressed file. Those checks cover text and nothing else. A single sheet can mix text operators, raster pixels, vector lettering, clipping paths, and reusable form content, and the image on this page was left exactly as it was.'
        }
      ]
    },
    {
      icon: 'warning',
      title: 'Treat images, outlines, and nested graphics as a separate problem',
      body: [
        {
          kind: 'p',
          text:
            'PolyPDF detects top-level image placements before applying a redaction, but that check does not recurse through every nested Form XObject, so an image embedded inside reusable form content can slip past it. Text converted to outlines is vector artwork rather than a text-show operation, and it can likewise remain beneath the fill.'
        },
        {
          kind: 'ul',
          items: [
            'Do not infer content type from appearance. Being able to search for a string tells you that it is text; it tells you nothing about the rest of the page.',
            'Do not flatten, rasterize, print, or cover a page and assume that step alone meets a security or records requirement.',
            'For a scanned page or image-based identifier, use an approved image-aware redaction tool and verify the resulting pixels and PDF structure.',
            'For outlined or vector lettering, require a process that removes or replaces the underlying drawing commands rather than adding an opaque shape.',
            'If you cannot independently inspect the final file, do not release sensitive material based on the PolyPDF result alone.'
          ]
        },
        {
          kind: 'note',
          text:
            'A second viewer is useful for visual interoperability, but it is not a forensic inspection tool. Confidential release may require text extraction, object inspection, and an approved review record.'
        }
      ]
    },
    {
      icon: 'document',
      title: 'Use Sanitize Document as a scoped cleanup pass',
      body: [
        {
          kind: 'p',
          text:
            'Sanitize Document offers separate choices for document metadata and XMP packets, page thumbnails, attachments, JavaScript and actions, and optional form or signature-field removal. Those labels describe what the pass targets; they are not a guarantee that every location in the PDF object graph is visited.'
        },
        {
          kind: 'figure',
          src: sanitizeOptionsScreenshot,
          alt: 'PolyPDF Sanitize Document dialog with metadata, thumbnails, attachments, and JavaScript selected and form removal switched off',
          caption:
            'Sanitize Document selects metadata, thumbnails, attachments, and JavaScript/actions by default, and leaves the destructive form and signature-field removal switched off.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'ul',
          items: [
            'The saved test copy had zero of the nine original metadata entries. Check the saved output of each job for remaining or newly written metadata.',
            'The catalog JavaScript name tree is removed. Actions reached through annotations, form fields, outlines, or nested chains are not guaranteed to go with it.',
            'Attachment cleanup is not exhaustive. With attachment cleanup selected, a direct FileAttachment annotation and its embedded payload survived the pass byte for byte.',
            'Page text and images stay exactly where they are, top-level images and images nested in a Form XObject alike. Sanitize Document is not a redaction step.',
            'Form and signature-field removal is destructive and off by default. Turn it on only when you intend to lose those fields.',
            'Keep the untouched source and save each candidate output under a distinct name so a partial cleanup does not replace the record copy.'
          ]
        },
        {
          kind: 'figure',
          src: sanitizeResultScreenshot,
          alt: 'PolyPDF after Sanitize Document with a footer reporting metadata and one JavaScript action entry removed',
          caption:
            'The dialog reports metadata and one JavaScript action removed. The saved test file still contained the 58-byte page attachment, even though the Attachments panel showed zero.',
          width: 1920,
          height: 1050,
          provenance: captureProvenance
        },
        {
          kind: 'note',
          text:
            'The result message counts what the pass removed, not what remains. Base a release decision on the saved file you inspected, not on the dialog labels or the completion message.'
        }
      ]
    },
    {
      icon: 'search',
      title: 'Verify the saved bytes, not the completion message',
      body: [
        {
          kind: 'p',
          text:
            'Close and reopen the exact candidate file so every check is based on saved bytes rather than the in-memory view. A complete review follows the information through more than one surface: rendered pages, searchable text, document properties, embedded-file structures, annotations, form fields, bookmarks, links, and actions.'
        },
        {
          kind: 'ul',
          items: [
            'Search for the full sensitive values and useful fragments, then run independent text extraction against every page.',
            'Inspect at high zoom and in a second PDF viewer, including print or export output when recipients use those paths.',
            'Use an approved structural inspection tool to inventory embedded files and inspect annotation, form, outline, and additional-action entries.',
            'Confirm page count, bookmarks, links, forms, signatures, layers, and print appearance still match the release requirements.',
            'Record the input filename or hash, output filename, reviewer, date, tool versions, and checks performed when the process requires an audit trail.'
          ]
        }
      ]
    },
    {
      icon: 'document',
      title: 'Worked example: rehearse on a file you can throw away',
      body: [
        {
          kind: 'p',
          text:
            'Before you touch a real file, build a throwaway PDF that resembles it: one identifier as ordinary searchable text, a raster image, and — if the real drawing has them — text drawn through a reusable Form XObject. Redact the identifier and watch which parts PolyPDF handles and which it declines. A page whose text comes from a Form XObject is declined outright rather than half-redacted, which is the behavior you want to see before a deadline rather than during one.'
        },
        {
          kind: 'p',
          text:
            'Apply the region, save under a new name, close the file, and reopen that exact file. Search for the identifier, extract the text of every page, and confirm the count comes back zero. Where it does not — or where the sensitive content was an image, an outline, or a vector path — that content needs a different tool.'
        },
        {
          kind: 'p',
          text:
            'Repeat the check on a disposable copy with metadata, a script and a page attachment. Inspect the saved objects and compare them with the original. An empty Attachments panel does not establish that all embedded files are gone.'
        },
        {
          kind: 'note',
          text:
            'A rehearsal tells you how PolyPDF behaves on your kind of drawing. It is not a reason to make PolyPDF the only redaction or sanitation control for sensitive documents.'
        }
      ]
    }
  ],
  faqs: [
    {
      question: 'Does drawing a black box permanently redact a PDF?',
      answer:
        'No. An opaque appearance can leave searchable text, vector paths, outlined lettering, or image pixels in the file. Confirm that supported text was actually removed and use a content-appropriate inspection process.'
    },
    {
      question: 'Can PolyPDF redact text inside a scanned page image?',
      answer:
        'No. PolyPDF detects some top-level image overlaps, but images nested inside form content can slip past that check, and redaction does not remove pixels. Use an approved image-aware workflow for scanned pages.'
    },
    {
      question: 'Does Sanitize Document remove every attachment and script?',
      answer:
        'No. The catalog JavaScript name tree is removed, but an attachment placed directly on the page can survive with its payload unchanged, and actions reached through annotations, form fields, outlines, or nested structures are not guaranteed to go with it. Inspect the saved PDF structurally.'
    },
    {
      question: 'Should I redact a digitally signed PDF?',
      answer:
        'Changing page content can invalidate a signature or be blocked by the file. Obtain an authorized unsigned source, complete the approved removal workflow, verify the new issue, and sign only after content changes are finished.'
    }
  ],
  relatedSlugs: [
    'ocr-scanned-pdf-drawings',
    'prepare-issued-pdf-set',
    'digital-signature-vs-visual-signature-vs-seal'
  ],
  sources: [
    {
      label: 'NIST SP 800-122: Guide to Protecting the Confidentiality of Personally Identifiable Information',
      url: 'https://csrc.nist.gov/pubs/sp/800/122/final'
    },
    {
      label: 'PolyPDF Redact and Sanitize Document',
      note: 'Redaction removes ordinary searchable text under a marked region; pages that draw text through a Form XObject are declined rather than partly redacted. Sanitize Document clears the categories you select and does not traverse every structure in the file.'
    }
  ],
  cta: {
    title: 'Rehearse on a file you can throw away',
    text:
      'Download PolyPDF for macOS or Windows and run text redaction and Sanitize Document on a disposable copy first. Do not make it your only release control when confidentiality depends on complete removal.',
    downloadSource: 'blog_redact_sanitize',
    buySource: 'website_blog_redact_sanitize'
  }
};

export default post;
