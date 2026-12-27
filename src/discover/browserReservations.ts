import { prepareReservation, search } from "./reservationRules.js";

const storageError =
  "Allow site storage to use demo reservations in this browser.";
type Entry = {
  id: string;
  cancelled: number;
  slots: string[];
  qty: number;
  data: Record<string, unknown>;
};

// A single read/write transaction protects the capacity check across tabs.
// Resolve only after the write commits, including on devices with storage limits.
export function browserReservation(
  action: string,
  fields: Record<string, unknown>,
) {
  return new Promise<any>((resolve, reject) => {
    const open = indexedDB.open("darshana-demo", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("bookings");
    open.onerror = () => reject(Error(storageError));
    open.onsuccess = () => {
      const db = open.result;
      const write = action === "reserve" || action === "cancel";
      const tx = db.transaction("bookings", write ? "readwrite" : "readonly");
      db.close();
      const store = tx.objectStore("bookings");
      let result: unknown;
      tx.onabort = () => reject(Error(storageError));
      tx.oncomplete = () => resolve(result);
      const read = store.get("entries");
      read.onsuccess = () => {
        try {
          const entries: Entry[] = read.result ?? [];
          if (action === "list") {
            result = entries.map(({ id, cancelled, data }) => ({
              ...data,
              id,
              cancelled,
            }));
            return;
          }
          if (action === "cancel") {
            const match = entries.find(
              (e) => e.id === fields.id && !e.cancelled,
            );
            if (!match) throw Error("Reservation unavailable");
            match.cancelled = 1;
            result = { ok: true };
          } else {
            const used = (slot: string) =>
              entries.reduce(
                (n, e) =>
                  !e.cancelled && e.slots.includes(slot) ? n + e.qty : n,
                0,
              );
            if (action === "search") {
              result = search(fields.q, used);
              return;
            }
            const { q, i, name } = fields;
            const entry = prepareReservation({ action, q, i, name }, used);
            const ref = crypto.randomUUID();
            entries.unshift({ ...entry, id: ref, cancelled: 0 });
            result = { ok: true, ref };
          }
          store.put(entries, "entries");
        } catch (error) {
          reject(error);
          tx.abort();
        }
      };
    };
  });
}
