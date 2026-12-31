// First match wins: most browsers also claim to be Safari or Chrome.
const BROWSERS = [
  ["Edg", "Edge"],
  ["Firefox", "Firefox"],
  ["CriOS", "Chrome"],
  ["Chrome", "Chrome"],
  ["Safari", "Safari"],
  ["CFNetwork", "Zeddius app"],
]

const SYSTEMS = [
  ["iPhone", "iPhone"],
  ["iPad", "iPad"],
  ["Android", "Android"],
  ["Mac OS X", "macOS"],
  ["Windows", "Windows"],
  ["Linux", "Linux"],
]

export function describeDevice(userAgent: string | null) {
  const match = (names: string[][]) =>
    names.find(([token]) => userAgent?.includes(token))?.[1]

  const parts = [match(BROWSERS), match(SYSTEMS)].filter(Boolean)
  return parts.join(" on ") || "Unknown device"
}

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

// Relative, so the server's time zone doesn't matter.
export function timeAgo(timestamp: string) {
  const minutes = Math.round((Date.parse(timestamp) - Date.now()) / 60_000)
  if (minutes > -60) return relativeTime.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relativeTime.format(hours, "hour")
  return relativeTime.format(Math.round(hours / 24), "day")
}
