import { db } from "./db";
import { users, wallets } from "@shared/schema";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

async function seed() {
  console.log('🌱 Seeding MySQL database...');

  // Check if owner exists
  const existingOwner = await db.select().from(users).where(eq(users.username, "owner"));
  
  if (existingOwner.length > 0) {
    console.log('✅ Owner user already exists');
    return;
  }

  // Create owner user
  const hashedPassword = await bcrypt.hash("password", 10);
  const ownerId = crypto.randomUUID();
  
  await db.insert(users).values({
    id: ownerId,
    username: "owner",
    password: hashedPassword,
    role: "owner",
    isActive: true,
    downlineShare: 0,
  });

  // Create owner wallet
  await db.insert(wallets).values({
    id: crypto.randomUUID(),
    userId: ownerId,
    creditLimit: "0",
    creditIssued: "0",
    creditAvailable: "0",
    cashBalance: "100000",
    cashMaxWithdraw: "100000",
    exposure: "0",
  });

  // Create bettor_sanjay user
  const bettorId = crypto.randomUUID();
  await db.insert(users).values({
    id: bettorId,
    username: "bettor_sanjay",
    password: hashedPassword, // same password
    role: "bettor",
    parentId: ownerId,
    isActive: true,
    downlineShare: 0,
  });

  // Create bettor wallet
  await db.insert(wallets).values({
    id: crypto.randomUUID(),
    userId: bettorId,
    creditLimit: "50000",
    creditIssued: "35000",
    creditAvailable: "15000",
    cashBalance: "15500",
    cashMaxWithdraw: "15500",
    exposure: "2500",
  });

  console.log('✅ Database seeded successfully');
  console.log('   Owner: owner / password');
  console.log('   Bettor: bettor_sanjay / password');
}

seed().catch(console.error).finally(() => process.exit(0));
