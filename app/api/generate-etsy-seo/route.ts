// app/api/generate-etsy-seo/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

export const dynamic = "force-dynamic";

function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

async function rollbackTitle(pb: PocketBase, usageId: string) {
  try {
    const u: any = await pb.collection("usage").getOne(usageId);
    const titles_used = Math.max(0, (u?.titles_used ?? 0) - 1);
    await pb.collection("usage").update(usageId, { titles_used });
  } catch {
    // rollback başarısız olsa da sessiz geç
  }
}

export async function POST(req: Request) {
  const token = cookies().get("pb_token")?.value;
  if (!token) {
    return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });
  }

  const pb = new PocketBase(process.env.NEXT_PUBLIC_PB_URL);
  pb.autoCancellation(false);
  pb.authStore.save(token, null);

  try {
    // 1) Body
    const body = await req.json();
    const description = body?.description as string | undefined;

    if (!description) {
      return NextResponse.json({ ok: false, error: "Description is required" }, { status: 400 });
    }

    // 2) user
    const me = await pb.collection("users").authRefresh();
    const userId = (me as any)?.record?.id;
    if (!userId) {
      return NextResponse.json({ ok: false, error: "Auth failed" }, { status: 401 });
    }

    // 3) subscription + plan
    const subs = await pb.collection("subscriptions").getList(1, 1, {
      filter: `user="${userId}" && status="active"`,
      expand: "plan",
    });

    if (subs.totalItems === 0) {
      return NextResponse.json({ ok: false, error: "No active subscription" }, { status: 402 });
    }

    const sub: any = subs.items[0];
    const plan: any = sub.expand?.plan;

    const planName = plan?.name ?? "UNKNOWN";
    const monthly_title_limit = Number(plan?.monthly_title_limit ?? 0);

    // 4) usage (this month)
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
      });
    }

    const usageId = usageRecord.id;
    const titles_used_before = Number(usageRecord?.titles_used ?? 0);

    // 5) quota check (ONLY TITLE)
    if (monthly_title_limit <= 0) {
      return NextResponse.json(
        { ok: false, error: "Plan title hakkı tanımlı değil", plan: planName },
        { status: 402 }
      );
    }

    if (titles_used_before + 1 > monthly_title_limit) {
      return NextResponse.json(
        {
          ok: false,
          error: "Title quota exceeded",
          plan: planName,
          limit: monthly_title_limit,
          used: titles_used_before,
        },
        { status: 402 }
      );
    }

    // 6) reserve/consume title (titles_used + 1)
    const titles_used_after = titles_used_before + 1;
    await pb.collection("usage").update(usageId, { titles_used: titles_used_after });

    // 7) n8n
    const webhookUrl = process.env.N8N_ETSY_SEO_WEBHOOK_URL;
    if (!webhookUrl) {
      await rollbackTitle(pb, usageId);
      return NextResponse.json(
        { ok: false, error: "Missing N8N_ETSY_SEO_WEBHOOK_URL env var" },
        { status: 500 }
      );
    }

    let n8nResponse: Response;
    try {
      n8nResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
    } catch (err) {
      await rollbackTitle(pb, usageId);
      return NextResponse.json({ ok: false, error: "Could not reach n8n webhook" }, { status: 502 });
    }

    const rawText = await n8nResponse.text();

    if (!n8nResponse.ok) {
      await rollbackTitle(pb, usageId);
      return NextResponse.json(
        {
          ok: false,
          error: "Failed to generate Etsy SEO content (n8n error)",
          status: n8nResponse.status,
          body: rawText,
        },
        { status: 502 }
      );
    }

    // 8) parse json
    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      await rollbackTitle(pb, usageId);
      return NextResponse.json(
        { ok: false, error: "Invalid JSON from n8n", body: rawText },
        { status: 502 }
      );
    }

    let { title, description: seoDescription, tags } = data as {
      title?: string;
      description?: string;
      tags?: string[] | string;
    };

    if (typeof tags === "string") {
      tags = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }

    return NextResponse.json(
      {
        ok: true,
        plan: planName,
        title: title ?? "",
        description: seoDescription ?? "",
        tags: tags ?? [],
        remaining: {
          titles: Math.max(0, monthly_title_limit - titles_used_after),
        },
        usage: {
          month,
          titles_used: titles_used_after,
        },
      },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
