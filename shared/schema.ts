import { sql } from "drizzle-orm";
import { mysqlTable, text, varchar, int, decimal, timestamp, boolean } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User Roles: owner -> admin -> supermaster -> bettor
export type UserRole = "owner" | "admin" | "supermaster" | "bettor";

export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  username: varchar("username", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  role: varchar("role", { length: 20 }).notNull().$type<UserRole>(),
  parentId: varchar("parent_id", { length: 36 }),
  isActive: boolean("is_active").notNull().default(true),
  downlineShare: int("downline_share").notNull().default(0),
  phone: varchar("phone", { length: 20 }),
  reference: varchar("reference", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Dual Wallet System: Credit and Cash
export const wallets = mysqlTable("wallets", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).notNull(),
  
  // Credit wallet (advance limit)
  creditLimit: decimal("credit_limit", { precision: 15, scale: 2 }).notNull().default("0"),
  creditIssued: decimal("credit_issued", { precision: 15, scale: 2 }).notNull().default("0"),
  creditAvailable: decimal("credit_available", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Cash wallet (actual money)
  cashBalance: decimal("cash_balance", { precision: 15, scale: 2 }).notNull().default("0"),
  cashMaxWithdraw: decimal("cash_max_withdraw", { precision: 15, scale: 2 }).notNull().default("0"),
  
  exposure: decimal("exposure", { precision: 15, scale: 2 }).notNull().default("0"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Transaction Types
export type TransactionType = "deposit" | "withdraw" | "bet_placed" | "bet_won" | "bet_lost" | "casino_win" | "casino_loss" | "commission";
export type WalletType = "credit" | "cash";

// Transaction Ledger with Running Balance
export const transactions = mysqlTable("transactions", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).notNull(),
  type: varchar("type", { length: 20 }).notNull().$type<TransactionType>(),
  walletType: varchar("wallet_type", { length: 10 }).notNull().$type<WalletType>(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  balanceBefore: decimal("balance_before", { precision: 15, scale: 2 }).notNull(),
  balanceAfter: decimal("balance_after", { precision: 15, scale: 2 }).notNull(),
  description: text("description").notNull(),
  referenceId: varchar("reference_id", { length: 36 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Sports and Event Types
export type SportType = "cricket" | "tennis" | "soccer" | "horse_racing" | "greyhound";
export type MarketType = "match_odds" | "bookmaker" | "fancy" | "session" | "toss" | "place";
export type MarketStatus = "open" | "suspended" | "closed" | "settled";

export const events = mysqlTable("events", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  sportType: varchar("sport_type", { length: 20 }).notNull().$type<SportType>(),
  startTime: timestamp("start_time").notNull(),
  isLive: boolean("is_live").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const markets = mysqlTable("markets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  eventId: varchar("event_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  marketType: varchar("market_type", { length: 20 }).notNull().$type<MarketType>(),
  status: varchar("status", { length: 20 }).notNull().$type<MarketStatus>().default("open"),
  minBet: decimal("min_bet", { precision: 10, scale: 2 }).notNull().default("100"),
  maxBet: decimal("max_bet", { precision: 12, scale: 2 }).notNull().default("100000"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Bet Types: back or lay
export type BetType = "back" | "lay";
export type BetStatus = "pending" | "matched" | "won" | "lost" | "void";

export const bets = mysqlTable("bets", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar("user_id", { length: 36 }).notNull(),
  eventId: varchar("event_id", { length: 100 }).notNull(),
  marketId: varchar("market_id", { length: 100 }).notNull(),
  selectionName: text("selection_name").notNull(),
  betType: varchar("bet_type", { length: 10 }).notNull().$type<BetType>(),
  odds: decimal("odds", { precision: 8, scale: 2 }).notNull(),
  stake: decimal("stake", { precision: 12, scale: 2 }).notNull(),
  liability: decimal("liability", { precision: 15, scale: 2 }).notNull(),
  potentialWin: decimal("potential_win", { precision: 15, scale: 2 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().$type<BetStatus>().default("pending"),
  settledAmount: decimal("settled_amount", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  settledAt: timestamp("settled_at"),
});

// Runners for markets (Back/Lay odds)
export const runners = mysqlTable("runners", {
  id: varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  marketId: varchar("market_id", { length: 36 }).notNull(),
  name: text("name").notNull(),
  backOdds1: decimal("back_odds_1", { precision: 8, scale: 2 }),
  backOdds2: decimal("back_odds_2", { precision: 8, scale: 2 }),
  backOdds3: decimal("back_odds_3", { precision: 8, scale: 2 }),
  layOdds1: decimal("lay_odds_1", { precision: 8, scale: 2 }),
  layOdds2: decimal("lay_odds_2", { precision: 8, scale: 2 }),
  layOdds3: decimal("lay_odds_3", { precision: 8, scale: 2 }),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Zod Schemas for Validation
const baseUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true }).extend({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
  role: z.enum(["owner", "admin", "supermaster", "bettor"]),
  downlineShare: z.number().min(0).max(100).default(0),
});

export const insertUserSchema = baseUserSchema.refine(
  (data) => {
    if (data.role === "admin" || data.role === "supermaster") {
      return data.downlineShare >= 1 && data.downlineShare <= 100;
    }
    return true;
  },
  {
    message: "Admin and SuperMaster must have a downline share between 1-100%",
    path: ["downlineShare"],
  }
);

export const insertWalletSchema = createInsertSchema(wallets).omit({ id: true, updatedAt: true });

export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, createdAt: true }).extend({
  amount: z.string().or(z.number()),
  description: z.string().min(1),
});

export const insertEventSchema = createInsertSchema(events).omit({ createdAt: true }).extend({
  sportType: z.enum(["cricket", "tennis", "soccer", "horse_racing", "greyhound"]),
});

export const insertMarketSchema = createInsertSchema(markets).omit({ createdAt: true });

export const insertBetSchema = createInsertSchema(bets).omit({ id: true, createdAt: true, settledAt: true }).extend({
  odds: z.string().or(z.number()),
  stake: z.string().or(z.number()),
});

export const insertRunnerSchema = createInsertSchema(runners).omit({ id: true, updatedAt: true });

// TypeScript Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = z.infer<typeof insertWalletSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Market = typeof markets.$inferSelect;
export type InsertMarket = z.infer<typeof insertMarketSchema>;

export type Bet = typeof bets.$inferSelect;
export type InsertBet = z.infer<typeof insertBetSchema>;

export type Runner = typeof runners.$inferSelect;
export type InsertRunner = z.infer<typeof insertRunnerSchema>;

export type UserWithWallet = User & { wallet: Wallet | null };
