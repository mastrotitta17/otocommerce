import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

type ConsumeType = "fast_image" | "slow_image" | "title" | "keyword" | "store";

export async function POST(req: Request) {
  try {
    const token = cookies().get("pb_token")?.value;
    if (!token) return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });

    const { type } = (await req.json()) as { type: ConsumeType };
    if (!type) return NextResponse.json({ ok: false, error: "Missing type" }, { status: 400 });

    const pb = new PocketBase(process.env.NEXT_PUBLIC_PB_URL);
    pb.authStore.save(token, null);

    const me = await pb.collection("users").authRefresh();
    const userId = me.record.id;

    // subscription + plan
    const subs = await pb.collection("subscriptions").getList(1, 1, {
      filter: `user="${userId}" && status="active"`,
      expand: "plan",
    });

    if (subs.totalItems === 0) {
      return NextResponse.json({ ok: false, error: "No active subscription" }, { status: 403 });
    }

    const plan: any = subs.items[0].expand?.plan;
    const month = ymNowUTC();

    // usage record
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
      });
    }

    // limits
    const limits = {
      fast: plan?.monthly_fast_image_limit ?? 0,
      slow: plan?.monthly_slow_image_limit ?? 0,
      titles: plan?.monthly_title_limit ?? 0,
      keywords: plan?.monthly_keyword_limit ?? 0,
      stores: plan?.monthly_store_limit ?? 0,
    };

    // current usage
    const current = {
      fast: usageRecord.fast_images_used ?? 0,
      slow: usageRecord.slow_images_used ?? 0,
      titles: usageRecord.titles_used ?? 0,
      keywords: usageRecord.keywords_used ?? 0,
      stores: usageRecord.stores_connected ?? 0,
    };

    // remaining
    const remaining = {
      fast: limits.fast - current.fast,
      slow: limits.slow - current.slow,
      titles: limits.titles - current.titles,
      keywords: limits.keywords - current.keywords,
      stores: limits.stores - current.stores,
    };

    // choose which counter to increment
    let patch: any = {};
    let okToConsume = true;
    let reason = "";

    if (type === "fast_image") {
      okToConsume = remaining.fast > 0;
      reason = "No fast image credits";
      patch = { fast_images_used: current.fast + 1 };
    } else if (type === "slow_image") {
      okToConsume = remaining.slow > 0;
      reason = "No slow image credits";
      patch = { slow_images_used: current.slow + 1 };
    } else if (type === "title") {
      okToConsume = remaining.titles > 0;
      reason = "No title credits";
      patch = { titles_used: current.titles + 1 };
    } else if (type === "keyword") {
      okToConsume = remaining.keywords > 0;
      reason = "No keyword credits";
      patch = { keywords_used: current.keywords + 1 };
    } else if (type === "store") {
      okToConsume = remaining.stores > 0;
      reason = "No store slots";
      patch = { stores_connected: current.stores + 1 };
    }

    if (!okToConsume) {
      return NextResponse.json(
        { ok: false, error: reason, remaining },
        { status: 402 }
      );
    }

    // update usage
    const updated = await pb.collection("usage").update(usageRecord.id, patch);

    return NextResponse.json({
      ok: true,
      type,
      usage: {
        fast_images_used: updated.fast_images_used ?? 0,
        slow_images_used: updated.slow_images_used ?? 0,
        titles_used: updated.titles_used ?? 0,
        keywords_used: updated.keywords_used ?? 0,
        stores_connected: updated.stores_connected ?? 0,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
