import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { BrokerIntegration, ImportedTrade } from "@shared/schema";

type SyncResponse = {
  success: boolean;
  message: string;
  importedTrades: ImportedTrade[];
};

export function useBrokerSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const syncMutation = useMutation({
    mutationFn: async (integrationId: number) => {
      setIsSyncing(true);
      try {
        const response = await fetch(`/api/broker-integrations/${integrationId}/sync`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
        });
        
        if (!response.ok) {
          throw new Error(`Error de sincronización: ${response.status}`);
        }
        
        return await response.json() as SyncResponse;
      } finally {
        setIsSyncing(false);
      }
    },
    onSuccess: (data) => {
      // Invalidar consultas relacionadas para actualizarlas
      queryClient.invalidateQueries({ queryKey: ["/api/imported-trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/broker-integrations"] });

      // Mostrar un mensaje de éxito
      toast({
        title: "Sincronización exitosa",
        description: data.message,
        variant: "default",
      });
    },
    onError: (error: any) => {
      console.error("Error de sincronización:", error);
      
      // Mostrar un mensaje de error
      toast({
        title: "Error de sincronización",
        description: error.message || "No se pudieron sincronizar las operaciones",
        variant: "destructive",
      });
    },
  });

  const syncTradesWithBroker = async (integration: BrokerIntegration) => {
    if (!integration.isActive) {
      toast({
        title: "Integración desactivada",
        description: "Activa la integración para sincronizar operaciones",
        variant: "destructive",
      });
      return;
    }

    return syncMutation.mutate(integration.id);
  };

  return {
    syncTradesWithBroker,
    isSyncing,
    syncMutation,
  };
}