import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import {
  products,
  intercity,
  cities,
  today,
  nights,
  quote,
} from "../src/discover/inventory.js";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const dir = process.env.DARSHANA_DATA || "../.darshana";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "reservations.sqlite"));
db.exec(
  "CREATE TABLE IF NOT EXISTS reservations(id TEXT PRIMARY KEY, owner TEXT, data TEXT, cancelled INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS stock(id TEXT, slot TEXT, qty INTEGER); CREATE INDEX IF NOT EXISTS slots ON stock(slot)",
);
const dateOk = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().startsWith(d);
function validate(q) {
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
function availability(q, i) {
  const slots = Array.from({ length: nights(q) }, (_, day) =>
    JSON.stringify([
      q.kind,
      i,
      intercity(q.kind) ? q.from : "",
      q.to.trim().toLowerCase(),
      Date.parse(q.date) + day * 86400000,
    ]),
  );
  const left = Math.min(
    ...slots.map(
      (s) =>
        12 -
        db
          .prepare(
            "SELECT coalesce(sum(qty),0) AS used FROM stock WHERE slot=?",
          )
          .get(s).used,
    ),
  );
  return { ...quote(q, i), i, left, slots };
}
export async function reservations(req, res, next) {
  if (req.url != "/reservations") return next();
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  const send = (data) => res.end(JSON.stringify(data));
  if (
    req.method !== "POST" ||
    req.headers["content-type"] !== "application/json" ||
    req.headers["x-darshana"] !== "1"
  ) {
    res.statusCode = 403;
    return send({ error: "Invalid request" });
  }
  let owner = req.headers.cookie?.match(
    /(?:^|; )darshana=([a-f0-9-]{36})(?:;|$)/,
  )?.[1];
  if (!owner) {
    owner = randomUUID();
    res.setHeader(
      "Set-Cookie",
      "darshana=" +
        owner +
        "; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000" +
        (req.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""),
    );
  }
  try {
    let body = "";
    req.setEncoding("utf8");
    for await (const part of req) {
      body += part;
      if (body.length > 4096) throw Error("Request too large");
    }
    const { action, q, i, name, id } = JSON.parse(body);
    if (action === "list")
      return send(
        db
          .prepare(
            "SELECT * FROM reservations WHERE owner=? ORDER BY rowid DESC",
          )
          .all(owner)
          .map((r) => ({
            ...JSON.parse(r.data),
            id: r.id,
            cancelled: r.cancelled,
          })),
      );
    if (action === "search") {
      validate(q);
      return send(
        products[q.kind].map((_, i) => {
          const { slots, ...offer } = availability(q, i);
          return offer;
        }),
      );
    }
    let ref;
    db.exec("BEGIN IMMEDIATE");
    try {
      if (action === "cancel") {
        if (
          !db
            .prepare(
              "UPDATE reservations SET cancelled=1 WHERE owner=? AND id=? AND cancelled=0",
            )
            .run(owner, id).changes
        )
          throw Error("Reservation unavailable");
        db.prepare("DELETE FROM stock WHERE id=?").run(id);
      } else {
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
        const { slots, left, ...offer } = availability(q, i);
        const qty = q.kind === "Hotels" ? Math.ceil(q.count / 2) : offer.units;
        if (left < qty) throw Error("Insufficient availability. Search again.");
        ref = randomUUID();
        db.prepare("INSERT INTO reservations(id,owner,data) VALUES(?,?,?)").run(
          ref,
          owner,
          JSON.stringify({ q, traveller: name.trim(), ...offer }),
        );
        for (const s of slots)
          db.prepare("INSERT INTO stock VALUES(?,?,?)").run(ref, s, qty);
      }
      db.exec("COMMIT");
      send({ ok: true, ref });
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  } catch (e) {
    res.statusCode = 400;
    send({
      error:
        e.constructor === Error && !e.code
          ? e.message
          : "Invalid reservation request",
    });
  }
}
