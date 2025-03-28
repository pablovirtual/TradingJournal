import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { CustomMetric, InsertCustomMetric, UpdateCustomMetric } from "@shared/schema";
import { toast } from "@/hooks/use-toast";

// Hook para obtener todas las métricas personalizadas
export function useCustomMetrics() {
  return useQuery({
    queryKey: ['/api/metrics'],
    retry: false,
    select: (data) => {
      // Aseguramos que la respuesta tenga la estructura esperada
      // Si la respuesta es un array, la envolvemos en un objeto con propiedad 'data'
      if (Array.isArray(data)) {
        return { data };
      }
      // Si ya tiene la estructura esperada o es otra cosa, la devolvemos tal cual
      return data;
    }
  });
}

// Hook para obtener una métrica personalizada por ID
export function useCustomMetric(id: number) {
  return useQuery({
    queryKey: ['/api/metrics', id],
    enabled: !!id,
    retry: false,
  });
}

// Hook para calcular el valor de una métrica
export function useCalculateMetric(id: number, startDate?: string, endDate?: string) {
  const queryParams = new URLSearchParams();
  
  if (startDate) queryParams.append('startDate', startDate);
  if (endDate) queryParams.append('endDate', endDate);
  
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  
  return useQuery({
    queryKey: [`/api/metrics/${id}/calculate${queryString}`],
    enabled: !!id,
    retry: false,
  });
}

// Hook para crear una nueva métrica personalizada
export function useCreateCustomMetric() {
  return useMutation({
    mutationFn: (data: InsertCustomMetric) => 
      apiRequest('/api/metrics', { method: 'POST', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/metrics'] });
      toast({
        title: "Métrica creada",
        description: "La métrica personalizada ha sido creada correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la métrica personalizada.",
        variant: "destructive",
      });
    }
  });
}

// Hook para actualizar una métrica personalizada
export function useUpdateCustomMetric(id: number) {
  return useMutation({
    mutationFn: (data: UpdateCustomMetric) => 
      apiRequest(`/api/metrics/${id}`, { method: 'PUT', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/metrics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/metrics', id] });
      toast({
        title: "Métrica actualizada",
        description: "La métrica personalizada ha sido actualizada correctamente.",
      });
    },
    onError: (error: any) => {
      let errorMessage = "No se pudo actualizar la métrica personalizada.";
      
      // Mensaje personalizado para el caso de métrica no encontrada
      if (error.message && error.message.includes("404")) {
        errorMessage = "La métrica que intentas editar ya no existe. Puede que haya sido eliminada.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  });
}

// Hook para eliminar una métrica personalizada
export function useDeleteCustomMetric() {
  return useMutation({
    mutationFn: (id: number) => 
      apiRequest(`/api/metrics/${id}`, { 
        method: 'DELETE',
        // Para la operación DELETE con código 204, no hay respuesta JSON, por lo que no hay need to .then(res => res.json())
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/metrics'] });
      toast({
        title: "Métrica eliminada",
        description: "La métrica personalizada ha sido eliminada correctamente.",
      });
    },
    onError: (error: any) => {
      let errorMessage = "No se pudo eliminar la métrica personalizada.";
      
      // Mensaje personalizado para el caso de métrica no encontrada
      if (error.message && error.message.includes("404")) {
        errorMessage = "La métrica que intentas eliminar ya no existe. Puede que haya sido eliminada previamente.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  });
}

// Hook para obtener el historial de valores de una métrica
export function useMetricValues(metricId: number, period?: string, limit?: number) {
  const queryParams = new URLSearchParams();
  
  if (period) queryParams.append('period', period);
  if (limit) queryParams.append('limit', limit.toString());
  
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  
  return useQuery({
    queryKey: [`/api/metrics/${metricId}/values${queryString}`],
    enabled: !!metricId,
    retry: false,
  });
}