import { useEffect, useState } from "react";
export function useEmergencyCountdown(open = true) {
  const [remaining, set] = useState<number | null>(null);
  useEffect(() => {
    if (!open) {
      set(null);
      return;
    }
    if (remaining === null) return;
    if (remaining === 0) {
      set(null);
      window.location.href = "tel:112";
      return;
    }
    const timer = window.setTimeout(() => set(remaining - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, open]);
  return {
    isSOSActive: remaining !== null && open,
    sosCountdown: remaining,
    handleSOSClick: () => set(5),
    cancelSOS: () => set(null),
  };
}
export async function sharePosition(
  location: { lat: number; lng: number } | null,
  notify: (message: string) => void,
) {
  if (!location) {
    notify("Location unavailable. Enable GPS and allow location access.");
    return;
  }
  const url =
    "https://www.google.com/maps?q=" + location.lat + "," + location.lng;
  try {
    if (navigator.share)
      await navigator.share({
        title: "My current location",
        text: "Here is my location.",
        url,
      });
    else {
      await navigator.clipboard.writeText(url);
      notify("Location copied. Send it to a trusted contact.");
    }
  } catch {
    notify("Location was not shared.");
  }
}
