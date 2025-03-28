import { pgTable, text, serial, integer, numeric, timestamp, json, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email"),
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
    email: z.string().email("Invalid email format").optional(),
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
  
  // Seguimiento emocional avanzado
  psychologicalState: text("psychological_state"), // estado mental general (calmado, ansioso, etc.)
  emotionalIntensity: integer("emotional_intensity"), // intensidad de 1-10
  stressLevel: integer("stress_level"), // nivel de estrés de 1-10
  confidence: integer("confidence"), // nivel de confianza de 1-10
  focusLevel: integer("focus_level"), // nivel de concentración de 1-10
  impulsivity: integer("impulsivity"), // nivel de impulsividad de 1-10
  fearLevel: integer("fear_level"), // nivel de miedo de 1-10
  greedLevel: integer("greed_level"), // nivel de codicia de 1-10
  emotionalTrigger: text("emotional_trigger"), // qué desencadenó la reacción emocional
  emotionalNotes: text("emotional_notes"), // notas específicas sobre el estado emocional
  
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
  // Añadir campos para cerrar operaciones
  exitPrice: z.coerce.number().positive("Exit price must be positive").optional(),
  closeDate: z.coerce.date().optional(),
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
  emotionalIntensity: z.coerce.number().min(1).max(10).optional(),
  stressLevel: z.coerce.number().min(1).max(10).optional(),
  confidence: z.coerce.number().min(1).max(10).optional(),
  focusLevel: z.coerce.number().min(1).max(10).optional(),
  impulsivity: z.coerce.number().min(1).max(10).optional(),
  fearLevel: z.coerce.number().min(1).max(10).optional(),
  greedLevel: z.coerce.number().min(1).max(10).optional(),
  emotionalTrigger: z.string().optional(),
  emotionalNotes: z.string().optional(),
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
  emotionalIntensity: z.coerce.number().min(1).max(10).optional(),
  stressLevel: z.coerce.number().min(1).max(10).optional(),
  confidence: z.coerce.number().min(1).max(10).optional(),
  focusLevel: z.coerce.number().min(1).max(10).optional(),
  impulsivity: z.coerce.number().min(1).max(10).optional(),
  fearLevel: z.coerce.number().min(1).max(10).optional(),
  greedLevel: z.coerce.number().min(1).max(10).optional(),
  emotionalTrigger: z.string().optional(),
  emotionalNotes: z.string().optional(),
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

// Broker integrations schema
export const brokerIntegrations = pgTable("broker_integrations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  brokerName: text("broker_name").notNull(), // "interactive_brokers", "td_ameritrade", "tradingview", etc.
  isActive: boolean("is_active").notNull().default(true),
  apiKey: text("api_key"),
  apiSecret: text("api_secret"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiry: timestamp("token_expiry"),
  accountId: text("account_id"), 
  accountName: text("account_name"),
  syncEnabled: boolean("sync_enabled").notNull().default(false),
  lastSyncDate: timestamp("last_sync_date"),
  settings: json("settings").$type<Record<string, any>>(), // Additional settings specific to each broker
  metadata: json("metadata").$type<Record<string, any>>(), // Store any metadata related to the broker
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const brokerIntegrationSchema = createInsertSchema(brokerIntegrations).omit({
  id: true,
  accessToken: true,
  refreshToken: true,
  tokenExpiry: true,
  lastSyncDate: true,
  createdAt: true,
  updatedAt: true
});

export const brokerIntegrationFormSchema = brokerIntegrationSchema.extend({
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  accountId: z.string().optional(),
});

export type InsertBrokerIntegration = z.infer<typeof brokerIntegrationSchema>;
export type BrokerIntegration = typeof brokerIntegrations.$inferSelect;
export type BrokerIntegrationFormData = z.infer<typeof brokerIntegrationFormSchema>;

export const brokerIntegrationUpdateSchema = brokerIntegrationSchema.partial().extend({
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  tokenExpiry: z.coerce.date().optional(),
  lastSyncDate: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
  syncEnabled: z.boolean().optional(),
  settings: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
});

export type UpdateBrokerIntegration = z.infer<typeof brokerIntegrationUpdateSchema>;

// Imported trades schema (for storing trades imported from brokers)
export const importedTrades = pgTable("imported_trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  brokerIntegrationId: integer("broker_integration_id").references(() => brokerIntegrations.id).notNull(),
  externalId: text("external_id").notNull(), // The trade ID from the broker's system
  symbol: text("symbol").notNull(),
  direction: text("direction").notNull(), // "long" or "short"
  entryPrice: numeric("entry_price").notNull(),
  exitPrice: numeric("exit_price"),
  quantity: numeric("quantity").notNull(),
  executionDate: timestamp("execution_date").notNull(),
  closedDate: timestamp("closed_date"),
  profitLoss: numeric("profit_loss"),
  commissions: numeric("commissions"),
  fees: numeric("fees"),
  rawData: json("raw_data").$type<Record<string, any>>(), // Store the raw data from the broker
  processed: boolean("processed").notNull().default(false), // Flag to indicate if this import has been processed into a trade
  tradeId: integer("trade_id").references(() => trades.id), // Link to the created trade, if any
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const importedTradeSchema = createInsertSchema(importedTrades).omit({
  id: true,
  processed: true,
  tradeId: true,
  createdAt: true,
  updatedAt: true
});

export type InsertImportedTrade = z.infer<typeof importedTradeSchema>;
export type ImportedTrade = typeof importedTrades.$inferSelect;

export const importedTradeUpdateSchema = importedTradeSchema.partial().extend({
  processed: z.boolean().optional(),
  tradeId: z.number().optional(),
});

export type UpdateImportedTrade = z.infer<typeof importedTradeUpdateSchema>;

// Sistema de Métricas Personalizadas
export const customMetrics = pgTable("custom_metrics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  formula: text("formula").notNull(), // Fórmula para calcular la métrica
  variables: json("variables").$type<Record<string, string>>(), // Variables usadas en la fórmula y sus descripciones
  unit: text("unit"), // Unidad de medida (%, $, etc.)
  isActive: boolean("is_active").notNull().default(true),
  isSystem: boolean("is_system").notNull().default(false), // true para métricas del sistema, false para métricas de usuario
  displayOrder: integer("display_order").notNull().default(0),
  icon: text("icon"), // Nombre del icono para mostrar
  color: text("color"), // Color para visualizaciones
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const customMetricSchema = createInsertSchema(customMetrics).omit({
  id: true,
  isSystem: true,
  createdAt: true,
  updatedAt: true
});

export const customMetricFormSchema = customMetricSchema.extend({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  formula: z.string().min(1, "La fórmula es obligatoria"),
  variables: z.record(z.string()).optional(),
});

export type InsertCustomMetric = z.infer<typeof customMetricSchema>;
export type CustomMetric = typeof customMetrics.$inferSelect;
export type CustomMetricFormData = z.infer<typeof customMetricFormSchema>;

export const customMetricUpdateSchema = customMetricSchema.partial();
export type UpdateCustomMetric = z.infer<typeof customMetricUpdateSchema>;

// Dashboard personalizado
export const dashboards = pgTable("dashboards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  isDefault: boolean("is_default").notNull().default(false),
  layout: json("layout").$type<any[]>(), // Configuración del layout (posiciones, tamaños)
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const dashboardSchema = createInsertSchema(dashboards).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type InsertDashboard = z.infer<typeof dashboardSchema>;
export type Dashboard = typeof dashboards.$inferSelect;

export const dashboardUpdateSchema = dashboardSchema.partial();
export type UpdateDashboard = z.infer<typeof dashboardUpdateSchema>;

// Widgets del dashboard
export const dashboardWidgets = pgTable("dashboard_widgets", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => dashboards.id).notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(), // "metric", "chart", "goal_progress", "trade_list", etc.
  metricId: integer("metric_id").references(() => customMetrics.id),
  goalId: integer("goal_id").references(() => tradingGoals.id),
  timeframe: text("timeframe"), // "day", "week", "month", "year", "all"
  chartType: text("chart_type"), // "line", "bar", "pie", etc.
  sortOrder: integer("sort_order").notNull().default(0),
  widgetConfig: json("widget_config").$type<Record<string, any>>(), // Configuración específica del widget
  positionX: integer("position_x").notNull().default(0),
  positionY: integer("position_y").notNull().default(0),
  width: integer("width").notNull().default(1),
  height: integer("height").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const dashboardWidgetSchema = createInsertSchema(dashboardWidgets).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type InsertDashboardWidget = z.infer<typeof dashboardWidgetSchema>;
export type DashboardWidget = typeof dashboardWidgets.$inferSelect;

export const dashboardWidgetUpdateSchema = dashboardWidgetSchema.partial();
export type UpdateDashboardWidget = z.infer<typeof dashboardWidgetUpdateSchema>;

// Historial de valores de métricas para seguimiento
export const metricValues = pgTable("metric_values", {
  id: serial("id").primaryKey(),
  metricId: integer("metric_id").references(() => customMetrics.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  value: numeric("value").notNull(),
  calculatedAt: timestamp("calculated_at").notNull().defaultNow(),
  period: text("period").notNull(), // "daily", "weekly", "monthly", etc.
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
});

export const metricValueSchema = createInsertSchema(metricValues).omit({
  id: true
});

export type InsertMetricValue = z.infer<typeof metricValueSchema>;
export type MetricValue = typeof metricValues.$inferSelect;

// ==========================================================================
// MÓDULO DE MEJORAS DE PRODUCTIVIDAD
// ==========================================================================

// 1. Sistema de recordatorios: Notificaciones para revisar operaciones pasadas
export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  tradeId: integer("trade_id").references(() => trades.id), // Referencia opcional a una operación específica
  scheduledDate: timestamp("scheduled_date").notNull(), // Cuándo debe mostrarse el recordatorio
  status: text("status").notNull().default("pending"), // "pending", "completed", "dismissed"
  priority: text("priority").notNull().default("medium"), // "low", "medium", "high"
  recurringType: text("recurring_type"), // "none", "daily", "weekly", "monthly", "custom"
  recurringConfig: json("recurring_config").$type<Record<string, any>>(), // Configuración de recurrencia
  notificationSent: boolean("notification_sent").notNull().default(false),
  completedDate: timestamp("completed_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const reminderSchema = createInsertSchema(reminders).omit({
  id: true,
  status: true,
  notificationSent: true,
  completedDate: true,
  createdAt: true,
  updatedAt: true
});

export const reminderFormSchema = reminderSchema.extend({
  scheduledDate: z.coerce.date().or(z.string().datetime()),
  recurringType: z.enum(["none", "daily", "weekly", "monthly", "custom"]).default("none"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export type InsertReminder = z.infer<typeof reminderSchema>;
export type Reminder = typeof reminders.$inferSelect;
export type ReminderFormData = z.infer<typeof reminderFormSchema>;

export const reminderUpdateSchema = reminderSchema.partial().extend({
  status: z.enum(["pending", "completed", "dismissed"]).optional(),
  notificationSent: z.boolean().optional(),
  scheduledDate: z.coerce.date().or(z.string().datetime()).optional(),
  completedDate: z.coerce.date().or(z.string().datetime()).optional(),
});

export type UpdateReminder = z.infer<typeof reminderUpdateSchema>;

// 2. Listas de verificación: Checklists personalizables para verificar antes/durante/después de operar
export const checklists = pgTable("checklists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  checklistType: text("checklist_type").notNull(), // "pre-trade", "during-trade", "post-trade", "custom"
  isTemplate: boolean("is_template").notNull().default(false), // Si es una plantilla reutilizable
  isDefault: boolean("is_default").notNull().default(false), // Si es la checklist predeterminada para su tipo
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const checklistSchema = createInsertSchema(checklists).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const checklistFormSchema = checklistSchema.extend({
  checklistType: z.enum(["pre-trade", "during-trade", "post-trade", "custom"]),
  isTemplate: z.boolean().default(false),
  isDefault: z.boolean().default(false),
});

export type InsertChecklist = z.infer<typeof checklistSchema>;
export type Checklist = typeof checklists.$inferSelect;
export type ChecklistFormData = z.infer<typeof checklistFormSchema>;

export const checklistUpdateSchema = checklistSchema.partial();

export type UpdateChecklist = z.infer<typeof checklistUpdateSchema>;

// Elementos individuales de una lista de verificación
export const checklistItems = pgTable("checklist_items", {
  id: serial("id").primaryKey(),
  checklistId: integer("checklist_id").references(() => checklists.id).notNull(),
  content: text("content").notNull(),
  description: text("description"),
  isRequired: boolean("is_required").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const checklistItemSchema = createInsertSchema(checklistItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const checklistItemFormSchema = checklistItemSchema.extend({
  isRequired: z.boolean().default(false),
});

export type InsertChecklistItem = z.infer<typeof checklistItemSchema>;
export type ChecklistItem = typeof checklistItems.$inferSelect;
export type ChecklistItemFormData = z.infer<typeof checklistItemFormSchema>;

export const checklistItemUpdateSchema = checklistItemSchema.partial();

export type UpdateChecklistItem = z.infer<typeof checklistItemUpdateSchema>;

// Instancias de checklists completadas para operaciones específicas
export const checklistInstances = pgTable("checklist_instances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  checklistId: integer("checklist_id").references(() => checklists.id).notNull(), // Referencia a la checklist original
  tradeId: integer("trade_id").references(() => trades.id), // Operación asociada (opcional)
  completedItems: integer("completed_items").notNull().default(0),
  totalItems: integer("total_items").notNull().default(0),
  status: text("status").notNull().default("in-progress"), // "in-progress", "completed", "failed"
  notes: text("notes"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const checklistInstanceSchema = createInsertSchema(checklistInstances).omit({
  id: true,
  completedItems: true,
  totalItems: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true
});

export type InsertChecklistInstance = z.infer<typeof checklistInstanceSchema>;
export type ChecklistInstance = typeof checklistInstances.$inferSelect;

export const checklistInstanceUpdateSchema = checklistInstanceSchema.partial().extend({
  completedItems: z.number().int().min(0).optional(),
  totalItems: z.number().int().min(0).optional(),
  status: z.enum(["in-progress", "completed", "failed"]).optional(),
  completedAt: z.coerce.date().optional(),
});

export type UpdateChecklistInstance = z.infer<typeof checklistInstanceUpdateSchema>;

// Estado de los elementos individuales en una instancia de checklist
export const checklistItemStates = pgTable("checklist_item_states", {
  id: serial("id").primaryKey(),
  instanceId: integer("instance_id").references(() => checklistInstances.id).notNull(),
  itemId: integer("item_id").references(() => checklistItems.id).notNull(),
  isChecked: boolean("is_checked").notNull().default(false),
  notes: text("notes"),
  checkedAt: timestamp("checked_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const checklistItemStateSchema = createInsertSchema(checklistItemStates).omit({
  id: true,
  checkedAt: true,
  createdAt: true,
  updatedAt: true
});

export type InsertChecklistItemState = z.infer<typeof checklistItemStateSchema>;
export type ChecklistItemState = typeof checklistItemStates.$inferSelect;

export const checklistItemStateUpdateSchema = checklistItemStateSchema.partial().extend({
  isChecked: z.boolean().optional(),
  checkedAt: z.coerce.date().optional(),
});

export type UpdateChecklistItemState = z.infer<typeof checklistItemStateUpdateSchema>;

// 3. Notas rápidas: Sistema para añadir notas rápidas mientras se está operando
export const quickNotes = pgTable("quick_notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  tradeId: integer("trade_id").references(() => trades.id), // Operación asociada (opcional)
  content: text("content").notNull(),
  tags: json("tags").$type<string[]>(), // Etiquetas para categorizar
  isPinned: boolean("is_pinned").notNull().default(false),
  isArchived: boolean("is_archived").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const quickNoteSchema = createInsertSchema(quickNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const quickNoteFormSchema = quickNoteSchema.extend({
  tags: z.array(z.string()).optional(),
  isPinned: z.boolean().default(false),
});

export type InsertQuickNote = z.infer<typeof quickNoteSchema>;
export type QuickNote = typeof quickNotes.$inferSelect;
export type QuickNoteFormData = z.infer<typeof quickNoteFormSchema>;

export const quickNoteUpdateSchema = quickNoteSchema.partial();

export type UpdateQuickNote = z.infer<typeof quickNoteUpdateSchema>;
