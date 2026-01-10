// app/api/generate-image/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export async function POST(req: Request) {
  // 0) Request body
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { prompt, mode, imageBase64 } = body || {};

  // 1) Validasyon
  if (!prompt || !imageBase64) {
    return NextResponse.json(
      { ok: false, error: "prompt ve imageBase64 zorunlu" },
      { status: 400 }
    );
  }

  // 2) PocketBase auth
  const token = cookies().get("pb_token")?.value;
  if (!token) {
    return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });
  }

  const pbUrl = process.env.PB_URL || process.env.NEXT_PUBLIC_PB_URL;
  if (!pbUrl) {
    return NextResponse.json(
      { ok: false, error: "PocketBase URL missing (PB_URL)" },
      { status: 500 }
    );
  }

  const pb = new PocketBase(pbUrl);
  pb.autoCancellation(false);
  pb.authStore.save(token, null);

  let userId = "";
  try {
    const me = await pb.collection("users").authRefresh();
    userId = me.record.id;
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: "Auth refresh failed", detail: e?.message || String(e) },
      { status: 401 }
    );
  }

  // 3) Active subscription + plan
  const subs = await pb.collection("subscriptions").getList(1, 1, {
    filter: `user="${userId}" && status="active"`,
    expand: "plan",
  });

  if (subs.totalItems === 0) {
    return NextResponse.json(
      { ok: false, error: "No active subscription" },
      { status: 402 }
    );
  }

  const sub = subs.items[0] as any;
  const plan = sub.expand?.plan as any;

  const monthly_fast_image_limit = Number(plan?.monthly_fast_image_limit ?? 0);

  // 4) Usage (bu ay)
  const month = ymNowUTC();
  const usageList = await pb.collection("usage").getList(1, 1, {
    filter: `user="${userId}" && month="${month}"`,
  });

  let usageRecord = usageList.items[0] as any;
  if (!usageRecord) {
    usageRecord = await pb.collection("usage").create({
      user: userId,
      month,
      titles_used: 0,
      keywords_used: 0,
      fast_images_used: 0,
      slow_images_used: 0,
      stores_connected: 0,
    });
  }

  const fast_images_used = Number(usageRecord?.fast_images_used ?? 0);

  // 5) Limit kontrol
  if (monthly_fast_image_limit <= 0) {
    return NextResponse.json(
      { ok: false, error: "Plan fast image hakkı tanımlı değil", plan: plan?.name || "UNKNOWN" },
      { status: 402 }
    );
  }

  if (fast_images_used >= monthly_fast_image_limit) {
    return NextResponse.json(
      {
        ok: false,
        error: "Fast image limiti doldu",
        plan: plan?.name || "UNKNOWN",
        limit: monthly_fast_image_limit,
        used: fast_images_used,
      },
      { status: 402 }
    );
  }

  // 6) Consume (önce düş)
  let consumed = false;
  try {
    await pb.collection("usage").update(usageRecord.id, {
      fast_images_used: fast_images_used + 1,
    });
    consumed = true;
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: "Usage update failed", detail: e?.message || String(e) },
      { status: 500 }
    );
  }

  // 7) n8n forward
  const webhookUrl = process.env.N8N_IMAGE_WEBHOOK_URL;
  if (!webhookUrl) {
    // rollback
    if (consumed) {
      try {
        await pb.collection("usage").update(usageRecord.id, {
          fast_images_used: fast_images_used,
        });
      } catch {}
    }

    return NextResponse.json(
      { ok: false, error: "Missing N8N_IMAGE_WEBHOOK_URL env var" },
      { status: 500 }
    );
  }

  try {
    const n8nRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, mode, imageBase64, userId }),
    });

    const data = await n8nRes.json().catch(() => ({}));

    // n8n başarısızsa rollback
    if (!n8nRes.ok) {
      if (consumed) {
        try {
          await pb.collection("usage").update(usageRecord.id, {
            fast_images_used: fast_images_used,
          });
        } catch {}
      }
      return NextResponse.json(
        { ok: false, error: "n8n error", n8n: data },
        { status: n8nRes.status }
      );
    }

    // success
    return NextResponse.json(
      {
        ok: true,
        type: "fast_image",
        remaining: Math.max(0, monthly_fast_image_limit - (fast_images_used + 1)),
        n8n: data,
      },
      { status: 200 }
    );
  } catch (err: any) {
    // rollback (network error vs.)
    if (consumed) {
      try {
        await pb.collection("usage").update(usageRecord.id, {
          fast_images_used: fast_images_used,
        });
      } catch {}
    }

    console.error("IMAGE API error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected server error", detail: err?.message || String(err) },
      { status: 500 }
    );
  }
}
