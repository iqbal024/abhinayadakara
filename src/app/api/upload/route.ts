import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateUpload, type MediaKind } from "@/config/upload";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  const kind = form.get("kind");

  if (!(file instanceof File) || (kind !== "image" && kind !== "video")) {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const error = validateUpload(kind as MediaKind, file);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const media = await prisma.media.create({
    data: {
      filename: file.name.slice(0, 200),
      mimeType: file.type,
      size: file.size,
      data: new Uint8Array(await file.arrayBuffer()),
    },
    select: { id: true },
  });

  return NextResponse.json({ url: `/media/${media.id}` });
}
