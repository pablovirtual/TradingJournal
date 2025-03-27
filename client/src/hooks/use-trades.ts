import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Trade, TradeFormData, UpdateTrade } from "@shared/schema";

export function useTrades(userId: number = 1) {
  const { toast } = useToast();

  // Fetch all trades
  const { data: trades = [], isLoading, error, refetch } = useQuery<Trade[]>({
    queryKey: [`/api/trades?userId=${userId}`],
  });

  // Create trade mutation
  const createTrade = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/trades", undefined, {
        headers: {},
        body: formData
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/trades?userId=${userId}`] });
      toast({
        title: "Trade created",
        description: "Your trade has been saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to create trade: ${error}`,
        variant: "destructive",
      });
    },
  });

  // Update trade mutation
  const updateTrade = useMutation({
    mutationFn: async ({ id, data, formData }: { id: number; data?: UpdateTrade; formData?: FormData }) => {
      if (formData) {
        const response = await apiRequest("PUT", `/api/trades/${id}`, undefined, {
          headers: {},
          body: formData
        });
        return response.json();
      } else if (data) {
        return apiRequest("PUT", `/api/trades/${id}`, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/trades?userId=${userId}`] });
      toast({
        title: "Trade updated",
        description: "Trade has been updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update trade: ${error}`,
        variant: "destructive",
      });
    },
  });

  // Delete trade mutation
  const deleteTrade = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/trades/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/trades?userId=${userId}`] });
      toast({
        title: "Trade deleted",
        description: "The trade has been successfully deleted",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete trade: ${error}`,
        variant: "destructive",
      });
    },
  });

  // Get a specific trade by ID
  const getTrade = async (id: number): Promise<Trade | undefined> => {
    try {
      const response = await apiRequest("GET", `/api/trades/${id}`);
      return await response.json();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to fetch trade: ${error}`,
        variant: "destructive",
      });
      return undefined;
    }
  };

  // Filter trades by various criteria
  const filterTrades = (
    filterOptions: {
      symbol?: string;
      direction?: 'long' | 'short' | string;
      status?: 'open' | 'closed' | 'cancelled' | string;
      searchQuery?: string;
      dateStart?: Date;
      dateEnd?: Date;
    }
  ): Trade[] => {
    if (!trades) return [];

    return trades.filter((trade: Trade) => {
      // Filter by symbol
      if (filterOptions.symbol && filterOptions.symbol !== 'all' && trade.symbol !== filterOptions.symbol) {
        return false;
      }
      
      // Filter by direction
      if (filterOptions.direction && filterOptions.direction !== 'all' && trade.direction !== filterOptions.direction) {
        return false;
      }
      
      // Filter by status
      if (filterOptions.status && filterOptions.status !== 'all' && trade.status !== filterOptions.status) {
        return false;
      }
      
      // Filter by search query (match against symbol or notes)
      if (filterOptions.searchQuery) {
        const query = filterOptions.searchQuery.toLowerCase();
        const matchesSymbol = trade.symbol.toLowerCase().includes(query);
        const matchesNotes = trade.notes ? trade.notes.toLowerCase().includes(query) : false;
        if (!matchesSymbol && !matchesNotes) {
          return false;
        }
      }
      
      // Filter by date range
      if (filterOptions.dateStart && new Date(trade.tradeDate) < filterOptions.dateStart) {
        return false;
      }
      
      if (filterOptions.dateEnd) {
        // Add 1 day to include the end date in the range
        const endDate = new Date(filterOptions.dateEnd);
        endDate.setDate(endDate.getDate() + 1);
        if (new Date(trade.tradeDate) > endDate) {
          return false;
        }
      }
      
      return true;
    });
  };

  return {
    trades,
    isLoading,
    error,
    refetch,
    createTrade,
    updateTrade,
    deleteTrade,
    getTrade,
    filterTrades,
  };
}
