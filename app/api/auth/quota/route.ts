import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export async function GET() {
  try {
    // 0) Cookie token
    const token = cookies().get("pb_token")?.value;
    if (!token) {
      return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });
    }

    // 1) PB client + auth
    const pb = new PocketBase(process.env.NEXT_PUBLIC_PB_URL);
    pb.autoCancellation(false);
    pb.authStore.save(token, null);

    // authRefresh -> user id
    const me = await pb.collection("users").authRefresh();
    const userId = (me as any)?.record?.id;
    if (!userId) {
      return NextResponse.json({ ok: false, error: "Auth failed" }, { status: 401 });
    }

    // 2) Active subscription + plan expand
    const subs = await pb.collection("subscriptions").getList(1, 1, {
      filter: `user="${userId}" && status="active"`,
      expand: "plan",
    });

    if (subs.totalItems === 0) {
      return NextResponse.json({
        ok: true,
        plan: "NONE",
        limits: null,
        usage: null,
        remaining: null,
      });
    }

    const sub: any = subs.items[0];
    const plan: any = sub.expand?.plan;
    const month = ymNowUTC();

    // 3) This month usage (or create)
    const usageList = await pb.collection("usage").getList(1, 1, {
      filter: `user="${userId}" && month="${month}"`,
    });

    let usageRecord: any = usageList.items?.[0];

    if (!usageRecord) {
      usageRecord = await pb.collection("usage").create({
        user: userId,
        month,
        titles_used: 0,
        keywords_used: 0,
        fast_images_used: 0,
        slow_images_used: 0,
        ai_drops_used: 0, // ✅ eklendi
        stores_connected: 0,
      });
    }

    // 4) Limits from plan (YOUR FIELDS)
    const limits = {
      monthly_fast_image_limit: Number(plan?.monthly_fast_image_limit ?? 0),
      monthly_slow_image_limit: Number(plan?.monthly_slow_image_limit ?? 0),
      monthly_title_limit: Number(plan?.monthly_title_limit ?? 0),
      monthly_keyword_limit: Number(plan?.monthly_keyword_limit ?? 0),
      monthly_ai_drop_limit: Number(plan?.monthly_ai_drop_limit ?? 0),
      monthly_store_limit: Number(plan?.monthly_store_limit ?? 0),
    };

    // 5) Usage from record (YOUR FIELDS)
    const usage = {
      month: usageRecord.month,
      titles_used: Number(usageRecord.titles_used ?? 0),
      keywords_used: Number(usageRecord.keywords_used ?? 0),
      fast_images_used: Number(usageRecord.fast_images_used ?? 0),
      slow_images_used: Number(usageRecord.slow_images_used ?? 0),
      ai_drops_used: Number(usageRecord.ai_drops_used ?? 0), // ✅ eklendi
      stores_connected: Number(usageRecord.stores_connected ?? 0),
    };

    // 6) Remaining
    const remaining = {
      fast_images: Math.max(0, limits.monthly_fast_image_limit - usage.fast_images_used),
      slow_images: Math.max(0, limits.monthly_slow_image_limit - usage.slow_images_used),
      titles: Math.max(0, limits.monthly_title_limit - usage.titles_used),
      keywords: Math.max(0, limits.monthly_keyword_limit - usage.keywords_used),
      ai_drop: Math.max(0, limits.monthly_ai_drop_limit - usage.ai_drops_used), // ✅ eklendi
      stores: Math.max(0, limits.monthly_store_limit - usage.stores_connected),
    };

    return NextResponse.json({
      ok: true,
      plan: plan?.name ?? "UNKNOWN",
      limits,
      usage,
      remaining,
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || String(e) },
      { status: 500 }
    );
  }
}
