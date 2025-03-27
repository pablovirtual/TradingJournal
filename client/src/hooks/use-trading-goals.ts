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
    queryFn: () => apiRequest(`/api/goals?userId=${userId}`),
  });

  // Mutation to create a new goal
  const createGoalMutation = useMutation({
    mutationFn: async (formData: InsertTradingGoal) => {
      return apiRequest('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
    },
  });

  // Mutation to update an existing goal
  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateTradingGoal }) => {
      return apiRequest(`/api/goals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
    },
  });

  // Mutation to delete a goal
  const deleteGoalMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/goals/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      // Invalidate the goals query cache to refresh the data
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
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