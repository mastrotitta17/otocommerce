import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { ok: false, error: "Missing 'url' in request body" },
        { status: 400 }
      );
    }

    const n8nUrl = process.env.N8N_DROP_FETCH_URL;
    if (!n8nUrl) {
      return NextResponse.json(
        { ok: false, error: "N8N_DROP_FETCH_URL is not set" },
        { status: 500 }
      );
    }

    const r = await fetch(n8nUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ url }),
      // Next.js caching kapat
      cache: "no-store",
    });

    const text = await r.text();
    // n8n bazen text döndürebilir; JSON parse dene
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { ok: false, error: "Invalid JSON from n8n", raw: text };
    }

    return NextResponse.json(data, { status: r.ok ? 200 : r.status });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
