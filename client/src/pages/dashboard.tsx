import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, BarChart } from "@/components/ui/chart";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, RefreshCw } from "lucide-react";
import { formatCurrency, getLastNDaysArray } from "@/lib/utils";
import { Trade } from "@shared/schema";
import StatsCard from "@/components/dashboard/stats-card";
import TradeEntryForm from "@/components/trade/trade-entry-form";
import RecentTrades from "@/components/dashboard/recent-trades";
import RiskCalculator from "@/components/trade/risk-calculator";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCardSkeleton, ChartSkeleton, TableSkeleton } from "@/components/ui/skeletons";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [showNewTradeForm, setShowNewTradeForm] = useState(false);
  const [showTradeDetailsModal, setShowTradeDetailsModal] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  // Fetch trades and stats
  const { data: trades = [], isLoading: isLoadingTrades } = useQuery<Trade[]>({
    queryKey: ["/api/trades?userId=1"],
  });
  
  interface Stats {
    winRate: number;
    profitFactor: number;
    avgRiskReward: number;
    totalProfit: number;
    avgTradeProfit: number;
    maxDrawdown: number;
    avgDailyProfit: number;
    [key: string]: any;
  }
  
  const { data: stats = {} as Stats, isLoading: isLoadingStats } = useQuery<Stats>({
    queryKey: ["/api/stats/1"],
  });

  const openTradeDetails = (trade: Trade) => {
    setSelectedTrade(trade);
    setShowTradeDetailsModal(true);
  };

  const closeTradeDetails = () => {
    setShowTradeDetailsModal(false);
    setSelectedTrade(null);
  };

  // Format data for charts
  const closedTrades = trades.filter((trade: Trade) => trade.status === "closed");
  
  // Daily PnL
  const lastNDays = getLastNDaysArray(7);
  const dailyPnl = lastNDays.map(date => {
    const dayTrades = closedTrades.filter((trade: Trade) => {
      // Si closeDate es una Date, conviértela a string ISO
      const closeDateStr = trade.closeDate 
        ? (trade.closeDate instanceof Date 
            ? trade.closeDate.toISOString().split('T')[0] 
            : new Date(trade.closeDate as string).toISOString().split('T')[0])
        : '';
      return closeDateStr === date;
    });
    
    const totalPnl = dayTrades.reduce((sum: number, trade: Trade) => {
      return sum + (trade.profitLoss ? Number(trade.profitLoss) : 0);
    }, 0);
    
    return {
      name: date.split('-').slice(1).join('/'), // Format as MM/DD
      value: totalPnl
    };
  });

  // Calcular Loss Rate
  const lossRate = stats.winRate ? (100 - stats.winRate) : 0;

  // Performance metrics
  const performanceMetrics = [
    {
      title: "Win Rate",
      value: stats.winRate ? `${stats.winRate}%` : "0%",
      icon: "chart-line",
      colorClass: "text-green-500 bg-green-100"
    },
    {
      title: "Loss Rate",
      value: `${lossRate.toFixed(2)}%`,
      icon: "chart-pie",
      colorClass: "text-red-500 bg-red-100"
    },
    {
      title: "Total Trades",
      value: `${trades.length}`,
      icon: "exchange-alt",
      colorClass: "text-blue-500 bg-blue-100"
    },
    {
      title: "Winning Trades",
      value: `${closedTrades.filter((trade: Trade) => trade.isWin).length}`,
      icon: "chart-line",
      colorClass: "text-green-500 bg-green-100"
    },
    {
      title: "Losing Trades",
      value: `${closedTrades.filter((trade: Trade) => trade.isWin === false).length}`,
      icon: "chart-line",
      colorClass: "text-red-500 bg-red-100"
    }
  ];
  
  // Consola para depuración
  console.log("Performance Metrics:", performanceMetrics);

  // Controlador para refrescar datos
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { refetch: refetchTrades } = useQuery({ queryKey: ["/api/trades?userId=1"] });
  const { refetch: refetchStats } = useQuery({ queryKey: ["/api/stats/1"] });
  
  const refreshData = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchTrades(), refetchStats()]);
    setTimeout(() => setIsRefreshing(false), 600); // Asegurar animación mínima
  };

  // Configuración de animaciones
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        duration: 0.3,
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { duration: 0.3 }
    }
  };

  return (
    <motion.div 
      className="container mx-auto px-4 py-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div 
        className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6"
        variants={itemVariants}
      >
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-muted-foreground">Overview of your trading performance</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <Button 
            variant="outline" 
            size="icon"
            onClick={refreshData}
            disabled={isRefreshing || isLoadingTrades || isLoadingStats}
            className="transition-all duration-300"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={() => setShowNewTradeForm(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Trade
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        {isLoadingStats ? (
          // Skeleton para estadísticas
          <>
            {[1, 2, 3, 4, 5].map((i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </>
        ) : (
          // Cards de estadísticas reales
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              {/* Win Rate Card */}
              <StatsCard
                title="Win Rate"
                value={stats.winRate ? `${stats.winRate}%` : "0%"}
                icon="chart-line"
                colorClass="text-green-500 bg-green-100"
                className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
                style={{ animationDelay: '0ms' }}
              />
              
              {/* Loss Rate Card */}
              <StatsCard
                title="Loss Rate"
                value={`${lossRate.toFixed(2)}%`}
                icon="chart-pie"
                colorClass="text-red-500 bg-red-100"
                className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
                style={{ animationDelay: '100ms' }}
              />
            </div>
              
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Total Trades Card */}
              <StatsCard
                title="Total Trades"
                value={`${trades.length}`}
                icon="exchange-alt"
                colorClass="text-blue-500 bg-blue-100"
                className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
                style={{ animationDelay: '200ms' }}
              />
              
              {/* Winning Trades Card */}
              <StatsCard
                title="Winning Trades"
                value={`${closedTrades.filter((trade: Trade) => trade.isWin).length}`}
                icon="chart-line"
                colorClass="text-green-500 bg-green-100"
                className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
                style={{ animationDelay: '300ms' }}
              />
              
              {/* Losing Trades Card */}
              <StatsCard
                title="Losing Trades"
                value={`${closedTrades.filter((trade: Trade) => trade.isWin === false).length}`}
                icon="chart-line"
                colorClass="text-red-500 bg-red-100"
                className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
                style={{ animationDelay: '400ms' }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Daily PnL Chart */}
        <Card className="col-span-1 animate-in fade-in-50 slide-in-from-left-3 duration-300" style={{ animationDelay: '200ms' }}>
          <CardHeader>
            <CardTitle>Profit/Loss Trend</CardTitle>
            <CardDescription>Daily P/L for the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {isLoadingTrades ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <LineChart
                data={dailyPnl}
                xField="name"
                yField="value"
                categories={["value"]}
                colors={["#3b82f6"]}
                showLegend={false}
              />
            )}
          </CardContent>
        </Card>

        {/* Quick Risk Calculator */}
        <Card className="col-span-1 animate-in fade-in-50 slide-in-from-right-3 duration-300" style={{ animationDelay: '300ms' }}>
          <CardHeader>
            <CardTitle>Quick Risk Calculator</CardTitle>
            <CardDescription>Calculate position size and risk</CardDescription>
          </CardHeader>
          <CardContent>
            <RiskCalculator />
          </CardContent>
        </Card>
      </div>

      {/* Recent Trades */}
      <div className="animate-in fade-in-50 slide-in-from-bottom-5 duration-300" style={{ animationDelay: '400ms' }}>
        {isLoadingTrades ? (
          <Card>
            <CardHeader>
              <CardTitle>Recent Trades</CardTitle>
              <CardDescription>Your 5 most recent trades</CardDescription>
            </CardHeader>
            <CardContent>
              <TableSkeleton rows={5} />
            </CardContent>
          </Card>
        ) : (
          <RecentTrades 
            trades={trades} 
            limit={5} 
            showViewAll={true} 
            onViewTrade={openTradeDetails} 
          />
        )}
      </div>

      {/* New Trade Form Dialog */}
      <Dialog open={showNewTradeForm} onOpenChange={(open) => setShowNewTradeForm(open)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Trade</DialogTitle>
          </DialogHeader>
          <TradeEntryForm onComplete={() => setShowNewTradeForm(false)} />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}