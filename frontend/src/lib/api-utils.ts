import { NextResponse } from "next/server";

export const DEFAULT_ROOM_CODE = "mohammadia-masjid-2026";

export function sanitizeRoomCode(raw?: string | null): string {
  const cleaned = (raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-");
  return cleaned || DEFAULT_ROOM_CODE;
}

export function isValidDateStr(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function dbErrorResponse(err: unknown, fallbackMessage: string) {
  const detail = err instanceof Error ? err.message : "Unknown database error";
  console.error(fallbackMessage, err);
  return NextResponse.json(
    { error: fallbackMessage, detail },
    { status: 503 },
  );
}
