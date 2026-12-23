import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const cs301 = await prisma.course.upsert({
    where: { code: "CS301" },
    update: {},
    create: {
      code: "CS301",
      title: "Database Management Systems",
      credits: 4,
      term: "2026-Odd",
    },
  });

  const cs304 = await prisma.course.upsert({
    where: { code: "CS304" },
    update: {},
    create: {
      code: "CS304",
      title: "Operating Systems & Concurrency",
      credits: 4,
      term: "2026-Odd",
    },
  });

  console.log("Seeded base courses:", cs301.code, cs304.code);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });