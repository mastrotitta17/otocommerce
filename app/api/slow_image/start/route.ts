import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

/** YYYY-MM (UTC) */
function ymNowUTC() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** PocketBase server URL */
function getPbUrl() {
  return process.env.PB_URL || process.env.NEXT_PUBLIC_PB_URL || "";
}

function getS3Client() {
  const region = process.env.S3_REGION || "auto";
  const endpoint = process.env.S3_ENDPOINT;

  return new S3Client({
    region,
    ...(endpoint ? { endpoint } : {}),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
    },
  });
}

function safeExtFromMime(mime?: string) {
  if (!mime) return "png";
  if (mime.includes("png")) return "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
  if (mime.includes("webp")) return "webp";
  return "png";
}

/**
 * imageBase64:
 * - "data:image/png;base64,..." ise mime çıkarır
 * - header yoksa base64'i direkt alır
 */
function parseBase64(input: string): { mime?: string; base64: string } {
  if (input.startsWith("data:")) {
    const [meta, data] = input.split(",");
    const mime = meta.match(/data:(.*?);base64/)?.[1];
    return { mime, base64: data };
  }
  return { base64: input };
}

async function uploadBase64ToS3(imageBase64: string) {
  const bucket = process.env.S3_BUCKET;
  const publicBase = process.env.S3_PUBLIC_BASE_URL;

  if (!bucket) throw new Error("S3_BUCKET missing");
  if (!publicBase) throw new Error("S3_PUBLIC_BASE_URL missing");

  const { mime, base64 } = parseBase64(imageBase64);
  const ext = safeExtFromMime(mime);

  const buffer = Buffer.from(base64, "base64");
  const key = `slow/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const s3 = getS3Client();

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: mime || `image/${ext}`,
      // ACL verme (R2 / private bucket'ta sorun olabilir)
    })
  );

  return `${publicBase.replace(/\/$/, "")}/${key}`;
}

/**
 * SLOW IMAGE START
 * - Auth cookie pb_token
 * - Active subscription + plan
 * - usage (bu ay) create/update
 * - monthly_slow_image_limit kontrol
 * - slow_images_used += 1
 * - n8n create job
 * - hata olursa rollback (slow_images_used geri alınır)
 */
export async function POST(req: Request) {
  // 1) Body parse
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { prompt, mode, imageUrl, imageBase64 } = body || {};

  if (!prompt || !mode) {
    return NextResponse.json(
      { ok: false, error: "prompt and mode are required" },
      { status: 400 }
    );
  }

  // 2) Auth
  const token = cookies().get("pb_token")?.value;
  if (!token) return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });

  const pbUrl = getPbUrl();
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

  const monthly_slow_image_limit = Number(plan?.monthly_slow_image_limit ?? 0);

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

  const slow_images_used = Number(usageRecord?.slow_images_used ?? 0);

  // 5) Limit kontrol
  if (monthly_slow_image_limit <= 0) {
    return NextResponse.json(
      { ok: false, error: "Plan slow image hakkı tanımlı değil", plan: plan?.name || "UNKNOWN" },
      { status: 402 }
    );
  }

  if (slow_images_used >= monthly_slow_image_limit) {
    return NextResponse.json(
      {
        ok: false,
        error: "Slow image limiti doldu",
        plan: plan?.name || "UNKNOWN",
        limit: monthly_slow_image_limit,
        used: slow_images_used,
      },
      { status: 402 }
    );
  }

  // 6) Önce hakkı düş (consume)
  let consumed = false;
  try {
    await pb.collection("usage").update(usageRecord.id, {
      slow_images_used: slow_images_used + 1,
    });
    consumed = true;
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: "Usage update failed", detail: e?.message || String(e) },
      { status: 500 }
    );
  }

  // 7) input_image_url hazırla (URL varsa kullan, yoksa base64'i S3'e at)
  let input_image_url: string | undefined = imageUrl;

  try {
    if (!input_image_url) {
      if (!imageBase64) {
        // rollback
        if (consumed) {
          try {
            await pb.collection("usage").update(usageRecord.id, {
              slow_images_used: slow_images_used,
            });
          } catch {}
        }
        return NextResponse.json(
          { ok: false, error: "imageUrl or imageBase64 is required" },
          { status: 400 }
        );
      }
      input_image_url = await uploadBase64ToS3(String(imageBase64));
    }
  } catch (e: any) {
    // rollback
    if (consumed) {
      try {
        await pb.collection("usage").update(usageRecord.id, {
          slow_images_used: slow_images_used,
        });
      } catch {}
    }
    return NextResponse.json(
      { ok: false, error: "S3 upload failed", detail: e?.message || String(e) },
      { status: 500 }
    );
  }

  // 8) n8n job create
  const n8nUrl = process.env.N8N_SLOW_CREATE_JOB_URL;
  if (!n8nUrl) {
    // rollback
    if (consumed) {
      try {
        await pb.collection("usage").update(usageRecord.id, {
          slow_images_used: slow_images_used,
        });
      } catch {}
    }
    return NextResponse.json({ ok: false, error: "N8N_SLOW_CREATE_JOB_URL missing" }, { status: 500 });
  }

  try {
    const res = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.N8N_API_KEY ? { Authorization: `Bearer ${process.env.N8N_API_KEY}` } : {}),
      },
      body: JSON.stringify({
        prompt,
        mode,
        input_image_url,
        userId, // log/debug için ekledim (n8n tarafında istersen kullan)
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      // rollback
      if (consumed) {
        try {
          await pb.collection("usage").update(usageRecord.id, {
            slow_images_used: slow_images_used,
          });
        } catch {}
      }
      return NextResponse.json(
        { ok: false, error: data?.error || "Failed to create job", n8n: data },
        { status: res.status }
      );
    }

    if (!data?.jobId) {
      // rollback
      if (consumed) {
        try {
          await pb.collection("usage").update(usageRecord.id, {
            slow_images_used: slow_images_used,
          });
        } catch {}
      }
      return NextResponse.json({ ok: false, error: "jobId not returned from n8n" }, { status: 500 });
    }

    // success
    return NextResponse.json({
      ok: true,
      type: "slow_image",
      jobId: data.jobId,
      input_image_url,
      remaining: Math.max(0, monthly_slow_image_limit - (slow_images_used + 1)),
    });
  } catch (e: any) {
    // rollback
    if (consumed) {
      try {
        await pb.collection("usage").update(usageRecord.id, {
          slow_images_used: slow_images_used,
        });
      } catch {}
    }
    return NextResponse.json(
      { ok: false, error: e?.message || "Server error" },
      { status: 500 }
    );
  }
}
