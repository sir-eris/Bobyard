import { NextResponse } from "next/server";
import { prisma } from "@/prisma/prisma";

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ hasError: true, data: "id is required" }, { status: 400 });
    }

    await prisma.comments.delete({ where: { id: Number(id) } });

    return NextResponse.json({ status: 204 });
  } catch {
    return NextResponse.json({ hasError: true, data: "Comment not found" }, { status: 404 });
  }
}