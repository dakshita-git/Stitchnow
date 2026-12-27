/* Shared domain helpers. */
export const ORDER_STAGES = [
  "Order Placed", "Accepted", "Design Confirmed", "Cutting", "Stitching",
  "Trial Ready", "Alteration", "Ready", "Out for Delivery", "Delivered",
];

export const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export const isOwnerRole = (user) => user?.role === "boutiqueOwner" || user?.role === "boutique";

/* The backend stores this stock URL when a boutique has no photo. */
export const isStockImage = (url) => !url || url.includes("photo-1596755389378");

/* Services are free text per boutique, so filtering matches keywords in name and category. */
export const SERVICE_TYPES = [
  { key: "blouse", name: "Bridal Blouse", match: /blouse|choli/i },
  { key: "lehenga", name: "Lehenga", match: /lehen?ga|lehnga/i },
  { key: "alterations", name: "Alterations", match: /alter|resiz|fitting/i },
  { key: "saree", name: "Saree Fall & Pico", match: /saree|\bsari\b|pico/i },
  { key: "mens", name: "Men's Tailoring", match: /\b(men|mens|men's|gents)\b|sherwani|\bshirt|trouser|blazer/i },
  { key: "embroidery", name: "Embroidery", match: /embroider|zardo[sz]i|\baari\b|\bzari\b/i },
  { key: "kids", name: "Kids Wear", match: /\bkids?\b|child|\bbaby|frock/i },
];

export const boutiqueIdOf = (service) => service.boutique?._id || service.boutique;

export function groupServices(services) {
  const byBoutique = {};
  for (const service of services) {
    (byBoutique[boutiqueIdOf(service)] ||= []).push(service);
  }
  return byBoutique;
}

export const matchesType = (service, type) => type.match.test(`${service.name} ${service.category || ""}`);

export function lowestPrice(services = []) {
  const prices = services.map((s) => s.price).filter((p) => p > 0);
  return prices.length ? Math.min(...prices) : 0;
}
