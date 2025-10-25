import {
  users,
  wallets,
  transactions,
  events,
  markets,
  bets,
  type User,
  type InsertUser,
  type Wallet,
  type InsertWallet,
  type Transaction,
  type InsertTransaction,
  type Event,
  type InsertEvent,
  type Market,
  type InsertMarket,
  type Bet,
  type InsertBet,
  type UserWithWallet,
  type TransactionType,
  type WalletType,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsersWithWallets(parentId?: string): Promise<UserWithWallet[]>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUserStatus(id: string, isActive: boolean): Promise<void>;
  updateUserPassword(id: string, hashedPassword: string): Promise<void>;
  migrateRoles(): Promise<number>;

  // Wallet operations
  getWallet(userId: string): Promise<Wallet | undefined>;
  createWallet(insertWallet: InsertWallet): Promise<Wallet>;
  updateWallet(userId: string, updates: Partial<Wallet>): Promise<Wallet>;
  deposit(userId: string, amount: string, walletType: WalletType): Promise<Transaction>;
  withdraw(userId: string, amount: string, walletType: WalletType): Promise<Transaction>;

  // Transaction operations
  getTransactions(userId: string, startDate?: Date, endDate?: Date): Promise<Transaction[]>;
  createTransaction(insertTransaction: InsertTransaction): Promise<Transaction>;

  // Event operations
  getEvents(sportType?: string, isLive?: boolean): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(insertEvent: InsertEvent): Promise<Event>;

  // Market operations
  getMarkets(eventId?: string, isActive?: boolean): Promise<Market[]>;
  getMarket(id: string): Promise<Market | undefined>;
  createMarket(insertMarket: InsertMarket): Promise<Market>;
  updateMarketStatus(id: string, status: string): Promise<void>;

  // Bet operations
  getBets(userId: string): Promise<Bet[]>;
  getUserBets(userId: string): Promise<Bet[]>;
  createBet(insertBet: InsertBet): Promise<Bet>;
  settleBet(id: string, status: string, settledAmount: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUsersWithWallets(parentId?: string): Promise<UserWithWallet[]> {
    const query = parentId
      ? db
          .select({
            id: users.id,
            username: users.username,
            password: users.password,
            role: users.role,
            parentId: users.parentId,
            isActive: users.isActive,
            downlineShare: users.downlineShare,
            createdAt: users.createdAt,
            wallet: wallets,
          })
          .from(users)
          .leftJoin(wallets, eq(users.id, wallets.userId))
          .where(eq(users.parentId, parentId))
      : db
          .select({
            id: users.id,
            username: users.username,
            password: users.password,
            role: users.role,
            parentId: users.parentId,
            isActive: users.isActive,
            downlineShare: users.downlineShare,
            createdAt: users.createdAt,
            wallet: wallets,
          })
          .from(users)
          .leftJoin(wallets, eq(users.id, wallets.userId));

    const results = await query;
    return results.map((r: any) => ({
      ...r,
      wallet: r.wallet || null,
    }));
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserStatus(id: string, isActive: boolean): Promise<void> {
    await db.update(users).set({ isActive }).where(eq(users.id, id));
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, id));
  }

  async migrateRoles(): Promise<number> {
    // Migrate legacy "master" roles to "admin"
    const result = await db.execute(sql`
      UPDATE users SET role = 'admin' WHERE role = 'master'
    `);
    return result.rowCount || 0;
  }

  // Wallet operations
  async getWallet(userId: string): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId));
    return wallet || undefined;
  }

  async createWallet(insertWallet: InsertWallet): Promise<Wallet> {
    const [wallet] = await db.insert(wallets).values(insertWallet).returning();
    return wallet;
  }

  async updateWallet(userId: string, updates: Partial<Wallet>): Promise<Wallet> {
    const [wallet] = await db
      .update(wallets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(wallets.userId, userId))
      .returning();
    return wallet;
  }

  async deposit(userId: string, amount: string, walletType: WalletType): Promise<Transaction> {
    const wallet = await this.getWallet(userId);
    if (!wallet) {
      throw new Error("Wallet not found");
    }

    const amountNum = parseFloat(amount);
    const balanceBefore =
      walletType === "cash"
        ? parseFloat(wallet.cashBalance)
        : parseFloat(wallet.creditAvailable);
    const balanceAfter = balanceBefore + amountNum;

    // Update wallet
    if (walletType === "cash") {
      await this.updateWallet(userId, {
        cashBalance: balanceAfter.toFixed(2),
      });
    } else {
      await this.updateWallet(userId, {
        creditAvailable: balanceAfter.toFixed(2),
        creditLimit: balanceAfter.toFixed(2),
      });
    }

    // Create transaction record
    return this.createTransaction({
      userId,
      type: "deposit",
      walletType,
      amount: amount,
      balanceBefore: balanceBefore.toFixed(2),
      balanceAfter: balanceAfter.toFixed(2),
      description: `Deposit to ${walletType} wallet`,
    });
  }

  async withdraw(userId: string, amount: string, walletType: WalletType): Promise<Transaction> {
    const wallet = await this.getWallet(userId);
    if (!wallet) {
      throw new Error("Wallet not found");
    }

    const amountNum = parseFloat(amount);
    const balanceBefore =
      walletType === "cash"
        ? parseFloat(wallet.cashBalance)
        : parseFloat(wallet.creditAvailable);

    if (balanceBefore < amountNum) {
      throw new Error("Insufficient balance");
    }

    const balanceAfter = balanceBefore - amountNum;

    // Update wallet
    if (walletType === "cash") {
      await this.updateWallet(userId, {
        cashBalance: balanceAfter.toFixed(2),
      });
    } else {
      await this.updateWallet(userId, {
        creditAvailable: balanceAfter.toFixed(2),
      });
    }

    // Create transaction record
    return this.createTransaction({
      userId,
      type: "withdraw",
      walletType,
      amount: (-amountNum).toFixed(2),
      balanceBefore: balanceBefore.toFixed(2),
      balanceAfter: balanceAfter.toFixed(2),
      description: `Withdrawal from ${walletType} wallet`,
    });
  }

  // Transaction operations
  async getTransactions(userId: string, startDate?: Date, endDate?: Date): Promise<Transaction[]> {
    let query = db.select().from(transactions).where(eq(transactions.userId, userId));

    if (startDate && endDate) {
      query = query.where(
        and(
          eq(transactions.userId, userId),
          gte(transactions.createdAt, startDate),
          lte(transactions.createdAt, endDate)
        )
      ) as any;
    }

    const results = await query.orderBy(desc(transactions.createdAt));
    return results;
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  // Event operations
  async getEvents(sportType?: string, isLive?: boolean): Promise<Event[]> {
    let query = db.select().from(events).where(eq(events.isActive, true));

    if (sportType) {
      query = query.where(and(eq(events.isActive, true), eq(events.sportType, sportType))) as any;
    }

    if (isLive !== undefined) {
      query = query.where(
        and(eq(events.isActive, true), eq(events.isLive, isLive))
      ) as any;
    }

    return await query;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  // Market operations
  async getMarkets(eventId?: string, isActive?: boolean): Promise<Market[]> {
    let query = db.select().from(markets);

    if (eventId && isActive !== undefined) {
      query = query.where(
        and(eq(markets.eventId, eventId), eq(markets.isActive, isActive))
      ) as any;
    } else if (eventId) {
      query = query.where(eq(markets.eventId, eventId)) as any;
    } else if (isActive !== undefined) {
      query = query.where(eq(markets.isActive, isActive)) as any;
    }

    return await query;
  }

  async getMarket(id: string): Promise<Market | undefined> {
    const [market] = await db.select().from(markets).where(eq(markets.id, id));
    return market || undefined;
  }

  async createMarket(insertMarket: InsertMarket): Promise<Market> {
    const [market] = await db.insert(markets).values(insertMarket).returning();
    return market;
  }

  async updateMarketStatus(id: string, status: string): Promise<void> {
    await db.update(markets).set({ status: status as any }).where(eq(markets.id, id));
  }

  // Bet operations
  async getBets(userId: string): Promise<Bet[]> {
    return await db.select().from(bets).where(eq(bets.userId, userId)).orderBy(desc(bets.createdAt));
  }

  async getUserBets(userId: string): Promise<Bet[]> {
    return await db.select().from(bets).where(eq(bets.userId, userId)).orderBy(desc(bets.createdAt));
  }

  async createBet(insertBet: InsertBet): Promise<Bet> {
    const [bet] = await db.insert(bets).values(insertBet).returning();
    return bet;
  }

  async settleBet(id: string, status: string, settledAmount: string): Promise<void> {
    await db
      .update(bets)
      .set({
        status: status as any,
        settledAmount,
        settledAt: new Date(),
      })
      .where(eq(bets.id, id));
  }
}

export const storage = new DatabaseStorage();
