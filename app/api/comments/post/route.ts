import { NextResponse } from "next/server";
import { prisma } from "@/prisma/prisma";

export async function POST(request: Request) {
  try {
    const { author, text, image } = await request.json();

  if (!author?.trim() || !text?.trim()) {
    return NextResponse.json(
      { hasError: true, 
      data: "Missing required parameters.",
      },
      { status: 400 }
    );
  }

  const comment = await prisma.comments.create({
    data: { author, text, image: image || null },
  });
  
  return NextResponse.json({ data: {...comment} }, { status: 201 });

  } catch {
    return NextResponse.json({ hasError: true, error: "Opps! Something went wrong." }, { status: 500 });
  }
}