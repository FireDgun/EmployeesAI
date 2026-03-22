import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { uploadBuffer } from "@/lib/files/upload";
import { parseResume } from "@/lib/files/resume-parser";
import { Candidate } from "@/models/Candidate";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const candidateId = formData.get("candidateId") as string | null;

    if (!file || !candidateId) {
      return NextResponse.json(
        { error: "File and candidateId are required" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, DOCX and TXT files are allowed" },
        { status: 400 }
      );
    }

    const candidate = await Candidate.findOne({
      _id: candidateId,
      tenantId: user.tenantId,
    });
    if (!candidate) {
      return NextResponse.json(
        { error: "Candidate not found" },
        { status: 404 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Parse resume text
    const resumeText = await parseResume(buffer, file.name);

    // Upload to blob storage
    const { url, fileName } = await uploadBuffer(
      buffer,
      file.name,
      `resumes/${user.tenantId}`,
      file.type
    );

    // Update candidate
    candidate.resumeFileUrl = url;
    candidate.resumeFileName = fileName;
    candidate.resumeText = resumeText;
    candidate.status = "RESUME_UPLOADED";
    await candidate.save();

    return NextResponse.json({
      url,
      fileName,
      textLength: resumeText.length,
    });
  }, req);
}
