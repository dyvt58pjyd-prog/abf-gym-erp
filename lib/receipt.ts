import PDFDocument from "pdfkit";

export interface ReceiptData {
  gym: { gym_name?: string; address?: string; phone?: string; email?: string };
  title: string;
  invoice: string;
  date: string;
  rows: [string, string][];
  items?: { description: string; amount: string }[];
  total?: string;
  note?: string;
}

const RED = "#e50914";
const DARK = "#111116";
const GREY = "#6b7280";

function inr(s: string): string {
  return String(s ?? "").replace(/₹/g, "Rs. ");
}

export function buildReceiptPdf(data: ReceiptData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 42 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const gymName = data.gym?.gym_name || "Gym";
    const pageW = doc.page.width;
    const contentW = pageW - 84;

    // Red header band
    doc.rect(0, 0, pageW, 96).fill(RED);
    doc.fillColor("#ffffff").fontSize(26).font("Helvetica-Bold").text(gymName.toUpperCase(), 42, 24, { width: contentW });
    doc.fontSize(11).font("Helvetica").text(data.title, 42, 58, { width: contentW });
    if (data.gym?.address) {
      doc.fontSize(9).text(data.gym.address + (data.gym.phone ? "  |  " + data.gym.phone : ""), 42, 76, { width: contentW });
    }

    let y = 118;

    // Invoice box
    doc.fillColor(DARK).fontSize(10).font("Helvetica-Bold").text("INVOICE", 42, y);
    doc.fillColor(RED).fontSize(16).font("Helvetica-Bold").text(inr(data.invoice), 42, y + 14);
    doc.fillColor(GREY).fontSize(10).font("Helvetica").text("Date: " + data.date, pageW - 180, y + 4, { width: 138, align: "right" });
    y += 46;

    // Divider
    doc.moveTo(42, y).lineTo(pageW - 42, y).strokeColor("#e5e7eb").lineWidth(1).stroke();
    y += 14;

    // Rows
    for (const [k, v] of data.rows) {
      doc.fillColor(GREY).fontSize(10).font("Helvetica-Bold").text(inr(k).toUpperCase(), 42, y, { width: 150 });
      doc.fillColor(DARK).fontSize(11).font("Helvetica").text(inr(v), 192, y, { width: contentW - 150 });
      y += 20;
      if (y > doc.page.height - 80) {
        doc.addPage();
        y = 42;
      }
    }

    // Items table
    if (data.items && data.items.length) {
      y += 6;
      doc.moveTo(42, y).lineTo(pageW - 42, y).strokeColor("#e5e7eb").lineWidth(1).stroke();
      y += 10;
      doc.fillColor(GREY).fontSize(9).font("Helvetica-Bold").text("DESCRIPTION", 42, y, { width: contentW - 100 });
      doc.text("AMOUNT", pageW - 120, y, { width: 78, align: "right" });
      y += 16;
      for (const it of data.items) {
        doc.fillColor(DARK).fontSize(10).font("Helvetica").text(inr(it.description), 42, y, { width: contentW - 100 });
        doc.text(inr(it.amount), pageW - 120, y, { width: 78, align: "right" });
        y += 16;
        if (y > doc.page.height - 80) {
          doc.addPage();
          y = 42;
        }
      }
    }

    // Total
    if (data.total) {
      y += 6;
      doc.moveTo(42, y).lineTo(pageW - 42, y).strokeColor(DARK).lineWidth(1.5).stroke();
      y += 10;
      doc.fillColor(DARK).fontSize(12).font("Helvetica-Bold").text("TOTAL", 42, y, { width: contentW - 100 });
      doc.fillColor(RED).fontSize(14).font("Helvetica-Bold").text(inr(data.total), pageW - 120, y - 2, { width: 78, align: "right" });
      y += 26;
    }

    // Note
    if (data.note) {
      y += 8;
      doc.fillColor(GREY).fontSize(9).font("Helvetica-Oblique").text(inr(data.note), 42, y, { width: contentW });
      y += 24;
    }

    // Footer
    const footerY = doc.page.height - 50;
    doc.moveTo(42, footerY).lineTo(pageW - 42, footerY).strokeColor("#e5e7eb").lineWidth(1).stroke();
    doc.fillColor(GREY).fontSize(8).font("Helvetica").text(
      "This is a computer generated receipt. Thank you for choosing " + gymName + ".",
      42,
      footerY + 8,
      { width: contentW, align: "center" },
    );

    doc.end();
  });
}
