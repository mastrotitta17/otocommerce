import { NextResponse } from "next/server";
import { pb } from "../../../lib/pb";


export async function GET() {
  try {
    // Basit ping: plans koleksiyonundan 1 kayıt çekmeyi dene (kayıt yoksa bile bağlantı test olur)
    const res = await pb.collection("plans").getList(1, 1);

    return NextResponse.json({
      ok: true,
      totalItems: res.totalItems,
      message: "PocketBase bağlantısı başarılı",
    });
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        message: "PocketBase bağlantı hatası",
        error: e?.message || String(e),
      },
      { status: 500 }
    );
  }
}
