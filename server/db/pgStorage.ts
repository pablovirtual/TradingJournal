import { eq, and, isNotNull } from "drizzle-orm";
import { db } from "./index";
import { 
  users, 
  type User, 
  type InsertUser, 
  trades, 
  type Trade, 
  type InsertTrade, 
  type UpdateTrade,
  settings,
  type Settings,
  type InsertSettings,
  tradingGoals,
  type TradingGoal,
  type InsertTradingGoal,
  type UpdateTradingGoal
} from "@shared/schema";
import { IStorage } from "../storage";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "../db";

export class PgStorage implements IStorage {
  sessionStore: session.SessionStore;
  
  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({
      pool,
      tableName: 'session',
      createTableIfMissing: true
    });
  }
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const updateData = { ...userData, updatedAt: new Date() };
    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    
    return updatedUser;
  }

  async updateUserResetToken(userId: number, token: string, expiryDate: Date): Promise<boolean> {
    const result = await db
      .update(users)
      .set({
        passwordResetToken: token,
        passwordResetExpires: expiryDate,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    
    return result.length > 0;
  }

  async getUserByResetToken(token: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.passwordResetToken, token),
          isNotNull(users.passwordResetExpires)
        )
      );
    
    return user;
  }

  async updateUserPassword(userId: number, hashedPassword: string): Promise<boolean> {
    const result = await db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    
    return result.length > 0;
  }

  async clearUserResetToken(userId: number): Promise<boolean> {
    const result = await db
      .update(users)
      .set({
        passwordResetToken: null,
        passwordResetExpires: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    
    return result.length > 0;
  }
  
  // Trade methods
  async getTrades(userId?: number): Promise<Trade[]> {
    if (userId) {
      return db.select().from(trades).where(eq(trades.userId, userId));
    }
    return db.select().from(trades);
  }
  
  async getTrade(id: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }
  
  async createTrade(trade: InsertTrade): Promise<Trade> {
    // Ensure numeric fields are converted to strings as per schema
    const tradeToInsert = {
      ...trade,
      entryPrice: trade.entryPrice?.toString() ?? '',
      exitPrice: trade.exitPrice?.toString() ?? null,
      stopLoss: trade.stopLoss?.toString() ?? '',
      takeProfit: trade.takeProfit?.toString() ?? '',
      positionSize: trade.positionSize?.toString() ?? '',
      riskRewardRatio: trade.riskRewardRatio?.toString() ?? null,
      profitLoss: trade.profitLoss?.toString() ?? null,
      profitLossPercentage: trade.profitLossPercentage?.toString() ?? null,
      rsi: trade.rsi?.toString() ?? null,
      ac: trade.ac?.toString() ?? null,
      dominantCycles: trade.dominantCycles?.toString() ?? null,
      support: trade.support?.toString() ?? null,
      resistance: trade.resistance?.toString() ?? null,
      status: trade.status || 'open'
    };
    
    const [newTrade] = await db.insert(trades).values(tradeToInsert).returning();
    return newTrade;
  }
  
  async updateTrade(id: number, trade: UpdateTrade): Promise<Trade | undefined> {
    // Ensure numeric fields are converted to strings as per schema
    const updateData: any = { ...trade };
    
    if (updateData.entryPrice !== undefined) updateData.entryPrice = updateData.entryPrice.toString();
    if (updateData.exitPrice !== undefined && updateData.exitPrice !== null) updateData.exitPrice = updateData.exitPrice.toString();
    if (updateData.stopLoss !== undefined) updateData.stopLoss = updateData.stopLoss.toString();
    if (updateData.takeProfit !== undefined) updateData.takeProfit = updateData.takeProfit.toString();
    if (updateData.positionSize !== undefined) updateData.positionSize = updateData.positionSize.toString();
    if (updateData.riskRewardRatio !== undefined && updateData.riskRewardRatio !== null) updateData.riskRewardRatio = updateData.riskRewardRatio.toString();
    if (updateData.profitLoss !== undefined && updateData.profitLoss !== null) updateData.profitLoss = updateData.profitLoss.toString();
    if (updateData.profitLossPercentage !== undefined && updateData.profitLossPercentage !== null) updateData.profitLossPercentage = updateData.profitLossPercentage.toString();
    if (updateData.rsi !== undefined && updateData.rsi !== null) updateData.rsi = updateData.rsi.toString();
    if (updateData.ac !== undefined && updateData.ac !== null) updateData.ac = updateData.ac.toString();
    if (updateData.dominantCycles !== undefined && updateData.dominantCycles !== null) updateData.dominantCycles = updateData.dominantCycles.toString();
    if (updateData.support !== undefined && updateData.support !== null) updateData.support = updateData.support.toString();
    if (updateData.resistance !== undefined && updateData.resistance !== null) updateData.resistance = updateData.resistance.toString();
    
    const [updatedTrade] = await db
      .update(trades)
      .set(updateData)
      .where(eq(trades.id, id))
      .returning();
    
    return updatedTrade;
  }
  
  async deleteTrade(id: number): Promise<boolean> {
    const result = await db.delete(trades).where(eq(trades.id, id)).returning();
    return result.length > 0;
  }
  
  // Settings methods
  async getSettings(userId: number): Promise<Settings | undefined> {
    const [userSettings] = await db.select().from(settings).where(eq(settings.userId, userId));
    return userSettings;
  }
  
  async createSettings(setting: InsertSettings): Promise<Settings> {
    // Convert arrays to proper format if needed
    const settingToInsert = {
      ...setting,
      accountSize: setting.accountSize.toString(),
      defaultRiskPercentage: setting.defaultRiskPercentage.toString(),
      // Make sure arrays are handled correctly
      preferredTimeframes: Array.isArray(setting.preferredTimeframes) ? setting.preferredTimeframes : null,
      favoriteSymbols: Array.isArray(setting.favoriteSymbols) ? setting.favoriteSymbols : null,
    };
    
    const [newSettings] = await db.insert(settings).values(settingToInsert).returning();
    return newSettings;
  }
  
  async updateSettings(userId: number, setting: Partial<InsertSettings>): Promise<Settings | undefined> {
    // Convert arrays to proper format if needed
    const updateData: any = { ...setting, updatedAt: new Date() };
    
    if (updateData.accountSize !== undefined) updateData.accountSize = updateData.accountSize.toString();
    if (updateData.defaultRiskPercentage !== undefined) updateData.defaultRiskPercentage = updateData.defaultRiskPercentage.toString();
    
    // Make sure arrays are handled correctly
    if (updateData.preferredTimeframes && !Array.isArray(updateData.preferredTimeframes)) {
      updateData.preferredTimeframes = null;
    }
    
    if (updateData.favoriteSymbols && !Array.isArray(updateData.favoriteSymbols)) {
      updateData.favoriteSymbols = null;
    }
    
    const [updatedSettings] = await db
      .update(settings)
      .set(updateData)
      .where(eq(settings.userId, userId))
      .returning();
    
    return updatedSettings;
  }

  // Trading Goal methods
  async getTradingGoals(userId?: number): Promise<TradingGoal[]> {
    if (userId) {
      return db.select().from(tradingGoals).where(eq(tradingGoals.userId, userId));
    }
    return db.select().from(tradingGoals);
  }
  
  async getTradingGoal(id: number): Promise<TradingGoal | undefined> {
    const [goal] = await db.select().from(tradingGoals).where(eq(tradingGoals.id, id));
    return goal;
  }
  
  async createTradingGoal(goal: InsertTradingGoal): Promise<TradingGoal> {
    // Convert numeric values to strings as per schema
    const goalToInsert = {
      ...goal,
      targetValue: goal.targetValue.toString(),
      currentValue: '0', // New goals start at 0
      status: goal.status || 'active',
      // Handle date fields
      startDate: goal.startDate instanceof Date ? goal.startDate.toISOString() : goal.startDate,
      endDate: goal.endDate instanceof Date ? goal.endDate.toISOString() : goal.endDate
    };
    
    const [newGoal] = await db.insert(tradingGoals).values(goalToInsert).returning();
    return newGoal;
  }
  
  async updateTradingGoal(id: number, goal: UpdateTradingGoal): Promise<TradingGoal | undefined> {
    // Convert numeric values to strings as per schema
    const updateData: any = { ...goal, updatedAt: new Date() };
    
    if (updateData.targetValue !== undefined) updateData.targetValue = updateData.targetValue.toString();
    if (updateData.currentValue !== undefined) updateData.currentValue = updateData.currentValue.toString();
    
    // Handle date fields
    if (updateData.startDate instanceof Date) updateData.startDate = updateData.startDate.toISOString();
    if (updateData.endDate instanceof Date) updateData.endDate = updateData.endDate.toISOString();
    if (updateData.completedDate instanceof Date) updateData.completedDate = updateData.completedDate.toISOString();
    
    // Check if goal is achieved
    if (updateData.currentValue !== undefined && updateData.status === 'active') {
      const [currentGoal] = await db.select().from(tradingGoals).where(eq(tradingGoals.id, id));
      
      if (parseFloat(updateData.currentValue) >= parseFloat(currentGoal.targetValue)) {
        updateData.status = 'achieved';
        updateData.completedDate = new Date().toISOString();
      }
    }
    
    const [updatedGoal] = await db
      .update(tradingGoals)
      .set(updateData)
      .where(eq(tradingGoals.id, id))
      .returning();
    
    return updatedGoal;
  }
  
  async deleteTradingGoal(id: number): Promise<boolean> {
    const result = await db.delete(tradingGoals).where(eq(tradingGoals.id, id)).returning();
    return result.length > 0;
  }
}