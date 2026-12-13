export type Status = "Available" | "Reserved" | "Sold";
export type Region = "Luzon" | "Visayas" | "Mindanao";

export type Subdivision = {
  id: string;
  name: string;
  city: string;
  label: string;
  region: Region;
  image: string;
  description: string;
  meetingPoint: string;
  neighborhood: string[];
  nearby: { name: string; type: string; distance: string }[];
};

export type Property = {
  id: string;
  lot: number;
  name: string;
  subdivisionId: string;
  price: number;
  beds: number;
  baths: number;
  carParks: number;
  floorArea: number;
  lotArea: number;
  dateAdded: string;
  status: Status;
  images: string[];
  summary: string;
  description: string;
  keyFeatures: string[];
  homeFeatures: string[];
};

export type Agent = {
  id: string;
  name: string;
  photo: string;
  region: Region;
  years: number;
  rating: number;
  reviews: number;
  specialty: string;
  bio: string;
  phone: string;
};

export const subdivisions: Subdivision[] = [
  {
    id: "verdana",
    name: "Verdana Heights",
    city: "Tagaytay City, Cavite",
    label: "TAGAYTAY CITY",
    region: "Luzon",
    image: "/images/sub-tagaytay.jpg",
    description: "Cool ridge-top living with Taal Lake views, an hour from Metro Manila and minutes from Tagaytay's best cafés.",
    meetingPoint: "Verdana Heights Clubhouse, Aguinaldo Hwy, Tagaytay City",
    neighborhood: ["Main gate with 24/7 guardhouse & CCTV", "Ridge-view linear park & jogging path", "Clubhouse with function hall", "Children's playground", "Quiet cul-de-sac street design", "Underground electrical lines"],
    nearby: [
      { name: "Sky Ranch Tagaytay", type: "Leisure", distance: "2.1 km" },
      { name: "Robinsons Summit Ridge", type: "Mall", distance: "3.4 km" },
      { name: "Tagaytay Medical Center", type: "Hospital", distance: "4.0 km" },
      { name: "Olivarez College Tagaytay", type: "School", distance: "5.2 km" },
      { name: "Picnic Grove", type: "Park", distance: "6.8 km" },
    ],
  },
  {
    id: "costa",
    name: "Costa Alta Residences",
    city: "Liloan, Cebu",
    label: "LILOAN, CEBU",
    region: "Visayas",
    image: "/images/sub-cebu.jpg",
    description: "A palm-lined seaside community north of Cebu City, close to beaches, schools, and the growing Liloan town center.",
    meetingPoint: "Costa Alta Sales Pavilion, National Road, Liloan, Cebu",
    neighborhood: ["Gated entry with guardhouse", "Seaview pocket park facing Silot Bay", "Clubhouse with lap pool", "Basketball court", "Wide 10-meter main road", "Perimeter fence and street lights"],
    nearby: [
      { name: "Gaisano Grand Mall Liloan", type: "Mall", distance: "1.8 km" },
      { name: "Liloan Doctors Hospital", type: "Hospital", distance: "2.6 km" },
      { name: "St. Paul College Foundation", type: "School", distance: "3.1 km" },
      { name: "Silot Bay", type: "Beach", distance: "3.9 km" },
      { name: "SM City Consolacion", type: "Mall", distance: "7.5 km" },
    ],
  },
  {
    id: "narra",
    name: "Narra Ridge Estates",
    city: "Davao City, Davao del Sur",
    label: "DAVAO CITY",
    region: "Mindanao",
    image: "/images/sub-davao.jpg",
    description: "A green, family-first enclave with Mount Apo views and easy access to Davao City's business and school districts.",
    meetingPoint: "Narra Ridge Estates Clubhouse, Diversion Road, Davao City",
    neighborhood: ["Gated entry with roving security", "Central park with mature narra trees", "Clubhouse and pavilion", "Ring road with bike lanes & walkways", "Chapel within the estate", "Flood-free elevated terrain"],
    nearby: [
      { name: "SM Lanang Premier", type: "Mall", distance: "4.2 km" },
      { name: "Southern Philippines Medical Center", type: "Hospital", distance: "5.5 km" },
      { name: "Ateneo de Davao University", type: "School", distance: "6.0 km" },
      { name: "Francisco Bangoy Int'l Airport", type: "Airport", distance: "8.3 km" },
      { name: "People's Park", type: "Park", distance: "7.1 km" },
    ],
  },
];

const exteriors = Array.from({ length: 8 }, (_, i) => `/images/house-${i + 1}.jpg`);
const interiors = ["/images/interior-living.jpg", "/images/interior-kitchen.jpg", "/images/interior-bedroom.jpg"];

