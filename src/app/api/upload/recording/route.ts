import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { uploadBuffer } from "@/lib/files/upload";
import { Interview } from "@/models/Interview";

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
];

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const interviewId = formData.get("interviewId") as string | null;

    if (!file || !interviewId) {
      return NextResponse.json(
        { error: "File and interviewId are required" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 100MB limit" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only audio files (MP3, WAV, WebM, OGG, M4A) are allowed" },
        { status: 400 }
      );
    }

    const interview = await Interview.findById(interviewId);
    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found" },
        { status: 404 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const { url, fileName } = await uploadBuffer(
      buffer,
      file.name,
      `recordings/${user.tenantId}`,
      file.type
    );

    interview.recordingUrl = url;
    await interview.save();

    return NextResponse.json({ url, fileName });
  }, req);
}
