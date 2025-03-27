import { useMutation, useQuery } from "@tanstack/react-query";
import { ImportedTrade, InsertImportedTrade } from "@shared/schema";
import { apiRequest, getQueryFn, queryClient } from "../lib/queryClient";
import { useToast } from "./use-toast";

export function useImportedTrades(brokerIntegrationId?: number) {
  const { toast } = useToast();
  
  // Obtener lista de trades importados
  const { 
    data: importedTrades = [], 
    isLoading, 
    error,
    refetch
  } = useQuery<ImportedTrade[]>({
    queryKey: ['/api/imported-trades', { brokerIntegrationId }],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!brokerIntegrationId
  });
  
  // Importar un nuevo trade
  const importTradeMutation = useMutation({
    mutationFn: async (formData: InsertImportedTrade) => {
      const res = await apiRequest("POST", "/api/imported-trades", formData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Trade importado",
        description: "El trade ha sido importado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/imported-trades'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al importar el trade",
        variant: "destructive",
      });
    },
  });
  
  // Procesar un trade importado (convertirlo en un trade del journal)
  const processTradeMutation = useMutation({
    mutationFn: async ({ id, stopLoss, takeProfit, notes }: { id: number; stopLoss?: string; takeProfit?: string; notes?: string }) => {
      const res = await apiRequest("PUT", `/api/imported-trades/${id}/process`, { stopLoss, takeProfit, notes });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Trade procesado",
        description: "El trade ha sido procesado exitosamente y añadido al journal",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/imported-trades'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trades'] });
      return data.trade;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al procesar el trade",
        variant: "destructive",
      });
    },
  });
  
  // Eliminar un trade importado
  const deleteImportedTradeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/imported-trades/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Trade eliminado",
        description: "El trade importado ha sido eliminado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/imported-trades'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Ha ocurrido un error al eliminar el trade importado",
        variant: "destructive",
      });
    },
  });
  
  // Filtrar trades importados por estado de procesamiento
  const getTradesByProcessedStatus = (processed: boolean): ImportedTrade[] => {
    return importedTrades.filter(trade => trade.processed === processed);
  };

  // Filtrar trades importados por símbolo
  const getTradesBySymbol = (symbol: string): ImportedTrade[] => {
    return importedTrades.filter(trade => trade.symbol === symbol);
  };

  return {
    importedTrades,
    isLoading,
    error,
    refetch,
    importTradeMutation,
    processTradeMutation,
    deleteImportedTradeMutation,
    getTradesByProcessedStatus,
    getTradesBySymbol
  };
}