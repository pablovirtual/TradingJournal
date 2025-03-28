import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { IStorage } from '../storage';
import { customMetricSchema, customMetricUpdateSchema, dashboardSchema, dashboardWidgetSchema } from '../../shared/schema';

// Middleware para verificar que el usuario esté autenticado
const requireAuth = (req: Request, res: Response, next: any) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
};

/**
 * Registra las rutas relacionadas con métricas personalizadas, dashboards y widgets
 * 
 * @param router Router de Express
 * @param storage Almacenamiento para acceder a los datos
 */
export function registerMetricsRoutes(router: Router, storage: IStorage): void {
  // ===== Rutas para métricas personalizadas =====
  
  // Obtener todas las métricas personalizadas del usuario
  router.get('/metrics', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      
      console.log(`Fetching metrics for user ID: ${userId}`);
      const metrics = await storage.getCustomMetrics(userId);
      console.log(`Found ${metrics.length} metrics for user ${userId}:`, metrics.map(m => `${m.id}: ${m.name}`));
      
      // Enviamos las métricas dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: metrics });
    } catch (error) {
      console.error("Error fetching custom metrics:", error);
      res.status(500).json({ message: "Error al obtener métricas personalizadas" });
    }
  });
  
  // Obtener una métrica personalizada específica
  router.get('/metrics/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid metric ID" });
      }
      
      const metric = await storage.getCustomMetric(id);
      
      if (!metric) {
        return res.status(404).json({ message: "Métrica no encontrada" });
      }
      
      // Verificar que el usuario sea el dueño de la métrica
      if (metric.userId !== req.user?.id && !metric.isSystem) {
        return res.status(403).json({ message: "No tienes permiso para ver esta métrica" });
      }
      
      res.json(metric);
    } catch (error) {
      console.error("Error fetching custom metric:", error);
      res.status(500).json({ message: "Error al obtener la métrica personalizada" });
    }
  });
  
  // Crear una nueva métrica personalizada
  router.post('/metrics', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      
      console.log(`Creating metric for user ID: ${userId}`, req.body);
      
      // Validar los datos con el esquema Zod
      const validatedData = customMetricSchema.parse({
        ...req.body,
        userId
      });
      
      const metric = await storage.createCustomMetric(validatedData);
      console.log("Metric created successfully:", metric);
      
      res.status(201).json(metric);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos de métrica inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error creating custom metric:", error);
      res.status(500).json({ message: "Error al crear la métrica personalizada" });
    }
  });
  
  // Actualizar una métrica personalizada
  router.put('/metrics/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid metric ID" });
      }
      
      const metric = await storage.getCustomMetric(id);
      
      if (!metric) {
        return res.status(404).json({ message: "Métrica no encontrada" });
      }
      
      // Verificar que el usuario sea el dueño de la métrica y que no sea una métrica del sistema
      if (metric.userId !== req.user?.id || metric.isSystem) {
        return res.status(403).json({ message: "No tienes permiso para editar esta métrica" });
      }
      
      // Validar los datos con el esquema Zod
      const validatedData = customMetricUpdateSchema.parse(req.body);
      
      const updatedMetric = await storage.updateCustomMetric(id, validatedData);
      res.json(updatedMetric);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos de métrica inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error updating custom metric:", error);
      res.status(500).json({ message: "Error al actualizar la métrica personalizada" });
    }
  });
  
  // Eliminar una métrica personalizada
  router.delete('/metrics/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid metric ID" });
      }
      
      const metric = await storage.getCustomMetric(id);
      
      if (!metric) {
        return res.status(404).json({ message: "Métrica no encontrada" });
      }
      
      // Verificar que el usuario sea el dueño de la métrica y que no sea una métrica del sistema
      if (metric.userId !== req.user?.id || metric.isSystem) {
        return res.status(403).json({ message: "No tienes permiso para eliminar esta métrica" });
      }
      
      const deleted = await storage.deleteCustomMetric(id);
      
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Error al eliminar la métrica personalizada" });
      }
    } catch (error) {
      console.error("Error deleting custom metric:", error);
      res.status(500).json({ message: "Error al eliminar la métrica personalizada" });
    }
  });
  
  // Calcular el valor de una métrica personalizada
  router.get('/metrics/:id/calculate', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user?.id;
      
      if (isNaN(id) || !userId) {
        return res.status(400).json({ message: "Invalid parameters" });
      }
      
      const metric = await storage.getCustomMetric(id);
      
      if (!metric) {
        return res.status(404).json({ message: "Métrica no encontrada" });
      }
      
      // Verificar si el usuario puede acceder a esta métrica
      if (metric.userId !== userId && !metric.isSystem) {
        return res.status(403).json({ message: "No tienes permiso para calcular esta métrica" });
      }
      
      // Obtener parámetros de fecha
      let startDate: Date | undefined;
      let endDate: Date | undefined;
      
      if (req.query.startDate) {
        startDate = new Date(req.query.startDate as string);
      }
      
      if (req.query.endDate) {
        endDate = new Date(req.query.endDate as string);
      }
      
      const value = await storage.calculateMetric(id, userId, startDate, endDate);
      
      res.json({
        metricId: id,
        name: metric.name,
        value,
        unit: metric.unit,
        calculatedAt: new Date()
      });
    } catch (error) {
      console.error("Error calculating metric:", error);
      res.status(500).json({ message: "Error al calcular la métrica" });
    }
  });
  
  // ===== Rutas para dashboards =====
  
  // Obtener todos los dashboards del usuario
  router.get('/dashboards', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      
      console.log(`Fetching dashboards for user ID: ${userId}`);
      const dashboards = await storage.getDashboards(userId);
      console.log(`Found ${dashboards.length} dashboards for user ${userId}`);
      
      // Enviamos los dashboards dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: dashboards });
    } catch (error) {
      console.error("Error fetching dashboards:", error);
      res.status(500).json({ message: "Error al obtener dashboards" });
    }
  });
  
  // Obtener el dashboard por defecto del usuario
  router.get('/dashboards/default', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      
      const dashboard = await storage.getDefaultDashboard(userId);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard por defecto no encontrado" });
      }
      
      // Enviamos el dashboard dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: dashboard });
    } catch (error) {
      console.error("Error fetching default dashboard:", error);
      res.status(500).json({ message: "Error al obtener el dashboard por defecto" });
    }
  });
  
  // Obtener un dashboard específico
  router.get('/dashboards/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid dashboard ID" });
      }
      
      const dashboard = await storage.getDashboard(id);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard no encontrado" });
      }
      
      // Verificar que el usuario sea el dueño del dashboard
      if (dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para ver este dashboard" });
      }
      
      // Enviamos el dashboard dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: dashboard });
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ message: "Error al obtener el dashboard" });
    }
  });
  
  // Crear un nuevo dashboard
  router.post('/dashboards', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized access" });
      }
      
      // Validar los datos con el esquema Zod
      const validatedData = dashboardSchema.parse({
        ...req.body,
        userId
      });
      
      const dashboard = await storage.createDashboard(validatedData);
      res.status(201).json(dashboard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos de dashboard inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error creating dashboard:", error);
      res.status(500).json({ message: "Error al crear el dashboard" });
    }
  });
  
  // Actualizar un dashboard
  router.put('/dashboards/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid dashboard ID" });
      }
      
      const dashboard = await storage.getDashboard(id);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard no encontrado" });
      }
      
      // Verificar que el usuario sea el dueño del dashboard
      if (dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para editar este dashboard" });
      }
      
      const updatedDashboard = await storage.updateDashboard(id, req.body);
      res.json(updatedDashboard);
    } catch (error) {
      console.error("Error updating dashboard:", error);
      res.status(500).json({ message: "Error al actualizar el dashboard" });
    }
  });
  
  // Eliminar un dashboard
  router.delete('/dashboards/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid dashboard ID" });
      }
      
      const dashboard = await storage.getDashboard(id);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard no encontrado" });
      }
      
      // Verificar que el usuario sea el dueño del dashboard
      if (dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para eliminar este dashboard" });
      }
      
      const deleted = await storage.deleteDashboard(id);
      
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Error al eliminar el dashboard" });
      }
    } catch (error) {
      console.error("Error deleting dashboard:", error);
      res.status(500).json({ message: "Error al eliminar el dashboard" });
    }
  });
  
  // ===== Rutas para widgets de dashboard =====
  
  // Obtener todos los widgets de un dashboard
  router.get('/dashboards/:dashboardId/widgets', requireAuth, async (req: Request, res: Response) => {
    try {
      const dashboardId = parseInt(req.params.dashboardId);
      
      if (isNaN(dashboardId)) {
        return res.status(400).json({ message: "Invalid dashboard ID" });
      }
      
      const dashboard = await storage.getDashboard(dashboardId);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard no encontrado" });
      }
      
      // Verificar que el usuario sea el dueño del dashboard
      if (dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para ver estos widgets" });
      }
      
      console.log(`Fetching widgets for dashboard ID: ${dashboardId} (User: ${req.user?.id})`);
      const widgets = await storage.getDashboardWidgets(dashboardId);
      console.log(`Found ${widgets.length} widgets for dashboard ${dashboardId}`);
      
      // Enviamos los widgets dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: widgets });
    } catch (error) {
      console.error("Error fetching dashboard widgets:", error);
      res.status(500).json({ message: "Error al obtener los widgets del dashboard" });
    }
  });
  
  // Obtener un widget específico
  router.get('/widgets/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid widget ID" });
      }
      
      const widget = await storage.getDashboardWidget(id);
      
      if (!widget) {
        return res.status(404).json({ message: "Widget no encontrado" });
      }
      
      // Obtener el dashboard para verificar el propietario
      const dashboard = await storage.getDashboard(widget.dashboardId);
      
      if (!dashboard || dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para ver este widget" });
      }
      
      // Enviamos el widget dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: widget });
    } catch (error) {
      console.error("Error fetching dashboard widget:", error);
      res.status(500).json({ message: "Error al obtener el widget" });
    }
  });
  
  // Crear un nuevo widget en un dashboard
  router.post('/dashboards/:dashboardId/widgets', requireAuth, async (req: Request, res: Response) => {
    try {
      const dashboardId = parseInt(req.params.dashboardId);
      
      if (isNaN(dashboardId)) {
        return res.status(400).json({ message: "Invalid dashboard ID" });
      }
      
      const dashboard = await storage.getDashboard(dashboardId);
      
      if (!dashboard) {
        return res.status(404).json({ message: "Dashboard no encontrado" });
      }
      
      // Verificar que el usuario sea el dueño del dashboard
      if (dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para añadir widgets a este dashboard" });
      }
      
      // Validar los datos con el esquema Zod
      const validatedData = dashboardWidgetSchema.parse({
        ...req.body,
        dashboardId
      });
      
      const widget = await storage.createDashboardWidget(validatedData);
      // Enviamos el widget dentro de un objeto con propiedad 'data' para mantener consistencia
      res.status(201).json({ data: widget });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos de widget inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error creating dashboard widget:", error);
      res.status(500).json({ message: "Error al crear el widget" });
    }
  });
  
  // Actualizar un widget
  router.put('/widgets/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid widget ID" });
      }
      
      const widget = await storage.getDashboardWidget(id);
      
      if (!widget) {
        return res.status(404).json({ message: "Widget no encontrado" });
      }
      
      // Obtener el dashboard para verificar el propietario
      const dashboard = await storage.getDashboard(widget.dashboardId);
      
      if (!dashboard || dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para editar este widget" });
      }
      
      const updatedWidget = await storage.updateDashboardWidget(id, req.body);
      // Enviamos el widget dentro de un objeto con propiedad 'data' para mantener consistencia
      res.json({ data: updatedWidget });
    } catch (error) {
      console.error("Error updating dashboard widget:", error);
      res.status(500).json({ message: "Error al actualizar el widget" });
    }
  });
  
  // Eliminar un widget
  router.delete('/widgets/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid widget ID" });
      }
      
      const widget = await storage.getDashboardWidget(id);
      
      if (!widget) {
        return res.status(404).json({ message: "Widget no encontrado" });
      }
      
      // Obtener el dashboard para verificar el propietario
      const dashboard = await storage.getDashboard(widget.dashboardId);
      
      if (!dashboard || dashboard.userId !== req.user?.id) {
        return res.status(403).json({ message: "No tienes permiso para eliminar este widget" });
      }
      
      const deleted = await storage.deleteDashboardWidget(id);
      
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Error al eliminar el widget" });
      }
    } catch (error) {
      console.error("Error deleting dashboard widget:", error);
      res.status(500).json({ message: "Error al eliminar el widget" });
    }
  });
}