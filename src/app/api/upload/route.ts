import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand, type PutObjectCommandInput } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import path from "path";
import {
  ensureBucketReady,
  getPublicUrl,
  profileBucket,
  s3Client,
  shouldUseObjectAcl,
} from "@/lib/storage";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function getExtension(fileName?: string | null) {
  if (!fileName) return "";
  const ext = path.extname(fileName);
  return ext || "";
}

export async function POST(req: NextRequest) {
  try {
    await ensureBucketReady();

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "ไม่พบไฟล์อัปโหลด" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      return NextResponse.json({ error: "ไฟล์ไม่ถูกต้อง" }, { status: 400 });
    }

    if (arrayBuffer.byteLength > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "ไฟล์ต้องมีขนาดไม่เกิน 5MB" }, { status: 400 });
    }

    const buffer = Buffer.from(arrayBuffer);
    const key = `profiles/${randomUUID()}${getExtension(file.name)}`;

    const commandInput: PutObjectCommandInput = {
      Bucket: profileBucket,
      Key: key,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    };

    if (shouldUseObjectAcl) {
      commandInput.ACL = "public-read";
    }

    await s3Client.send(new PutObjectCommand(commandInput));

    const url = getPublicUrl(key);

    return NextResponse.json({ url, key });
  } catch (error) {
    console.error("Upload failed", error);
    return NextResponse.json({ error: "อัปโหลดไฟล์ไม่สำเร็จ" }, { status: 500 });
  }
}