const names = [
  ["Garden Crest Residence", "Ivory Garden Estate", "Maplewood Manor", "The Aurelia House", "Ridgeview Villa", "Pinecrest Home", "Lakeside Haven", "The Solenne", "Mistral House", "Highland Terrace", "The Belvedere", "Cypress Court House"],
  ["Seabreeze Residence", "Coral Bay House", "The Marisol", "Palmera Villa", "Azure Point Home", "Tidewater Manor", "The Caliza", "Sunset Cove House", "Isla Verde Residence", "The Alondra", "Driftwood House", "The Perla"],
  ["Apo View Residence", "Narra Grove House", "The Lauan", "Durian Hill Villa", "Mabini Manor", "The Talisay", "Greenfield Home", "Molave Residence", "Cacao Lane House", "The Sampaguita", "Yakal Residence", "The Waling-Waling"],
];

const styles = [
  "an elegant two-storey family home with gabled architecture and refined stone accents",
  "a contemporary tropical house with stone cladding and a glass-railed balcony",
  "a Mediterranean-inspired home with arched windows and a welcoming front porch",
  "a minimalist single-storey home with wooden slat accents and a wide garden",
  "a modern tropical home with wood accents and generous covered terraces",
  "a craftsman-style house with stone columns and a two-car garage",
  "a classic white-brick home with warm interiors and a covered entryway",
  "an Asian-modern house with wide eaves and garden-facing sliding doors",
];

// Deterministic initial statuses, mixed so all three badge states are visible.
const initialStatus: Status[][] = [
  ["Available", "Available", "Reserved", "Available", "Sold", "Available", "Available", "Reserved", "Available", "Available", "Available", "Sold"],
  ["Available", "Reserved", "Available", "Available", "Available", "Sold", "Available", "Available", "Reserved", "Available", "Available", "Available"],
  ["Available", "Available", "Available", "Reserved", "Available", "Available", "Sold", "Available", "Available", "Reserved", "Available", "Available"],
];

export const properties: Property[] = subdivisions.flatMap((sub, s) =>
  names[s].map((name, i) => {
    const n = s * 12 + i;
    const beds = 3 + ((n * 7) % 3);
    const floorArea = 160 + ((n * 37) % 180);
    const lotArea = floorArea + 60 + ((n * 23) % 140);
    const price = Math.round((7_800_000 + floorArea * 52_000 + lotArea * 9_000 + s * 650_000) / 10_000) * 10_000;
    const style = styles[n % 8];
    const day = String(1 + ((n * 11) % 28)).padStart(2, "0");
    const month = String(1 + (n % 11)).padStart(2, "0");
    return {
      id: String(1001 + n * 37),
      lot: i + 1,
      name,
      subdivisionId: sub.id,
      price,
      beds,
      baths: beds - 1 + (n % 2),
      carParks: 1 + (n % 3 === 0 ? 1 : 0) + (beds > 4 ? 1 : 0),
      floorArea,
      lotArea,
      dateAdded: `2025-${month}-${day}`,
      status: initialStatus[s][i],
      images: [exteriors[n % 8], ...interiors, sub.image],
      summary: `${beds}-bedroom house in ${sub.name} — ${style.split(" with ")[0].replace(/^an? /, "")}.`,
      description: `${name} is ${style}, set on Lot ${i + 1} of ${sub.name} in ${sub.city}. Bright, open living areas flow into a landscaped garden, while private bedrooms upstairs give the whole family room to grow.`,
      keyFeatures: [`${floorArea} m² floor area on a ${lotArea} m² lot`, `${beds} bedrooms, including a master suite with walk-in closet`, "Ready for occupancy with complete finishes", "Title clean and ready for transfer"],
      homeFeatures: ["Open-plan living and dining", "Modern kitchen with island counter", "Family room / home office", "Laundry and service area", "Maid's room with own toilet & bath", `${1 + (n % 3 === 0 ? 1 : 0) + (beds > 4 ? 1 : 0)}-car garage`, "Landscaped front and rear garden", "Pre-wired for internet and CCTV"],
    };
  }),
);

