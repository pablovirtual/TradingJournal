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
  type InsertMetricValue,
  // Nuevos tipos para el módulo de productividad
  type Reminder,
  type InsertReminder,
  type UpdateReminder,
  type Checklist,
  type InsertChecklist,
  type UpdateChecklist,
  type ChecklistItem,
  type InsertChecklistItem,
  type UpdateChecklistItem,
  type ChecklistInstance,
  type InsertChecklistInstance,
  type UpdateChecklistInstance,
  type ChecklistItemState,
  type InsertChecklistItemState,
  type UpdateChecklistItemState,
  type QuickNote,
  type InsertQuickNote,
  type UpdateQuickNote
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

  // ==========================================================================
  // MÓDULO DE MEJORAS DE PRODUCTIVIDAD
  // ==========================================================================

  // 1. Sistema de recordatorios
  getReminders(userId: number, status?: string): Promise<Reminder[]>;
  getReminder(id: number): Promise<Reminder | undefined>;
  getTradeReminders(tradeId: number): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: number, reminder: UpdateReminder): Promise<Reminder | undefined>;
  deleteReminder(id: number): Promise<boolean>;
  getDueReminders(userId: number): Promise<Reminder[]>;

  // 2. Sistema de listas de verificación
  getChecklists(userId: number, type?: string): Promise<Checklist[]>;
  getChecklist(id: number): Promise<Checklist | undefined>;
  getDefaultChecklist(userId: number, type: string): Promise<Checklist | undefined>;
  createChecklist(checklist: InsertChecklist): Promise<Checklist>;
  updateChecklist(id: number, checklist: UpdateChecklist): Promise<Checklist | undefined>;
  deleteChecklist(id: number): Promise<boolean>;

  // Métodos para elementos de listas de verificación
  getChecklistItems(checklistId: number): Promise<ChecklistItem[]>;
  getChecklistItem(id: number): Promise<ChecklistItem | undefined>;
  createChecklistItem(item: InsertChecklistItem): Promise<ChecklistItem>;
  updateChecklistItem(id: number, item: UpdateChecklistItem): Promise<ChecklistItem | undefined>;
  deleteChecklistItem(id: number): Promise<boolean>;

  // Métodos para instancias de listas de verificación
  getChecklistInstances(userId: number, tradeId?: number): Promise<ChecklistInstance[]>;
  getChecklistInstance(id: number): Promise<ChecklistInstance | undefined>;
  createChecklistInstance(instance: InsertChecklistInstance): Promise<ChecklistInstance>;
  updateChecklistInstance(id: number, instance: UpdateChecklistInstance): Promise<ChecklistInstance | undefined>;
  deleteChecklistInstance(id: number): Promise<boolean>;

  // Métodos para estados de elementos de listas de verificación
  getChecklistItemStates(instanceId: number): Promise<ChecklistItemState[]>;
  getChecklistItemState(instanceId: number, itemId: number): Promise<ChecklistItemState | undefined>;
  createChecklistItemState(state: InsertChecklistItemState): Promise<ChecklistItemState>;
  updateChecklistItemState(id: number, state: UpdateChecklistItemState): Promise<ChecklistItemState | undefined>;

  // 3. Sistema de notas rápidas
  getQuickNotes(userId: number, includeArchived?: boolean): Promise<QuickNote[]>;
  getQuickNote(id: number): Promise<QuickNote | undefined>;
  getTradeQuickNotes(tradeId: number): Promise<QuickNote[]>;
  createQuickNote(note: InsertQuickNote): Promise<QuickNote>;
  updateQuickNote(id: number, note: UpdateQuickNote): Promise<QuickNote | undefined>;
  deleteQuickNote(id: number): Promise<boolean>;
}

// Use PostgreSQL storage implementation
export const storage = new PgStorage();
