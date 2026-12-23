import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format an amount in Indian rupees, e.g. ₹1,234 or ₹99.50 */
export function formatINR(
  value: string | number | null | undefined,
  options: { decimals?: boolean } = {}
) {
  const n = Number(value ?? 0)
  const safe = Number.isFinite(n) ? n : 0
  const hasPaise = Math.abs(safe % 1) > 0.001
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: options.decimals || hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safe)
}

export function formatDate(
  value: Date | string | number | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
) {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-IN", options).format(date)
}

export function formatDateTime(value: Date | string | number | null | undefined) {
  return formatDate(value, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function timeAgo(value: Date | string | number | null | undefined) {
  if (!value) return "—"
  const date = value instanceof Date ? value : new Date(value)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (Number.isNaN(seconds)) return "—"
  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}

export function initials(nameOrEmail: string | null | undefined, max = 2) {
  if (!nameOrEmail) return "?"
  const source = nameOrEmail.trim()
  if (!source) return "?"
  if (source.includes("@")) return source.slice(0, 1).toUpperCase()
  const parts = source.split(/\s+/).filter(Boolean)
  return parts
    .slice(0, max)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export function getBaseUrl() {
  const raw = process.env.BASE_URL || "http://localhost:3000"
  return raw.replace(/\/+$/, "")
}

/**
 * Resolve the public base URL a request came from, so redirects (e.g. QR → menu)
 * land on the host the client actually reached. Prefers x-forwarded-* headers
 * (behind a proxy / Vercel) and falls back to the request's own Host header,
 * which — unlike `request.url` in some dev setups — reflects the real host.
 */
export function requestBaseUrl(request: { headers: Headers; url: string }) {
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    new URL(request.url).host
  const proto =
    request.headers.get("x-forwarded-proto") ||
    (request.url.startsWith("https") ? "https" : "http")
  return `${proto}://${host}`
}

export function publicMenuUrl(slug: string) {
  return `${getBaseUrl()}/r/${slug}`
}

export function inviteUrl(token: string) {
  return `${getBaseUrl()}/invite/${token}`
}

/** Turn a rating-ish number/date into a human subscription status label */
export function titleCase(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function truncate(value: string, length = 120) {
  if (value.length <= length) return value
  return value.slice(0, length - 1).trimEnd() + "…"
}
