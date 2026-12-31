import { getCurrentUser } from "@/lib/auth/jwt";
import { supabaseServer } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

const BUCKET_NAME = "product-images";
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function matchesImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "image/avif") {
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "فایل تصویر انتخاب نشده است" },
        { status: 400 },
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "فرمت تصویر باید JPG، PNG، WebP یا AVIF باشد" },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد" },
        { status: 400 },
      );
    }

    // Ensure bucket exists on fresh environments
    const { data: buckets } = await supabaseServer.storage.listBuckets();
    if (!buckets?.some((b) => b.name === BUCKET_NAME)) {
      await supabaseServer.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: MAX_SIZE_BYTES,
        allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES),
      });
    }

    const ext = EXT_BY_MIME[file.type] || "webp";
    const fileName = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!matchesImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "محتوای فایل تصویر معتبر نیست" },
        { status: 400 },
      );
    }

    const { error: uploadError } = await supabaseServer.storage
      .from(BUCKET_NAME)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "خطا در آپلود تصویر در فضای ابری" },
        { status: 500 },
      );
    }

    const { data: publicUrlData } = supabaseServer.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    return NextResponse.json(
      { url: publicUrlData.publicUrl },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش تصویر" },
      { status: 500 },
    );
  }
}
