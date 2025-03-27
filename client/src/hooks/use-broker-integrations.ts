import { useMutation, useQuery } from "@tanstack/react-query";
import { BrokerIntegration, BrokerIntegrationFormData, UpdateBrokerIntegration } from "@shared/schema";
import { apiRequest, getQueryFn, queryClient } from "../lib/queryClient";
import { useToast } from "./use-toast";

export function useBrokerIntegrations() {
  const { toast } = useToast();
  
  // Obtener lista de integraciones
  const { 
    data: integrations = [], 
    isLoading, 
    error 
  } = useQuery<BrokerIntegration[]>({
    queryKey: ['/api/broker-integrations'],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  
  // Crear una nueva integración
  const createMutation = useMutation({
    mutationFn: async (formData: BrokerIntegrationFormData) => {
      const res = await apiRequest("POST", "/api/broker-integrations", formData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Integración creada",
        description: "La integración ha sido creada exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/broker-integrations'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al crear la integración",
        variant: "destructive",
      });
    },
  });
  
  // Actualizar una integración existente
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateBrokerIntegration }) => {
      const res = await apiRequest("PUT", `/api/broker-integrations/${id}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Integración actualizada",
        description: "La integración ha sido actualizada exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/broker-integrations'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al actualizar la integración",
        variant: "destructive",
      });
    },
  });
  
  // Eliminar una integración
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/broker-integrations/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Integración eliminada",
        description: "La integración ha sido eliminada exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/broker-integrations'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al eliminar la integración",
        variant: "destructive",
      });
    },
  });
  
  // Obtener una integración específica por broker
  const getIntegrationByBroker = (brokerName: string): BrokerIntegration | undefined => {
    return integrations.find(integration => integration.brokerName === brokerName);
  };

  return {
    integrations,
    isLoading,
    error,
    createMutation,
    updateMutation,
    deleteMutation,
    getIntegrationByBroker
  };
}