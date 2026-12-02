const dateFields = ["event_date", "date", "starts_at", "start_date"];
const timeFields = ["event_time", "time", "start_time", "starts_at"];
const locationFields = ["location", "venue", "place", "building"];

function firstValue(event, fields) {
  return fields.map((field) => event?.[field]).find(Boolean);
}

export function eventCategory(event) {
  const category = event?.category || event?.type;
  if (category) return String(category);

  const title = String(event?.title || "").toLowerCase();
  if (title.includes("robot")) return "Robotics";
  if (title.includes("open source") || title.includes("sprint")) return "Open Source";
  if (title.includes("ai") || title.includes("machine learning")) return "AI";
  return "Campus";
}

export function eventDate(event) {
  const value = firstValue(event, dateFields);
  if (!value) return "Date to be announced";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function eventTime(event) {
  const value = firstValue(event, timeFields);
  if (!value) return "Time to be announced";

  const date = new Date(value);
  if (typeof value === "string" && value.includes("T") && !Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  return String(value);
}

export function eventLocation(event) {
  return firstValue(event, locationFields) || "Location to be announced";
}

export function seatsRemaining(event) {
  if (typeof event?.seats_left === "number") return event.seats_left;
  return null;
}

export function isEventFull(event) {
  const remaining = seatsRemaining(event);
  return remaining === 0 || String(event?.status || "").toLowerCase() !== "open";
}

export function errorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
