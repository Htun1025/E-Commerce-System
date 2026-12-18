import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import crypto from "crypto";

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

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return NextResponse.json(
        { success: false, message: "BLOB_READ_WRITE_TOKEN မရှိသေးပါ" },
        { status: 500 },
      );
    }

    const fileName = `products/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const blob = await put(fileName, file, {
      access: "public",
      contentType: mime,
      token,
    });

    return NextResponse.json({
      success: true,
      url: blob.url,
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