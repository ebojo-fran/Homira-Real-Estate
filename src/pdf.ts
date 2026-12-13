import { agents, plans, subdivisionOf } from "./data";
import { propertyById, type Receipt } from "./store";

// jsPDF's built-in fonts lack the peso glyph, so the PDF uses "PHP".
const php = (n: number) => "PHP " + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export async function downloadReceiptPdf(r: Receipt) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const p = propertyById(r.propertyId)!;
  const sub = subdivisionOf(p);
  const agent = agents.find((a) => a.id === r.agentId);
  const plan = plans.find((x) => x.id === r.planId);
  const W = doc.internal.pageSize.getWidth();
  const navy: [number, number, number] = [6, 43, 99];

  doc.setFillColor(...navy);
  doc.rect(0, 0, W, 110, "F");
  doc.setFillColor(243, 211, 182);
  doc.roundedRect(48, 36, 38, 38, 8, 8, "F");
  doc.setDrawColor(...navy);
  doc.setLineWidth(3);
  doc.line(55, 58, 67, 46);
  doc.line(67, 46, 79, 58);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("HOMIRA", 98, 63);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("OFFICIAL RECEIPT", W - 48, 50, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(r.no, W - 48, 68, { align: "right" });

  doc.setTextColor(30, 36, 51);
  let y = 150;
  const row = (label: string, value: string, bold = false) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(95, 102, 117);
    doc.text(label, 48, y);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(30, 36, 51);
    doc.setFontSize(bold ? 12 : 10.5);
    doc.text(value, W - 48, y, { align: "right" });
    y += 24;
  };
  const heading = (t: string) => {
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(184, 134, 79);
    doc.text(t.toUpperCase(), 48, y);
    doc.setDrawColor(230, 227, 222);
    doc.setLineWidth(0.8);
    doc.line(48, y + 8, W - 48, y + 8);
    y += 30;
  };

  row("Date issued", new Date(r.issued).toLocaleString("en-PH", { dateStyle: "long", timeStyle: "short" }));
  row("Status", r.status.toUpperCase(), true);
  heading("Client");
  row("Name", r.clientName);
  row("Email", r.clientEmail);
  row("Contact number", r.clientPhone);
  heading("Property");
  row("House", p.name);
  row("HOMIRA ID No.", p.id);
  row("Location", `Lot ${p.lot}, ${sub.name}, ${sub.city}`);
  row("Agent", agent?.name ?? "");
  row("Viewing", r.viewing);
  heading("Payment");
  row("Reservation plan", `Plan ${r.planId} - ${plan?.name}`);
  row("Payment option", r.option === "full" ? "Full payment" : `Term payment (${r.term} years)`);
  row("Paid today via", r.method);
  if (r.monthlyMethod) row("Monthly payments via", r.monthlyMethod);
  row("Remaining balance", php(r.remaining));

  y += 10;
  doc.setFillColor(251, 244, 236);
  doc.roundedRect(48, y, W - 96, 64, 8, 8, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(95, 102, 117);
  doc.text("AMOUNT PAID", 68, y + 37);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...navy);
  doc.text(php(r.amountPaid), W - 68, y + 40, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(140, 140, 140);
  doc.text("HOMIRA Realty Inc. · 28/F HOMIRA Tower, 6789 Ayala Avenue, Makati City · hello@homira.ph · +63 2 8888 4664", W / 2, 800, { align: "center" });
  doc.text("This is a system-generated receipt. Thank you for choosing HOMIRA.", W / 2, 814, { align: "center" });
  doc.save(`HOMIRA-Receipt-${r.no}.pdf`);
}
