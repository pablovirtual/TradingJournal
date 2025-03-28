import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, api } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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
  checklistType: string;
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
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklists', type],
    queryFn: async () => {
      try {
        const url = type ? `/api/checklists?type=${type}` : '/api/checklists';
        const response = await api.get(url);
        return await response.json() as Checklist[];
      } catch (error) {
        console.error("Error al obtener listas de verificación:", error);
        toast({
          title: "Error",
          description: `No se pudieron cargar las listas de verificación: ${error}`,
          variant: "destructive",
        });
        return [];
      }
    }
  });
}

export function useChecklist(id: number) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklists', id],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/checklists/${id}`);
        return await response.json() as Checklist;
      } catch (error) {
        console.error(`Error al obtener lista de verificación ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo cargar la lista de verificación: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: !!id
  });
}

export function useDefaultChecklist(type: string) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklists/default', type],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/checklists/default/${type}`);
        return await response.json() as Checklist;
      } catch (error) {
        console.error(`Error al obtener lista predeterminada de tipo ${type}:`, error);
        toast({
          title: "Error",
          description: `No se pudo cargar la lista predeterminada: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: !!type
  });
}

export function useCreateChecklist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: ChecklistFormData) => {
      try {
        console.log("[use-checklists] Creando nueva lista:", data);
        const response = await api.post('/api/checklists', data);
        return await response.json();
      } catch (error) {
        console.error("Error al crear lista de verificación:", error);
        toast({
          title: "Error",
          description: `No se pudo crear la lista de verificación: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: () => {
      console.log("[use-checklists] Lista creada con éxito, invalidando consultas");
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

export function useUpdateChecklist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistFormData> }) => {
      try {
        const response = await api.put(`/api/checklists/${id}`, data);
        return await response.json();
      } catch (error) {
        console.error(`Error al actualizar lista ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo actualizar la lista: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.id] });
    }
  });
}

export function useDeleteChecklist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: number) => {
      try {
        const response = await api.delete(`/api/checklists/${id}`);
        return response;
      } catch (error) {
        console.error(`Error al eliminar lista ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo eliminar la lista: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

// Hooks para elementos de listas de verificación
export function useChecklistItems(checklistId: number) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklists', checklistId, 'items'],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/checklists/${checklistId}/items`);
        return await response.json() as ChecklistItem[];
      } catch (error) {
        console.error(`Error al obtener elementos de lista ${checklistId}:`, error);
        toast({
          title: "Error",
          description: `No se pudieron cargar los elementos: ${error}`,
          variant: "destructive",
        });
        return [];
      }
    },
    enabled: !!checklistId
  });
}

export function useCreateChecklistItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ checklistId, data }: { checklistId: number, data: ChecklistItemFormData }) => {
      try {
        const response = await api.post(`/api/checklists/${checklistId}/items`, data);
        return await response.json();
      } catch (error) {
        console.error(`Error al crear elemento en lista ${checklistId}:`, error);
        toast({
          title: "Error",
          description: `No se pudo crear el elemento: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      // Invalidar consultas relacionadas con el checklist y sus items
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId] });
      // Invalidar la consulta principal de listas de verificación para actualizar la lista en la UI
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

export function useUpdateChecklistItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistItemFormData> }) => {
      try {
        const response = await api.put(`/api/checklist-items/${id}`, data);
        return await response.json();
      } catch (error) {
        console.error(`Error al actualizar elemento ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo actualizar el elemento: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: (data) => {
      const checklistId = data.checklistId;
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', checklistId] });
      // Invalidar la consulta principal de listas de verificación
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

export function useDeleteChecklistItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, checklistId }: { id: number, checklistId: number }) => {
      try {
        const response = await api.delete(`/api/checklist-items/${id}`);
        return response;
      } catch (error) {
        console.error(`Error al eliminar elemento ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo eliminar el elemento: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      // Invalidar todas las consultas relacionadas con esta lista y sus elementos
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId, 'items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklists', variables.checklistId] });
      // Invalidar la consulta principal para actualizar la interfaz
      queryClient.invalidateQueries({ queryKey: ['/api/checklists'] });
    }
  });
}

// Hooks para instancias de listas de verificación
export function useChecklistInstances(tradeId?: number) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklist-instances', tradeId],
    queryFn: async () => {
      try {
        const url = tradeId 
          ? `/api/checklist-instances?tradeId=${tradeId}` 
          : '/api/checklist-instances';
        const response = await api.get(url);
        return await response.json() as ChecklistInstance[];
      } catch (error) {
        console.error("Error al obtener instancias de listas:", error);
        toast({
          title: "Error",
          description: `No se pudieron cargar las instancias: ${error}`,
          variant: "destructive",
        });
        return [];
      }
    }
  });
}

export function useChecklistInstance(id: number) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklist-instances', id],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/checklist-instances/${id}`);
        return await response.json() as ChecklistInstance;
      } catch (error) {
        console.error(`Error al obtener instancia ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo cargar la instancia: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    enabled: !!id
  });
}

export function useCreateChecklistInstance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: ChecklistInstanceFormData) => {
      try {
        const response = await api.post('/api/checklist-instances', data);
        return await response.json();
      } catch (error) {
        console.error("Error al crear instancia de lista:", error);
        toast({
          title: "Error",
          description: `No se pudo crear la instancia: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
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
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<ChecklistInstanceFormData> & { status?: string } }) => {
      try {
        const response = await api.put(`/api/checklist-instances/${id}`, data);
        return await response.json();
      } catch (error) {
        console.error(`Error al actualizar instancia ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo actualizar la instancia: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances'] });
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances', variables.id] });
    }
  });
}

export function useDeleteChecklistInstance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: number) => {
      try {
        const response = await api.delete(`/api/checklist-instances/${id}`);
        return response;
      } catch (error) {
        console.error(`Error al eliminar instancia ${id}:`, error);
        toast({
          title: "Error",
          description: `No se pudo eliminar la instancia: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist-instances'] });
    }
  });
}

export function useChecklistItemStates(instanceId: number) {
  const { toast } = useToast();
  
  return useQuery({
    queryKey: ['/api/checklist-instances', instanceId, 'item-states'],
    queryFn: async () => {
      try {
        const response = await api.get(`/api/checklist-instances/${instanceId}/item-states`);
        return await response.json() as ChecklistItemState[];
      } catch (error) {
        console.error(`Error al obtener estados de elementos para instancia ${instanceId}:`, error);
        toast({
          title: "Error",
          description: `No se pudieron cargar los estados: ${error}`,
          variant: "destructive",
        });
        return [];
      }
    },
    enabled: !!instanceId
  });
}

export function useUpdateChecklistItemState() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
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
      try {
        const response = await api.put(
          `/api/checklist-item-states/${instanceId}/${itemId}`, 
          { checked }
        );
        return await response.json();
      } catch (error) {
        console.error(`Error al actualizar estado del elemento en instancia ${instanceId}:`, error);
        toast({
          title: "Error",
          description: `No se pudo actualizar el estado: ${error}`,
          variant: "destructive",
        });
        throw error;
      }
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