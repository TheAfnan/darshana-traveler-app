import {
  products,
  cities,
  intercity,
  today,
  nights,
  quote,
} from "./inventory.js";

const dateOk = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().startsWith(d);
export function validate(q) {
  if (
    typeof q.kind !== "string" ||
    !Object.hasOwn(products, q.kind) ||
    !Number.isInteger(q.count) ||
    q.count < 1 ||
    q.count > 9 ||
    !dateOk(q.date) ||
    q.date < today() ||
    !Number.isInteger(nights(q)) ||
    nights(q) < 1 ||
    nights(q) > 30 ||
    (q.kind === "Hotels" && !dateOk(q.end)) ||
    typeof q.to !== "string" ||
    !q.to.trim() ||
    q.to.length > 90 ||
    (intercity(q.kind) &&
      (!cities.includes(q.from) || !cities.includes(q.to) || q.from === q.to))
  )
    throw Error(
      "Check your route, dates and party size. Stays are limited to 30 nights.",
    );
}
export function availability(q, i, used) {
  const slots = Array.from({ length: nights(q) }, (_, day) =>
    JSON.stringify([
      q.kind,
      i,
      intercity(q.kind) ? q.from : "",
      q.to.trim().toLowerCase(),
      Date.parse(q.date) + day * 86400000,
    ]),
  );
  const left = Math.min(...slots.map((slot) => 12 - used(slot)));
  return { ...quote(q, i), i, left, slots };
}

export function search(q, used) {
  validate(q);
  return products[q.kind].map((_, i) => {
    const { slots, ...offer } = availability(q, i, used);
    return offer;
  });
}

export function prepareReservation({ action, q, name, i }, used) {
  if (
    action !== "reserve" ||
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.length > 70 ||
    !Number.isInteger(i)
  )
    throw Error("Check the traveller name and selection");
  validate(q);
  if (
    !products[q.kind][i] ||
    (q.kind === "Packages" && products.Packages[i][3] !== q.to)
  )
    throw Error("Check your selection");
  const { slots, left, ...offer } = availability(q, i, used);
  const qty = q.kind === "Hotels" ? Math.ceil(q.count / 2) : offer.units;
  if (left < qty) throw Error("Insufficient availability. Search again.");
  return { slots, qty, data: { q, traveller: name.trim(), ...offer } };
}
