import { NextResponse } from "next/server";
import { pb } from "../../../../lib/pb";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "email ve password zorunlu" },
        { status: 400 }
      );
    }

    // PocketBase users alanları: email, password, passwordConfirm zorunlu
    const user = await pb.collection("users").create({
      email,
      password,
      passwordConfirm: password,
      name: name || "",
    });

    // İstersen otomatik login de yapabiliriz ama şimdilik sadece kayıt
    return NextResponse.json({ ok: true, userId: user.id });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || String(e) },
      { status: 500 }
    );
  }
}
