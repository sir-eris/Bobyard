import { NextResponse } from "next/server";
import { prisma } from "@/prisma/prisma";

export async function GET() {
    try {
    const comments = await prisma.comments.findMany({
    orderBy: { date: "desc" },
  });
  
  return NextResponse.json({ data: [...comments] }, { status: 200 });

  } catch {
    return NextResponse.json({ hasError: true, data: "Opps! Something went wrong." }, { status: 500 });

  }
}