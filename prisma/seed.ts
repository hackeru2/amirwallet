import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean up existing data
  await prisma.ledgerEntry.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.merchant.deleteMany();

  // Create sample merchants
  const merchant1 = await prisma.merchant.create({
    data: {
      name: "TechCorp Store",
      status: "active",
    },
  });

  const merchant2 = await prisma.merchant.create({
    data: {
      name: "PaymentGateway Inc",
      status: "active",
    },
  });

  console.log("✓ Created merchants");

  // Create sample wallets
  const wallet1 = await prisma.wallet.create({
    data: {
      employeeId: "emp_001",
      currency: "ILS",
      balanceMinorUnits: 10000n, // 100 ILS in cents
      status: "active",
    },
  });

  const wallet2 = await prisma.wallet.create({
    data: {
      employeeId: "emp_002",
      currency: "ILS",
      balanceMinorUnits: 50000n, // 500 ILS in cents
      status: "active",
    },
  });

  console.log("✓ Created wallets");
  console.log("Database seeded successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