export const agents: Agent[] = [
  { id: "a1", name: "Andrea Villanueva", photo: "/images/agent-1.jpg", region: "Luzon", years: 9, rating: 4.9, reviews: 128, specialty: "Family homes in Tagaytay & Cavite", bio: "Andrea helps growing families find homes with room to breathe, and guides first-time buyers through every document.", phone: "+63 917 555 0141" },
  { id: "a2", name: "Ramon Dela Cruz", photo: "/images/agent-2.jpg", region: "Luzon", years: 15, rating: 4.8, reviews: 203, specialty: "Premium residences & investment homes", bio: "With 15 years in South Luzon real estate, Ramon specializes in premium houses and long-term value.", phone: "+63 917 555 0162" },
  { id: "a3", name: "Bea Santos", photo: "/images/agent-3.jpg", region: "Visayas", years: 4, rating: 4.9, reviews: 76, specialty: "First-time homebuyers in Cebu", bio: "Bea makes first home purchases simple, explaining financing and payment terms in plain language.", phone: "+63 917 555 0183" },
  { id: "a4", name: "Paolo Mendoza", photo: "/images/agent-4.jpg", region: "Mindanao", years: 7, rating: 4.7, reviews: 94, specialty: "Davao family communities", bio: "A Davao native, Paolo knows every school, market, and shortcut around Narra Ridge Estates.", phone: "+63 917 555 0114" },
  { id: "a5", name: "Eduardo Reyes", photo: "/images/agent-5.jpg", region: "Mindanao", years: 21, rating: 5.0, reviews: 241, specialty: "Senior broker, Mindanao", bio: "Eduardo leads HOMIRA's Mindanao team and has helped hundreds of families secure their homes.", phone: "+63 917 555 0125" },
  { id: "a6", name: "Liza Fernandez", photo: "/images/agent-6.jpg", region: "Visayas", years: 12, rating: 4.8, reviews: 157, specialty: "Seaside homes in Cebu", bio: "Liza pairs clients with homes that fit their lifestyle, from beach-side weekends to school runs.", phone: "+63 917 555 0136" },
  { id: "a7", name: "Miguel Tan", photo: "/images/agent-7.jpg", region: "Luzon", years: 3, rating: 4.7, reviews: 52, specialty: "Young professionals & OFW buyers", bio: "Miguel specializes in remote viewings and paperwork for OFW families buying from abroad.", phone: "+63 917 555 0177" },
  { id: "a8", name: "Carla Ramos", photo: "/images/agent-8.jpg", region: "Visayas", years: 8, rating: 4.9, reviews: 118, specialty: "Term-payment planning", bio: "Carla helps clients compare reservation plans and find a monthly amortization that fits.", phone: "+63 917 555 0198" },
];

export const testimonials = [
  { quote: "Superb service from accommodating and friendly staff. They walked us through every step of buying our first house.", name: "Jennylyn Cruz" },
  { quote: "This is how real estate agents should sell properties — honest, patient, and always on time for viewings.", name: "Migs Amper" },
  { quote: "We loved that HOMIRA focuses only on houses. Every listing was exactly what our family was looking for.", name: "Essence Berondo" },
  { quote: "The payment breakdown was so transparent. We knew exactly how much we'd pay every single month.", name: "Paolo & Trish Garcia" },
  { quote: "Booking a viewing online was effortless. Our agent was waiting for us at the clubhouse with all the documents.", name: "Rhea Manalo" },
  { quote: "From reservation to receipt, the whole process took less than an hour. Highly recommended!", name: "Jerome Lim" },
  { quote: "As an OFW, I bought our home in Cebu without flying back. The team handled everything for my family.", name: "Arnel Bautista" },
  { quote: "Our agent Liza truly listened. She found us a quiet house near my kids' school in Liloan.", name: "Grace Uy" },
  { quote: "Davao's best real estate team. Professional, warm, and they really know the neighborhood.", name: "Datu Rahim" },
  { quote: "The site map made choosing our lot so easy. We could see exactly where the park and gate were.", name: "Kristine Ocampo" },
  { quote: "No pressure at all. They gave us time to compare plans and helped us pick the best term.", name: "Benjie Navarro" },
  { quote: "Two years later, we still message our agent for advice. HOMIRA feels like family.", name: "Sofia & Mark Dizon" },
];

export const RESERVATION_FEE = 50_000;

export const plans = [
  { id: "A", name: "Reservation Fee Only", resFee: true, dpRate: 0, blurb: "Secure the house today with a fixed reservation fee. The rest is settled through full or term payment." },
  { id: "B", name: "Downpayment Only", resFee: false, dpRate: 0.1, blurb: "Skip the reservation fee and pay a 10% downpayment upfront to secure the house and lower your balance." },
] as const;

export const termRates: Record<number, number> = { 5: 0.065, 10: 0.075, 15: 0.08, 20: 0.085 };

export const TIME_SLOTS = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Seeded agent calendar: some dates are fully booked, others have a few taken slots. */
export function seededTakenSlots(agentId: string, date: string): string[] {
  const h = hash(agentId + date);
  if (h % 7 === 0) return [...TIME_SLOTS];
  return TIME_SLOTS.filter((_, i) => (h >> (i * 3)) % 4 === 0);
}

