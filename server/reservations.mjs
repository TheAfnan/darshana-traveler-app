import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import {
  search,
  prepareReservation,
} from "../src/discover/reservationRules.js";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const dir = process.env.DARSHANA_DATA || "../.darshana";
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "reservations.sqlite"));
db.exec(
  "CREATE TABLE IF NOT EXISTS reservations(id TEXT PRIMARY KEY, owner TEXT, data TEXT, cancelled INTEGER DEFAULT 0); CREATE TABLE IF NOT EXISTS stock(id TEXT, slot TEXT, qty INTEGER); CREATE INDEX IF NOT EXISTS slots ON stock(slot)",
);
const readUsage = db.prepare(
  "SELECT coalesce(sum(qty),0) AS used FROM stock WHERE slot=?",
);
const used = (slot) => readUsage.get(slot).used;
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
    if (action === "search") return send(search(q, used));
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
        const { slots, qty, data } = prepareReservation(
          { action, q, name, i },
          used,
        );
        ref = randomUUID();
        db.prepare("INSERT INTO reservations(id,owner,data) VALUES(?,?,?)").run(
          ref,
          owner,
          JSON.stringify(data),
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
