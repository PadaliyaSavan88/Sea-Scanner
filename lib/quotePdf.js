/**
 * Client-side PDF generation for freight quotations using jsPDF.
 * Produces a clean A4 quote document with Seakraft Logistics branding.
 */

export async function downloadQuotePDF(qt) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const W  = 210;
  const M  = 16;  // margin
  const CW = W - M * 2;  // content width

  // ── Header band ──────────────────────────────────────────────────
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('SEAKRAFT LOGISTICS', M, 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('NVOCC  ·  Singapore', M, 18);
  doc.text('Ocean Freight Quotation', M, 23);

  // Quote number top-right
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(qt.quoteNumber || 'Q-DRAFT', W - M, 14, { align: 'right' });
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text(`Valid until: ${qt.validUntil ? new Date(qt.validUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}`, W - M, 20, { align: 'right' });

  // ── Meta row ─────────────────────────────────────────────────────
  let y = 36;
  const metaItems = [
    ['Client',    qt.client?.name || '—'],
    ['Route',     `${qt.origin} → ${qt.destination}`],
    ['Container', `${qt.containerType} · ${qt.incoterms}`],
    ['Carrier',   qt.carrierName || '—'],
    ['Date',      new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })],
  ];

  doc.setFontSize(8);
  const colW = CW / metaItems.length;
  metaItems.forEach(([label, value], i) => {
    const x = M + i * colW;
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text(label.toUpperCase(), x, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(value, x, y + 5);
  });

  // ── Charges table ────────────────────────────────────────────────
  y = 54;
  doc.setFillColor(241, 245, 249);
  doc.rect(M, y, CW, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('CHARGE', M + 3, y + 4.5);
  doc.text('AMOUNT (USD)', W - M - 3, y + 4.5, { align: 'right' });
  y += 9;

  const charges = [
    ['Ocean Freight', qt.ocean],
    ['BAF (Bunker Adjustment Factor)', qt.baf],
    ['CAF (Currency Adjustment Factor)', qt.caf],
    ['THC (Terminal Handling Charge)', qt.thc],
    ['Documentation', qt.doc],
    ['ISPS Security Surcharge', qt.isps],
  ].filter(([, v]) => v > 0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  charges.forEach(([label, value], i) => {
    if (i % 2 === 0) {
      doc.setFillColor(250, 251, 252);
      doc.rect(M, y - 1, CW, 7, 'F');
    }
    doc.setTextColor(30, 41, 59);
    doc.text(label, M + 3, y + 4);
    doc.setFont('helvetica', 'bold');
    doc.text(`${qt.currency || 'USD'} ${Number(value).toLocaleString()}`, W - M - 3, y + 4, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    y += 7;
  });

  // Subtotal
  y += 2;
  doc.setDrawColor(203, 213, 225);
  doc.line(M, y, W - M, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal', M + 3, y);
  doc.setFont('helvetica', 'bold');
  doc.text(`${qt.currency || 'USD'} ${Number(qt.subtotal).toLocaleString()}`, W - M - 3, y, { align: 'right' });

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Margin (${qt.margin}%)`, M + 3, y);
  doc.setFont('helvetica', 'bold');
  doc.text(`+ ${qt.currency || 'USD'} ${(Number(qt.total) - Number(qt.subtotal)).toLocaleString()}`, W - M - 3, y, { align: 'right' });

  // Total box
  y += 8;
  doc.setFillColor(14, 116, 144);
  doc.roundedRect(M, y, CW, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL LANDED COST', M + 5, y + 5.5);
  doc.setFontSize(14);
  doc.text(`${qt.currency || 'USD'} ${Number(qt.total).toLocaleString()}`, W - M - 5, y + 9, { align: 'right' });

  // ── Footer ────────────────────────────────────────────────────────
  y = 275;
  doc.setDrawColor(203, 213, 225);
  doc.line(M, y, W - M, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('This quotation is subject to availability and carrier confirmation. Rates are valid for the period stated above.', M, y);
  doc.text('Seakraft Logistics Pte. Ltd.  ·  Singapore  ·  Powered by Susea Pricing OS', M, y + 5);

  doc.save(`${qt.quoteNumber || 'quotation'}.pdf`);
}
