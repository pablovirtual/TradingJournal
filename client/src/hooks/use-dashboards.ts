import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Dashboard, InsertDashboard, UpdateDashboard, DashboardWidget, InsertDashboardWidget, UpdateDashboardWidget } from "@shared/schema";
import { toast } from "@/hooks/use-toast";

// Hook para obtener todos los dashboards
export function useDashboards() {
  return useQuery({
    queryKey: ['/api/dashboards'],
    retry: false,
  });
}

// Hook para obtener el dashboard predeterminado
export function useDefaultDashboard() {
  return useQuery({
    queryKey: ['/api/dashboards/default'],
    retry: false,
  });
}

// Hook para obtener un dashboard por ID
export function useDashboard(id: number) {
  return useQuery({
    queryKey: ['/api/dashboards', id],
    enabled: !!id,
    retry: false,
  });
}

// Hook para crear un nuevo dashboard
export function useCreateDashboard() {
  return useMutation({
    mutationFn: (data: InsertDashboard) => 
      apiRequest('/api/dashboards', { method: 'POST', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      toast({
        title: "Dashboard creado",
        description: "El dashboard ha sido creado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el dashboard.",
        variant: "destructive",
      });
    }
  });
}

// Hook para actualizar un dashboard
export function useUpdateDashboard(id: number) {
  return useMutation({
    mutationFn: (data: UpdateDashboard) => 
      apiRequest(`/api/dashboards/${id}`, { method: 'PUT', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', id] });
      toast({
        title: "Dashboard actualizado",
        description: "El dashboard ha sido actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el dashboard.",
        variant: "destructive",
      });
    }
  });
}

// Hook para eliminar un dashboard
export function useDeleteDashboard() {
  return useMutation({
    mutationFn: (id: number) => 
      apiRequest(`/api/dashboards/${id}`, { method: 'DELETE' }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards'] });
      toast({
        title: "Dashboard eliminado",
        description: "El dashboard ha sido eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el dashboard.",
        variant: "destructive",
      });
    }
  });
}

// Hook para obtener todos los widgets de un dashboard
export function useDashboardWidgets(dashboardId: number) {
  return useQuery({
    queryKey: ['/api/dashboards', dashboardId, 'widgets'],
    enabled: !!dashboardId,
    retry: false,
  });
}

// Hook para obtener un widget por ID
export function useDashboardWidget(id: number) {
  return useQuery({
    queryKey: ['/api/widgets', id],
    enabled: !!id,
    retry: false,
  });
}

// Hook para crear un nuevo widget en un dashboard
export function useCreateDashboardWidget(dashboardId: number) {
  return useMutation({
    mutationFn: (data: InsertDashboardWidget) => 
      apiRequest(`/api/dashboards/${dashboardId}/widgets`, { method: 'POST', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', dashboardId, 'widgets'] });
      toast({
        title: "Widget creado",
        description: "El widget ha sido creado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el widget.",
        variant: "destructive",
      });
    }
  });
}

// Hook para actualizar un widget
export function useUpdateDashboardWidget(id: number, dashboardId: number) {
  return useMutation({
    mutationFn: (data: UpdateDashboardWidget) => 
      apiRequest(`/api/widgets/${id}`, { method: 'PUT', data }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', dashboardId, 'widgets'] });
      queryClient.invalidateQueries({ queryKey: ['/api/widgets', id] });
      toast({
        title: "Widget actualizado",
        description: "El widget ha sido actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el widget.",
        variant: "destructive",
      });
    }
  });
}

// Hook para eliminar un widget
export function useDeleteDashboardWidget(id: number, dashboardId: number) {
  return useMutation({
    mutationFn: () => 
      apiRequest(`/api/widgets/${id}`, { method: 'DELETE' }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboards', dashboardId, 'widgets'] });
      toast({
        title: "Widget eliminado",
        description: "El widget ha sido eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el widget.",
        variant: "destructive",
      });
    }
  });
}