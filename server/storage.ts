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

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Trade methods
  getTrades(userId?: number): Promise<Trade[]>;
  getTrade(id: number): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: number, trade: UpdateTrade): Promise<Trade | undefined>;
  deleteTrade(id: number): Promise<boolean>;
  
  // Settings methods
  getSettings(userId: number): Promise<Settings | undefined>;
  createSettings(settings: InsertSettings): Promise<Settings>;
  updateSettings(userId: number, settings: Partial<InsertSettings>): Promise<Settings | undefined>;
  
  // Trading Goal methods
  getTradingGoals(userId?: number): Promise<TradingGoal[]>;
  getTradingGoal(id: number): Promise<TradingGoal | undefined>;
  createTradingGoal(goal: InsertTradingGoal): Promise<TradingGoal>;
  updateTradingGoal(id: number, goal: UpdateTradingGoal): Promise<TradingGoal | undefined>;
  deleteTradingGoal(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private trades: Map<number, Trade>;
  private userSettings: Map<number, Settings>;
  private tradingGoals: Map<number, TradingGoal>;
  private currentUserId: number;
  private currentTradeId: number;
  private currentSettingsId: number;
  private currentGoalId: number;

  constructor() {
    this.users = new Map();
    this.trades = new Map();
    this.userSettings = new Map();
    this.tradingGoals = new Map();
    this.currentUserId = 1;
    this.currentTradeId = 1;
    this.currentSettingsId = 1;
    this.currentGoalId = 1;
    
    // Create default user and settings for demo purposes
    const defaultUser: User = {
      id: this.currentUserId,
      username: "demo",
      password: "demo123"
    };
    this.users.set(defaultUser.id, defaultUser);
    
    const defaultSettings: Settings = {
      id: this.currentSettingsId,
      userId: defaultUser.id,
      accountSize: 10000,
      defaultRiskPercentage: 1,
      currency: "USD",
      preferredTimeframes: ["1h", "4h", "1d"],
      favoriteSymbols: ["EURUSD", "GBPUSD", "BTCUSD", "AAPL", "TSLA"],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.userSettings.set(defaultUser.id, defaultSettings);
    
    // Create some sample trades for the demo user
    const sampleTrades: Omit<Trade, "id">[] = [
      {
        userId: defaultUser.id,
        symbol: "EURUSD",
        direction: "long",
        entryPrice: 1.0765,
        exitPrice: 1.0842,
        stopLoss: 1.0730,
        takeProfit: 1.0845,
        positionSize: 0.5,
        tradeDate: new Date(2023, 4, 12), // May 12, 2023
        closeDate: new Date(2023, 4, 13), // May 13, 2023
        riskRewardRatio: 2.3,
        profitLoss: 385,
        profitLossPercentage: 3.85,
        notes: "Entered long position after price bounced off support",
        imageUrl: "",
        rsi: 62.8,
        ac: 0.0023,
        dominantCycles: 14,
        support: 1.0725,
        resistance: 1.0850,
        emaInclination: "up",
        status: "closed",
        isWin: true,
        createdAt: new Date(2023, 4, 12)
      },
      {
        userId: defaultUser.id,
        symbol: "GBPJPY",
        direction: "short",
        entryPrice: 168.852,
        exitPrice: 168.341,
        stopLoss: 169.100,
        takeProfit: 168.200,
        positionSize: 0.25,
        tradeDate: new Date(2023, 4, 10), // May 10, 2023
        closeDate: new Date(2023, 4, 11), // May 11, 2023
        riskRewardRatio: 1.8,
        profitLoss: 153,
        profitLossPercentage: 1.53,
        notes: "Short at resistance with bearish divergence",
        imageUrl: "",
        rsi: 73.5,
        ac: -0.0015,
        dominantCycles: 10,
        support: 168.200,
        resistance: 169.200,
        emaInclination: "down",
        status: "closed",
        isWin: true,
        createdAt: new Date(2023, 4, 10)
      },
      {
        userId: defaultUser.id,
        symbol: "AAPL",
        direction: "long",
        entryPrice: 173.50,
        exitPrice: 171.22,
        stopLoss: 171.00,
        takeProfit: 176.50,
        positionSize: 10,
        tradeDate: new Date(2023, 4, 8), // May 8, 2023
        closeDate: new Date(2023, 4, 9), // May 9, 2023
        riskRewardRatio: 1.2,
        profitLoss: -22.8,
        profitLossPercentage: -0.228,
        notes: "Earnings play that didn't work out",
        imageUrl: "",
        rsi: 56.2,
        ac: 0.0009,
        dominantCycles: 20,
        support: 170.50,
        resistance: 177.00,
        emaInclination: "sideways",
        status: "closed",
        isWin: false,
        createdAt: new Date(2023, 4, 8)
      },
      {
        userId: defaultUser.id,
        symbol: "BTCUSD",
        direction: "short",
        entryPrice: 29450,
        exitPrice: 28790,
        stopLoss: 29800,
        takeProfit: 28500,
        positionSize: 0.05,
        tradeDate: new Date(2023, 4, 5), // May 5, 2023
        closeDate: new Date(2023, 4, 6), // May 6, 2023
        riskRewardRatio: 2.1,
        profitLoss: 330,
        profitLossPercentage: 3.3,
        notes: "Resistance rejection with volume confirmation",
        imageUrl: "",
        rsi: 68.9,
        ac: -0.0032,
        dominantCycles: 12,
        support: 28500,
        resistance: 29700,
        emaInclination: "down",
        status: "closed",
        isWin: true,
        createdAt: new Date(2023, 4, 5)
      }
    ];
    
    sampleTrades.forEach(trade => {
      const id = this.currentTradeId++;
      this.trades.set(id, { ...trade, id });
    });
    
    // Create some sample trading goals for the demo user
    const sampleGoals: Omit<TradingGoal, "id" | "currentValue" | "completedDate" | "createdAt" | "updatedAt">[] = [
      {
        userId: defaultUser.id,
        title: "Monthly Profit Target",
        description: "Achieve $1000 in profit for the current month",
        targetValue: 1000,
        goalType: "profit",
        timeframeType: "monthly",
        startDate: new Date(2023, 9, 1), // October 1, 2023
        endDate: new Date(2023, 9, 31), // October 31, 2023
        status: "active",
        reminderFrequency: "weekly",
        isPublic: false
      },
      {
        userId: defaultUser.id,
        title: "Improve Win Rate",
        description: "Achieve a 70% win rate over the next quarter",
        targetValue: 70,
        goalType: "win_rate",
        timeframeType: "quarterly",
        startDate: new Date(2023, 9, 1), // October 1, 2023
        endDate: new Date(2023, 11, 31), // December 31, 2023
        status: "active",
        reminderFrequency: "weekly",
        isPublic: true
      },
      {
        userId: defaultUser.id,
        title: "Increase Account Size",
        description: "Grow account by 5% this month through trading",
        targetValue: 5,
        goalType: "profit_percentage",
        timeframeType: "monthly",
        startDate: new Date(2023, 9, 1), // October 1, 2023
        endDate: new Date(2023, 9, 31), // October 31, 2023
        status: "active",
        reminderFrequency: "daily",
        isPublic: false
      }
    ];
    
    sampleGoals.forEach(goal => {
      const id = this.currentGoalId++;
      const now = new Date();
      this.tradingGoals.set(id, { 
        ...goal, 
        id, 
        currentValue: 0,
        createdAt: now,
        updatedAt: now
      });
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // Trade methods
  async getTrades(userId?: number): Promise<Trade[]> {
    const trades = Array.from(this.trades.values());
    return userId ? trades.filter(trade => trade.userId === userId) : trades;
  }
  
  async getTrade(id: number): Promise<Trade | undefined> {
    return this.trades.get(id);
  }
  
  async createTrade(insertTrade: InsertTrade): Promise<Trade> {
    const id = this.currentTradeId++;
    const now = new Date();
    const trade: Trade = { 
      ...insertTrade, 
      id, 
      createdAt: now,
      status: insertTrade.status || "open"
    };
    this.trades.set(id, trade);
    return trade;
  }
  
  async updateTrade(id: number, updateData: UpdateTrade): Promise<Trade | undefined> {
    const trade = this.trades.get(id);
    
    if (!trade) {
      return undefined;
    }
    
    const updatedTrade: Trade = { ...trade, ...updateData };
    this.trades.set(id, updatedTrade);
    return updatedTrade;
  }
  
  async deleteTrade(id: number): Promise<boolean> {
    return this.trades.delete(id);
  }
  
  // Settings methods
  async getSettings(userId: number): Promise<Settings | undefined> {
    return this.userSettings.get(userId);
  }
  
  async createSettings(insertSettings: InsertSettings): Promise<Settings> {
    const id = this.currentSettingsId++;
    const now = new Date();
    const settings: Settings = { 
      ...insertSettings, 
      id, 
      createdAt: now, 
      updatedAt: now 
    };
    this.userSettings.set(insertSettings.userId, settings);
    return settings;
  }
  
  async updateSettings(userId: number, updateData: Partial<InsertSettings>): Promise<Settings | undefined> {
    const settings = this.userSettings.get(userId);
    
    if (!settings) {
      return undefined;
    }
    
    const updatedSettings: Settings = { 
      ...settings, 
      ...updateData, 
      updatedAt: new Date() 
    };
    this.userSettings.set(userId, updatedSettings);
    return updatedSettings;
  }

  // Trading Goal methods
  async getTradingGoals(userId?: number): Promise<TradingGoal[]> {
    const goals = Array.from(this.tradingGoals.values());
    return userId ? goals.filter(goal => goal.userId === userId) : goals;
  }
  
  async getTradingGoal(id: number): Promise<TradingGoal | undefined> {
    return this.tradingGoals.get(id);
  }
  
  async createTradingGoal(insertGoal: InsertTradingGoal): Promise<TradingGoal> {
    const id = this.currentGoalId++;
    const now = new Date();
    const goal: TradingGoal = { 
      ...insertGoal, 
      id, 
      currentValue: 0,
      status: "active",
      createdAt: now, 
      updatedAt: now 
    };
    this.tradingGoals.set(id, goal);
    return goal;
  }
  
  async updateTradingGoal(id: number, updateData: UpdateTradingGoal): Promise<TradingGoal | undefined> {
    const goal = this.tradingGoals.get(id);
    
    if (!goal) {
      return undefined;
    }
    
    const updatedGoal: TradingGoal = { 
      ...goal, 
      ...updateData, 
      updatedAt: new Date() 
    };
    
    // Check if goal is achieved
    if (updateData.currentValue !== undefined && 
        (goal.goalType === "profit" || goal.goalType === "profit_percentage" || goal.goalType === "win_rate" || goal.goalType === "trade_count")) {
      if (updateData.currentValue >= goal.targetValue && goal.status === "active") {
        updatedGoal.status = "achieved";
        updatedGoal.completedDate = new Date();
      }
    }
    
    this.tradingGoals.set(id, updatedGoal);
    return updatedGoal;
  }
  
  async deleteTradingGoal(id: number): Promise<boolean> {
    return this.tradingGoals.delete(id);
  }
}

export const storage = new MemStorage();