export const peso = (value: number, decimals = 0) =>
  "₱" + value.toLocaleString("en-PH", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const subdivisionOf = (p: Property) => subdivisions.find((s) => s.id === p.subdivisionId)!;

/* ---------- Site maps ----------
 * Each subdivision has its own layout on a 100 x 62 unit canvas.
 * Amenity labels mirror that subdivision's Neighborhood Features.
 */
export type MapShape = { x: number; y: number; w: number; h: number };
export type MapAmenity = MapShape & { kind: "park" | "club" | "play" | "court" | "pool" | "chapel" | "sea"; label: string; sub?: string };
export type MapRoad = MapShape & { label?: string; vertical?: boolean; round?: boolean; bike?: boolean };
export type SiteMapLayout = { roads: MapRoad[]; amenities: MapAmenity[]; gate: { x: number; y: number; label: string }; lots: MapShape[]; note?: string; fence?: boolean };

const row = (y: number, h: number, xs: number[], w: number) => xs.map((x) => ({ x, y, w, h }));

export const siteMaps: Record<string, SiteMapLayout> = {
  // Tagaytay: one spine road ending in a cul-de-sac, ridge park along the lake side.
  verdana: {
    amenities: [
      { kind: "park", label: "Ridge-View Linear Park", sub: "Jogging path · Taal Lake view", x: 2, y: 2, w: 96, h: 8 },
      { kind: "play", label: "Children's Playground", x: 81, y: 12, w: 17, h: 11 },
      { kind: "club", label: "Clubhouse", sub: "Function hall", x: 81, y: 45, w: 17, h: 13 },
    ],
    roads: [
      { label: "Verdana Drive", x: 8, y: 29, w: 72, h: 7 },
      { round: true, label: "Cul-de-sac", x: 76, y: 24.5, w: 16, h: 16 },
    ],
    gate: { x: 2, y: 29, label: "Main Gate · Guardhouse" },
    lots: [...row(13.5, 11.5, [8, 20, 32, 44, 56, 68], 10.5), ...row(40, 11.5, [8, 20, 32, 44, 56, 68], 10.5)],
    note: "Underground electrical lines",
  },
  // Cebu: a wide 10-meter road running from the gate straight to the sea.
  costa: {
    amenities: [
      { kind: "sea", label: "Silot Bay", x: 0, y: 0, w: 100, h: 5 },
      { kind: "park", label: "Seaview Pocket Park", x: 30, y: 6.5, w: 40, h: 7.5 },
      { kind: "club", label: "Clubhouse", sub: "with lap pool", x: 60, y: 16, w: 37, h: 9.5 },
      { kind: "court", label: "Basketball Court", x: 60, y: 49, w: 37, h: 9.5 },
    ],
    roads: [{ label: "10-m Main Road", vertical: true, x: 45, y: 15, w: 11, h: 47 }],
    gate: { x: 45, y: 57, label: "Gated Entry · Guardhouse" },
    lots: [
      ...row(16, 9.5, [6, 25], 16.5), ...row(27, 9.5, [6, 25], 16.5), ...row(38, 9.5, [6, 25], 16.5), ...row(49, 9.5, [6, 25], 16.5),
      ...row(27, 9.5, [60, 79], 18), ...row(38, 9.5, [60, 79], 18),
    ],
    fence: true,
    note: "Perimeter fence & street lights",
  },
  // Davao: a ring road with bike lanes circling a central narra park.
  narra: {
    amenities: [
      { kind: "park", label: "Central Park", sub: "Mature narra trees", x: 36, y: 20, w: 28, h: 22 },
      { kind: "chapel", label: "Chapel", x: 2, y: 13, w: 12, h: 13 },
      { kind: "club", label: "Clubhouse", sub: "& Pavilion", x: 86, y: 38, w: 12, h: 13 },
    ],
    roads: [
      { bike: true, label: "Ring Road · Bike Lane", x: 29, y: 13, w: 42, h: 6 },
      { bike: true, x: 29, y: 43, w: 42, h: 6 },
      { bike: true, vertical: true, x: 29, y: 13, w: 6, h: 36 },
      { bike: true, vertical: true, x: 65, y: 13, w: 6, h: 36 },
      { x: 71, y: 28, w: 27, h: 6 },
    ],
    gate: { x: 86, y: 28, label: "Main Gate · Roving Security" },
    lots: [
      ...row(2, 9.5, [29, 40, 51, 62], 9.5),
      ...row(51, 9.5, [29, 40, 51, 62], 9.5),
      { x: 16, y: 14, w: 11, h: 11 }, { x: 16, y: 37, w: 11, h: 11 },
      { x: 73, y: 14, w: 11, h: 11 }, { x: 73, y: 37, w: 11, h: 11 },
    ],
    note: "Flood-free elevated terrain",
  },
};
