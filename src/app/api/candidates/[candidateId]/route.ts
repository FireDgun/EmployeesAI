import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { Candidate } from "@/models/Candidate";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  return withAuth(async (user) => {
    const { candidateId } = await params;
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
    return NextResponse.json({ candidate });
  }, req);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  return withAuth(async (user) => {
    const { candidateId } = await params;
    const data = await req.json();

    const candidate = await Candidate.findOneAndUpdate(
      { _id: candidateId, tenantId: user.tenantId },
      data,
      { new: true }
    );
    if (!candidate) {
      return NextResponse.json(
        { error: "Candidate not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ candidate });
  }, req);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  return withAuth(async (user) => {
    const { candidateId } = await params;
    const candidate = await Candidate.findOneAndDelete({
      _id: candidateId,
      tenantId: user.tenantId,
    });
    if (!candidate) {
      return NextResponse.json(
        { error: "Candidate not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true });
  }, req);
}
