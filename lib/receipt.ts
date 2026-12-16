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

    // Red header band with rounded bottom feel
    doc.rect(0, 0, pageW, 110).fill(RED);
    doc.fillColor("#ffffff").fontSize(28).font("Helvetica-Bold").text(gymName.toUpperCase(), 42, 26, { width: contentW });
    doc.fontSize(12).font("Helvetica").text(data.title, 42, 62, { width: contentW });
    if (data.gym?.address) {
      doc.fontSize(9).text(data.gym.address + (data.gym.phone ? "   |   " + data.gym.phone : ""), 42, 84, { width: contentW });
    }

    let y = 132;

    // Invoice pill
    doc.roundedRect(42, y - 6, contentW, 52, 10).fill("#f9fafb").stroke("#e5e7eb");
    doc.fillColor(DARK).fontSize(9).font("Helvetica-Bold").text("INVOICE NUMBER", 56, y + 2);
    doc.fillColor(RED).fontSize(16).font("Helvetica-Bold").text(inr(data.invoice), 56, y + 16);
    doc.fillColor(GREY).fontSize(9).font("Helvetica").text("DATE", pageW - 140, y + 2, { width: 98, align: "right" });
    doc.fillColor(DARK).fontSize(11).font("Helvetica-Bold").text(data.date, pageW - 140, y + 16, { width: 98, align: "right" });
    y += 64;

    // Rows table
    doc.roundedRect(42, y, contentW, data.rows.length * 22 + 16, 10).fill("#ffffff").stroke("#e5e7eb");
    let ry = y + 10;
    for (const [k, v] of data.rows) {
      doc.fillColor(GREY).fontSize(9).font("Helvetica-Bold").text(inr(k).toUpperCase(), 56, ry, { width: 140 });
      doc.fillColor(DARK).fontSize(11).font("Helvetica").text(inr(v), 196, ry, { width: contentW - 168 });
      ry += 22;
      if (ry > doc.page.height - 90) {
        doc.addPage();
        ry = 42;
      }
    }
    y = ry + 12;

    // Items table
    if (data.items && data.items.length) {
      doc.fillColor(GREY).fontSize(9).font("Helvetica-Bold").text("DESCRIPTION", 42, y);
      doc.text("AMOUNT", pageW - 120, y, { width: 78, align: "right" });
      y += 14;
      doc.moveTo(42, y).lineTo(pageW - 42, y).strokeColor("#e5e7eb").lineWidth(1).stroke();
      y += 8;
      for (const it of data.items) {
        doc.fillColor(DARK).fontSize(10).font("Helvetica").text(inr(it.description), 42, y, { width: contentW - 100 });
        doc.text(inr(it.amount), pageW - 120, y, { width: 78, align: "right" });
        y += 16;
        if (y > doc.page.height - 90) {
          doc.addPage();
          y = 42;
        }
      }
      y += 4;
    }

    // Total
    if (data.total) {
      doc.roundedRect(42, y, contentW, 40, 10).fill(RED);
      doc.fillColor("#ffffff").fontSize(12).font("Helvetica-Bold").text("TOTAL PAID", 56, y + 13);
      doc.fontSize(18).font("Helvetica-Bold").text(inr(data.total), pageW - 140, y + 10, { width: 98, align: "right" });
      y += 52;
    }

    // Note
    if (data.note) {
      doc.fillColor(GREY).fontSize(9).font("Helvetica-Oblique").text(inr(data.note), 42, y, { width: contentW });
      y += 24;
    }

    // Footer
    const footerY = doc.page.height - 56;
    doc.moveTo(42, footerY).lineTo(pageW - 42, footerY).strokeColor("#e5e7eb").lineWidth(1).stroke();
    doc.fillColor(GREY).fontSize(8).font("Helvetica").text(
      "Computer generated receipt. Thank you for choosing " + gymName + ". No signature required.",
      42,
      footerY + 10,
      { width: contentW, align: "center" },
    );

    doc.end();
  });
}
