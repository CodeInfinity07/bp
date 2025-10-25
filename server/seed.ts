import { storage } from "./storage";
import bcrypt from "bcrypt";

async function seed() {
  try {
    console.log("Seeding database...");

    // Migrate legacy "master" roles to "admin" (backward compatibility)
    const migrationResult = await storage.migrateRoles();
    if (migrationResult > 0) {
      console.log(`✓ Migrated ${migrationResult} legacy "master" role(s) to "admin"`);
    }

    // Check if owner exists
    const existingOwner = await storage.getUserByUsername("owner");
    
    let ownerId: string;
    if (!existingOwner) {
      // Create owner user
      const hashedPassword = await bcrypt.hash("password", 10);
      const owner = await storage.createUser({
        username: "owner",
        password: hashedPassword,
        role: "owner",
        isActive: true,
        downlineShare: 0,
      });
      ownerId = owner.id;

      // Create wallet for owner
      await storage.createWallet({
        userId: owner.id,
        creditLimit: "1000000",
        creditIssued: "0",
        creditAvailable: "1000000",
        cashBalance: "100000",
        cashMaxWithdraw: "100000",
        exposure: "0",
      });

      console.log("✓ Created owner user (username: owner, password: password)");
    } else {
      ownerId = existingOwner.id;
      console.log("✓ Owner user already exists");
    }

    // Create dummy admin users with financial data
    const existingAdmin1 = await storage.getUserByUsername("admin_john");
    if (!existingAdmin1) {
      const hashedPassword = await bcrypt.hash("password", 10);
      const admin1 = await storage.createUser({
        username: "admin_john",
        password: hashedPassword,
        role: "admin",
        parentId: ownerId,
        isActive: true,
        downlineShare: 75,
      });

      await storage.createWallet({
        userId: admin1.id,
        creditLimit: "500000",
        creditIssued: "200000",
        creditAvailable: "300000",
        cashBalance: "45000",
        cashMaxWithdraw: "45000",
        exposure: "15000",
      });

      console.log("✓ Created admin_john with 75% share");

      // Create downline users for admin_john
      const sm1 = await storage.createUser({
        username: "supermaster_raj",
        password: hashedPassword,
        role: "supermaster",
        parentId: admin1.id,
        isActive: true,
        downlineShare: 60,
      });

      await storage.createWallet({
        userId: sm1.id,
        creditLimit: "200000",
        creditIssued: "100000",
        creditAvailable: "100000",
        cashBalance: "28000",
        cashMaxWithdraw: "28000",
        exposure: "8000",
      });

      const bettor1 = await storage.createUser({
        username: "bettor_amit",
        password: hashedPassword,
        role: "bettor",
        parentId: sm1.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor1.id,
        creditLimit: "50000",
        creditIssued: "30000",
        creditAvailable: "20000",
        cashBalance: "12000",
        cashMaxWithdraw: "12000",
        exposure: "3000",
      });

      const bettor2 = await storage.createUser({
        username: "bettor_priya",
        password: hashedPassword,
        role: "bettor",
        parentId: sm1.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor2.id,
        creditLimit: "30000",
        creditIssued: "15000",
        creditAvailable: "15000",
        cashBalance: "-5000",
        cashMaxWithdraw: "0",
        exposure: "2000",
      });

      // Add more downline users for admin_john
      const sm1_2 = await storage.createUser({
        username: "supermaster_anil",
        password: hashedPassword,
        role: "supermaster",
        parentId: admin1.id,
        isActive: true,
        downlineShare: 55,
      });

      await storage.createWallet({
        userId: sm1_2.id,
        creditLimit: "150000",
        creditIssued: "80000",
        creditAvailable: "70000",
        cashBalance: "22000",
        cashMaxWithdraw: "22000",
        exposure: "6000",
      });

      const bettor_sm2_1 = await storage.createUser({
        username: "bettor_ravi",
        password: hashedPassword,
        role: "bettor",
        parentId: sm1_2.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_sm2_1.id,
        creditLimit: "25000",
        creditIssued: "15000",
        creditAvailable: "10000",
        cashBalance: "8000",
        cashMaxWithdraw: "8000",
        exposure: "1500",
      });

      const bettor_sm2_2 = await storage.createUser({
        username: "bettor_neha",
        password: hashedPassword,
        role: "bettor",
        parentId: sm1_2.id,
        isActive: false,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_sm2_2.id,
        creditLimit: "20000",
        creditIssued: "10000",
        creditAvailable: "10000",
        cashBalance: "-2000",
        cashMaxWithdraw: "0",
        exposure: "500",
      });

      // Add direct bettor under admin_john
      const bettor_direct = await storage.createUser({
        username: "bettor_sanjay",
        password: hashedPassword,
        role: "bettor",
        parentId: admin1.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_direct.id,
        creditLimit: "35000",
        creditIssued: "20000",
        creditAvailable: "15000",
        cashBalance: "14500",
        cashMaxWithdraw: "14500",
        exposure: "2500",
      });

      console.log("✓ Created downline hierarchy for admin_john");
    }

    const existingAdmin2 = await storage.getUserByUsername("admin_sarah");
    if (!existingAdmin2) {
      const hashedPassword = await bcrypt.hash("password", 10);
      const admin2 = await storage.createUser({
        username: "admin_sarah",
        password: hashedPassword,
        role: "admin",
        parentId: ownerId,
        isActive: true,
        downlineShare: 80,
      });

      await storage.createWallet({
        userId: admin2.id,
        creditLimit: "600000",
        creditIssued: "250000",
        creditAvailable: "350000",
        cashBalance: "62000",
        cashMaxWithdraw: "62000",
        exposure: "20000",
      });

      console.log("✓ Created admin_sarah with 80% share");

      // Create downline users for admin_sarah
      const sm2 = await storage.createUser({
        username: "supermaster_kumar",
        password: hashedPassword,
        role: "supermaster",
        parentId: admin2.id,
        isActive: true,
        downlineShare: 70,
      });

      await storage.createWallet({
        userId: sm2.id,
        creditLimit: "250000",
        creditIssued: "120000",
        creditAvailable: "130000",
        cashBalance: "35000",
        cashMaxWithdraw: "35000",
        exposure: "10000",
      });

      const bettor3 = await storage.createUser({
        username: "bettor_vikram",
        password: hashedPassword,
        role: "bettor",
        parentId: sm2.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor3.id,
        creditLimit: "40000",
        creditIssued: "25000",
        creditAvailable: "15000",
        cashBalance: "18000",
        cashMaxWithdraw: "18000",
        exposure: "5000",
      });

      // Add more downline users for admin_sarah
      const bettor_sm2_3 = await storage.createUser({
        username: "bettor_anita",
        password: hashedPassword,
        role: "bettor",
        parentId: sm2.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_sm2_3.id,
        creditLimit: "30000",
        creditIssued: "18000",
        creditAvailable: "12000",
        cashBalance: "9500",
        cashMaxWithdraw: "9500",
        exposure: "3500",
      });

      const bettor_sm2_4 = await storage.createUser({
        username: "bettor_rahul",
        password: hashedPassword,
        role: "bettor",
        parentId: sm2.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_sm2_4.id,
        creditLimit: "45000",
        creditIssued: "30000",
        creditAvailable: "15000",
        cashBalance: "25000",
        cashMaxWithdraw: "25000",
        exposure: "7000",
      });

      // Add another supermaster under admin_sarah
      const sm2_2 = await storage.createUser({
        username: "supermaster_meera",
        password: hashedPassword,
        role: "supermaster",
        parentId: admin2.id,
        isActive: true,
        downlineShare: 65,
      });

      await storage.createWallet({
        userId: sm2_2.id,
        creditLimit: "180000",
        creditIssued: "90000",
        creditAvailable: "90000",
        cashBalance: "42000",
        cashMaxWithdraw: "42000",
        exposure: "12000",
      });

      const bettor_sm3_1 = await storage.createUser({
        username: "bettor_deepak",
        password: hashedPassword,
        role: "bettor",
        parentId: sm2_2.id,
        isActive: true,
        downlineShare: 0,
      });

      await storage.createWallet({
        userId: bettor_sm3_1.id,
        creditLimit: "28000",
        creditIssued: "16000",
        creditAvailable: "12000",
        cashBalance: "11000",
        cashMaxWithdraw: "11000",
        exposure: "2000",
      });

      console.log("✓ Created downline hierarchy for admin_sarah");
    }

    // Create some sample events and markets for testing
    const existingEvent = await storage.getEvent("cricket-match-1");
    
    if (!existingEvent) {
      const event = await storage.createEvent({
        id: "cricket-match-1",
        name: "India vs Australia - Test Match",
        sportType: "cricket",
        startTime: new Date(Date.now() + 3600000), // 1 hour from now
        isLive: true,
        isActive: true,
      });

      await storage.createMarket({
        id: "market-match-odds-1",
        eventId: event.id,
        name: "Match Winner",
        marketType: "match_odds",
        status: "open",
        minBet: "100",
        maxBet: "100000",
        isActive: true,
      });

      console.log("✓ Created sample cricket match and market");
    } else {
      console.log("✓ Sample data already exists");
    }

    console.log("Seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
