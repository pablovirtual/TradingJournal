import { 
  type User, 
  type InsertUser, 
  type Trade, 
  type InsertTrade, 
  type UpdateTrade,
  type Settings,
  type InsertSettings,
  type TradingGoal,
  type InsertTradingGoal,
  type UpdateTradingGoal,
  type BrokerIntegration,
  type InsertBrokerIntegration,
  type UpdateBrokerIntegration,
  type ImportedTrade,
  type InsertImportedTrade,
  type UpdateImportedTrade,
  type CustomMetric,
  type InsertCustomMetric,
  type UpdateCustomMetric,
  type Dashboard,
  type InsertDashboard,
  type UpdateDashboard,
  type DashboardWidget,
  type InsertDashboardWidget,
  type UpdateDashboardWidget,
  type MetricValue,
  type InsertMetricValue
} from "@shared/schema";
import { PgStorage } from "./db/pgStorage";
import session from "express-session";
import { Store as SessionStore } from "express-session";

// Interface definition for storage operations
export interface IStorage {
  // Session store
  sessionStore: SessionStore;
  
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  
  // Password reset methods
  updateUserResetToken(userId: number, token: string, expiryDate: Date): Promise<boolean>;
  getUserByResetToken(token: string): Promise<User | undefined>;
  updateUserPassword(userId: number, hashedPassword: string): Promise<boolean>;
  clearUserResetToken(userId: number): Promise<boolean>;
  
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
  
  // Broker Integration methods
  getBrokerIntegrations(userId: number): Promise<BrokerIntegration[]>;
  getBrokerIntegration(id: number): Promise<BrokerIntegration | undefined>;
  getBrokerIntegrationByName(userId: number, brokerName: string): Promise<BrokerIntegration | undefined>;
  createBrokerIntegration(integration: InsertBrokerIntegration): Promise<BrokerIntegration>;
  updateBrokerIntegration(id: number, integration: UpdateBrokerIntegration): Promise<BrokerIntegration | undefined>;
  deleteBrokerIntegration(id: number): Promise<boolean>;
  
  // Imported Trades methods
  getImportedTrades(userId: number, brokerIntegrationId?: number): Promise<ImportedTrade[]>;
  getImportedTrade(id: number): Promise<ImportedTrade | undefined>;
  getImportedTradeByExternalId(brokerIntegrationId: number, externalId: string): Promise<ImportedTrade | undefined>;
  createImportedTrade(trade: InsertImportedTrade): Promise<ImportedTrade>;
  updateImportedTrade(id: number, trade: UpdateImportedTrade): Promise<ImportedTrade | undefined>;
  markImportedTradeAsProcessed(id: number, tradeId: number): Promise<boolean>;
  deleteImportedTrade(id: number): Promise<boolean>;
  
  // Custom Metrics methods
  getCustomMetrics(userId: number): Promise<CustomMetric[]>;
  getCustomMetric(id: number): Promise<CustomMetric | undefined>;
  createCustomMetric(metric: InsertCustomMetric): Promise<CustomMetric>;
  updateCustomMetric(id: number, metric: UpdateCustomMetric): Promise<CustomMetric | undefined>;
  deleteCustomMetric(id: number): Promise<boolean>;
  calculateMetric(metricId: number, userId: number, startDate?: Date, endDate?: Date): Promise<number>;
  
  // Dashboard methods
  getDashboards(userId: number): Promise<Dashboard[]>;
  getDefaultDashboard(userId: number): Promise<Dashboard | undefined>;
  getDashboard(id: number): Promise<Dashboard | undefined>;
  createDashboard(dashboard: InsertDashboard): Promise<Dashboard>;
  updateDashboard(id: number, dashboard: UpdateDashboard): Promise<Dashboard | undefined>;
  deleteDashboard(id: number): Promise<boolean>;
  
  // Dashboard Widget methods
  getDashboardWidgets(dashboardId: number): Promise<DashboardWidget[]>;
  getDashboardWidget(id: number): Promise<DashboardWidget | undefined>;
  createDashboardWidget(widget: InsertDashboardWidget): Promise<DashboardWidget>;
  updateDashboardWidget(id: number, widget: UpdateDashboardWidget): Promise<DashboardWidget | undefined>;
  deleteDashboardWidget(id: number): Promise<boolean>;
  
  // Metric Values methods
  getMetricValues(metricId: number, userId: number, period?: string, limit?: number): Promise<MetricValue[]>;
  createMetricValue(value: InsertMetricValue): Promise<MetricValue>;
  deleteMetricValues(metricId: number): Promise<boolean>;
}

// Use PostgreSQL storage implementation
export const storage = new PgStorage();
