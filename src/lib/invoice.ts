import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceData {
  businessName: string;
  logoDataUrl: string | null;
  guestName: string;
  guestPhone: string;
  invoiceNumber: string;
  date: string;
  roomCharges: InvoiceLineItem[];
  meals: InvoiceLineItem[];
  customItems: InvoiceLineItem[];
  serviceFeePct: number;
  taxPct: number;
  notes: string;
}

export const lineTotal = (i: InvoiceLineItem) => i.qty * i.unitPrice;

export const computeTotals = (data: InvoiceData) => {
  const all = [...data.roomCharges, ...data.meals, ...data.customItems];
  const subtotal = all.reduce((s, i) => s + lineTotal(i), 0);
  const serviceFee = (subtotal * data.serviceFeePct) / 100;
  const tax = ((subtotal + serviceFee) * data.taxPct) / 100;
  const total = subtotal + serviceFee + tax;
  return { subtotal, serviceFee, tax, total };
};

const fmt = (n: number) => `LKR ${n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function generateInvoicePdf(data: InvoiceData): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = margin;

  // Logo
  if (data.logoDataUrl) {
    try {
      doc.addImage(data.logoDataUrl, "PNG", margin, y, 60, 60);
    } catch {
      // ignore bad image
    }
  }

  // Business name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(data.businessName || "Invoice", pageWidth - margin, y + 20, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Invoice #${data.invoiceNumber}`, pageWidth - margin, y + 38, { align: "right" });
  doc.text(data.date, pageWidth - margin, y + 52, { align: "right" });
  doc.setTextColor(0);

  y += 90;

  // Bill to
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Bill To:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.text(data.guestName || "-", margin, y + 16);
  if (data.guestPhone) doc.text(data.guestPhone, margin, y + 30);
  y += 50;

  // Combine items with section labels
  const rows: (string | number)[][] = [];
  const pushSection = (label: string, items: InvoiceLineItem[]) => {
    items.forEach((i) => {
      rows.push([
        `${label}: ${i.description || "-"}`,
        i.qty,
        fmt(i.unitPrice),
        fmt(lineTotal(i)),
      ]);
    });
  };
  pushSection("Room", data.roomCharges);
  pushSection("Meal", data.meals);
  pushSection("Other", data.customItems);

  autoTable(doc, {
    startY: y,
    head: [["Description", "Qty", "Unit Price", "Total"]],
    body: rows,
    theme: "striped",
    headStyles: { fillColor: [16, 130, 96], textColor: 255 },
    columnStyles: {
      1: { halign: "right", cellWidth: 50 },
      2: { halign: "right", cellWidth: 90 },
      3: { halign: "right", cellWidth: 100 },
    },
    margin: { left: margin, right: margin },
  });

  // Totals
  const totals = computeTotals(data);
  // @ts-expect-error - lastAutoTable is added by autoTable
  let cursorY: number = doc.lastAutoTable?.finalY ?? y;
  cursorY += 20;

  const totalsX = pageWidth - margin - 200;
  const valX = pageWidth - margin;
  const drawRow = (label: string, value: string, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 12 : 10);
    doc.text(label, totalsX, cursorY);
    doc.text(value, valX, cursorY, { align: "right" });
    cursorY += bold ? 18 : 14;
  };
  drawRow("Subtotal", fmt(totals.subtotal));
  if (data.serviceFeePct > 0) drawRow(`Service fee (${data.serviceFeePct}%)`, fmt(totals.serviceFee));
  if (data.taxPct > 0) drawRow(`Tax (${data.taxPct}%)`, fmt(totals.tax));
  cursorY += 4;
  drawRow("Total", fmt(totals.total), true);

  if (data.notes) {
    cursorY += 16;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Notes", margin, cursorY);
    doc.setFont("helvetica", "normal");
    cursorY += 14;
    const lines = doc.splitTextToSize(data.notes, pageWidth - margin * 2);
    doc.text(lines, margin, cursorY);
  }

  return doc;
}

export function buildWhatsAppMessage(data: InvoiceData): string {
  const t = computeTotals(data);
  const lines = [
    `*Invoice ${data.invoiceNumber}* — ${data.businessName}`,
    `Guest: ${data.guestName}`,
    "",
  ];
  const section = (label: string, items: InvoiceLineItem[]) => {
    items.forEach((i) => {
      lines.push(`• ${label}: ${i.description} × ${i.qty} — ${fmt(lineTotal(i))}`);
    });
  };
  section("Room", data.roomCharges);
  section("Meal", data.meals);
  section("Other", data.customItems);
  lines.push("");
  lines.push(`Subtotal: ${fmt(t.subtotal)}`);
  if (data.serviceFeePct > 0) lines.push(`Service fee (${data.serviceFeePct}%): ${fmt(t.serviceFee)}`);
  if (data.taxPct > 0) lines.push(`Tax (${data.taxPct}%): ${fmt(t.tax)}`);
  lines.push(`*Total: ${fmt(t.total)}*`);
  if (data.notes) {
    lines.push("");
    lines.push(data.notes);
  }
  return lines.join("\n");
}

export function openWhatsApp(phone: string, message: string) {
  const cleaned = phone.replace(/[^\d]/g, "");
  const url = `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
