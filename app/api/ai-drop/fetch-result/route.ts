// app/api/ai-drop/fetch-result/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type AnyJson = any;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const requestId = String(body?.requestId || "").trim();

    if (!requestId) {
      return NextResponse.json(
        { ok: false, status: "error", error: "Missing requestId" },
        { status: 400 }
      );
    }

    const N8N_FETCH_RESULT_URL = process.env.N8N_FETCH_RESULT_WEBHOOK_URL;
    if (!N8N_FETCH_RESULT_URL) {
      return NextResponse.json(
        { ok: false, status: "error", error: "Missing env: N8N_FETCH_RESULT_WEBHOOK_URL" },
        { status: 500 }
      );
    }

    const res = await fetch(N8N_FETCH_RESULT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ requestId }),
      cache: "no-store",
    });

    const text = await res.text();

    let data: AnyJson = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          status: "error",
          error: data?.error || `n8n fetch-result failed (${res.status})`,
          debug: { status: res.status, body: text?.slice(0, 2000) },
        },
        { status: 502 }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          ok: false,
          status: "error",
          error: "Invalid JSON returned from n8n",
          debug: { body: text?.slice(0, 2000) },
        },
        { status: 502 }
      );
    }

    // ✅ n8n bazen [ {...} ] döndürüyor -> ilk elemana indir
    if (Array.isArray(data)) data = data[0] ?? null;

    // status tespiti
    const status: "in_progress" | "done" | "error" =
      data?.status || data?.result?.status || "in_progress";

    // resultJson tespiti: bazen data direkt final json oluyor
    const resultJson =
      data?.resultJson ||
      data?.result ||
      // data direkt final shape ise
      (data?.generatedImages || data?.etsy || data?.image0 || data?.title ? data : undefined);

    return NextResponse.json(
      {
        ok: true,
        status,
        ...(status === "done" && resultJson ? { resultJson } : {}),
        ...(status === "error" ? { error: data?.error || "Job failed" } : {}),
      },
      { status: 200 }
    );
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, status: "error", error: e?.message || "Server error" },
      { status: 500 }
    );
  }
}
