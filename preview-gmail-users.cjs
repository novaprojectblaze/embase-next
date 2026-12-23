const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const users = await prisma.user.findMany({
    where: {
      role: { in: ["STUDENT", "FACULTY"] },
      NOT: { role: "ADMIN" },
      email: { endsWith: "@gmail.com", mode: "insensitive" },
    },
    select: { id: true, email: true, role: true },
  });
  console.log(`Found ${users.length} matching accounts:`);
  console.table(users);
})()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
