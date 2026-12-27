import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { products } from "../src/discover/inventory.js";
process.env.DARSHANA_DATA = mkdtempSync(join(tmpdir(), "darshana-"));
const { reservations } = await import("./reservations.mjs");
test("Reservation lifecycle and inventory isolation", async (t) => {
  const server = createServer(reservations);
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => {
    server.close();
    rmSync(process.env.DARSHANA_DATA, { recursive: true });
  });
  const client = () => {
    let cookie = "";
    return async (action, fields = {}, status = 200) => {
      const r = await fetch(
        "http://127.0.0.1:" + server.address().port + "/reservations",
        {
          method: "POST",
          headers: {
            cookie,
            "Content-Type": "application/json",
            "X-Darshana": "1",
          },
          body: JSON.stringify({ action, ...fields }),
        },
      );
      cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
      const data = await r.json();
      assert.equal(r.status, status, JSON.stringify(data));
      return data;
    };
  };
  const a = client(),
    b = client();
  const base = {
    date: "2099-01-02",
    end: "2099-01-04",
    count: 3,
    to: "Mumbai",
    from: "Delhi",
  };
  for (const kind of Object.keys(products)) {
    const q = {
      ...base,
      kind,
      ...(kind === "Packages"
        ? { to: products.Packages[0][3], addons: { guide: true } }
        : {}),
    };
    const [offer] = await a("search", { q });
    if (kind === "Hotels") assert.equal(offer.total, 6600);
    if (kind === "Packages") assert.equal(offer.total, 69300);
    const { ref } = await a("reserve", {
      q,
      i: 0,
      name: "Traveller",
      total: 0,
    });
    assert.equal((await a("list"))[0].total, offer.total);
    assert.deepEqual(await b("list"), []);
    await b("cancel", { id: ref }, 400);
    await a("cancel", { id: ref });
    await a("cancel", { id: ref }, 400);
    assert.equal((await b("search", { q }))[0].left, 12);
  }
  const q = { ...base, kind: "Hotels", count: 9 };
  const args = { q, name: "Test", i: 1 };
  await a("reserve", args);
  await b("reserve", args);
  await a("reserve", args, 400);
  assert.equal(
    (await a("search", { q: { ...q, date: "2099-01-03" } }))[1].left,
    2,
  );
  assert.equal(
    (await a("search", { q: { ...q, date: q.end, end: "2099-01-05" } }))[1]
      .left,
    12,
  );
  for (const patch of [
    { count: -1 },
    { date: q.end },
    { date: "2020-01-01" },
    { kind: "Flights", from: q.to },
    { kind: "Invalid" },
  ])
    await a("reserve", { ...args, q: { ...q, ...patch } }, 400);
});
