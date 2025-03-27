import { useQuery, useMutation } from '@tanstack/react-query';
import { Trade, TradeFormData, UpdateTrade } from '@shared/schema';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

export function useTrades(userId?: number) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Use el ID proporcionado o el del usuario actual
  const effectiveUserId = userId || (user?.id as number);

  // Obtener las operaciones
  const {
    data: trades,
    isLoading,
    error,
  } = useQuery<Trade[]>({
    queryKey: ['/api/trades'],
    enabled: !!user,
  });

  // Crear una nueva operación
  const createTradeMutation = useMutation({
    mutationFn: async (tradeData: TradeFormData) => {
      const formData = new FormData();
      
      // Agregar campos de texto
      Object.entries(tradeData).forEach(([key, value]) => {
        if (key === 'image') return; // Manejar imagen separadamente
        
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      // Agregar imagen si existe
      if (tradeData.image instanceof File) {
        formData.append('image', tradeData.image);
      }
      
      const response = await apiRequest('POST', '/api/trades', formData, {
        asFormData: true,
      });
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con trades y estadísticas
      queryClient.invalidateQueries({ queryKey: ['/api/trades'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trades?userId=1'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: 'Operación creada',
        description: 'La operación se ha registrado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error al crear la operación',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Actualizar una operación existente
  const updateTradeMutation = useMutation({
    mutationFn: async ({ id, tradeData }: { id: number; tradeData: TradeFormData }) => {
      const formData = new FormData();
      
      // Agregar campos de texto
      Object.entries(tradeData).forEach(([key, value]) => {
        if (key === 'image') return; // Manejar imagen separadamente
        
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      
      // Agregar imagen si existe
      if (tradeData.image instanceof File) {
        formData.append('image', tradeData.image);
      }
      
      const response = await apiRequest('PUT', `/api/trades/${id}`, formData, {
        asFormData: true,
      });
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con trades y estadísticas
      queryClient.invalidateQueries({ queryKey: ['/api/trades'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trades?userId=1'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: 'Operación actualizada',
        description: 'La operación se ha actualizado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error al actualizar la operación',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Eliminar una operación
  const deleteTradeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/trades/${id}`);
    },
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con trades y estadísticas
      queryClient.invalidateQueries({ queryKey: ['/api/trades'] });
      queryClient.invalidateQueries({ queryKey: ['/api/trades?userId=1'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: 'Operación eliminada',
        description: 'La operación se ha eliminado correctamente',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error al eliminar la operación',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    trades,
    isLoading,
    error,
    createTradeMutation,
    updateTradeMutation,
    deleteTradeMutation,
  };
}