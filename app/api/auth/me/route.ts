import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import PocketBase from "pocketbase";

export async function GET() {
  try {
    const token = cookies().get("pb_token")?.value;

    if (!token) {
      return NextResponse.json({ ok: false, error: "No token" }, { status: 401 });
    }

    // Yeni PB client (server-side). Token'ı buna yükleyeceğiz.
    const pb = new PocketBase(process.env.NEXT_PUBLIC_PB_URL);
    pb.authStore.save(token, null);

    // Token geçerliyse /auth-refresh başarılı döner ve record gelir
    const refreshed = await pb.collection("users").authRefresh();

    return NextResponse.json({
      ok: true,
      user: refreshed.record,
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || String(e) },
      { status: 401 }
    );
  }
}
