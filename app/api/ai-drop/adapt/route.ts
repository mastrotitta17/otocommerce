// app/api/ai-drop/adapt/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AdaptStartResponse =
  | { requestId?: string; status?: string; createdAt?: string }
  | { ok?: boolean; requestId?: string; status?: string; createdAt?: string };

function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

async function rollbackAiDrop(pb: PocketBase, usageId: string) {
  try {
    const u: any = await pb.collection("usage").getOne(usageId);
    const ai_drops_used = Math.max(0, Number(u?.ai_drops_used ?? 0) - 1);
    await pb.collection("usage").update(usageId, { ai_drops_used });
  } catch {
    // ignore
  }
}

export async function POST(req: Request) {
  // 1) Auth
  const token = cookies().get("pb_token")?.value;
  if (!token) return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });

  const pb = new PocketBase(process.env.NEXT_PUBLIC_PB_URL);
  pb.autoCancellation(false);
  pb.authStore.save(token, null);

  let userId = "";
  try {
    const me = await pb.collection("users").authRefresh();
    userId = (me as any)?.record?.id;
    if (!userId) throw new Error("Auth failed");
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: "Auth refresh failed", detail: e?.message || String(e) },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    const N8N_WEBHOOK_URL = process.env.N8N_ADAPT_TO_ETSY_WEBHOOK_URL;
    if (!N8N_WEBHOOK_URL) {
      return NextResponse.json(
        { ok: false, error: "Missing env: N8N_ADAPT_TO_ETSY_WEBHOOK_URL" },
        { status: 500 }
      );
    }

    // 2) Active subscription
    const subs = await pb.collection("subscriptions").getList(1, 1, {
      filter: `user="${userId}" && status="active"`,
      expand: "plan",
    });

    if (subs.totalItems === 0) {
      return NextResponse.json({ ok: false, error: "No active subscription" }, { status: 402 });
    }

    const sub: any = subs.items[0];

    // ✅ plan fallback (expand boş gelebilir)
    let plan: any = sub.expand?.plan;
    if (!plan && sub.plan) {
      plan = await pb.collection("plans").getOne(String(sub.plan));
    }

    const planName = plan?.name ?? "UNKNOWN";
    const monthly_ai_drop_limit = Number(plan?.monthly_ai_drop_limit ?? 0);

    // 3) usage (this month)
    const month = ymNowUTC();
    const usageList = await pb.collection("usage").getList(1, 1, {
      filter: `user="${userId}" && month="${month}"`,
    });

    let usageRecord: any = usageList.items[0];
    if (!usageRecord) {
      usageRecord = await pb.collection("usage").create({
        user: userId,
        month,
        titles_used: 0,
        keywords_used: 0,
        fast_images_used: 0,
        slow_images_used: 0,
        stores_connected: 0,
        ai_drops_used: 0,
      });
    }

    const usageId = usageRecord.id;
    const ai_drops_used_before = Number(usageRecord?.ai_drops_used ?? 0);

    // 4) quota check (ai_drop)
    if (monthly_ai_drop_limit <= 0) {
      return NextResponse.json(
        { ok: false, error: "AI Drop hakkı tanımlı değil", plan: planName, limit: monthly_ai_drop_limit },
        { status: 402 }
      );
    }

    if (ai_drops_used_before + 1 > monthly_ai_drop_limit) {
      return NextResponse.json(
        {
          ok: false,
          error: "AI Drop quota exceeded",
          plan: planName,
          limit: monthly_ai_drop_limit,
          used: ai_drops_used_before,
        },
        { status: 402 }
      );
    }

    // 5) consume ai_drop
    const ai_drops_used_after = ai_drops_used_before + 1;
    await pb.collection("usage").update(usageId, { ai_drops_used: ai_drops_used_after });

    // 6) payload
    const product = body?.product || {};
    const selectedImages = Array.isArray(body?.selectedImages) ? body.selectedImages : [];

    // ✅ TS Set hatası fix: Array.from(new Set())
    const cleaned = selectedImages
      .filter((x: any) => typeof x === "string")
      .map((x: string) => x.trim())
      .filter(Boolean);

    const deduped = Array.from(new Set(cleaned)).slice(0, 5);

    if (!deduped.length) {
      await rollbackAiDrop(pb, usageId);
      return NextResponse.json(
        { ok: false, error: "Please select at least 1 image (max 5)." },
        { status: 400 }
      );
    }

    const payload = {
      product: {
        product_id: String(product.product_id || ""),
        url: String(product.url || ""),
        title: String(product.title || ""),
        description: String(product.description || ""),
      },
      selectedImages: deduped,
      imagePrompt: typeof body?.imagePrompt === "string" ? body.imagePrompt : undefined,
      maxWaitSeconds: typeof body?.maxWaitSeconds === "number" ? body.maxWaitSeconds : undefined,
      userId,
    };

    const res = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await res.text();

    let data: AdaptStartResponse | null = null;
    try {
      data = text ? (JSON.parse(text) as AdaptStartResponse) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      await rollbackAiDrop(pb, usageId);
      return NextResponse.json(
        {
          ok: false,
          error: (data as any)?.error || `n8n request failed (${res.status})`,
          debug: { status: res.status, body: text?.slice(0, 2000) },
        },
        { status: 502 }
      );
    }

    if (!data) {
      await rollbackAiDrop(pb, usageId);
      return NextResponse.json(
        { ok: false, error: "Invalid JSON returned from n8n", debug: { body: text?.slice(0, 2000) } },
        { status: 502 }
      );
    }

    const requestId = (data as any).requestId || (data as any).id || (data as any).jobId;
    const status = (data as any).status || "in_progress";
    const createdAt = (data as any).createdAt;

    if (!requestId) {
      await rollbackAiDrop(pb, usageId);
      return NextResponse.json(
        { ok: false, error: "n8n did not return requestId", debug: { raw: data } },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        plan: planName,
        requestId: String(requestId),
        status: String(status),
        createdAt: createdAt ? String(createdAt) : undefined,
        remaining: {
          ai_drop: Math.max(0, monthly_ai_drop_limit - ai_drops_used_after),
        },
      },
      { status: 200 }
    );
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Server error" }, { status: 500 });
  }
}
