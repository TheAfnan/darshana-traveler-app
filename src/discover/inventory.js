import { tours } from "./tours.js";
export const cities = [
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Kolkata",
  "Hyderabad",
  "Chennai",
  "Jaipur",
  "Goa",
  "Ahmedabad",
  "Kochi",
  "Lucknow",
  "Guwahati",
];
export const products = {
  Packages: tours,
  Flights: [
    ["Indigo Sky", "06:30 · Economy", 3890],
    ["Western Air", "12:15 · Economy", 4350],
    ["Sunbird", "19:45 · Premium", 6100],
  ],
  Hotels: [
    ["Courtyard Homestay", "Private room · Breakfast", 1650],
    ["The Orchard", "Deluxe room · Breakfast", 2850],
    ["Horizon Retreat", "Suite · Half board", 5100],
  ],
  Trains: [
    ["Day Express", "07:30 · Chair car", 650],
    ["Night Express", "20:00 · AC 3 tier", 1290],
  ],
  Buses: [
    ["Roadstar", "09:00 · AC seater", 760],
    ["Moonlight Travels", "21:30 · AC sleeper", 1200],
  ],
  Cabs: [
    ["City sedan", "4 seats · 8 hours / 80 km", 2600],
    ["Family SUV", "6 seats · 8 hours / 80 km", 3900],
  ],
  Experiences: [
    ["Village walk", "09:00 · Local guide · 2 hours", 550],
    ["Taste of the region", "16:00 · Food walk · 3 hours", 900],
  ],
};
export const intercity = (k) => ["Flights", "Trains", "Buses"].includes(k);
export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export function nights(q) {
  return q.kind === "Hotels"
    ? (Date.parse(q.end) - Date.parse(q.date)) / 86400000
    : 1;
}
export function quote(q, i) {
  const [name, info, price] = products[q.kind][i];
  if (q.kind === "Packages") {
    const a = q.addons || {};
    const fees =
      (a.guide ? 1500 : 0) +
      (a.foodWalk ? 800 * q.count : 0) +
      (a.photoSession ? 2200 : 0) +
      (a.suvUpgrade ? 3500 : 0);
    const subtotal = price * q.count + fees;
    return {
      name,
      info,
      price,
      units: q.count,
      total: subtotal + Math.round(subtotal * 0.05),
    };
  }
  const units =
    q.kind === "Cabs"
      ? Math.ceil(q.count / (i ? 6 : 4))
      : q.kind === "Hotels"
        ? Math.ceil(q.count / 2) * nights(q)
        : q.count;
  return { name, info, price, units, total: price * units };
}
