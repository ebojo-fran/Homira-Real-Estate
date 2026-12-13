import { computeBreakdown } from "./compute";
import { peso, RESERVATION_FEE, siteMaps, subdivisionOf, termRates, type Agent, type Property } from "./data";
import type { Transaction } from "./store";

const hasAny = (text: string, words: string[]) => words.some((w) => text.includes(w));

export function buildAgentReply(
  agent: Agent,
  property: Property,
  rawText: string,
  tx?: Transaction | null,
): string {
  const sub = subdivisionOf(property);
  const first = agent.name.split(" ")[0];
  const q = rawText.toLowerCase().trim();
  const replies: string[] = [];

  const planId = tx?.planId === "B" ? "B" : "A";
  const selectedTerm = tx?.term ?? 10;

  // 1. Specific property specs (bedrooms, baths, parking, size/area, lot)
  const asksBeds = hasAny(q, ["bed", "bedroom", "room", "kwarto"]);
  const asksBaths = hasAny(q, ["bath", "bathroom", "cr", "toilet", "restroom"]);
  const asksParking = hasAny(q, ["car", "park", "garage", "parking"]);
  const asksSize = hasAny(q, ["size", "area", "floor", "lot", "sqm", "m²", "big", "spacious", "wide"]);

  if (asksBeds || asksBaths || asksParking || asksSize) {
    const parts: string[] = [];
    if (asksBeds) parts.push(`${property.beds} bedrooms`);
    if (asksBaths) parts.push(`${property.baths} bathrooms`);
    if (asksParking) parts.push(`${property.carParks} car park${property.carParks > 1 ? "s" : ""}`);
    if (asksSize) parts.push(`${property.floorArea} m² floor area on a ${property.lotArea} m² lot (Lot ${property.lot})`);
    replies.push(`${property.name} has ${parts.join(", ")}.`);
  }

  // 2. Specific house features / description / matching feature keywords
  const allFeatures = [...property.keyFeatures, ...property.homeFeatures];
  const matchedFeatures = allFeatures.filter((f) =>
    f
      .toLowerCase()
      .split(/[\s,/()-]+/)
      .some((word) => word.length >= 4 && q.includes(word)),
  );
  if (matchedFeatures.length > 0 && !asksBeds && !asksBaths && !asksParking) {
    replies.push(`Yes! ${property.name} includes: ${matchedFeatures.join("; ")}.`);
  } else if (hasAny(q, ["feature", "includ", "inside", "detail", "describe", "tell me more", "about the house", "spec", "layout"])) {
    replies.push(
      `${property.name} (${property.beds}BR/${property.baths}BA, ${property.floorArea} m² floor) highlights: ${property.keyFeatures.slice(0, 3).join("; ")}. Home features also include ${property.homeFeatures.slice(0, 3).join(", ")}.`,
    );
  }

  // 3. Availability / status
  if (hasAny(q, ["avail", "still", "status", "sold", "open", "vacant"])) {
    replies.push(
      `Yes, ${property.name} (HOMIRA ID ${property.id}, Lot ${property.lot} in ${sub.name}) is currently Available at ${peso(property.price)}.`,
    );
  }

  // 4. Pricing, plans, reservation fee, downpayment, monthly amortization, interest, payment methods
  const asksPrice = hasAny(q, ["price", "cost", "how much", "magkano", "total", "worth"]);
  const asksPlan = hasAny(q, ["plan", "option", "compare", "difference", "which one", "recommend"]);
  const asksResFee = hasAny(q, ["reservation fee", "res fee", "reserve"]);
  const asksDP = hasAny(q, ["downpayment", "down payment", "dp"]);
  const asksMonthly = hasAny(q, ["monthly", "amort", "installment", "term", "year", "yr", "interest", "rate", "loan", "financ"]);
  const asksPayMethod = hasAny(q, ["gcash", "maya", "card", "credit", "debit", "bank", "transfer", "cash", "online", "pay", "mode"]);

  if (asksPrice && !asksMonthly && !asksDP && !asksResFee) {
    replies.push(
      `${property.name} is priced at ${peso(property.price)}. You can secure it with Plan A (${peso(RESERVATION_FEE)} reservation fee only) or Plan B (10% downpayment only).`,
    );
  }

  if (asksPlan) {
    const bA = computeBreakdown(property.price, "A", "term", selectedTerm);
    const bB = computeBreakdown(property.price, "B", "term", selectedTerm);
    replies.push(
      `Here are the 2 reservation plans for ${property.name}: Plan A (${peso(bA.dueNow)} due now — Reservation Fee Only) and Plan B (${peso(bB.dueNow)} due now — Downpayment Only, 10% upfront with no reservation fee).`,
    );
  } else {
    if (asksResFee && !asksPayMethod) {
      replies.push(
        `The reservation fee is ${peso(RESERVATION_FEE)} under Plan A (Reservation Fee Only). If you prefer to skip the reservation fee, Plan B (Downpayment Only) starts with a 10% downpayment (${peso(property.price * 0.1)}) instead.`,
      );
    }
    if (asksDP) {
      replies.push(
        `Downpayment depends on your plan: Plan A (Reservation Fee Only) has 0% upfront downpayment, while Plan B (Downpayment Only) is 10% (${peso(property.price * 0.1)}) with no reservation fee.`,
      );
    }
  }

  if (asksMonthly) {
    const termMatch = q.match(/\b(5|10|15|20)\b/);
    const termToUse = termMatch ? Number(termMatch[1]) : selectedTerm;
    const b = computeBreakdown(property.price, planId, "term", termToUse);
    const ratesList = Object.entries(termRates)
      .map(([y, r]) => `${y} yrs (${(r * 100).toFixed(1)}%)`)
      .join(", ");
    replies.push(
      `Under Plan ${planId} on a ${termToUse}-year term (${(b.rate * 100).toFixed(1)}% p.a.), your estimated monthly amortization is ${peso(b.monthly, 2)}/month for ${b.months} months. Available terms are ${ratesList} — or choose Full Payment for 0% interest.`,
    );
  }

  if (asksPayMethod) {
    replies.push(
      `Your reservation fee, downpayment, or full payment is settled online via GCash, Maya, Credit/Debit Card, or Bank Transfer (BDO, BPI, Metrobank). For term plans, monthly amortization can be paid either online or in cash at the HOMIRA Makati office (28/F HOMIRA Tower, 6789 Ayala Ave).`,
    );
  }

  // 5. Viewing, schedule, meeting point, requirements, rescheduling
  const asksViewing = hasAny(q, ["viewing", "schedule", "visit", "tour", "slot", "time", "date", "when", "tomorrow", "weekend", "hour"]);
  const asksMeet = hasAny(q, ["meet", "where", "address", "clubhouse", "pavilion", "direction"]);
  const asksDocs = hasAny(q, ["bring", "id", "document", "paper", "require", "need", "valid"]);
  const asksChange = hasAny(q, ["resched", "cancel", "refund", "change"]);

  if (asksViewing) {
    const picked = tx?.date && tx?.time ? ` You currently have ${tx.date} at ${tx.time} selected.` : "";
    replies.push(
      `Viewings are available daily from 9:00 AM to 5:00 PM (hourly slots). Already-booked slots are automatically blocked on the calendar to avoid double-booking.${picked}`,
    );
  }
  if (asksMeet) {
    replies.push(`We'll meet at ${sub.meetingPoint} about 10 minutes before your scheduled viewing.`);
  }
  if (asksDocs) {
    replies.push(
      `For the viewing, just bring one valid government-issued ID for gate clearance. If you proceed to reserve online, you'll receive an official receipt and downloadable PDF right away.`,
    );
  }
  if (asksChange) {
    replies.push(
      `You can freely adjust your date, time, or even switch agents before confirming. Once confirmed, just call or text me at ${agent.phone} if you ever need to reschedule.`,
    );
  }

  // 6. Real estate legal, title, turnover, HOA/hidden fees, financing types, OFW, pets/renovation
  if (hasAny(q, ["title", "tct", "clean", "transfer", "deed", "legal", "tax", "ownership"])) {
    replies.push(
      `${property.name} (Lot ${property.lot}) comes with a verified, clean Transfer Certificate of Title (TCT) and updated tax declarations. All reservation agreements and deeds are documented transparently through HOMIRA.`,
    );
  }
  if (hasAny(q, ["turnover", "move in", "move-in", "rfo", "occupy", "keys"])) {
    replies.push(
      `${property.name} is ready for viewing and turnover coordination once your reservation and payment requirements are completed. I'll personally walk you through the unit inspection and key handover.`,
    );
  }
  if (hasAny(q, ["hidden", "hoa", "dues", "assoc", "misc", "closing", "extra fee"])) {
    replies.push(
      `There are no hidden booking fees — 100% of your reservation fee and downpayment are deducted from the ${peso(property.price)} contract price. Monthly subdivision HOA dues cover 24/7 security and common-area upkeep, and I'll share the exact rate during your viewing.`,
    );
  }
  if (hasAny(q, ["pag-ibig", "pagibig", "bank loan", "housing loan", "in-house", "inhouse", "mortgage"])) {
    replies.push(
      `HOMIRA offers straightforward 5, 10, 15, and 20-year term financing (6.5% to 8.5% p.a.) with a full month-by-month amortization table right in the reservation flow. If you also want to explore bank or Pag-IBIG housing loan options, I can guide you on the requirements.`,
    );
  }
  if (hasAny(q, ["ofw", "abroad", "overseas", "spa", "representative", "remote"])) {
    replies.push(
      `OFWs and remote buyers are very welcome! You can reserve ${property.name} online from anywhere, receive an instant official receipt, and send an authorized representative with an SPA for the on-site viewing if needed.`,
    );
  }
  if (hasAny(q, ["pet", "dog", "cat", "renovat", "extend", "customize"])) {
    replies.push(
      `Pets are welcome in ${sub.name} following standard community guidelines. Interior improvements are allowed anytime, while exterior extensions follow ${sub.name} HOA architectural guidelines.`,
    );
  }

  // 7. Neighborhood, security, subdivision amenities, nearby places
  const asksSecurity = hasAny(q, ["secur", "guard", "cctv", "gate", "safe", "flood", "terrain", "fence"]);
  const asksAmenities = hasAny(q, ["amenit", "neighborhood", "subdivision", "community", "park", "pool", "court", "playground", "chapel", "bike"]);
  const asksNearby = hasAny(q, ["near", "nearby", "hospital", "school", "college", "mall", "shop", "beach", "far", "distance", "km", "commut", "location", "city"]);

  if (asksSecurity) {
    const secItems = sub.neighborhood.filter((n) => /gate|guard|cctv|fence|security|street/i.test(n));
    const note = siteMaps[sub.id]?.note;
    replies.push(
      `${sub.name} features ${secItems.length ? secItems.join(", ") : "gated security"}${note ? `, plus ${note.toLowerCase()}` : ""}.`,
    );
  }
  if (asksAmenities) {
    replies.push(`${sub.name} community amenities include: ${sub.neighborhood.join("; ")}.`);
  }
  if (asksNearby) {
    const categoryFilter = q.includes("hospital") || q.includes("medical")
      ? sub.nearby.filter((n) => n.type.toLowerCase() === "hospital")
      : q.includes("school") || q.includes("college")
        ? sub.nearby.filter((n) => n.type.toLowerCase() === "school")
        : q.includes("mall") || q.includes("shop")
          ? sub.nearby.filter((n) => n.type.toLowerCase() === "mall")
          : [];
    const list = (categoryFilter.length ? categoryFilter : sub.nearby.slice(0, 4))
      .map((n) => `${n.name} (${n.type}, ${n.distance})`)
      .join("; ");
    replies.push(`${sub.name} is located in ${sub.city}. Nearby places: ${list}.`);
  }

  // 8. Agent info & contact
  if (hasAny(q, ["who are you", "your name", "experience", "years", "rating", "phone", "number", "contact", "call", "ofw", "abroad", "remote"])) {
    replies.push(
      `I'm ${agent.name} (${agent.years} yrs experience, ${agent.rating.toFixed(1)}★ from ${agent.reviews} reviews), specializing in ${agent.specialty}. You can also reach me directly at ${agent.phone}.`,
    );
  }

  if (replies.length > 0) {
    return replies.join(" ");
  }

  // 9. Greetings & acknowledgments
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|kamusta|kumusta|yo)\b/.test(q)) {
    return `Hi! Great to connect with you. I'm ${first}, your agent for ${property.name} in ${sub.name} (${peso(property.price)}). What would you like to know — house features, viewing schedule, payment plans, or the neighborhood?`;
  }
  if (hasAny(q, ["thank", "salamat", "got it", "sounds good", "okay", "ok ", "alright", "perfect", "great"]) || q === "ok") {
    return `You're very welcome! You're all set to continue with your booking or reservation for ${property.name}. Just message me anytime if anything else comes up.`;
  }

  // 10. Helpful grounded fallback for any other question
  return `Great question about ${property.name} (${sub.name}, ${peso(property.price)}). As your dedicated ${agent.region} agent (${agent.specialty}), I'm happy to help with that during your viewing or over a quick call at ${agent.phone}. In the meantime, you can also ask me about the house specs (${property.beds}BR/${property.baths}BA, ${property.floorArea} m²), reservation plans, monthly terms, or nearby establishments.`;
}
