import { Helmet } from "react-helmet";
import GoalList from "@/components/goal/goal-list";
import MainLayout from "@/components/layout/main-layout";
import { useTradingGoals } from "@/hooks/use-trading-goals";
import { useTrades } from "@/hooks/use-trades";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { TradingGoal, Trade } from "@shared/schema";

export default function TradingGoalsPage() {
  const { 
    activeGoals, 
    isLoading: isLoadingGoals, 
    updateGoalProgress 
  } = useTradingGoals();
  
  const { 
    trades,
    isLoading: isLoadingTrades 
  } = useTrades();
  
  const { toast } = useToast();

  // Update goal progress based on trade data
  useEffect(() => {
    if (isLoadingGoals || isLoadingTrades || activeGoals.length === 0) return;

    const closedTrades = trades.filter((trade: Trade) => trade.status === "closed");
    if (closedTrades.length === 0) return;

    // Process each active goal
    activeGoals.forEach((goal: TradingGoal) => {
      let newValue = 0;
      
      switch (goal.goalType) {
        case "profit": {
          // Calculate total profit from closed trades within the goal's timeframe
          newValue = closedTrades
            .filter((trade: Trade) => {
              if (!trade.closeDate) return false;
              const closeDate = new Date(trade.closeDate as string);
              const startDate = new Date(goal.startDate as string);
              const endDate = new Date(goal.endDate as string);
              return closeDate >= startDate && closeDate <= endDate;
            })
            .reduce((sum: number, trade: Trade) => sum + (trade.profitLoss || 0), 0);
          break;
        }
        
        case "profit_percentage": {
          // Get settings to calculate profit percentage based on account size
          // This is simplified - in a real app we'd need to track account size changes
          const totalProfit = closedTrades
            .filter((trade: Trade) => {
              if (!trade.closeDate) return false;
              const closeDate = new Date(trade.closeDate as string);
              const startDate = new Date(goal.startDate as string);
              const endDate = new Date(goal.endDate as string);
              return closeDate >= startDate && closeDate <= endDate;
            })
            .reduce((sum: number, trade: Trade) => sum + (trade.profitLoss || 0), 0);
          
          // Assume a fixed account size of 10000 for this example
          const accountSize = 10000;
          newValue = (totalProfit / accountSize) * 100;
          break;
        }
        
        case "win_rate": {
          // Calculate win rate from closed trades within goal's timeframe
          const relevantTrades = closedTrades.filter((trade: Trade) => {
            if (!trade.closeDate) return false;
            const closeDate = new Date(trade.closeDate as string);
            const startDate = new Date(goal.startDate as string);
            const endDate = new Date(goal.endDate as string);
            return closeDate >= startDate && closeDate <= endDate;
          });
          
          if (relevantTrades.length > 0) {
            const winningTrades = relevantTrades.filter((trade: Trade) => trade.isWin);
            newValue = (winningTrades.length / relevantTrades.length) * 100;
          }
          break;
        }
        
        case "trade_count": {
          // Count completed trades within goal's timeframe
          newValue = closedTrades.filter((trade: Trade) => {
            if (!trade.closeDate) return false;
            const closeDate = new Date(trade.closeDate as string);
            const startDate = new Date(goal.startDate as string);
            const endDate = new Date(goal.endDate as string);
            return closeDate >= startDate && closeDate <= endDate;
          }).length;
          break;
        }
      }
      
      // Only update if the value has changed
      if (Number(goal.currentValue) !== newValue) {
        updateGoalProgress(goal.id, newValue);
        
        // Check if goal has been achieved
        if (newValue >= Number(goal.targetValue) && goal.status === "active") {
          toast({
            title: "Goal Achieved! 🎉",
            description: `Congratulations! You've achieved your goal: ${goal.title}`,
          });
        }
      }
    });
  }, [isLoadingGoals, isLoadingTrades, activeGoals, trades, updateGoalProgress, toast]);

  return (
    <MainLayout>
      <Helmet>
        <title>Trading Goals | Trading Journal</title>
      </Helmet>
      <div className="container px-4 py-6 max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Trading Goals</h1>
          <p className="text-muted-foreground">
            Set, track, and achieve your trading objectives
          </p>
        </header>
        
        <GoalList />
      </div>
    </MainLayout>
  );
}