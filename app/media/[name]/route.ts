import { NextResponse } from "next/server";
import { SAFE_NAME, storage } from "@/server/storage";

export const runtime = "nodejs";

/** Route contrôlée : sert uniquement les images générées par l'application (nom = 32 caractères hexadécimaux + .webp). */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!SAFE_NAME.test(name)) return new NextResponse("Not found", { status: 404 });
  const file = await storage().get(name);
  if (!file) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      // Les noms sont aléatoires et uniques : le contenu ne change jamais
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
