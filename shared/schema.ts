import { pgTable, text, serial, integer, numeric, timestamp, json, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  isActive: boolean("is_active").notNull().default(true),
  role: text("role").notNull().default("user"), // "user", "admin", etc.
  passwordResetToken: text("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users)
  .pick({
    username: true,
    email: true,
    password: true,
    firstName: true,
    lastName: true,
  })
  .extend({
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters long")
  });

export const userLoginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(1, "Password is required"),
});

export const userPasswordResetRequestSchema = z.object({
  email: z.string().email("Invalid email format"),
});

export const userPasswordResetSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters long"),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UserLogin = z.infer<typeof userLoginSchema>;
export type UserPasswordResetRequest = z.infer<typeof userPasswordResetRequestSchema>;
export type UserPasswordReset = z.infer<typeof userPasswordResetSchema>;

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  symbol: text("symbol").notNull(),
  direction: text("direction").notNull(), // "long" or "short"
  entryPrice: numeric("entry_price").notNull(),
  exitPrice: numeric("exit_price"),
  stopLoss: numeric("stop_loss").notNull(),
  takeProfit: numeric("take_profit").notNull(),
  positionSize: numeric("position_size").notNull(),
  tradeDate: timestamp("trade_date").notNull(),
  closeDate: timestamp("close_date"),
  riskRewardRatio: numeric("risk_reward_ratio"),
  profitLoss: numeric("profit_loss"),
  profitLossPercentage: numeric("profit_loss_percentage"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  
  // Technical indicators
  rsi: numeric("rsi"),
  ac: numeric("ac"),
  dominantCycles: numeric("dominant_cycles"),
  support: numeric("support"),
  resistance: numeric("resistance"),
  emaInclination: text("ema_inclination"), // "up", "down", or "sideways"
  
  // Pattern analysis fields
  setupType: text("setup_type"), // e.g., "breakout", "pullback", "reversal", "trend-following"
  marketCondition: text("market_condition"), // e.g., "trending", "ranging", "volatile", "calm" 
  duration: numeric("duration"), // trade duration in minutes
  timeframe: text("timeframe"), // chart timeframe used
  entryReason: text("entry_reason"), // reason for entry
  exitReason: text("exit_reason"), // reason for exit
  psychologicalState: text("psychological_state"), // trader's state of mind
  conviction: text("conviction"), // high, medium, low
  execution: text("execution"), // rating of execution quality
  ruleAdherence: text("rule_adherence"), // yes/no or rating
  lessonLearned: text("lesson_learned"), // lessons learned from this trade
  
  // Additional metadata
  status: text("status").notNull().default("open"), // "open", "closed", "cancelled"
  isWin: boolean("is_win"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tradeSchema = createInsertSchema(trades).omit({
  id: true,
  exitPrice: true,
  closeDate: true,
  profitLoss: true,
  profitLossPercentage: true,
  isWin: true,
  createdAt: true,
});

// Extended for frontend validation
export const tradeFormSchema = tradeSchema.extend({
  entryPrice: z.coerce.number().positive("Entry price must be positive"),
  stopLoss: z.coerce.number().positive("Stop loss must be positive"),
  takeProfit: z.coerce.number().positive("Take profit must be positive"),
  positionSize: z.coerce.number().positive("Position size must be positive"),
  tradeDate: z.coerce.date(),
  rsi: z.coerce.number().min(0).max(100).optional(),
  ac: z.coerce.number().optional(),
  dominantCycles: z.coerce.number().optional(),
  support: z.coerce.number().optional(),
  resistance: z.coerce.number().optional(),
  
  // Pattern analysis fields
  setupType: z.string().optional(),
  marketCondition: z.string().optional(),
  duration: z.coerce.number().optional(),
  timeframe: z.string().optional(),
  entryReason: z.string().optional(),
  exitReason: z.string().optional(),
  psychologicalState: z.string().optional(),
  conviction: z.string().optional(),
  execution: z.string().optional(),
  ruleAdherence: z.string().optional(),
  lessonLearned: z.string().optional(),
});

export type InsertTrade = z.infer<typeof tradeSchema>;
export type Trade = typeof trades.$inferSelect;
export type TradeFormData = z.infer<typeof tradeFormSchema>;

export const tradeUpdateSchema = tradeSchema.partial().extend({
  exitPrice: z.coerce.number().positive("Exit price must be positive").optional(),
  closeDate: z.coerce.date().optional(),
  status: z.enum(["open", "closed", "cancelled"]).optional(),
  isWin: z.boolean().optional(),
  profitLoss: z.coerce.number().optional(),
  profitLossPercentage: z.coerce.number().optional(),
  
  // Pattern analysis fields
  setupType: z.string().optional(),
  marketCondition: z.string().optional(),
  duration: z.coerce.number().optional(),
  timeframe: z.string().optional(),
  entryReason: z.string().optional(),
  exitReason: z.string().optional(),
  psychologicalState: z.string().optional(),
  conviction: z.string().optional(),
  execution: z.string().optional(),
  ruleAdherence: z.string().optional(),
  lessonLearned: z.string().optional(),
});

export type UpdateTrade = z.infer<typeof tradeUpdateSchema>;

// Settings schema
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountSize: numeric("account_size").notNull(),
  defaultRiskPercentage: numeric("default_risk_percentage").notNull(),
  currency: text("currency").notNull().default("USD"),
  preferredTimeframes: json("preferred_timeframes").$type<string[]>(),
  favoriteSymbols: json("favorite_symbols").$type<string[]>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const settingsSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSettings = z.infer<typeof settingsSchema>;
export type Settings = typeof settings.$inferSelect;

// Trading Goals schema
export const tradingGoals = pgTable("trading_goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  targetValue: numeric("target_value").notNull(),
  currentValue: numeric("current_value").notNull().default("0"),
  goalType: text("goal_type").notNull(), // "profit", "win_rate", "trade_count", "profit_percentage", etc.
  timeframeType: text("timeframe_type").notNull(), // "daily", "weekly", "monthly", "quarterly", "yearly", "custom"
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  status: text("status").notNull().default("active"), // "active", "achieved", "missed", "cancelled"
  reminderFrequency: text("reminder_frequency"), // "daily", "weekly", "never", etc.
  isPublic: boolean("is_public").notNull().default(false),
  completedDate: date("completed_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const tradingGoalSchema = createInsertSchema(tradingGoals).omit({
  id: true,
  currentValue: true,
  completedDate: true,
  status: true,
  createdAt: true,
  updatedAt: true
});

export const tradingGoalFormSchema = tradingGoalSchema.extend({
  targetValue: z.coerce.number().positive("Target value must be positive"),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export type InsertTradingGoal = z.infer<typeof tradingGoalSchema>;
export type TradingGoal = typeof tradingGoals.$inferSelect;
export type TradingGoalFormData = z.infer<typeof tradingGoalFormSchema>;

export const tradingGoalUpdateSchema = tradingGoalSchema.partial().extend({
  currentValue: z.coerce.number().min(0).optional(),
  status: z.enum(["active", "achieved", "missed", "cancelled"]).optional(),
  completedDate: z.coerce.date().optional(),
});

export type UpdateTradingGoal = z.infer<typeof tradingGoalUpdateSchema>;
