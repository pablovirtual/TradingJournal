import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Tipos para recordatorios
export interface Reminder {
  id: number;
  userId: number;
  title: string;
  description?: string;
  scheduledDate: string;
  status: string;
  priority?: string;
  tradeId?: number;
  completedDate?: string;
  recurringType?: string;
  recurringConfig?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderFormData {
  title: string;
  description?: string;
  scheduledDate: string;
  status?: string;
  priority?: string;
  tradeId?: number;
  completedDate?: string;
  recurringType?: string;
  recurringConfig?: Record<string, any>;
}

export function useReminders(status?: string) {
  return useQuery({
    queryKey: ['/api/reminders', status],
    queryFn: async () => {
      const url = status ? `/api/reminders?status=${status}` : '/api/reminders';
      const response = await apiRequest(url);
      const data = await response.json();
      return Array.isArray(data) ? { data } : data;
    }
  });
}

export function useReminder(id: number) {
  return useQuery({
    queryKey: ['/api/reminders', id],
    queryFn: async () => {
      const response = await apiRequest(`/api/reminders/${id}`);
      const data = await response.json();
      return data && typeof data === 'object' && !('data' in data) ? { data } : data;
    },
    enabled: !!id
  });
}

export function useTradeReminders(tradeId: number) {
  return useQuery({
    queryKey: ['/api/trades', tradeId, 'reminders'],
    queryFn: async () => {
      const response = await apiRequest(`/api/trades/${tradeId}/reminders`);
      const data = await response.json();
      return Array.isArray(data) ? { data } : data;
    },
    enabled: !!tradeId
  });
}

export function useDueReminders() {
  return useQuery({
    queryKey: ['/api/reminders/due'],
    queryFn: async () => {
      const response = await apiRequest(`/api/reminders/due`);
      const data = await response.json();
      return Array.isArray(data) ? { data } : data;
    }
  });
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ReminderFormData) => {
      // Asegurar que scheduledDate es una cadena ISO, no un objeto Date
      const formattedData = {
        ...data,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate).toISOString() : undefined
      };
      
      console.log('Enviando datos de recordatorio:', formattedData);
      
      const response = await apiRequest('/api/reminders', { 
        method: 'POST', 
        data: formattedData 
      });
      const responseData = await response.json();
      return responseData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
    },
    onError: (error: any) => {
      console.error('Error al crear recordatorio:', error);
    }
  });
}

export function useUpdateReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ReminderFormData> }) => {
      // Asegurar que scheduledDate es una cadena ISO, no un objeto Date
      const formattedData = {
        ...data,
        scheduledDate: data.scheduledDate ? new Date(data.scheduledDate).toISOString() : undefined,
        completedDate: data.completedDate ? new Date(data.completedDate).toISOString() : undefined
      };
      
      console.log('Actualizando recordatorio:', id, formattedData);
      
      const response = await apiRequest(`/api/reminders/${id}`, { 
        method: 'PUT', 
        data: formattedData 
      });
      const responseData = await response.json();
      return responseData;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reminders', variables.id] });
    }
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(`/api/reminders/${id}`, { 
        method: 'DELETE',
        ignoreStatusCodes: [204]
      });
      
      // Si la respuesta es 204 No Content, no hay nada que parsear
      if (response.status === 204) {
        return { success: true };
      }
      
      // Si hay contenido, intenta parsearlo
      try {
        const data = await response.json();
        return data;
      } catch (e) {
        return { success: true };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
    }
  });
}