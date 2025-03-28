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
      const response = await apiRequest("GET", url);
      const data = await response.json();
      return data as QuickNote[];
    }
  });
}

export function useQuickNote(id: number) {
  return useQuery({
    queryKey: ['/api/quick-notes', id],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/quick-notes/${id}`);
      const data = await response.json();
      return data as QuickNote;
    },
    enabled: !!id
  });
}

export function useTradeQuickNotes(tradeId: number) {
  return useQuery({
    queryKey: ['/api/trades', tradeId, 'quick-notes'],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/trades/${tradeId}/quick-notes`);
      const data = await response.json();
      return data as QuickNote[];
    },
    enabled: !!tradeId
  });
}

export function useCreateQuickNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: QuickNoteFormData) => {
      const response = await apiRequest("POST", '/api/quick-notes', data);
      const result = await response.json();
      return result as QuickNote;
    },
    onSuccess: (newNote, variables) => {
      // Actualizar directamente la caché para todas las consultas de notas
      const includeArchivedValues = [true, false]; // Cubrir ambos casos
      
      includeArchivedValues.forEach(includeArchived => {
        queryClient.setQueryData<QuickNote[] | undefined>(
          ['/api/quick-notes', includeArchived],
          (oldNotes) => {
            // Si no hay notas previas, crear un nuevo array con la nueva nota
            if (!oldNotes) return [newNote];
            // Añadir la nueva nota al inicio del array para que aparezca primero
            return [newNote, ...oldNotes];
          }
        );
      });
      
      // También invalidar la caché para asegurar que todo esté sincronizado
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
      
      // Manejar notas relacionadas con operaciones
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
      const response = await apiRequest("PUT", `/api/quick-notes/${id}`, data);
      const result = await response.json();
      return result as QuickNote;
    },
    onSuccess: (updatedNote, variables) => {
      // Actualizar directamente la caché para la nota específica
      queryClient.setQueryData<QuickNote>(
        ['/api/quick-notes', variables.id],
        updatedNote
      );
      
      // Actualizar la nota en las listas de notas
      const includeArchivedValues = [true, false]; // Cubrir ambos casos
      
      includeArchivedValues.forEach(includeArchived => {
        queryClient.setQueryData<QuickNote[] | undefined>(
          ['/api/quick-notes', includeArchived],
          (oldNotes) => {
            if (!oldNotes) return oldNotes;
            return oldNotes.map(note => 
              note.id === variables.id ? updatedNote : note
            );
          }
        );
      });
      
      // También invalidar la caché para asegurar que todo esté sincronizado
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes', variables.id] });
      
      // Si la nota está asociada a una operación, actualizar también esa caché
      if (updatedNote.tradeId) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/trades', updatedNote.tradeId, 'quick-notes'] 
        });
      }
    }
  });
}

export function useDeleteQuickNote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/quick-notes/${id}`);
      return id; // Solo devolvemos el ID pues la respuesta puede ser vacía
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ['/api/quick-notes'] });
      
      // También eliminar la nota específica de la caché
      const includeArchivedValues = [true, false];
      
      includeArchivedValues.forEach(includeArchived => {
        queryClient.setQueryData<QuickNote[] | undefined>(
          ['/api/quick-notes', includeArchived],
          (oldNotes) => {
            if (!oldNotes) return oldNotes;
            return oldNotes.filter(note => note.id !== id);
          }
        );
      });
    }
  });
}