import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { pb } from "../../../../lib/pb";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const authData = await pb.collection("users").authWithPassword(email, password);

    // ✅ Token'ı HttpOnly cookie'ye koy (frontend JS okuyamaz = daha güvenli)
    cookies().set("pb_token", authData.token, {
      httpOnly: true,
      secure: false, // localhost için false. Prod'da true yapacağız (https olunca)
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 gün
    });

    cookies().set("pb_user", authData.record.id, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      ok: true,
      user: authData.record,
    });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || String(e) },
      { status: 401 }
    );
  }
}
