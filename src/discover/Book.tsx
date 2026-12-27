import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  Plane,
  Hotel,
  TrainFront,
  Bus,
  Car,
  Compass,
  ArrowRight,
} from "lucide-react";
import { products, cities, today, intercity, nights } from "./inventory";
import { catalog, money } from "./catalog";

import { api } from "./api";
function Summary({ q, item }) {
  return (
    <div>
      <div className="over">
        {q.kind} · {intercity(q.kind) && q.from + " → "}
        {q.kind === "Packages" ? "Tour" : q.to}
      </div>
      <h3>{item.name}</h3>
      <p>
        {item.info} · {q.date}
        {q.kind === "Hotels" ? " to " + q.end : ""} · {q.count} traveller
        {q.count === 1 ? "" : "s"}
      </p>
      <p>
        {q.kind === "Packages" ? (
          <>
            Including add-ons and 5% tax · <b>{money(item.total)}</b>
          </>
        ) : (
          <>
            {item.units}{" "}
            {q.kind === "Hotels"
              ? "room nights"
              : q.kind === "Cabs"
                ? "cabs"
                : "places"}{" "}
            × {money(item.price)} = <b>{money(item.total)}</b>
          </>
        )}
      </p>
    </div>
  );
}
export function Book({ history = false }) {
  const [params] = useSearchParams(),
    go = useNavigate();
  const to =
    params.get("to") || params.get("destination") || params.get("city");
  const start = params.get("date") || "";
  const [q, set] = useState({
    kind:
      params.get("kind") === "Experiences"
        ? "Experiences"
        : to
          ? "Hotels"
          : "Flights",
    from: cities[0],
    to: to || cities[1],
    date: start >= today() ? start : today(),
    end: "",
    count: Math.max(1, Math.min(9, Number(params.get("guests")) || 1)),
  });
  const [offers, show] = useState<any[]>([]),
    [selected, select] = useState<any>(),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [cancel, ask] = useState("");
  const travel = intercity(q.kind),
    stay = q.kind === "Hotels";
  function update(patch) {
    set({ ...q, ...patch });
    show([]);
    select(null);
    warn("");
  }
  async function run(action, id = "", name = "") {
    wait(true);
    warn("");
    try {
      const data = await api(action, { q, id, name, i: selected?.i });
      if (action === "reserve")
        go("/reservations?confirmed=1", { replace: true });
      else if (action === "cancel") {
        show(await api("list"));
        ask("");
      } else show(data);
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (history) run("list");
  }, [history]);
  const options = cities.map((c) => <option key={c}>{c}</option>);
  return (
    <div className="ds wrap blockpad">
      <div className="line sectionhead">
        <h2>
          {history
            ? "My reservations"
            : selected
              ? "Review your trip"
              : "Book your journey"}
        </h2>
        <Link className="accent" to={history ? "/book" : "/reservations"}>
          {history ? "New search" : "My reservations"} <ArrowRight size={16} />
        </Link>
      </div>
      <p className="notice">
        Demo inventory · No payment or real ticket.{" "}
        {import.meta.env.VITE_BOOKING_MODE === "browser"
          ? "Availability and reservations are saved only in this browser."
          : "Reservations are linked to this browser."}{" "}
        Use a sample name.
      </p>
      {history ? (
        <>
          {params.has("confirmed") && offers[0]?.cancelled === 0 && (
            <h3 role="status">Demo reservation confirmed</h3>
          )}
          {!busy && !error && !offers.length && (
            <div className="box">
              No reservations yet.{" "}
              <Link className="accent" to="/book">
                Search travel
              </Link>
            </div>
          )}
          {offers.map((x) => (
            <div className="box" key={x.id}>
              <Summary q={x.q} item={x} />
              <p>
                {x.traveller} · Reference {x.id.slice(0, 8).toUpperCase()} ·{" "}
                {x.cancelled ? "Cancelled" : "Reserved"}
              </p>
              {!x.cancelled && (
                <div className="row">
                  {cancel === x.id ? (
                    <>
                      <button
                        className="orange"
                        disabled={busy}
                        onClick={() => run("cancel", x.id)}
                      >
                        Confirm cancellation
                      </button>
                      <button onClick={() => ask("")}>Keep booking</button>
                    </>
                  ) : (
                    <>
                      <button className="dark" onClick={() => window.print()}>
                        Print
                      </button>
                      <button onClick={() => ask(x.id)}>
                        Cancel reservation
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </>
      ) : selected ? (
        <form
          className="box"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              "reserve",
              "",
              String(new FormData(e.currentTarget).get("name")),
            );
          }}
        >
          <Summary item={selected} q={q} />
          <label>
            Lead traveller
            <input
              required
              minLength={2}
              maxLength={70}
              name="name"
              placeholder="Sample name"
            />
          </label>
          <div className="row">
            <button disabled={busy} className="orange">
              Confirm demo booking
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                select(null);
                warn("");
              }}
            >
              Back to results
            </button>
          </div>
        </form>
      ) : (
        <>
          <fieldset disabled={busy} className="box">
            <div className="tabs">
              {Object.keys(products)
                .filter((k) => k !== "Packages")
                .map((kind, i) => {
                  const Icon = [Plane, Hotel, TrainFront, Bus, Car, Compass][i];
                  return (
                    <button
                      key={kind}
                      aria-pressed={kind === q.kind}
                      onClick={() =>
                        update({
                          kind,
                          to:
                            intercity(kind) && !cities.includes(q.to)
                              ? "Mumbai"
                              : q.to,
                        })
                      }
                    >
                      <Icon size={23} />
                      {kind}
                    </button>
                  );
                })}
              <Link className="accent" to="/travelhub">
                Tour packages
              </Link>
            </div>
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault();
                show([]);
                run("search");
              }}
            >
              {travel ? (
                <>
                  <label>
                    From
                    <select
                      value={q.from}
                      onChange={(e) => update({ from: e.target.value })}
                    >
                      {options}
                    </select>
                  </label>
                  <label>
                    To
                    <select
                      value={q.to}
                      onChange={(e) => update({ to: e.target.value })}
                    >
                      {options}
                    </select>
                  </label>
                </>
              ) : (
                <label>
                  Destination
                  <input
                    list="local"
                    required
                    maxLength={90}
                    value={q.to}
                    onChange={(e) => update({ to: e.target.value })}
                  />
                  <datalist id="local">
                    {catalog.map((p) => (
                      <option key={p.id}>{p.title}</option>
                    ))}
                  </datalist>
                </label>
              )}
              <label>
                {stay ? "Check-in" : "Date"}
                <input
                  type="date"
                  required
                  min={today()}
                  value={q.date}
                  onChange={(e) => update({ date: e.target.value })}
                />
              </label>
              {stay && (
                <label>
                  Check-out
                  <input
                    type="date"
                    required
                    min={q.date}
                    value={q.end}
                    onChange={(e) => update({ end: e.target.value })}
                  />
                </label>
              )}
              <label>
                Travellers
                <select
                  value={q.count}
                  onChange={(e) => update({ count: +e.target.value })}
                >
                  {Array.from({ length: 9 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
              <button className="orange">Search</button>
            </form>
            {stay && <p>Two guests per room · Up to 30 nights</p>}
          </fieldset>
          {offers.map((x) => {
            const full = x.left < (stay ? x.units / nights(q) : x.units);
            return (
              <div key={x.i} className="box line">
                <Summary item={x} q={q} />
                <button
                  disabled={busy || full}
                  className="dark"
                  onClick={() => select(x)}
                >
                  {full ? "Sold out" : "Select"} · {money(x.total)}
                </button>
              </div>
            );
          })}
        </>
      )}
      {busy && <p role="status">Loading…</p>}
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
    </div>
  );
}
