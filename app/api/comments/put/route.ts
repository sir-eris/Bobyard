import { NextResponse } from "next/server";
import { prisma } from "@/prisma/prisma";

export async function PUT(request: Request) {
  try {
    const { id, author, text, image } = await request.json();

    if (!id) {
      return NextResponse.json({ hasError: true, data: "Missing required parameters." }, { status: 400 });
    }

    const comment = await prisma.comments.update({
      where: { id: Number(id) },
      data: {
        ...(author !== undefined && { author }),
        ...(text !== undefined && { text }),
        ...(image !== undefined && { image: image || null }),
        // TODO: update time, or some record of edit history
      },
    });
    
    return NextResponse.json({data: {...comment}}, {status: 200});
  } catch {
    return NextResponse.json({ hasError: true, data: "Oops! Something went wrong." }, { status: 404 });
  }
}