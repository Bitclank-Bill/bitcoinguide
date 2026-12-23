// From base44/functions/generateDiceEntropyPdf/entry.ts (Bitcoin Guide export, 3 Nov). Changed since: the imports, the old upload call (now req.site.save) and the image
// addresses, which now point at the site's own copies. scripts/build-pdfs.mjs runs it at build time.
// The words come from src/content/dice.js, which the page (src/pages/DiceEntropy.jsx) uses too.
import { jsPDF } from 'jspdf';
import { COLDCARD, EXAMPLE, FINAL, HARDWARE, INTRO, NOTES, RECORD, REMINDER, SPARROW, STEPS, VERIFY, WARNING, WHY_BASE_10 } from '../src/content/dice.js';

/** The page's marked-up words as plain text for paper: links show their address, and the arrow the font lacks becomes ">". */
export const plain = (s) => s
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => { const to = href.replace(/^https:\/\//, '').replace(/\/$/, ''); return href.startsWith('/') || to === label ? label : `${label} (${to})`; })
  .replace(/\*\*|`/g, '').replace(/\u2192/g, '>');

export default async function generate(req) {
  try {
    const site = req.site;

    const ink = [26, 29, 35];
    const verdigris = [46, 74, 63];
    const copper = [184, 115, 51];
    const parchment = [249, 247, 242];
    const lead = [140, 140, 140];
    const redDark = [153, 27, 27];
    const redBg = [254, 242, 242];

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const PW = doc.internal.pageSize.getWidth();
    const PH = doc.internal.pageSize.getHeight();
    const M = 56;
    const CW = PW - M * 2;
    let y = M;

    function bg() {
      doc.setFillColor(parchment[0], parchment[1], parchment[2]);
      doc.rect(0, 0, PW, PH, 'F');
    }
    bg();

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const tl = doc.splitTextToSize('Bitcoin Seed Dice & Restore Guide', CW);
    doc.text(tl, PW / 2, y + 10, { align: 'center' });
    y += tl.length * 24 + 20;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(lead[0], lead[1], lead[2]);
    doc.text('Offline instructions for generating a Bitcoin seed phrase with physical dice', PW / 2, y, { align: 'center' });
    y += 24;

    doc.setDrawColor(copper[0], copper[1], copper[2]);
    doc.setLineWidth(0.8);
    doc.line(PW / 2 - 30, y, PW / 2 + 30, y);
    y += 24;

    function space(n) {
      if (y + n > PH - M) {
        doc.addPage();
        bg();
        y = M;
      }
    }

    function heading(text) {
      space(50);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(verdigris[0], verdigris[1], verdigris[2]);
      const lines = doc.splitTextToSize(text, CW);
      space(lines.length * 18 + 16);
      doc.text(lines, M, y);
      y += lines.length * 18 + 6;
      doc.setDrawColor(copper[0], copper[1], copper[2]);
      doc.setLineWidth(0.6);
      doc.line(M, y, M + 36, y);
      y += 18;
    }

    function subheading(text) {
      space(30);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      const lines = doc.splitTextToSize(text, CW);
      space(lines.length * 16 + 10);
      doc.text(lines, M, y);
      y += lines.length * 16 + 4;
    }

    function para(text) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      const lines = doc.splitTextToSize(text, CW);
      for (const line of lines) {
        space(15);
        doc.text(line, M, y);
        y += 14;
      }
      y += 8;
    }

    function bullet(text, indent) {
      const ind = indent || 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      const lines = doc.splitTextToSize(text, CW - ind);
      space(15);
      doc.text('\u2022', M + (ind === 14 ? 0 : 14), y);
      for (const line of lines) {
        space(14);
        doc.text(line, M + ind, y);
        y += 14;
      }
      y += 6;
    }

    function numberedItem(num, text, indent) {
      const ind = indent || 20;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(verdigris[0], verdigris[1], verdigris[2]);
      space(15);
      doc.text(String(num) + '.', M, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(ink[0], ink[1], ink[2]);
      const lines = doc.splitTextToSize(text, CW - ind);
      for (const line of lines) {
        space(14);
        doc.text(line, M + ind, y);
        y += 14;
      }
      y += 6;
    }

    // --- CRITICAL WARNING BOX ---
    function warningBox(title, body, [line, fill] = [redDark, redBg]) {
      const boxPad = 12;
      space(100);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const titleLines = doc.splitTextToSize(title, CW - boxPad * 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      const bodyLines = doc.splitTextToSize(body, CW - boxPad * 2);
      const boxH = titleLines.length * 13 + 6 + bodyLines.length * 14 + boxPad * 2;
      space(boxH + 8);
      doc.setFillColor(...fill);
      doc.setDrawColor(...line);
      doc.setLineWidth(1.5);
      doc.roundedRect(M, y, CW, boxH, 4, 4, 'FD');
      let by = y + boxPad + 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...line);
      for (const line of titleLines) {
        doc.text(line, M + boxPad, by);
        by += 13;
      }
      by += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      for (const line of bodyLines) {
        doc.text(line, M + boxPad, by);
        by += 14;
      }
      y += boxH + 24;
    }

    const steps = (items) => items.forEach((s, i) => { numberedItem(i + 1, plain(s.text)); (s.sub || []).forEach((x) => bullet(plain(x), 28)); });
    const bullets = (items) => items.forEach((x) => bullet(plain(x)));
    const copperBox = [[146, 84, 26], [253, 246, 236]];

    warningBox(WARNING.title.toUpperCase(), plain(WARNING.text));

    // --- PART 1: GENERATING THE SEED ---
    heading('Part 1: Generating the Seed with Dice');
    para(plain(INTRO));

    subheading('Steps');
    steps(STEPS);
    para(plain(WHY_BASE_10));

    warningBox(EXAMPLE.title.toUpperCase(), [EXAMPLE.before, EXAMPLE.rolls, plain(EXAMPLE.middle), EXAMPLE.words, plain(EXAMPLE.after)].join('\n\n'), copperBox);

    subheading('Important Notes');
    bullets(NOTES);
    y += 8;

    warningBox(COLDCARD.title.toUpperCase(), [...COLDCARD.text, [...COLDCARD.links.map((l) => `${l.label}: ${l.href.replace('https://', '')}`), COLDCARD.read].join('\n')].join('\n\n'), copperBox);

    // --- PART 2: WHAT TO DO NEXT ---
    heading('Part 2: After Generating the Seed');

    subheading(`1. ${RECORD.title}`);
    para(plain(RECORD.intro));
    bullets(RECORD.items);
    para(plain(RECORD.after));

    subheading(`2. ${VERIFY.title}`);
    bullets(VERIFY.items);

    subheading(`3. ${SPARROW.title}`);
    para(plain(SPARROW.intro));
    steps(SPARROW.items);
    para(`Verification: ${plain(SPARROW.check)}`);

    subheading(`4. ${HARDWARE.title}`);
    para(plain(HARDWARE.intro));
    bullets(HARDWARE.items);
    para(plain(HARDWARE.after));
    para(plain(HARDWARE.best));

    subheading(`5. ${FINAL.title}`);
    bullets(FINAL.items);

    warningBox(REMINDER.title.toUpperCase(), plain(REMINDER.text));

    // Source
    space(30);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(lead[0], lead[1], lead[2]);
    doc.text('Source: iancoleman.io/bip39 \u2014 open-source, MIT licensed', M, y);
    y += 14;
    doc.text('Bitcoin Guide \u2014 bitcoinguide.app', M, y);

    // Page numbers
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(lead[0], lead[1], lead[2]);
      doc.text(String(i), PW / 2, PH - 20, { align: 'center' });
    }

    const pdfBytes = doc.output('arraybuffer');
    const file = new File([pdfBytes], 'Bitcoin-Seed-Dice-and-Restore-Guide.pdf', { type: 'application/pdf' });
    const result = await site.save({ file });

    return Response.json({ file_url: result.file_url, pages: totalPages });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}