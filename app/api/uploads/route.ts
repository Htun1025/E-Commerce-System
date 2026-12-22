import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/pjpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "ပုံဖိုင် မတွေ့ပါ" },
        { status: 400 },
      );
    }

    const mime = (file.type || "").toLowerCase();
    const ext = ALLOWED_TYPES.get(mime);
    if (!ext) {
      return NextResponse.json(
        { success: false, message: "JPG, PNG, WEBP, GIF ပုံများသာ ရပါသည်" },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: "ပုံအရွယ်အစား 5MB ထက် မကျော်ရပါ" },
        { status: 400 },
      );
    }

    const fileName = `products/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const hasBlobToken = Boolean(
      process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL_OIDC_TOKEN,
    );

    if (hasBlobToken) {
      const blob = await put(fileName, file, {
        access: "public",
        contentType: mime,
      });

      return NextResponse.json({
        success: true,
        storage: "blob",
        url: blob.url,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fullPath = path.join(process.cwd(), "public", "uploads", fileName);
    await mkdir(path.dirname(fullPath), { recursive: true });
    await writeFile(fullPath, buffer);

    return NextResponse.json({
      success: true,
      storage: "local",
      url: `/uploads/${fileName}`,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "ပုံတင်ခြင်း မအောင်မြင်ပါ",
      },
      { status: 500 },
    );
  }
}