import { Response, Router } from 'express';
import { z } from 'zod';
import { IStorage } from '../storage';
import { 
  reminderSchema, 
  reminderFormSchema,
  reminderUpdateSchema, 
  checklistSchema, 
  checklistUpdateSchema,
  checklistItemSchema,
  checklistItemUpdateSchema,
  checklistInstanceSchema,
  checklistInstanceUpdateSchema,
  checklistItemStateSchema,
  quickNoteSchema,
  quickNoteUpdateSchema
} from '../../shared/schema';

// Middleware para verificar que el usuario esté autenticado
const requireAuth = (req: any, res: Response, next: any) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ message: "No autenticado" });
  }
  next();
};

/**
 * Registra las rutas relacionadas con el módulo de productividad
 * 
 * @param router Router de Express
 * @param storage Almacenamiento para acceder a los datos
 */
export function registerProductivityRoutes(router: Router, storage: IStorage): void {
  // ==========================================================================
  // 1. SISTEMA DE RECORDATORIOS
  // ==========================================================================
  
  // Obtener todos los recordatorios del usuario
  router.get('/reminders', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const status = req.query.status as string | undefined;
      const reminders = await storage.getReminders(userId, status);
      res.json({ data: reminders });
    } catch (error) {
      console.error('Error al obtener recordatorios:', error);
      res.status(500).json({ message: 'Error al obtener recordatorios', error: String(error) });
    }
  });

  // Obtener un recordatorio específico
  router.get('/reminders/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const reminder = await storage.getReminder(id);
      
      if (!reminder) {
        return res.status(404).json({ message: 'Recordatorio no encontrado' });
      }
      
      // Verificar que el recordatorio pertenezca al usuario
      if (reminder.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver este recordatorio' });
      }
      
      res.json({ data: reminder });
    } catch (error) {
      console.error('Error al obtener recordatorio:', error);
      res.status(500).json({ message: 'Error al obtener recordatorio', error: String(error) });
    }
  });

  // Obtener recordatorios para una operación específica
  router.get('/trades/:tradeId/reminders', requireAuth, async (req: any, res: Response) => {
    try {
      const tradeId = parseInt(req.params.tradeId);
      
      // Verificar que la operación existe y pertenece al usuario
      const trade = await storage.getTrade(tradeId);
      if (!trade) {
        return res.status(404).json({ message: 'Operación no encontrada' });
      }
      
      if (trade.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta operación' });
      }
      
      const reminders = await storage.getTradeReminders(tradeId);
      res.json({ data: reminders });
    } catch (error) {
      console.error('Error al obtener recordatorios de la operación:', error);
      res.status(500).json({ message: 'Error al obtener recordatorios de la operación', error: String(error) });
    }
  });

  // Crear un nuevo recordatorio
  router.post('/reminders', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const formData = reminderFormSchema.parse({
        ...req.body,
        userId
      });
      
      // Convertir los datos del formulario al formato de reminderSchema
      const reminderData = {
        ...formData,
        // Asegurarse de que scheduledDate sea un objeto Date
        scheduledDate: formData.scheduledDate instanceof Date 
          ? formData.scheduledDate 
          : new Date(formData.scheduledDate)
      };
      
      console.log('Datos del recordatorio a crear:', reminderData);
      
      // Si tiene tradeId, verificar que la operación existe y pertenece al usuario
      if (reminderData.tradeId) {
        const trade = await storage.getTrade(reminderData.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== userId) {
          return res.status(403).json({ message: 'No tienes permiso para añadir recordatorios a esta operación' });
        }
      }
      
      const newReminder = await storage.createReminder(reminderData);
      res.status(201).json({ data: newReminder });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Error de validación en creación de recordatorio:', error.errors);
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al crear recordatorio:', error);
      res.status(500).json({ message: 'Error al crear recordatorio', error: String(error) });
    }
  });

  // Actualizar un recordatorio
  router.put('/reminders/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const reminder = await storage.getReminder(id);
      
      if (!reminder) {
        return res.status(404).json({ message: 'Recordatorio no encontrado' });
      }
      
      // Verificar que el recordatorio pertenezca al usuario
      if (reminder.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar este recordatorio' });
      }
      
      const updateData = reminderUpdateSchema.parse(req.body);
      
      // Procesar datos de fecha
      if (updateData.scheduledDate && !(updateData.scheduledDate instanceof Date)) {
        updateData.scheduledDate = new Date(updateData.scheduledDate);
      }
      
      if (updateData.completedDate && !(updateData.completedDate instanceof Date)) {
        updateData.completedDate = new Date(updateData.completedDate);
      }
      
      console.log('Datos de actualización de recordatorio:', updateData);
      
      // Si está cambiando el tradeId, verificar que la operación existe y pertenece al usuario
      if (updateData.tradeId && updateData.tradeId !== reminder.tradeId) {
        const trade = await storage.getTrade(updateData.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== req.user.id) {
          return res.status(403).json({ message: 'No tienes permiso para asociar recordatorios a esta operación' });
        }
      }
      
      const updatedReminder = await storage.updateReminder(id, updateData);
      res.json({ data: updatedReminder });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Error de validación en actualización de recordatorio:', error.errors);
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al actualizar recordatorio:', error);
      res.status(500).json({ message: 'Error al actualizar recordatorio', error: String(error) });
    }
  });

  // Eliminar un recordatorio
  router.delete('/reminders/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const reminder = await storage.getReminder(id);
      
      if (!reminder) {
        return res.status(404).json({ message: 'Recordatorio no encontrado' });
      }
      
      // Verificar que el recordatorio pertenezca al usuario
      if (reminder.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar este recordatorio' });
      }
      
      const result = await storage.deleteReminder(id);
      if (result) {
        res.status(204).end();
      } else {
        res.status(500).json({ message: 'Error al eliminar el recordatorio' });
      }
    } catch (error) {
      console.error('Error al eliminar recordatorio:', error);
      res.status(500).json({ message: 'Error al eliminar recordatorio', error: String(error) });
    }
  });

  // Obtener recordatorios pendientes (para notificaciones)
  router.get('/reminders/due', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const dueReminders = await storage.getDueReminders(userId);
      res.json({ data: dueReminders });
    } catch (error) {
      console.error('Error al obtener recordatorios pendientes:', error);
      res.status(500).json({ message: 'Error al obtener recordatorios pendientes', error: String(error) });
    }
  });

  // ==========================================================================
  // 2. SISTEMA DE LISTAS DE VERIFICACIÓN
  // ==========================================================================
  
  // Obtener todas las listas de verificación del usuario
  router.get('/checklists', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const type = req.query.type as string | undefined;
      const checklists = await storage.getChecklists(userId, type);
      
      // Obtener los ítems para cada lista de verificación
      const checklistsWithItems = await Promise.all(
        checklists.map(async (checklist) => {
          const items = await storage.getChecklistItems(checklist.id);
          return {
            ...checklist,
            items
          };
        })
      );
      
      res.json(checklistsWithItems);
    } catch (error) {
      console.error('Error al obtener listas de verificación:', error);
      res.status(500).json({ message: 'Error al obtener listas de verificación', error: String(error) });
    }
  });

  // Obtener una lista de verificación específica
  router.get('/checklists/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const checklist = await storage.getChecklist(id);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      // Verificar que la lista pertenezca al usuario
      if (checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta lista de verificación' });
      }
      
      // Obtener los elementos de la lista
      const items = await storage.getChecklistItems(id);
      
      res.json({
        ...checklist,
        items
      });
    } catch (error) {
      console.error('Error al obtener lista de verificación:', error);
      res.status(500).json({ message: 'Error al obtener lista de verificación', error: String(error) });
    }
  });

  // Obtener la lista de verificación predeterminada para un tipo específico
  router.get('/checklists/default/:type', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const type = req.params.type;
      
      const checklist = await storage.getDefaultChecklist(userId, type);
      
      if (!checklist) {
        return res.status(404).json({ message: 'No hay lista de verificación predeterminada para este tipo' });
      }
      
      // Obtener los elementos de la lista
      const items = await storage.getChecklistItems(checklist.id);
      
      res.json({
        ...checklist,
        items
      });
    } catch (error) {
      console.error('Error al obtener lista de verificación predeterminada:', error);
      res.status(500).json({ message: 'Error al obtener lista de verificación predeterminada', error: String(error) });
    }
  });

  // Crear una nueva lista de verificación
  router.post('/checklists', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const checklistData = checklistSchema.parse({
        ...req.body,
        userId
      });
      
      const newChecklist = await storage.createChecklist(checklistData);
      
      // Si se proporcionaron elementos para la lista, crearlos
      if (req.body.items && Array.isArray(req.body.items)) {
        const items = [];
        for (let i = 0; i < req.body.items.length; i++) {
          const itemData = checklistItemSchema.parse({
            ...req.body.items[i],
            checklistId: newChecklist.id,
            sortOrder: i
          });
          
          const item = await storage.createChecklistItem(itemData);
          items.push(item);
        }
        
        return res.status(201).json({
          ...newChecklist,
          items
        });
      }
      
      res.status(201).json(newChecklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al crear lista de verificación:', error);
      res.status(500).json({ message: 'Error al crear lista de verificación', error: String(error) });
    }
  });

  // Actualizar una lista de verificación
  router.put('/checklists/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const checklist = await storage.getChecklist(id);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      // Verificar que la lista pertenezca al usuario
      if (checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar esta lista de verificación' });
      }
      
      const updateData = checklistUpdateSchema.parse(req.body);
      const updatedChecklist = await storage.updateChecklist(id, updateData);
      
      res.json(updatedChecklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al actualizar lista de verificación:', error);
      res.status(500).json({ message: 'Error al actualizar lista de verificación', error: String(error) });
    }
  });

  // Eliminar una lista de verificación
  router.delete('/checklists/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const checklist = await storage.getChecklist(id);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      // Verificar que la lista pertenezca al usuario
      if (checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar esta lista de verificación' });
      }
      
      const result = await storage.deleteChecklist(id);
      if (result) {
        res.status(204).end();
      } else {
        res.status(500).json({ message: 'Error al eliminar la lista de verificación' });
      }
    } catch (error) {
      console.error('Error al eliminar lista de verificación:', error);
      res.status(500).json({ message: 'Error al eliminar lista de verificación', error: String(error) });
    }
  });

  // ==========================================================================
  // 2.1 ELEMENTOS DE LISTAS DE VERIFICACIÓN
  // ==========================================================================
  
  // Obtener todos los elementos de una lista de verificación
  router.get('/checklists/:checklistId/items', requireAuth, async (req: any, res: Response) => {
    try {
      const checklistId = parseInt(req.params.checklistId);
      const checklist = await storage.getChecklist(checklistId);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      // Verificar que la lista pertenezca al usuario
      if (checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta lista de verificación' });
      }
      
      const items = await storage.getChecklistItems(checklistId);
      res.json(items);
    } catch (error) {
      console.error('Error al obtener elementos de la lista de verificación:', error);
      res.status(500).json({ message: 'Error al obtener elementos de la lista de verificación', error: String(error) });
    }
  });

  // Crear un nuevo elemento para una lista de verificación
  router.post('/checklists/:checklistId/items', requireAuth, async (req: any, res: Response) => {
    try {
      const checklistId = parseInt(req.params.checklistId);
      const checklist = await storage.getChecklist(checklistId);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      // Verificar que la lista pertenezca al usuario
      if (checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar esta lista de verificación' });
      }
      
      // Obtener el número de elementos actuales para asignar el orden
      const items = await storage.getChecklistItems(checklistId);
      const sortOrder = items.length;
      
      const itemData = checklistItemSchema.parse({
        ...req.body,
        checklistId,
        sortOrder
      });
      
      const newItem = await storage.createChecklistItem(itemData);
      res.status(201).json(newItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al crear elemento de lista de verificación:', error);
      res.status(500).json({ message: 'Error al crear elemento de lista de verificación', error: String(error) });
    }
  });

  // Actualizar un elemento de una lista de verificación
  router.put('/checklist-items/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getChecklistItem(id);
      
      if (!item) {
        return res.status(404).json({ message: 'Elemento de lista de verificación no encontrado' });
      }
      
      // Verificar que el elemento pertenezca a una lista del usuario
      const checklist = await storage.getChecklist(item.checklistId);
      if (!checklist || checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar este elemento' });
      }
      
      const updateData = checklistItemUpdateSchema.parse(req.body);
      const updatedItem = await storage.updateChecklistItem(id, updateData);
      
      res.json(updatedItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al actualizar elemento de lista de verificación:', error);
      res.status(500).json({ message: 'Error al actualizar elemento de lista de verificación', error: String(error) });
    }
  });

  // Eliminar un elemento de una lista de verificación
  router.delete('/checklist-items/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getChecklistItem(id);
      
      if (!item) {
        return res.status(404).json({ message: 'Elemento de lista de verificación no encontrado' });
      }
      
      // Verificar que el elemento pertenezca a una lista del usuario
      const checklist = await storage.getChecklist(item.checklistId);
      if (!checklist || checklist.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar este elemento' });
      }
      
      const result = await storage.deleteChecklistItem(id);
      if (result) {
        res.status(204).end();
      } else {
        res.status(500).json({ message: 'Error al eliminar el elemento de la lista de verificación' });
      }
    } catch (error) {
      console.error('Error al eliminar elemento de lista de verificación:', error);
      res.status(500).json({ message: 'Error al eliminar elemento de lista de verificación', error: String(error) });
    }
  });

  // ==========================================================================
  // 2.2 INSTANCIAS DE LISTAS DE VERIFICACIÓN
  // ==========================================================================
  
  // Obtener todas las instancias de listas de verificación del usuario
  router.get('/checklist-instances', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const tradeId = req.query.tradeId ? parseInt(req.query.tradeId as string) : undefined;
      const instances = await storage.getChecklistInstances(userId, tradeId);
      res.json(instances);
    } catch (error) {
      console.error('Error al obtener instancias de listas de verificación:', error);
      res.status(500).json({ message: 'Error al obtener instancias de listas de verificación', error: String(error) });
    }
  });

  // Obtener una instancia específica de lista de verificación
  router.get('/checklist-instances/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const instance = await storage.getChecklistInstance(id);
      
      if (!instance) {
        return res.status(404).json({ message: 'Instancia de lista de verificación no encontrada' });
      }
      
      // Verificar que la instancia pertenezca al usuario
      if (instance.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta instancia de lista de verificación' });
      }
      
      // Obtener los estados de los elementos
      const itemStates = await storage.getChecklistItemStates(id);
      
      // Obtener la lista original para más información si es necesario
      const checklist = await storage.getChecklist(instance.checklistId);
      
      res.json({
        ...instance,
        checklist,
        itemStates
      });
    } catch (error) {
      console.error('Error al obtener instancia de lista de verificación:', error);
      res.status(500).json({ message: 'Error al obtener instancia de lista de verificación', error: String(error) });
    }
  });

  // Crear una nueva instancia de lista de verificación
  router.post('/checklist-instances', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      
      // Verificar que la lista de verificación exista y pertenezca al usuario
      const checklistId = req.body.checklistId;
      const checklist = await storage.getChecklist(checklistId);
      
      if (!checklist) {
        return res.status(404).json({ message: 'Lista de verificación no encontrada' });
      }
      
      if (checklist.userId !== userId) {
        return res.status(403).json({ message: 'No tienes permiso para usar esta lista de verificación' });
      }
      
      // Si hay un tradeId, verificar que la operación exista y pertenezca al usuario
      if (req.body.tradeId) {
        const trade = await storage.getTrade(req.body.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== userId) {
          return res.status(403).json({ message: 'No tienes permiso para asociar listas de verificación a esta operación' });
        }
      }
      
      // Crear la instancia
      const instanceData = checklistInstanceSchema.parse({
        ...req.body,
        userId,
        startedAt: new Date().toISOString(),
        totalItems: 0,
        completedItems: 0
      });
      
      // Obtener los elementos de la lista para crear los estados iniciales
      const checklistItems = await storage.getChecklistItems(checklistId);
      
      // Actualizar el número total de elementos
      instanceData.totalItems = checklistItems.length;
      
      const newInstance = await storage.createChecklistInstance(instanceData);
      
      // Crear estados iniciales para cada elemento de la lista
      const itemStates = [];
      for (const item of checklistItems) {
        const itemStateData = checklistItemStateSchema.parse({
          instanceId: newInstance.id,
          itemId: item.id,
          checked: false
        });
        
        const itemState = await storage.createChecklistItemState(itemStateData);
        itemStates.push(itemState);
      }
      
      res.status(201).json({
        ...newInstance,
        itemStates
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al crear instancia de lista de verificación:', error);
      res.status(500).json({ message: 'Error al crear instancia de lista de verificación', error: String(error) });
    }
  });

  // Actualizar una instancia de lista de verificación
  router.put('/checklist-instances/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const instance = await storage.getChecklistInstance(id);
      
      if (!instance) {
        return res.status(404).json({ message: 'Instancia de lista de verificación no encontrada' });
      }
      
      // Verificar que la instancia pertenezca al usuario
      if (instance.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar esta instancia de lista de verificación' });
      }
      
      // Si está cambiando el tradeId, verificar que la operación exista y pertenezca al usuario
      if (req.body.tradeId && req.body.tradeId !== instance.tradeId) {
        const trade = await storage.getTrade(req.body.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== req.user.id) {
          return res.status(403).json({ message: 'No tienes permiso para asociar listas de verificación a esta operación' });
        }
      }
      
      const updateData = checklistInstanceUpdateSchema.parse(req.body);
      
      // Si está marcando como completada, establecer la fecha de completado
      if (updateData.status === 'completed' && !instance.completedAt) {
        updateData.completedAt = new Date().toISOString();
      }
      
      const updatedInstance = await storage.updateChecklistInstance(id, updateData);
      res.json(updatedInstance);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al actualizar instancia de lista de verificación:', error);
      res.status(500).json({ message: 'Error al actualizar instancia de lista de verificación', error: String(error) });
    }
  });

  // Eliminar una instancia de lista de verificación
  router.delete('/checklist-instances/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const instance = await storage.getChecklistInstance(id);
      
      if (!instance) {
        return res.status(404).json({ message: 'Instancia de lista de verificación no encontrada' });
      }
      
      // Verificar que la instancia pertenezca al usuario
      if (instance.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar esta instancia de lista de verificación' });
      }
      
      const result = await storage.deleteChecklistInstance(id);
      if (result) {
        res.status(204).end();
      } else {
        res.status(500).json({ message: 'Error al eliminar la instancia de lista de verificación' });
      }
    } catch (error) {
      console.error('Error al eliminar instancia de lista de verificación:', error);
      res.status(500).json({ message: 'Error al eliminar instancia de lista de verificación', error: String(error) });
    }
  });

  // Obtener todos los estados de elementos de una instancia
  router.get('/checklist-instances/:instanceId/item-states', requireAuth, async (req: any, res: Response) => {
    try {
      const instanceId = parseInt(req.params.instanceId);
      const instance = await storage.getChecklistInstance(instanceId);
      
      if (!instance) {
        return res.status(404).json({ message: 'Instancia de lista de verificación no encontrada' });
      }
      
      // Verificar que la instancia pertenezca al usuario
      if (instance.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta instancia de lista de verificación' });
      }
      
      const itemStates = await storage.getChecklistItemStates(instanceId);
      res.json(itemStates);
    } catch (error) {
      console.error('Error al obtener estados de elementos:', error);
      res.status(500).json({ message: 'Error al obtener estados de elementos', error: String(error) });
    }
  });

  // Actualizar el estado de un elemento en una instancia
  router.put('/checklist-item-states/:instanceId/:itemId', requireAuth, async (req: any, res: Response) => {
    try {
      const instanceId = parseInt(req.params.instanceId);
      const itemId = parseInt(req.params.itemId);
      
      // Verificar que la instancia exista y pertenezca al usuario
      const instance = await storage.getChecklistInstance(instanceId);
      if (!instance) {
        return res.status(404).json({ message: 'Instancia de lista de verificación no encontrada' });
      }
      
      if (instance.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar esta instancia de lista de verificación' });
      }
      
      // Verificar que el estado del elemento exista
      const itemState = await storage.getChecklistItemState(instanceId, itemId);
      if (!itemState) {
        return res.status(404).json({ message: 'Estado de elemento no encontrado' });
      }
      
      // Actualizar el estado
      const checked = req.body.checked === true;
      
      const updatedItemState = await storage.updateChecklistItemState(itemState.id, {
        checked
      });
      
      // Actualizar contador de elementos completados en la instancia
      const allItemStates = await storage.getChecklistItemStates(instanceId);
      const completedCount = allItemStates.filter(state => state.checked).length;
      
      await storage.updateChecklistInstance(instanceId, {
        completedItems: completedCount
      });
      
      res.json(updatedItemState);
    } catch (error) {
      console.error('Error al actualizar estado de elemento:', error);
      res.status(500).json({ message: 'Error al actualizar estado de elemento', error: String(error) });
    }
  });

  // ==========================================================================
  // 3. SISTEMA DE NOTAS RÁPIDAS
  // ==========================================================================
  
  // Obtener todas las notas rápidas del usuario
  router.get('/quick-notes', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const includeArchived = req.query.includeArchived === 'true';
      const notes = await storage.getQuickNotes(userId, includeArchived);
      res.json(notes);
    } catch (error) {
      console.error('Error al obtener notas rápidas:', error);
      res.status(500).json({ message: 'Error al obtener notas rápidas', error: String(error) });
    }
  });

  // Obtener una nota rápida específica
  router.get('/quick-notes/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.getQuickNote(id);
      
      if (!note) {
        return res.status(404).json({ message: 'Nota rápida no encontrada' });
      }
      
      // Verificar que la nota pertenezca al usuario
      if (note.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta nota rápida' });
      }
      
      res.json(note);
    } catch (error) {
      console.error('Error al obtener nota rápida:', error);
      res.status(500).json({ message: 'Error al obtener nota rápida', error: String(error) });
    }
  });

  // Obtener notas rápidas para una operación específica
  router.get('/trades/:tradeId/quick-notes', requireAuth, async (req: any, res: Response) => {
    try {
      const tradeId = parseInt(req.params.tradeId);
      
      // Verificar que la operación existe y pertenece al usuario
      const trade = await storage.getTrade(tradeId);
      if (!trade) {
        return res.status(404).json({ message: 'Operación no encontrada' });
      }
      
      if (trade.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para ver esta operación' });
      }
      
      const notes = await storage.getTradeQuickNotes(tradeId);
      res.json(notes);
    } catch (error) {
      console.error('Error al obtener notas rápidas de la operación:', error);
      res.status(500).json({ message: 'Error al obtener notas rápidas de la operación', error: String(error) });
    }
  });

  // Crear una nueva nota rápida
  router.post('/quick-notes', requireAuth, async (req: any, res: Response) => {
    try {
      const userId = req.user.id;
      const noteData = quickNoteSchema.parse({
        ...req.body,
        userId,
        createdAt: new Date().toISOString()
      });
      
      // Si tiene tradeId, verificar que la operación existe y pertenece al usuario
      if (noteData.tradeId) {
        const trade = await storage.getTrade(noteData.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== userId) {
          return res.status(403).json({ message: 'No tienes permiso para añadir notas a esta operación' });
        }
      }
      
      const newNote = await storage.createQuickNote(noteData);
      res.status(201).json(newNote);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al crear nota rápida:', error);
      res.status(500).json({ message: 'Error al crear nota rápida', error: String(error) });
    }
  });

  // Actualizar una nota rápida
  router.put('/quick-notes/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.getQuickNote(id);
      
      if (!note) {
        return res.status(404).json({ message: 'Nota rápida no encontrada' });
      }
      
      // Verificar que la nota pertenezca al usuario
      if (note.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para modificar esta nota rápida' });
      }
      
      // Si está cambiando el tradeId, verificar que la operación exista y pertenezca al usuario
      if (req.body.tradeId && req.body.tradeId !== note.tradeId) {
        const trade = await storage.getTrade(req.body.tradeId);
        if (!trade) {
          return res.status(404).json({ message: 'Operación no encontrada' });
        }
        
        if (trade.userId !== req.user.id) {
          return res.status(403).json({ message: 'No tienes permiso para asociar notas a esta operación' });
        }
      }
      
      const updateData = quickNoteUpdateSchema.parse(req.body);
      const updatedNote = await storage.updateQuickNote(id, updateData);
      
      res.json(updatedNote);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Datos inválidos', errors: error.errors });
      }
      console.error('Error al actualizar nota rápida:', error);
      res.status(500).json({ message: 'Error al actualizar nota rápida', error: String(error) });
    }
  });

  // Eliminar una nota rápida
  router.delete('/quick-notes/:id', requireAuth, async (req: any, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.getQuickNote(id);
      
      if (!note) {
        return res.status(404).json({ message: 'Nota rápida no encontrada' });
      }
      
      // Verificar que la nota pertenezca al usuario
      if (note.userId !== req.user.id) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar esta nota rápida' });
      }
      
      const result = await storage.deleteQuickNote(id);
      if (result) {
        res.status(204).end();
      } else {
        res.status(500).json({ message: 'Error al eliminar la nota rápida' });
      }
    } catch (error) {
      console.error('Error al eliminar nota rápida:', error);
      res.status(500).json({ message: 'Error al eliminar nota rápida', error: String(error) });
    }
  });
}