import visualResultScreenshot from '../../assets/screenshots/guide-signature-result-1643.png';
import certificateTechnicalScreenshot from '../../assets/screenshots/guide-technical-1643.png';
import certificateChooserScreenshot from '../../assets/screenshots/guide-signature-choice-1643.png';
import visualSignatureStylesScreenshot from '../../assets/screenshots/guide-signature-styles-1643.png';
import sealBuilderWarningScreenshot from '../../assets/screenshots/guide-seal-maker-1643.png';
import sealInsertedScreenshot from '../../assets/screenshots/guide-seal-placed-1643.png';

const post = {
  slug: 'digital-signature-vs-visual-signature-vs-seal',
  title: 'Digital vs Visual PDF Signatures vs Professional Seals',
  date: '2026-08-19',
  dateLabel: 'August 19, 2026',
  dateModified: '2026-12-21',
  author: 'The PolyPDF team',
  readingTime: '11 min read',
  tag: 'Signatures & Seals',
  excerpt:
    'Understand what a certificate-backed PDF signature verifies, what a visual signature mark does not, and why a professional seal is graphic artwork rather than a cryptographic signature.',
  metaTitle: 'Digital vs Visual PDF Signatures and Seals | PolyPDF',
  metaDescription:
    'Compare certificate-backed PDF signatures, visual marks, and professional seal artwork, including integrity, trust, limits, and a safe issue order.',
  lede:
    'A signature appearance, a cryptographic signature, and a professional seal can look related on a drawing, but they answer different questions. Confusing them can leave a polished page with no verifiable integrity—or a valid signature attached to an untrusted identity.',
  quickAnswer:
    'Use a Digital ID when a recipient needs to check signed PDF bytes. A typed or drawn signature creates a visual mark. Professional Seal Maker places artwork. Neither appearance proves a certificate was applied. Reopen the signed file and check signed bytes, recipient trust and later revisions separately.',
  lastVerified: '2026-12-21',
  productVersion: 'PolyPDF 1.6.43',
  imageCacheToken: 'guides-20261221',
  platforms: 'macOS',
  practiceFiles: ['signature-seal-test-sheet.pdf'],
  heroImage: {
    src: visualResultScreenshot,
    alt: 'Signatures lists Alex Example as Visual on S-001, with test seal artwork on the right and the certificate box still empty',
    caption:
      'On S-001, the middle box contains a visual signature and the right box contains a sample seal. The certificate box is empty. The Signatures panel lists one Visual entry.',
    width: 1920,
    height: 1050,
    provenance: ''
  },
  keywords: [
    'digital signature vs visual signature PDF',
    'PDF certificate signature',
    'professional seal PDF',
    'verify PDF signature integrity',
    'electronic seal drawing workflow'
  ],
  sections: [
    { icon: 'check', title: 'Saved appearances', body: [
      { kind: 'p', text: 'Save and reopen a working copy. Inspect the appearance on the page and the signature type in Signatures.' },
      { kind: 'p', text: 'A visual mark placed at an unsigned signature field remains visual artwork. The field can still be reported as unsigned by a verifier. A later certificate signature is a separate action; it must not inherit a false claim of validity from the earlier artwork.' },
      { kind: 'link', label: 'Create an interactive review stamp', href: '/blog/create-interactive-pdf-stamps/' }
    ] },
    {
      icon: 'table',
      title: 'Three marks, three different claims',
      body: [
        {
          kind: 'table',
          caption: 'What each PolyPDF option does and does not establish',
          headers: ['Option', 'What it provides', 'What it does not prove'],
          rows: [
            ['Certificate-backed signature', 'Cryptographic integrity check over signed PDF byte ranges', 'Automatic trust in the signer, authority, or legal effect'],
            ['Visual signature', 'A visible name or drawn/saved signature appearance', 'Cryptographic integrity or certificate identity'],
            ['Professional seal graphic', 'Seal artwork built from the profession, jurisdiction, and details you enter', 'A cryptographic signature, board approval, or permission to seal the document']
          ]
        },
        {
          kind: 'p',
          text:
            'Choose based on what the recipient must verify. A visual appearance may satisfy a presentation requirement. To detect whether protected bytes changed, use a certificate-backed signature. When a professional seal is required, review its artwork under the applicable board’s rules, then sign separately if cryptographic integrity is also required.'
        },
        {
          kind: 'note',
          text:
            'This guide explains product behavior, not whether a mark satisfies a contract, statute, licensing board, or court. Confirm those requirements with the responsible authority.'
        }
      ]
    },
    {
      icon: 'signature',
      title: 'Certificate signatures: integrity first, trust second',
      body: [
        {
          kind: 'p',
          text:
            'PolyPDF uses a Digital ID to create a CMS signature over defined PDF byte ranges. A verifier recalculates the digest and compares it with the signed data. If the bytes no longer match, integrity fails. This differs from inspecting a checkmark or signer name drawn on the page.'
        },
        {
          kind: 'figure',
          src: certificateTechnicalScreenshot,
          alt: 'PolyPDF Signatures panel with the certificate technical details expanded',
          caption:
            'On a separate signed test form, Technical details shows a valid byte range, CMS digest and CMS signature. Recipient trust is Untrusted. The signature covers an earlier revision and has no trusted timestamp.',
          width: 1920,
          height: 1050,
          provenance: ''
        },
        {
          kind: 'p',
          text:
            'Open Signatures and expand the entry. Check Signed bytes, Recipient trust, Signing-time evidence, Certificate status today and Later revisions independently. A passing byte check cannot establish who the recipient trusts.'
        }
      ]
    },
    {
      icon: 'signature',
      title: 'Choose a Digital ID or a visual signature',
      body: [
        {
          kind: 'figure',
          src: certificateChooserScreenshot,
          alt: 'Apply Signature with Sign with a Digital ID selected, Import PKCS#12 and the signing purpose control',
          caption:
            'In Signatures, choose Place Signature Field and drag a box. Open Apply Signature and choose Sign with a Digital ID. Select an approved ID or use Import PKCS#12… before Apply Certificate.',
          width: 1920,
          height: 1050,
          provenance: ''
        },
        {
          kind: 'p',
          text:
            'Visual mode can place a saved signature, a standard style, or a drawn mark, and the current release lets you choose its color. The placement is one undoable edit. That may suit an internal approval or a process where another system records identity and consent. It does not create a CMS signature and cannot tell a later viewer whether page bytes changed.'
        },
        {
          kind: 'figure',
          src: visualSignatureStylesScreenshot,
          alt: 'PolyPDF Apply Signature dialog showing Standard, Classic, Flourish, Handwritten, and Formal visual styles',
          caption:
            'For a visual mark choose Draw or type a signature. Enter a name, compare the five previews and choose Use Style. The result appears as Visual.',
          width: 1920,
          height: 1050,
          provenance: ''
        },
        {
          kind: 'ul',
          items: [
            'Do not describe a visual mark as digitally signed merely because it looks like handwriting or includes a date.',
            'A visual mark records what the page looked like. It does not record who applied it, or whether the bytes changed afterward.',
            'If integrity matters, pair the final visual layout with a certificate-backed signing step or the organization’s approved signing platform.',
            'Legal effect depends on context and governing rules; cryptographic capability alone does not decide enforceability.'
          ]
        }
      ]
    },
    {
      icon: 'seal',
      title: 'Professional seals: artwork plus professional responsibility',
      body: [
        {
          kind: 'p',
          text:
            'Open Plugins and choose Insert Professional Seal… The builder asks for a profession, jurisdiction, and the fields your seal needs, then places the finished seal on the page as an image-stamp annotation. The seal is graphic artwork: it carries no cryptographic signature, and PolyPDF does not verify license status or board compliance. Deciding that a document may be sealed, and standing behind that decision, remains the licensed professional’s own responsibility.'
        },
        {
          kind: 'figure',
          src: sealBuilderWarningScreenshot,
          alt: 'PolyPDF Professional Seal Maker showing a California civil seal built from placeholder data alongside its artwork-only warning',
          caption:
            'The seal builder, filled in with placeholder data. Its own warning states plainly that the output is graphic artwork rather than a cryptographic signature, and that license status and board compliance are not verified.',
          width: 1920,
          height: 1050,
          provenance: ''
        },
        {
          kind: 'figure',
          src: sealInsertedScreenshot,
          alt: 'PolyPDF showing a placeholder professional seal selected on an example drawing',
          caption:
            'The finished seal lands on the sheet as an image stamp you can still move, resize, or replace while the drawing is in progress.',
          width: 1920,
          height: 1050,
          provenance: ''
        },
        {
          kind: 'ul',
          items: [
            'Compare spelling, license number, profession, jurisdiction, and any dates against the professional’s authoritative records.',
            'Check current licensing-board rules for appearance, size, wording, electronic sealing, responsible control, and permitted documents.',
            'Keep the seal editable while drafting, then finish all page-content changes before certificate signing.',
            'Signing afterwards is a separate step. A certificate signature protects the finished bytes; it does not make the seal itself correct, current, or permitted.'
          ]
        },
        {
          kind: 'note',
          text:
            'A seal graphic can be visually accurate and still be used improperly. The licensed professional whose identity appears on it is responsible for the decision to apply and issue it.'
        }
      ]
    },
    {
      icon: 'steps',
      title: 'Worked use case: seal and sign a final drawing issue',
      body: [
        {
          kind: 'ol',
          items: [
            'Start with an authorized unsigned working copy and complete revisions, markups, page operations, headers, watermarks, and sanitation first.',
            'Generate the seal artwork, compare every field and its appearance with the applicable board requirements, and place it on the page.',
            'Have the responsible professional review the entire final document, not only the seal area.',
            'In Signatures, place or select the signature field. Choose Sign with a Digital ID, check the ID and signing purpose, then choose Apply Certificate.',
            'Save the signed output under the issue filename, close it, reopen it, and inspect the Signatures panel for the integrity result and certificate details.',
            'Send the exact saved file without further page-content edits. Ask the recipient to validate it in their own PDF viewer and under their trust policy.'
          ]
        },
        {
          kind: 'p',
          text:
            'This sequence keeps the roles clear: the seal communicates a professional designation, the professional supports the issue decision, and the certificate signature protects signed byte ranges. None substitutes for another.'
        }
      ]
    },
    {
      icon: 'shield',
      title: 'Read every validation field literally',
      body: [
        {
          kind: 'p',
          text:
            'The signed test form shows Untrusted and Changed. The signed bytes still verify. The later incremental changes were allowed by the level 3 certification policy on that file. Read Technical details before deciding whether a later revision is acceptable.'
        },
        {
          kind: 'p',
          text:
            'If a future result instead reports an invalid byte range, CMS digest, or CMS signature, the cryptographically checked content did not pass that test. Do not cover the warning or replace the appearance. Return to the authorized source, determine whether the change was expected, complete the new issue, and sign again with the proper identity.'
        },
        {
          kind: 'ul',
          items: [
            'Finish content editing before signing. Some certified signatures allow limited later actions, but page-content changes may be blocked or invalidate the signature.',
            'Verify the reopened saved file, not only the document still open after signing.',
            'Review integrity, certificate trust, revision coverage, permissions, timestamp, LTV, and revocation fields separately; one passing field does not supply what another one is missing.',
            'A self-signed identity is trusted only where someone has installed it. Recipients evaluate it under their own trust policy.',
            'Preserve the signed original. Do not use a print-to-PDF or image export as a replacement when verifiable signature data must survive.'
          ]
        }
      ]
    }
  ],
  faqs: [
    {
      question: 'Is a visual signature in PolyPDF a digital signature?',
      answer:
        'No. Visual mode places an appearance on the page but does not create a certificate-backed CMS signature or a cryptographic integrity check.'
    },
    {
      question: 'Does a valid PDF signature prove the signer is trusted?',
      answer:
        'No. In this example Signed bytes is Valid and Recipient trust is Untrusted. The recipient needs to check the identity and signing authority under their own policy.'
    },
    {
      question: 'Is a PolyPDF professional seal a cryptographic signature?',
      answer:
        'No. The plugin generates seal artwork as an image stamp. Use a separate Digital ID signing workflow when cryptographic integrity is required.'
    },
    {
      question: 'Can I edit a PDF after applying a certificate signature?',
      answer:
        'Finish the content before signing. Some policies allow limited later changes. In the test form a level 3 policy allowed the update, but the signature still covers the earlier revision.'
    }
  ],
  relatedSlugs: [
    'prepare-issued-pdf-set',
    'redact-and-sanitize-pdf',
    'introducing-polypdf-plugins'
  ],
  sources: [
    {
      label: 'NIST Computer Security Resource Center: Digital Signature glossary',
      url: 'https://csrc.nist.gov/glossary/term/digital_signature'
    },
    {
      label: 'RFC 5652: Cryptographic Message Syntax',
      url: 'https://www.rfc-editor.org/rfc/rfc5652'
    },
    {
      label: 'PolyPDF: Introducing PolyPDF Plugins',
      url: 'https://www.polypdf.com/blog/introducing-polypdf-plugins/'
    },
    {
      label: 'PolyPDF Signatures and Professional Seal Maker',
      note: 'The certificate used in this guide’s example is self-signed, and it carries no timestamp, long-term validation, or revocation information.'
    }
  ],
  cta: {
    title: 'Try both signature modes on your own drawing',
    text:
      'Download PolyPDF for macOS or Windows, compare visual and certificate signing on a spare copy of a drawing, and inspect the reopened certificate details before you commit to an issue workflow.',
    downloadSource: 'blog_signature_types_seals',
    buySource: 'website_blog_signature_types_seals'
  }
};

export default post;
