import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, BarChart, PieChart } from "@/components/ui/chart";
import { formatCurrency, formatPercentage, getLastNDaysArray } from "@/lib/utils";
import { Trade } from "@shared/schema";
import StatsCard from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { StatsCardSkeleton, ChartSkeleton, TableSkeleton } from "@/components/ui/skeletons";

export default function Statistics() {
  // Estado para animación de refrescar
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Fetch trades and stats
  const { data: trades = [], isLoading: isLoadingTrades, refetch: refetchTrades } = useQuery<Trade[]>({
    queryKey: ["/api/trades?userId=1"],
  });
  
  interface Stats {
    winRate: number;
    profitFactor: number;
    avgRiskReward: number;
    totalProfit: number;
    totalProfitLoss: number;
    avgTradeProfit: number;
    maxDrawdown: number;
    avgWin: number;
    avgLoss: number;
    sharpeRatio: number;
    totalTrades: number;
    [key: string]: any;
  }
  
  const { data: stats = {} as Stats, isLoading: isLoadingStats, refetch: refetchStats } = useQuery<Stats>({
    queryKey: ["/api/stats/1"],
  });
  
  // Registrar los datos de estadísticas en la consola cuando cambian
  useEffect(() => {
    if (stats) {
      console.log("Stats data recibido:", stats);
    }
  }, [stats]);
  
  // Función para refrescar datos
  const refreshData = async () => {
    setIsRefreshing(true);
    await Promise.all([refetchTrades(), refetchStats()]);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Format data for charts
  const closedTrades = trades.filter((trade: Trade) => trade.status === "closed");
  
  // PnL Time Series for Daily, Weekly, Monthly
  const lastNDays = getLastNDaysArray(30);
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

  // Symbol Performance
  const symbolPerformance = Object.entries(
    closedTrades.reduce((acc: Record<string, number>, trade: Trade) => {
      const symbol = trade.symbol;
      acc[symbol] = (acc[symbol] || 0) + (trade.profitLoss ? Number(trade.profitLoss) : 0);
      return acc;
    }, {})
  ).map(([symbol, pnl]) => ({
    name: symbol,
    value: pnl
  })).sort((a, b) => Number(b.value) - Number(a.value));

  // Win/Loss by Direction
  const directionPerformance = [
    {
      name: "Long - Win",
      value: closedTrades.filter((t: Trade) => t.direction === "long" && t.isWin).length
    },
    {
      name: "Long - Loss",
      value: closedTrades.filter((t: Trade) => t.direction === "long" && t.isWin === false).length
    },
    {
      name: "Short - Win",
      value: closedTrades.filter((t: Trade) => t.direction === "short" && t.isWin).length
    },
    {
      name: "Short - Loss",
      value: closedTrades.filter((t: Trade) => t.direction === "short" && t.isWin === false).length
    }
  ];

  // R:R Distribution
  const rrRatios = closedTrades
    .filter((t: Trade) => t.riskRewardRatio)
    .map((t: Trade) => ({
      name: t.symbol,
      value: t.riskRewardRatio || 0
    }));

  // Win/Loss Pie Chart
  const winLossPie = [
    {
      name: "Operaciones Ganadoras",
      value: closedTrades.filter((t: Trade) => t.isWin).length
    },
    {
      name: "Operaciones Perdedoras",
      value: closedTrades.filter((t: Trade) => t.isWin === false).length
    }
  ];

  return (
    <div className="container mx-auto px-4 py-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Estadísticas</h2>
          <p className="text-muted-foreground">Analiza tu rendimiento y métricas de trading</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={refreshData}
            disabled={isRefreshing || isLoadingTrades || isLoadingStats}
            className="transition-all duration-300"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {isLoadingStats ? (
          // Skeleton para estadísticas
          <>
            {[1, 2, 3, 4].map((i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </>
        ) : (
          // Cards de estadísticas reales
          <>
            <StatsCard 
              title="Tasa de Victorias"
              value={`${stats.winRate || 0}%`}
              icon="chart-line"
              colorClass="text-green-500 bg-green-100"
              className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
              style={{ animationDelay: '100ms' }}
            />
            <StatsCard 
              title="Factor de Beneficio"
              value={(stats.profitFactor || 0).toString()}
              icon="dollar-sign"
              colorClass="text-blue-500 bg-blue-100"
              className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
              style={{ animationDelay: '200ms' }}
            />
            <StatsCard 
              title="Ratio R:R Promedio"
              value={(stats.avgRiskReward || 0).toString()}
              icon="balance-scale"
              colorClass="text-red-500 bg-red-100"
              className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
              style={{ animationDelay: '300ms' }}
            />
            <StatsCard 
              title="Ganancias/Pérdidas Totales"
              value={formatCurrency(stats.totalProfitLoss || 0)}
              icon="chart-pie"
              colorClass={stats.totalProfitLoss > 0 ? "text-green-500 bg-green-100" : "text-red-500 bg-red-100"}
              className="animate-in fade-in-50 duration-300 slide-in-from-bottom-3"
              style={{ animationDelay: '400ms' }}
            />
          </>
        )}
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="performance">Rendimiento</TabsTrigger>
          <TabsTrigger value="instruments">Instrumentos</TabsTrigger>
          <TabsTrigger value="metrics">Métricas</TabsTrigger>
        </TabsList>
        
        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="animate-in fade-in-50 slide-in-from-left-5 duration-300" style={{ animationDelay: '100ms' }}>
              <CardHeader>
                <CardTitle>Ganancias/Pérdidas Diarias</CardTitle>
                <CardDescription>Rendimiento de los últimos 30 días</CardDescription>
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
                    colors={["#0062cc"]}
                    showLegend={false}
                  />
                )}
              </CardContent>
            </Card>
            <Card className="animate-in fade-in-50 slide-in-from-right-5 duration-300" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle>Ratio Victorias/Derrotas</CardTitle>
                <CardDescription>Distribución de operaciones ganadoras y perdedoras</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoadingTrades ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <PieChart
                    data={winLossPie}
                    categories={["value"]}
                    colors={["#28a745", "#dc3545"]}
                    index="name"
                  />
                )}
              </CardContent>
            </Card>
          </div>
          
          <Card className="animate-in fade-in-50 slide-in-from-bottom-5 duration-300" style={{ animationDelay: '300ms' }}>
            <CardHeader>
              <CardTitle>Rendimiento por Dirección</CardTitle>
              <CardDescription>Victorias/derrotas por dirección de operación</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              {isLoadingTrades ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <BarChart
                  data={directionPerformance}
                  xField="name"
                  yField="value"
                  categories={["value"]}
                  colors={["#28a745", "#dc3545", "#28a745", "#dc3545"]}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Instruments Tab */}
        <TabsContent value="instruments" className="space-y-6">
          <Card className="animate-in fade-in-50 slide-in-from-top-5 duration-300" style={{ animationDelay: '100ms' }}>
            <CardHeader>
              <CardTitle>Rendimiento por Símbolo</CardTitle>
              <CardDescription>Ganancias/pérdidas por instrumento</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              {isLoadingTrades ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {/* Debug: Mostrar los datos en la consola */}
                  {console.log("SymbolPerformance data:", symbolPerformance)}
                  <BarChart
                    data={symbolPerformance}
                    xField="name"
                    yField="value"
                    categories={["value"]}
                    colors={["#28a745", "#dc3545"]} // Solo usamos colores verde y rojo
                    layout="vertical"
                  />
                </>
              )}
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="animate-in fade-in-50 slide-in-from-left-5 duration-300" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle>Mejores Instrumentos</CardTitle>
                <CardDescription>Top 5 generadores de beneficio</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {isLoadingTrades ? (
                    <div className="py-4 flex justify-center">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    symbolPerformance
                      .filter(item => Number(item.value) > 0)
                      .slice(0, 5)
                      .map((item, index) => (
                        <li key={index} className="flex justify-between p-2 border-b animate-in fade-in duration-300" style={{ animationDelay: `${index * 100 + 200}ms` }}>
                          <span className="font-medium">{item.name}</span>
                          <span className="text-green-600">{formatCurrency(Number(item.value))}</span>
                        </li>
                      ))
                  )}
                </ul>
              </CardContent>
            </Card>
            <Card className="animate-in fade-in-50 slide-in-from-right-5 duration-300" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle>Peores Instrumentos</CardTitle>
                <CardDescription>Top 5 generadores de pérdidas</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {isLoadingTrades ? (
                    <div className="py-4 flex justify-center">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    symbolPerformance
                      .filter(item => Number(item.value) < 0)
                      .slice(0, 5)
                      .map((item, index) => (
                        <li key={index} className="flex justify-between p-2 border-b animate-in fade-in duration-300" style={{ animationDelay: `${index * 100 + 200}ms` }}>
                          <span className="font-medium">{item.name}</span>
                          <span className="text-red-600">{formatCurrency(Number(item.value))}</span>
                        </li>
                      ))
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="animate-in fade-in-50 slide-in-from-left-5 duration-300" style={{ animationDelay: '100ms' }}>
              <CardHeader>
                <CardTitle>Ratios Riesgo/Recompensa</CardTitle>
                <CardDescription>Distribución de R:R en las operaciones</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoadingTrades ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <BarChart
                    data={rrRatios}
                    xField="name"
                    yField="value"
                    categories={["value"]}
                    colors={["#0062cc"]}
                  />
                )}
              </CardContent>
            </Card>
            <Card className="animate-in fade-in-50 slide-in-from-right-5 duration-300" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle>Métricas de Trading</CardTitle>
                <CardDescription>Indicadores clave de rendimiento</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingStats ? (
                  <div className="py-4 flex justify-center">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Tasa de Victorias</p>
                        <p className="text-lg font-semibold">
                          {stats.winRate !== undefined && stats.winRate !== null 
                            ? stats.winRate + "%" 
                            : "0%"}
                        </p>
                      </div>
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Factor de Beneficio</p>
                        <p className="text-lg font-semibold">
                          {stats.profitFactor !== undefined && stats.profitFactor !== null 
                            ? stats.profitFactor.toFixed(2) 
                            : "0.00"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Ganancia Promedio</p>
                        <p className="text-lg font-semibold text-green-600">
                          {stats.avgWin !== undefined && stats.avgWin !== null 
                            ? formatCurrency(stats.avgWin) 
                            : formatCurrency(0)}
                        </p>
                      </div>
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Pérdida Promedio</p>
                        <p className="text-lg font-semibold text-red-600">
                          {stats.avgLoss !== undefined && stats.avgLoss !== null 
                            ? formatCurrency(stats.avgLoss) 
                            : formatCurrency(0)}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Drawdown Máximo</p>
                        <p className="text-lg font-semibold text-red-600">
                          {stats.maxDrawdown !== undefined && stats.maxDrawdown !== null 
                            ? formatPercentage(stats.maxDrawdown) 
                            : formatPercentage(0)}
                        </p>
                      </div>
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Ratio de Sharpe</p>
                        <p className="text-lg font-semibold">
                          {stats.sharpeRatio !== undefined && stats.sharpeRatio !== null 
                            ? stats.sharpeRatio.toFixed(2) 
                            : "0.00"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Ratio R:R Promedio</p>
                        <p className="text-lg font-semibold text-blue-600">
                          {stats.avgRiskReward !== undefined && stats.avgRiskReward !== null 
                            ? stats.avgRiskReward.toFixed(2) 
                            : "0.00"}
                        </p>
                      </div>
                      <div className="bg-gray-100 p-3 rounded-md transition-all duration-300 hover:shadow-md">
                        <p className="text-xs text-muted-foreground">Total de Operaciones</p>
                        <p className="text-lg font-semibold">
                          {stats.totalTrades || 0}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
