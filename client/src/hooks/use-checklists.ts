import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Tipos para listas de verificación
export interface ChecklistItem {
  id: number;
  checklistId: number;
  content: string;
  description?: string;
  sortOrder: number;
  isRequired?: boolean;
}

export interface Checklist {
  id: number;
  userId: number;
  title: string;
  description?: string;
  type: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  items?: ChecklistItem[];
}

export interface ChecklistFormData {
  title: string;
  description?: string;
  type: string;
  isDefault?: boolean;
  items?: Array<{
    content: string;
    description?: string;
    isRequired?: boolean;
  }>;
}

export interface ChecklistItemFormData {
  content: string;
  description?: string;
  isRequired?: boolean;
}

// Tipos para instancias de listas de verificación
export interface ChecklistItemState {
  id: number;
  instanceId: number;
  itemId: number;
  checked: boolean;
}

export interface ChecklistInstance {
  id: number;
  userId: number;
  checklistId: number;
  totalItems: number;
  completedItems: number;
  status: string;
  tradeId?: number;
  notes?: string;
  startedAt: string;
  completedAt?: string;
  checklist?: Checklist;
  itemStates?: ChecklistItemState[];
}

export interface ChecklistInstanceFormData {
  checklistId: number;
  tradeId?: number;
  notes?: string;
}

// Hooks para listas de verificación
export function useChecklists(type?: string) {
  return useQuery({
    queryKey: ['/api/checklists', type],
    queryFn: async () => {
      const url = type ? `/api/checklists?type=${type}` : '/api/checklists';
      const response = await apiRequest.get(url);
      return response.data as Checklist[];
    }
  });
}

export function useChecklist(id: number) {
  return useQuery({
    queryKey: ['/api/checklists', id],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/checklists/${id}`);
      return response.data as Checklist;
    },
    enabled: !!id
  });
}

export function useDefaultChecklist(type: string) {
  return useQuery({
    queryKey: ['/api/checklists/default', type],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/checklists/default/${type}`);
      return response.data as Checklist;
    },
    enabled: !!type
  });
}

export function useCreateChecklist() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ChecklistFormData) => {
      const response = await apiRequest.post('/api/checklists', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

export function useUpdateChecklist() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistFormData> }) => {
      const response = await apiRequest.put(`/api/checklists/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.id] });
    }
  });
}

export function useDeleteChecklist() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest.delete(`/api/checklists/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

// Hooks para elementos de listas de verificación
export function useChecklistItems(checklistId: number) {
  return useQuery({
    queryKey: ['/api/checklists', checklistId, 'items'],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/checklists/${checklistId}/items`);
      return response.data as ChecklistItem[];
    },
    enabled: !!checklistId
  });
}

export function useCreateChecklistItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ checklistId, data }: { checklistId: number, data: ChecklistItemFormData }) => {
      const response = await apiRequest.post(`/api/checklists/${checklistId}/items`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId] });
    }
  });
}

export function useUpdateChecklistItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistItemFormData> }) => {
      const response = await apiRequest.put(`/api/checklist-items/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      const checklistId = data.checklistId;
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId] });
    }
  });
}

export function useDeleteChecklistItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, checklistId }: { id: number, checklistId: number }) => {
      const response = await apiRequest.delete(`/api/checklist-items/${id}`);
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId] });
      return response.data;
    }
  });
}

// Hooks para instancias de listas de verificación
export function useChecklistInstances(tradeId?: number) {
  return useQuery({
    queryKey: ['/api/checklist-instances', tradeId],
    queryFn: async () => {
      const url = tradeId 
        ? `/api/checklist-instances?tradeId=${tradeId}` 
        : '/api/checklist-instances';
      const response = await apiRequest.get(url);
      return response.data as ChecklistInstance[];
    }
  });
}

export function useChecklistInstance(id: number) {
  return useQuery({
    queryKey: ['/api/checklist-instances', id],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/checklist-instances/${id}`);
      return response.data as ChecklistInstance;
    },
    enabled: !!id
  });
}

export function useCreateChecklistInstance() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: ChecklistInstanceFormData) => {
      const response = await apiRequest.post('/api/checklist-instances', data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances'] });
      if (variables.tradeId) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/checklist-instances', variables.tradeId] 
        });
      }
    }
  });
}

export function useUpdateChecklistInstance() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistInstanceFormData> & { status?: string } }) => {
      const response = await apiRequest.put(`/api/checklist-instances/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances', variables.id] });
    }
  });
}

export function useDeleteChecklistInstance() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest.delete(`/api/checklist-instances/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances'] });
    }
  });
}

export function useChecklistItemStates(instanceId: number) {
  return useQuery({
    queryKey: ['/api/checklist-instances', instanceId, 'item-states'],
    queryFn: async () => {
      const response = await apiRequest.get(`/api/checklist-instances/${instanceId}/item-states`);
      return response.data as ChecklistItemState[];
    },
    enabled: !!instanceId
  });
}

export function useUpdateChecklistItemState() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      instanceId, 
      itemId, 
      checked 
    }: { 
      instanceId: number, 
      itemId: number, 
      checked: boolean 
    }) => {
      const response = await apiRequest.put(
        `/api/checklist-item-states/${instanceId}/${itemId}`, 
        { checked }
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['/api/checklist-instances', variables.instanceId, 'item-states'] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['/api/checklist-instances', variables.instanceId] 
      });
    }
  });
}