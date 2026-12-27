export async function api(action: string, data = {}) {
  if (import.meta.env.VITE_BOOKING_MODE === "browser") {
    const { browserReservation } = await import("./browserReservations");
    return browserReservation(action, data);
  }
  const r = await fetch("/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Darshana": "1" },
    body: JSON.stringify({ action, ...data }),
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Booking service unavailable. Start the Darshana server.");
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
