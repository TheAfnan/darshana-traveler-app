import React, { useState } from "react";
import { NATIONAL_FESTIVALS_59 as festivals } from "../data/nationalFestivalCalendar";
import { today } from "./inventory";
import { Link } from "react-router-dom";

export function Reminders() {
  const [q, set] = useState(""),
    [saved, update] = useState<Record<string, string>>(() =>
      JSON.parse(localStorage.getItem("festival-plans") || "{}"),
    );
  function save(id: number, date: string) {
    const next = { ...saved, [id]: date };
    update(next);
    localStorage.setItem("festival-plans", JSON.stringify(next));
  }
  function calendar(id: number, name: string) {
    const date = saved[id].replace(/-/g, "");
    const event = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Darshana//Travel//EN",
      "BEGIN:VEVENT",
      "UID:darshana-" + id + "-" + date + "@darshana",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
        "Z",
      "DTSTART;VALUE=DATE:" + date,
      "SUMMARY:Plan for " + name.replace(/,/g, "\\,"),
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Check festival dates and travel plans",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(event);
  }
  return (
    <section className="ds wrap blockpad">
      <div className="over">Festival alerts</div>
      <h2>Plan around a festival</h2>
      <p>
        Months are approximate. Choose a planning date, then import the reminder
        into your calendar to get an alert. Saved dates stay in this browser.
      </p>
      <div className="row">
        <input
          placeholder="Festival, place or month"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <Link to="/festivals" className="accent">
          Festival map
        </Link>
      </div>
      {festivals
        .filter((f) =>
          (f.name + " " + f.location + " " + f.month)
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
        .sort((a, b) => Number(!!saved[b.id]) - Number(!!saved[a.id]))
        .map((f) => (
          <div key={f.id} className="box">
            <div className="over">
              {f.month} · {f.location}
            </div>
            <h3>{f.name}</h3>
            <p>{f.desc}</p>
            <div className="row">
              <label>
                Remind me on
                <input
                  type="date"
                  min={today()}
                  value={saved[f.id] || ""}
                  onChange={(e) => save(f.id, e.target.value)}
                />
              </label>
              {saved[f.id] && (
                <>
                  <a
                    className="dark"
                    download={"festival-" + f.id + ".ics"}
                    href={calendar(f.id, f.name)}
                  >
                    Add to calendar
                  </a>
                  <button onClick={() => save(f.id, "")}>Remove</button>
                </>
              )}
            </div>
          </div>
        ))}
    </section>
  );
}
