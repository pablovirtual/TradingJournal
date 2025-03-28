import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Tipos para notas rápidas
export interface QuickNote {
  id: number;
  userId: number;
  content: string;
  tradeId?: number;
  tags?: string[];
  color?: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuickNoteFormData {
  content: string;
  tradeId?: number;
  tags?: string[];
  color?: string;
}

export function useQuickNotes(includeArchived: boolean = false) {
  return useQuery({
    queryKey: ['/api/quick-notes', includeArchived],
    queryFn: async () => {
      const url = `/api/quick-notes${includeArchived ? '?includeArchived=true' : ''}`;
      const response = await apiRequest.get(url);
      return response.data as QuickNote[];
    }
  });
}

export function useQuickNote(id: number) {
  return useQuery({
    queryKey: ['/api/quick-notes', id],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/quick-notes/${id}`);
      return response.data as QuickNote;
    },
    enabled: !!id
  });
}

export function useTradeQuickNotes(tradeId: number) {
  return useQuery({
    queryKey: ['/api/trades', tradeId, 'quick-notes'],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/trades/${tradeId}/quick-notes`);
      return response.data as QuickNote[];
    },
    enabled: !!tradeId
  });
}

export function useCreateQuickNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: QuickNoteFormData) => {
      const response = await apiRequest.post('/api/quick-notes', data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
      if (variables.tradeId) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/trades', variables.tradeId, 'quick-notes'] 
        });
      }
    }
  });
}

export function useUpdateQuickNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      id, 
      data 
    }: { 
      id: number, 
      data: Partial<QuickNoteFormData> & { isArchived?: boolean } 
    }) => {
      const response = await apiRequest.put(`/api/quick-notes/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes', variables.id] });
    }
  });
}

export function useDeleteQuickNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest.delete(`/api/quick-notes/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
    }
  });
}