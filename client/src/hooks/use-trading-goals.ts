import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  TradingGoal, 
  InsertTradingGoal, 
  UpdateTradingGoal 
} from "@shared/schema";

export function useTradingGoals(userId: number = 1) {
  // Query to get all trading goals for a user
  const { 
    data: goals = [], 
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['/api/goals', { userId }],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/goals?userId=${userId}`);
      const data = await response.json();
      return data;
    },
  });

  // Mutation to create a new goal
  const createGoalMutation = useMutation({
    mutationFn: async (formData: InsertTradingGoal) => {
      try {
        const response = await apiRequest('POST', '/api/goals', formData);
        return response.json();
      } catch (error) {
        console.error("Error creando objetivo:", error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
    },
    onError: (error) => {
      console.error("Error en la mutación de creación de objetivo:", error);
    }
  });

  // Mutation to update an existing goal
  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateTradingGoal }) => {
      try {
        const response = await apiRequest('PUT', `/api/goals/${id}`, data);
        return response.json();
      } catch (error) {
        // Capturamos y registramos el error para mejor diagnóstico
        console.error("Error actualizando objetivo:", error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
    },
    onError: (error) => {
      console.error("Error en la mutación de actualización de objetivo:", error);
    }
  });

  // Mutation to delete a goal
  const deleteGoalMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        // Ignoramos el código 404 para no lanzar error si el objetivo ya fue eliminado
        const response = await apiRequest('DELETE', `/api/goals/${id}`, undefined, [404]);
        
        // Si el código es 404, consideramos que ya fue eliminado (no es un error real)
        if (response.status === 404) {
          // Invalidamos las consultas para actualizar la UI
          queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
          
          return { message: "El objetivo ya ha sido eliminado o no existe" };
        }
        
        return response.json();
      } catch (error) {
        // Para otros errores, los propagamos
        console.error("Error eliminando objetivo:", error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
    },
    onError: (error) => {
      console.error("Error en la mutación de eliminación de objetivo:", error);
    },
  });

  // Filter goals by status
  const filterGoalsByStatus = (status: string) => {
    return goals.filter((goal: TradingGoal) => goal.status === status);
  };

  // Get active goals
  const activeGoals = filterGoalsByStatus('active');
  
  // Get achieved goals
  const achievedGoals = filterGoalsByStatus('achieved');
  
  // Get missed goals
  const missedGoals = filterGoalsByStatus('missed');

  // Get goals that are due soon (within the next 7 days)
  const getDueSoonGoals = () => {
    const now = new Date();
    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    return activeGoals.filter((goal: TradingGoal) => {
      const endDate = new Date(goal.endDate as string);
      return endDate >= now && endDate <= sevenDaysFromNow;
    });
  };

  // Check if a goal's progress needs to be updated based on trading statistics
  const updateGoalProgress = async (
    goalId: number, 
    currentValue: number
  ) => {
    const goal = goals.find((g: TradingGoal) => g.id === goalId);
    if (!goal) return;

    await updateGoalMutation.mutateAsync({ 
      id: goalId, 
      data: { currentValue } 
    });
  };

  return {
    goals,
    activeGoals,
    achievedGoals,
    missedGoals,
    getDueSoonGoals,
    isLoading,
    error,
    refetch,
    createGoal: createGoalMutation.mutateAsync,
    updateGoal: updateGoalMutation.mutateAsync,
    deleteGoal: deleteGoalMutation.mutateAsync,
    updateGoalProgress,
    isCreating: createGoalMutation.isPending,
    isUpdating: updateGoalMutation.isPending,
    isDeleting: deleteGoalMutation.isPending,
  };
}