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
      const response = await apiRequest.get(url);
      return response.data as Reminder[];
    }
  });
}

export function useReminder(id: number) {
  return useQuery({
    queryKey: ['/api/reminders', id],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/reminders/${id}`);
      return response.data as Reminder;
    },
    enabled: !!id
  });
}

export function useTradeReminders(tradeId: number) {
  return useQuery({
    queryKey: ['/api/trades', tradeId, 'reminders'],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/trades/${tradeId}/reminders`);
      return response.data as Reminder[];
    },
    enabled: !!tradeId
  });
}

export function useDueReminders() {
  return useQuery({
    queryKey: ['/api/reminders/due'],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/reminders/due`);
      return response.data as Reminder[];
    }
  });
}

export function useCreateReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ReminderFormData) => {
      const response = await apiRequest.post('/api/reminders', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
    }
  });
}

export function useUpdateReminder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ReminderFormData> }) => {
      const response = await apiRequest.put(`/api/reminders/${id}`, data);
      return response.data;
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
      const response = await apiRequest.delete(`/api/reminders/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
    }
  });
}