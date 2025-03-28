import { db } from "../db";
import { 
  customMetrics, 
  InsertCustomMetric, 
  CustomMetric, 
  UpdateCustomMetric,
  dashboards,
  InsertDashboard,
  Dashboard,
  UpdateDashboard,
  dashboardWidgets,
  InsertDashboardWidget,
  DashboardWidget,
  UpdateDashboardWidget,
  metricValues,
  InsertMetricValue,
  MetricValue
} from "@shared/schema";
import { eq, and, desc, sql, between } from "drizzle-orm";

/**
 * Funciones auxiliares para métricas personalizadas y dashboard
 */

/**
 * Obtener todas las métricas personalizadas de un usuario
 * @param userId ID del usuario
 * @returns Array de métricas personalizadas
 */
export async function getCustomMetrics(userId: number): Promise<CustomMetric[]> {
  return await db.select().from(customMetrics)
    .where(
      and(
        eq(customMetrics.userId, userId),
        eq(customMetrics.isActive, true)
      )
    )
    .orderBy(customMetrics.displayOrder, customMetrics.name);
}

/**
 * Obtener una métrica personalizada por su ID
 * @param id ID de la métrica
 * @returns Métrica personalizada si existe, undefined en caso contrario
 */
export async function getCustomMetric(id: number): Promise<CustomMetric | undefined> {
  const results = await db.select().from(customMetrics).where(eq(customMetrics.id, id));
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Crear una nueva métrica personalizada
 * @param metric Datos de la métrica a crear
 * @returns Métrica creada
 */
export async function createCustomMetric(metric: InsertCustomMetric): Promise<CustomMetric> {
  const results = await db.insert(customMetrics).values(metric).returning();
  return results[0];
}

/**
 * Actualizar una métrica personalizada
 * @param id ID de la métrica a actualizar
 * @param metric Datos parciales para actualizar
 * @returns Métrica actualizada o undefined si no existe
 */
export async function updateCustomMetric(id: number, metric: UpdateCustomMetric): Promise<CustomMetric | undefined> {
  const results = await db.update(customMetrics)
    .set({
      ...metric,
      updatedAt: new Date()
    })
    .where(eq(customMetrics.id, id))
    .returning();
  
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Eliminar una métrica personalizada
 * @param id ID de la métrica a eliminar
 * @returns true si se eliminó, false en caso contrario
 */
export async function deleteCustomMetric(id: number): Promise<boolean> {
  // Primero eliminamos todos los valores asociados a esta métrica
  await db.delete(metricValues).where(eq(metricValues.metricId, id));
  
  // Luego eliminamos la métrica
  const result = await db.delete(customMetrics)
    .where(eq(customMetrics.id, id))
    .returning({ deletedId: customMetrics.id });
  
  return result.length > 0;
}

/**
 * Calcular el valor de una métrica
 * @param metricId ID de la métrica a calcular
 * @param userId ID del usuario
 * @param startDate Fecha de inicio opcional
 * @param endDate Fecha final opcional
 * @returns Valor numérico calculado
 */
export async function calculateMetric(
  metricId: number, 
  userId: number, 
  startDate?: Date, 
  endDate?: Date
): Promise<number> {
  // Obtener la métrica personalizada
  const metric = await getCustomMetric(metricId);
  
  if (!metric) {
    throw new Error(`La métrica con id ${metricId} no existe`);
  }
  
  // Por ahora, implementaremos algunos cálculos básicos para métricas comunes
  // En una versión más avanzada, aquí podríamos tener un evaluador de fórmulas
  
  // Para simplificar, implementaremos algunos ejemplos de cálculos comunes:
  
  if (metric.name.includes("Win Rate") || metric.formula.includes("winRate")) {
    // Obtener operaciones cerradas en el rango de fechas
    const trades = await db.query.trades.findMany({
      where: and(
        eq(sql`trades.user_id`, userId),
        eq(sql`trades.status`, "closed"),
        startDate ? sql`trades.close_date >= ${startDate}` : sql`1=1`,
        endDate ? sql`trades.close_date <= ${endDate}` : sql`1=1`
      ),
    });
    
    if (trades.length === 0) return 0;
    
    const winningTrades = trades.filter(trade => trade.isWin);
    const winRate = (winningTrades.length / trades.length) * 100;
    
    return Number(winRate.toFixed(2));
  }
  
  if (metric.name.includes("Profit Factor") || metric.formula.includes("profitFactor")) {
    // Obtener operaciones cerradas en el rango de fechas
    const trades = await db.query.trades.findMany({
      where: and(
        eq(sql`trades.user_id`, userId),
        eq(sql`trades.status`, "closed"),
        startDate ? sql`trades.close_date >= ${startDate}` : sql`1=1`,
        endDate ? sql`trades.close_date <= ${endDate}` : sql`1=1`
      ),
    });
    
    if (trades.length === 0) return 0;
    
    const winningTrades = trades.filter(trade => trade.isWin);
    const losingTrades = trades.filter(trade => !trade.isWin);
    
    const totalProfit = winningTrades.reduce((sum, trade) => {
      const profitValue = trade.profitLoss != null ? Number(trade.profitLoss) : 0;
      return sum + profitValue;
    }, 0);
    
    const totalLoss = Math.abs(losingTrades.reduce((sum, trade) => {
      const profitValue = trade.profitLoss != null ? Number(trade.profitLoss) : 0;
      return sum + profitValue;
    }, 0));
    
    // Evitar división por cero
    const profitFactor = totalLoss === 0 ? Number(totalProfit) : Number(totalProfit) / Number(totalLoss);
    
    return Number(profitFactor.toFixed(2));
  }
  
  if (metric.name.includes("Average RR") || metric.formula.includes("avgRiskReward")) {
    // Obtener operaciones cerradas en el rango de fechas
    const trades = await db.query.trades.findMany({
      where: and(
        eq(sql`trades.user_id`, userId),
        eq(sql`trades.status`, "closed"),
        startDate ? sql`trades.close_date >= ${startDate}` : sql`1=1`,
        endDate ? sql`trades.close_date <= ${endDate}` : sql`1=1`
      ),
    });
    
    if (trades.length === 0) return 0;
    
    const avgRiskReward = trades.reduce((sum, trade) => {
      const rrValue = trade.riskRewardRatio != null ? Number(trade.riskRewardRatio) : 0;
      return sum + rrValue;
    }, 0) / trades.length;
    
    return Number(avgRiskReward.toFixed(2));
  }
  
  // Si la métrica no coincide con ninguna predefinida, devolver 0
  return 0;
}

/**
 * Obtener todos los dashboards de un usuario
 * @param userId ID del usuario
 * @returns Array de dashboards
 */
export async function getDashboards(userId: number): Promise<Dashboard[]> {
  return await db.select().from(dashboards)
    .where(eq(dashboards.userId, userId))
    .orderBy(sql`${dashboards.isDefault} DESC`, dashboards.name);
}

/**
 * Obtener el dashboard por defecto de un usuario
 * @param userId ID del usuario
 * @returns Dashboard por defecto o undefined si no existe
 */
export async function getDefaultDashboard(userId: number): Promise<Dashboard | undefined> {
  const results = await db.select().from(dashboards)
    .where(
      and(
        eq(dashboards.userId, userId),
        eq(dashboards.isDefault, true)
      )
    );
  
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Obtener un dashboard por su ID
 * @param id ID del dashboard
 * @returns Dashboard si existe, undefined en caso contrario
 */
export async function getDashboard(id: number): Promise<Dashboard | undefined> {
  const results = await db.select().from(dashboards).where(eq(dashboards.id, id));
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Crear un nuevo dashboard
 * @param dashboard Datos del dashboard a crear
 * @returns Dashboard creado
 */
export async function createDashboard(dashboard: InsertDashboard): Promise<Dashboard> {
  // Si es dashboard por defecto, desactivar cualquier otro dashboard por defecto del usuario
  if (dashboard.isDefault) {
    await db.update(dashboards)
      .set({ isDefault: false })
      .where(
        and(
          eq(dashboards.userId, dashboard.userId),
          eq(dashboards.isDefault, true)
        )
      );
  }
  
  const results = await db.insert(dashboards).values(dashboard).returning();
  return results[0];
}

/**
 * Actualizar un dashboard
 * @param id ID del dashboard a actualizar
 * @param dashboard Datos parciales para actualizar
 * @returns Dashboard actualizado o undefined si no existe
 */
export async function updateDashboard(id: number, dashboard: UpdateDashboard): Promise<Dashboard | undefined> {
  const existingDashboard = await getDashboard(id);
  
  if (!existingDashboard) {
    return undefined;
  }
  
  // Si se está actualizando a dashboard por defecto, desactivar cualquier otro dashboard por defecto
  if (dashboard.isDefault) {
    await db.update(dashboards)
      .set({ isDefault: false })
      .where(
        and(
          eq(dashboards.userId, existingDashboard.userId),
          eq(dashboards.isDefault, true),
          sql`${dashboards.id} != ${id}`
        )
      );
  }
  
  const results = await db.update(dashboards)
    .set({
      ...dashboard,
      updatedAt: new Date()
    })
    .where(eq(dashboards.id, id))
    .returning();
  
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Eliminar un dashboard
 * @param id ID del dashboard a eliminar
 * @returns true si se eliminó, false en caso contrario
 */
export async function deleteDashboard(id: number): Promise<boolean> {
  // Primero eliminar todos los widgets asociados
  await db.delete(dashboardWidgets).where(eq(dashboardWidgets.dashboardId, id));
  
  // Luego eliminar el dashboard
  const result = await db.delete(dashboards)
    .where(eq(dashboards.id, id))
    .returning({ deletedId: dashboards.id });
  
  return result.length > 0;
}

/**
 * Obtener todos los widgets de un dashboard
 * @param dashboardId ID del dashboard
 * @returns Array de widgets
 */
export async function getDashboardWidgets(dashboardId: number): Promise<DashboardWidget[]> {
  return await db.select().from(dashboardWidgets)
    .where(eq(dashboardWidgets.dashboardId, dashboardId))
    .orderBy(dashboardWidgets.sortOrder);
}

/**
 * Obtener un widget por su ID
 * @param id ID del widget
 * @returns Widget si existe, undefined en caso contrario
 */
export async function getDashboardWidget(id: number): Promise<DashboardWidget | undefined> {
  const results = await db.select().from(dashboardWidgets).where(eq(dashboardWidgets.id, id));
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Crear un nuevo widget
 * @param widget Datos del widget a crear
 * @returns Widget creado
 */
export async function createDashboardWidget(widget: InsertDashboardWidget): Promise<DashboardWidget> {
  const results = await db.insert(dashboardWidgets).values(widget).returning();
  return results[0];
}

/**
 * Actualizar un widget
 * @param id ID del widget a actualizar
 * @param widget Datos parciales para actualizar
 * @returns Widget actualizado o undefined si no existe
 */
export async function updateDashboardWidget(id: number, widget: UpdateDashboardWidget): Promise<DashboardWidget | undefined> {
  const results = await db.update(dashboardWidgets)
    .set({
      ...widget,
      updatedAt: new Date()
    })
    .where(eq(dashboardWidgets.id, id))
    .returning();
  
  return results.length > 0 ? results[0] : undefined;
}

/**
 * Eliminar un widget
 * @param id ID del widget a eliminar
 * @returns true si se eliminó, false en caso contrario
 */
export async function deleteDashboardWidget(id: number): Promise<boolean> {
  const result = await db.delete(dashboardWidgets)
    .where(eq(dashboardWidgets.id, id))
    .returning({ deletedId: dashboardWidgets.id });
  
  return result.length > 0;
}

/**
 * Obtener los valores de una métrica
 * @param metricId ID de la métrica
 * @param userId ID del usuario
 * @param period Periodo opcional (daily, weekly, monthly, etc.)
 * @param limit Límite opcional de resultados
 * @returns Array de valores de la métrica
 */
export async function getMetricValues(
  metricId: number, 
  userId: number, 
  period?: string, 
  limit?: number
): Promise<MetricValue[]> {
  // Construir condiciones base
  let conditions: any[] = [
    eq(metricValues.metricId, metricId),
    eq(metricValues.userId, userId)
  ];
  
  // Añadir condición del período si existe
  if (period) {
    conditions.push(eq(metricValues.period, period));
  }
  
  // Ejecutar con límite o sin límite
  if (typeof limit === 'number') {
    // Con límite
    const query = `
      SELECT * FROM metric_values
      WHERE metric_id = $1 AND user_id = $2
      ${period ? 'AND period = $3' : ''}
      ORDER BY calculated_at DESC
      LIMIT ${limit}
    `;
    
    const params = period ? [metricId, userId, period] : [metricId, userId];
    const result = await db.execute(query, params);
    return result as unknown as MetricValue[];
  } else {
    // Sin límite
    const query = `
      SELECT * FROM metric_values
      WHERE metric_id = $1 AND user_id = $2
      ${period ? 'AND period = $3' : ''}
      ORDER BY calculated_at DESC
    `;
    
    const params = period ? [metricId, userId, period] : [metricId, userId];
    const result = await db.execute(query, params);
    return result as unknown as MetricValue[];
  }
}

/**
 * Crear un nuevo valor de métrica
 * @param value Datos del valor de métrica
 * @returns Valor de métrica creado
 */
export async function createMetricValue(value: InsertMetricValue): Promise<MetricValue> {
  const results = await db.insert(metricValues).values(value).returning();
  return results[0];
}

/**
 * Eliminar todos los valores de una métrica
 * @param metricId ID de la métrica
 * @returns true si se eliminaron valores, false en caso contrario
 */
export async function deleteMetricValues(metricId: number): Promise<boolean> {
  const result = await db.delete(metricValues)
    .where(eq(metricValues.metricId, metricId))
    .returning({ deletedId: metricValues.id });
  
  return result.length > 0;
}