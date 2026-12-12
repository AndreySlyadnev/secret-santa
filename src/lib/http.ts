import { NextResponse } from "next/server";

/** Успешный JSON-ответ вида { ok: true, ...data }. */
export function jsonOk(data: Record<string, unknown> = {}, init?: ResponseInit) {
  return NextResponse.json({ ok: true, ...data }, init);
}

/** Ошибочный JSON-ответ вида { ok: false, error }. */
export function jsonErr(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}
