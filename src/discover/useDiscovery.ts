import { useEffect, useState } from "react";
import { catalog, type PlaceRecord } from "./catalog";

export const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2025, i, 1).toLocaleString("en-US", { month: "long" }),
);
const byID = new Map(catalog.map((place) => [place.id, place]));
type Result = { id: string; pricePerDay: number; reason?: string };
type Card = PlaceRecord & { reason?: string };
type ResponseState = { key: string; items: Card[]; offline: boolean };

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/dzukou/g, "dzuko")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// Keep the catalogue usable on static previews and when the API is unreachable.
function localResults(key: string): Card[] {
  const params = new URLSearchParams(key);
  if (params.has("similar")) return [];
  const tokens = normalize(params.get("q") || "").split(" ");
  const month = Number(params.get("month"));
  const budget = Number(params.get("budget"));
  const monthNumber = (name: string) =>
    months.findIndex((m) => m.startsWith(name)) + 1;
  const items = catalog.filter((p) => {
    if (budget && p.pricePerDay > budget) return false;
    if (params.has("interest") && p.label !== params.get("interest"))
      return false;
    if (
      month &&
      !p.bestTime.split(",").some((range) => {
        const [a, b = a] = range.trim().split(/[-–]/).map(monthNumber);
        return a <= b ? month >= a && month <= b : month >= a || month <= b;
      })
    )
      return false;
    const text = normalize(
      [p.id, p.title, p.state, p.label, ...p.tags, p.description].join(" "),
    );
    return tokens.every((token) => text.includes(token));
  });
  if (params.get("sort") === "price")
    items.sort((a, b) => a.pricePerDay - b.pricePerDay);
  return items;
}

export function useDiscovery(key: string | null) {
  const [response, setResponse] = useState<ResponseState>();
  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    async function request() {
      try {
        const r = await fetch("/api/discover?" + key, {
          signal: controller.signal,
        });
        if (!r.ok) throw Error("Discovery unavailable");
        const data: { items: Result[] } = await r.json();
        const items = data.items.map((hit) => {
          const p = byID.get(hit.id);
          if (!p || hit.pricePerDay !== p.pricePerDay)
            throw Error("Outdated catalogue");
          return { ...p, reason: hit.reason };
        });
        if (active) setResponse({ key, items, offline: false });
      } catch {
        if (active)
          setResponse({ key, items: localResults(key), offline: true });
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void request();
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [key]);
  return response?.key === key ? response : undefined;
}
