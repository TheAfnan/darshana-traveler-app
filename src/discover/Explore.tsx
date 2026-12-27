import React, { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Compass,
  Heart,
  MapPin,
  Menu,
  Search,
  UserRound,
  X,
  CalendarDays,
  Wallet,
  Map,
  Ticket,
  Route,
  Landmark,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { catalog, featured, money } from "./catalog";
import { useAuth } from "../context/AuthContext";
import { months, useDiscovery } from "./useDiscovery";
import "./style.css";

const tools = [
  ["Cultural planner", "planner"],
  ["Local guides", "guides"],
  ["Monument scanner", "ar-guide"],
  ["Travel assistant", "assistant"],
  ["Green routes", "green-route-planner"],
  ["Eco rewards", "rewards"],
  ["Safety centre", "safety"],
  ["Travel essentials", "travel-essentials"],
  ["Festival alerts", "festival-alerts"],
  ["Languages", "language"],
  ["Travel hub", "travelhub"],
  ["Sustainable travel", "sustainable"],
  ["All cities", "cities"],
  ["Guide portal", "guide-dashboard"],
  ["Become a guide", "become-guide"],
  ["My trips", "my-trips"],
  ["My bookings", "my-bookings"],
];
const links = [
  ["Explore", ""],
  ["Plan a trip", "plan"],
  ["Festivals", "festivals"],
  ["Bookings", "book"],
];
export function Header() {
  const { pathname } = useLocation(),
    { user, logout } = useAuth();
  const [open, set] = useState(false);
  return (
    <header className="ds mast">
      <div className="wrap line">
        <Link className="brand" to="/">
          <svg viewBox="0 0 52 44" width="45" fill="none" aria-hidden>
            <g stroke="#ed681f" strokeWidth="2.4" strokeLinecap="round">
              {Array.from({ length: 11 }, (_, i) => (
                <path
                  key={i}
                  d="M26 3v4"
                  transform={"rotate(" + (i - 5) * 16 + " 26 24)"}
                />
              ))}
            </g>
            <path d="M12 25a14 14 0 0 1 28 0" fill="#ff853b" />
            <path
              d="M2 34 17 19l5 5 8-11 20 21Z"
              fill="#183d3c"
              stroke="white"
              strokeWidth="2"
            />
            <path d="m22 30 8-13 7 10-7-5z" fill="#fff" />
            <path d="M6 38q11-7 22-3t18 1q-8 7-20 3T6 38" fill="#ed681f" />
          </svg>
          Darshana
        </Link>
        <nav className="line">
          {links.map(([name, path]) => (
            <Link
              key={name}
              className={
                pathname === "/" + path || (!path && pathname === "/explore")
                  ? "active"
                  : ""
              }
              to={"/" + path}
            >
              {name}
            </Link>
          ))}
          <button onClick={() => set(!open)} aria-expanded={open}>
            More <ChevronDown size={15} />
          </button>
        </nav>
        <div className="line account">
          <Link to="/saved" aria-label="Saved places">
            <Heart size={21} /> <span>Saved</span>
          </Link>
          <Link className="dark" to={user ? "/profile" : "/login"}>
            <UserRound size={17} />
            {user ? "Profile" : "Sign in"}
          </Link>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <>
            <div className="veil" onClick={() => set(false)} />
            <div className="toolmenu">
              {[
                ...links,
                ...tools,
                ["My reservations", "reservations"],
                ["My plans", "saved"],
              ].map(([s, p]) => (
                <Link onClick={() => set(false)} to={"/" + p} key={s}>
                  {s}
                </Link>
              ))}
              {user && (
                <button
                  onClick={() => {
                    set(false);
                    logout();
                  }}
                >
                  Sign out
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
export function End() {
  return (
    <footer className="ds end">
      <div className="wrap">
        <b>Darshana</b>
        <Link to="/saved">Saved trips</Link>
        <Link to="/reservations">My reservations</Link>
        <Link to="/safety">Safety</Link>
        <a href="/credits.txt">Photo credits</a>
      </div>
    </footer>
  );
}
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") || [];
  } catch {
    return [];
  }
}
function Save({ id, onChange }: { id: string; onChange?: () => void }) {
  const [on, set] = useState(read("hearts").includes(id));
  return (
    <button
      className="save"
      aria-label={(on ? "Unsave " : "Save ") + id}
      aria-pressed={on}
      onClick={() => {
        const rest = read("hearts").filter((x) => x !== id);
        localStorage.setItem(
          "hearts",
          JSON.stringify(on ? rest : [id, ...rest]),
        );
        set(!on);
        onChange?.();
      }}
    >
      <Heart
        size={19}
        fill={on ? "#ed6324" : "none"}
        color={on ? "#ed6324" : "currentColor"}
      />
    </button>
  );
}
function Picture({ p }) {
  const [failed, set] = useState("");
  const Icon =
    p.label === "Monument" || p.label === "Heritage" ? Landmark : Compass;
  return p.img.includes("pin.it/") || failed === p.img ? (
    <div className="fallback">
      <Icon size={78} strokeWidth={1} />
    </div>
  ) : (
    <img src={p.img} alt="" loading="lazy" onError={() => set(p.img)} />
  );
}
function Grid({ items, onChange = () => {}, details = false }) {
  return (
    <div className="places">
      {items.map((p) => (
        <article key={p.id} className={details ? "detailed" : ""}>
          <Link to={"/place/" + p.id}>
            <div className="photo">
              <Picture p={p} />
            </div>
            <div className="caption">
              <small>
                <MapPin size={14} />
                {p.state}
              </small>
              <h3>{p.title}</h3>
              {details && (
                <div className="card-note">
                  {p.reason || p.bestTime} · {money(p.pricePerDay)}/day
                </div>
              )}
            </div>
          </Link>
          <Save key={p.id} id={p.id} onChange={onChange} />
        </article>
      ))}
    </div>
  );
}
function Find({
  initial = "",
  onSearch,
}: {
  initial?: string;
  onSearch?: (value: string) => void;
}) {
  const go = useNavigate();
  return (
    <form
      className="find"
      onSubmit={(e) => {
        e.preventDefault();
        const term = String(new FormData(e.currentTarget).get("q")).trim();
        if (onSearch) onSearch(term);
        else go("/explore?q=" + encodeURIComponent(term));
      }}
    >
      <MapPin size={22} />
      <input
        aria-label="Destination or experience"
        name="q"
        maxLength={120}
        defaultValue={initial}
        placeholder={
          window.innerWidth < 650
            ? "Search India"
            : "Search destinations, states or experiences"
        }
      />
      <button className="orange">
        <Search size={19} />
        Search
      </button>
    </form>
  );
}
export function Home() {
  const slides = [featured[4], featured[0], featured[2], featured[1]],
    [i, set] = useState(0),
    p = slides[i];
  return (
    <div className="ds">
      <section
        className="vista"
        style={{ backgroundImage: "url(" + p.img + ")" }}
      >
        <div className="wrap">
          <div className="intro">
            <div className="over">
              <span /> EXPLORE INCREDIBLE INDIA
            </div>
            <h1>
              India, beyond
              <br />
              <em>the ordinary.</em>
            </h1>
            <p>
              Discover hidden gems, local traditions and unforgettable journeys.
            </p>
            <Find />
          </div>
          <div className="line controls">
            <div className="line">
              <button
                aria-label="Previous destination"
                onClick={() => set((i + 3) % 4)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Next destination"
                onClick={() => set((i + 1) % 4)}
              >
                <ChevronRight />
              </button>
              <strong>0{i + 1}</strong>
              <div className="track">
                <div style={{ width: (i + 1) * 25 + "%" }} />
              </div>
              04
            </div>
            <Link to={"/place/" + p.id}>
              <MapPin size={17} />
              {i === 0
                ? "Key Monastery, Spiti Valley"
                : p.title + ", " + p.state}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap blockpad">
        <div className="line sectionhead">
          <div>
            <div className="over">
              <Compass size={17} /> OFF THE BEATEN PATH
            </div>
            <h2>Hidden gems of India</h2>
          </div>
          <Link className="accent" to="/explore">
            View all <ArrowRight size={18} />
          </Link>
        </div>
        <Grid items={featured.slice(0, 4)} />
      </section>
      <section className="wrap blockpad">
        <h2>Make it your journey</h2>
        <div className="panels">
          {[
            ["Plan a trip", "plan", Route],
            ["Find local guides", "guides", Map],
            ["Explore festivals", "festivals", Landmark],
            ["Book travel", "book", Ticket],
          ].map(([s, path, Icon]: any) => (
            <Link key={s} className="box" to={"/" + path}>
              <Icon />
              {s}
              <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
export function Explore({ saved = false }) {
  const [params, change] = useSearchParams();
  const [plans, set] = useState(read("plans"));
  const [hearts, refresh] = useState(read("hearts"));
  const q = (params.get("q") || "").slice(0, 120);
  const filters = new URLSearchParams();
  if (q) filters.set("q", q);
  for (const name of ["interest", "budget", "month", "sort"]) {
    const value = params.get(name);
    if (value) filters.set(name, value);
  }
  function adjust(name: string, value: string) {
    if (value) filters.set(name, value);
    else filters.delete(name);
    change(filters);
  }
  const results = useDiscovery(saved ? null : filters.toString());
  const items = saved
    ? catalog.filter((p) => hearts.includes(p.id))
    : results?.items;
  return (
    <div className="ds wrap blockpad">
      <h2>{saved ? "Saved places" : "Explore India"}</h2>
      {saved ? (
        <p>Places and plans are saved on this browser.</p>
      ) : (
        <>
          <Find initial={q} key={q} onSearch={(value) => adjust("q", value)} />
          <div className="row filters">
            <select
              aria-label="Interest"
              value={filters.get("interest") || ""}
              onChange={(e) => adjust("interest", e.target.value)}
            >
              <option value="">All interests</option>
              {[...new Set(catalog.map((p) => p.label))].sort().map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              aria-label="Daily budget"
              value={filters.get("budget") || ""}
              onChange={(e) => adjust("budget", e.target.value)}
            >
              <option value="">Any budget</option>
              {[1500, 2000, 2500, 3000].map((n) => (
                <option key={n} value={n}>
                  Up to {money(n)}/day
                </option>
              ))}
            </select>
            <select
              aria-label="Travel month"
              value={filters.get("month") || ""}
              onChange={(e) => adjust("month", e.target.value)}
            >
              <option value="">Any month</option>
              {months.map((month, i) => (
                <option key={month} value={i + 1}>
                  {month}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort destinations"
              value={filters.get("sort") || ""}
              onChange={(e) => adjust("sort", e.target.value)}
            >
              <option value="">Best match</option>
              <option value="price">Lowest cost</option>
            </select>
            <span role="status">
              {items
                ? items.length +
                  (items.length === 1 ? " destination" : " destinations")
                : "Searching…"}
            </span>
            {filters.size > 0 && (
              <Link className="accent" to="/explore">
                Clear filters
              </Link>
            )}
          </div>
        </>
      )}
      {results?.offline && (
        <p role="status">
          Showing local results. Recommendations are temporarily unavailable.
        </p>
      )}
      {!items ? (
        <div className="loading-grid" aria-hidden="true" />
      ) : items.length ? (
        <Grid details items={items} onChange={() => refresh(read("hearts"))} />
      ) : (
        <div className="box">
          {saved
            ? "Tap the heart on a destination to save it."
            : "No matches. Try a state or a different budget."}{" "}
          <Link className="accent" to="/explore">
            Browse all places
          </Link>
        </div>
      )}
      {saved && (
        <>
          <h2>My plans</h2>
          <Link className="accent" to="/reservations">
            View reservations <ArrowRight size={16} />
          </Link>
          {plans.map((plan, i) => (
            <div className="box line" key={i}>
              <Link to={plan.path}>{plan.title}</Link>
              <button
                onClick={() => {
                  const next = plans.filter((_, j) => j !== i);
                  localStorage.setItem("plans", JSON.stringify(next));
                  set(next);
                }}
              >
                Remove
              </button>
            </div>
          ))}
          <Link className="dark" to="/plan">
            Create a plan
          </Link>
        </>
      )}
    </div>
  );
}
export function Place({ plan = false }) {
  const [params, change] = useSearchParams(),
    { id } = useParams(),
    p = catalog.find((v) => v.id === (id || params.get("id"))) || featured[0];
  const related = useDiscovery(
    plan ? null : "similar=" + encodeURIComponent(p.id),
  );
  const days = [1, 2, 3].includes(+params.get("days"))
    ? +params.get("days")
    : 3;
  const url = "/plan?id=" + p.id + "&days=" + days;
  const saved = read("plans"),
    exists = saved.some((x) => x.path === url),
    go = useNavigate();
  return (
    <div className="ds wrap blockpad">
      <div className="split">
        <div>
          <div className="postcard">
            <Picture p={p} />
            <Save key={p.id} id={p.id} />
          </div>
          <div className="row">
            <a
              className="accent"
              target="_blank"
              rel="noreferrer"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(p.title + ", " + p.state + ", India")
              }
            >
              <Map size={18} /> Open map
            </a>
            <Link to="/guides">Find a guide</Link>
          </div>
        </div>
        <div>
          <div className="over">{plan ? "TRIP PLANNER" : p.state}</div>
          <h2>{p.title}</h2>
          {plan && (
            <div className="row">
              <select
                aria-label="Place"
                value={p.id}
                onChange={(e) =>
                  change({ id: e.target.value, days: String(days) })
                }
              >
                {catalog.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
              <select
                aria-label="Days"
                value={days}
                onChange={(e) => change({ id: p.id, days: e.target.value })}
              >
                {[1, 2, 3].map((n) => (
                  <option key={n} value={n}>
                    {n} day{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <p>{p.description}</p>
          <div className="row">
            <CalendarDays size={18} />
            {p.bestTime}
            <Wallet size={18} />
            Approx. {money(p.pricePerDay * (plan ? days : 1))}
            {plan ? " per person" : " / day"}
          </div>
          <h3>{plan ? "Suggested itinerary" : "Things to do"}</h3>
          {p.tags.slice(0, plan ? days : 3).map((x, i) => (
            <div key={x} className="step">
              <b>{plan ? "Day " + (i + 1) : "0" + (i + 1)}</b>
              {x}
            </div>
          ))}
          <div className="row">
            {plan ? (
              <button
                className="orange"
                onClick={() => {
                  if (!exists)
                    localStorage.setItem(
                      "plans",
                      JSON.stringify([
                        { title: p.title + " · " + days + " days", path: url },
                        ...saved,
                      ]),
                    );
                  go("/saved");
                }}
              >
                {exists ? "View saved plan" : "Save itinerary"}
              </button>
            ) : (
              <Link className="orange" to={url}>
                Plan a trip <ArrowRight size={16} />
              </Link>
            )}
            <Link
              className="dark"
              to={"/book?to=" + encodeURIComponent(p.title)}
            >
              Find stays
            </Link>
            <Link
              className="accent"
              to={"/book?kind=Experiences&to=" + encodeURIComponent(p.title)}
            >
              Experiences
            </Link>
          </div>
          {plan && (
            <Link className="accent" to="/planner">
              Open cultural trip planner <ArrowRight size={17} />
            </Link>
          )}
        </div>
      </div>
      {!!related?.items.length && (
        <section className="related">
          <div className="line sectionhead">
            <h2>You might also like</h2>
            <Link className="accent" to="/explore">
              View all <ArrowRight size={18} />
            </Link>
          </div>
          <Grid items={related.items} details />
        </section>
      )}
    </div>
  );
}
