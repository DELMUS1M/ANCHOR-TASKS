export type TimeFormat = "12h" | "24h";

export function formatTime(
  value: string | Date,
  format: TimeFormat = "12h"
): string {
  const dt = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString([], {
    hour: format === "24h" ? "2-digit" : "numeric",
    minute: "2-digit",
    hour12: format !== "24h",
  });
}

export function formatDateTime(
  value: string | Date,
  format: TimeFormat = "12h"
): string {
  const dt = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: format === "24h" ? "2-digit" : "numeric",
    minute: "2-digit",
    hour12: format !== "24h",
  });
}
