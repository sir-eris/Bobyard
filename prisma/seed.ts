import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";

// same adapter setup as lib/prisma.ts — the new generator requires it
const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

type RawComment = {
  id: string;
  author: string;
  text: string;
  date: string;
  likes: number;
  image: string;
};

async function main() {
  const file = readFileSync(join(process.cwd(), "comments.json"), "utf-8");
  const { comments } = JSON.parse(file) as { comments: RawComment[] };

  // optional: clear existing rows so re-running doesn't duplicate
  await prisma.comments.deleteMany({});

  for (const c of comments) {
    await prisma.comments.create({
      data: {
        author: c.author,
        text: c.text,
        date: new Date(c.date),     // ISO string -> Date
        likes: c.likes,
        image: c.image || null,     // "" -> null
        // id intentionally omitted; DB auto-assigns it
      },
    });
  }

  console.log(`Seeded ${comments.length} comments.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());