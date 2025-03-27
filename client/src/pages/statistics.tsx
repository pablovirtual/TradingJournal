import { useQuery } from "@tanstack/react-query";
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

export default function Statistics() {
  // Fetch trades and stats
  const { data: trades = [], isLoading: isLoadingTrades } = useQuery({
    queryKey: ["/api/trades?userId=1"],
  });
  
  const { data: stats = {}, isLoading: isLoadingStats } = useQuery({
    queryKey: ["/api/stats/1"],
  });

  // Format data for charts
  const closedTrades = trades.filter((trade: Trade) => trade.status === "closed");
  
  // PnL Time Series for Daily, Weekly, Monthly
  const lastNDays = getLastNDaysArray(30);
  const dailyPnl = lastNDays.map(date => {
    const dayTrades = closedTrades.filter((trade: Trade) => 
      new Date(trade.closeDate as string).toISOString().split('T')[0] === date
    );
    const totalPnl = dayTrades.reduce((sum: number, trade: Trade) => sum + (trade.profitLoss || 0), 0);
    return {
      name: date.split('-').slice(1).join('/'), // Format as MM/DD
      value: totalPnl
    };
  });

  // Symbol Performance
  const symbolPerformance = Object.entries(
    closedTrades.reduce((acc: Record<string, number>, trade: Trade) => {
      const symbol = trade.symbol;
      acc[symbol] = (acc[symbol] || 0) + (trade.profitLoss || 0);
      return acc;
    }, {})
  ).map(([symbol, pnl]) => ({
    name: symbol,
    value: pnl
  })).sort((a, b) => b.value - a.value);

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
      name: "Winning Trades",
      value: closedTrades.filter((t: Trade) => t.isWin).length
    },
    {
      name: "Losing Trades",
      value: closedTrades.filter((t: Trade) => t.isWin === false).length
    }
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Statistics</h2>
          <p className="text-muted-foreground">Analyze your trading performance and metrics</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard 
          title="Win Rate"
          value={`${stats.winRate || 0}%`}
          icon="chart-line"
          colorClass="text-green-500 bg-green-100"
        />
        <StatsCard 
          title="Profit Factor"
          value={(stats.profitFactor || 0).toString()}
          icon="dollar-sign"
          colorClass="text-blue-500 bg-blue-100"
        />
        <StatsCard 
          title="Avg. R:R Ratio"
          value={(stats.avgRiskReward || 0).toString()}
          icon="balance-scale"
          colorClass="text-red-500 bg-red-100"
        />
        <StatsCard 
          title="Total P/L"
          value={formatCurrency(stats.totalProfitLoss || 0)}
          icon="chart-pie"
          colorClass={stats.totalProfitLoss > 0 ? "text-green-500 bg-green-100" : "text-red-500 bg-red-100"}
        />
      </div>

      {/* Charts Tabs */}
      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="instruments">Instruments</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
        </TabsList>
        
        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Daily Profit/Loss</CardTitle>
                <CardDescription>Last 30 days performance</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoadingTrades ? (
                  <div className="flex items-center justify-center h-full">Loading chart data...</div>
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
            <Card>
              <CardHeader>
                <CardTitle>Win/Loss Ratio</CardTitle>
                <CardDescription>Distribution of winning and losing trades</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoadingTrades ? (
                  <div className="flex items-center justify-center h-full">Loading chart data...</div>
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
          
          <Card>
            <CardHeader>
              <CardTitle>Direction Performance</CardTitle>
              <CardDescription>Win/loss count by trade direction</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              {isLoadingTrades ? (
                <div className="flex items-center justify-center h-full">Loading chart data...</div>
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
          <Card>
            <CardHeader>
              <CardTitle>Symbol Performance</CardTitle>
              <CardDescription>Profit/loss by instrument</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              {isLoadingTrades ? (
                <div className="flex items-center justify-center h-full">Loading chart data...</div>
              ) : (
                <BarChart
                  data={symbolPerformance}
                  xField="name"
                  yField="value"
                  categories={["value"]}
                  colors={symbolPerformance.map(item => item.value >= 0 ? "#28a745" : "#dc3545")}
                  layout="vertical"
                />
              )}
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Best Performing Instruments</CardTitle>
                <CardDescription>Top 5 profit generators</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {isLoadingTrades ? (
                    <div>Loading data...</div>
                  ) : (
                    symbolPerformance
                      .filter(item => item.value > 0)
                      .slice(0, 5)
                      .map((item, index) => (
                        <li key={index} className="flex justify-between p-2 border-b">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-green-600">{formatCurrency(item.value)}</span>
                        </li>
                      ))
                  )}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Worst Performing Instruments</CardTitle>
                <CardDescription>Top 5 loss makers</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {isLoadingTrades ? (
                    <div>Loading data...</div>
                  ) : (
                    symbolPerformance
                      .filter(item => item.value < 0)
                      .slice(0, 5)
                      .map((item, index) => (
                        <li key={index} className="flex justify-between p-2 border-b">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-red-600">{formatCurrency(item.value)}</span>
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
            <Card>
              <CardHeader>
                <CardTitle>Risk/Reward Ratios</CardTitle>
                <CardDescription>Distribution of R:R across trades</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoadingTrades ? (
                  <div className="flex items-center justify-center h-full">Loading chart data...</div>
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
            <Card>
              <CardHeader>
                <CardTitle>Trading Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Win Rate</p>
                      <p className="text-lg font-semibold">{stats.winRate ? stats.winRate + "%" : "-"}</p>
                    </div>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Profit Factor</p>
                      <p className="text-lg font-semibold">{stats.profitFactor || "-"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Avg. Win</p>
                      <p className="text-lg font-semibold text-green-600">
                        {stats.avgWin ? formatCurrency(stats.avgWin) : "-"}
                      </p>
                    </div>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Avg. Loss</p>
                      <p className="text-lg font-semibold text-red-600">
                        {stats.avgLoss ? formatCurrency(stats.avgLoss) : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Max Drawdown</p>
                      <p className="text-lg font-semibold text-red-600">
                        {stats.maxDrawdown ? formatPercentage(stats.maxDrawdown) : "-"}
                      </p>
                    </div>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Sharpe Ratio</p>
                      <p className="text-lg font-semibold">
                        {stats.sharpeRatio || "-"}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Avg. R:R Ratio</p>
                      <p className="text-lg font-semibold text-blue-600">
                        {stats.avgRiskReward || "-"}
                      </p>
                    </div>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-muted-foreground">Total Trades</p>
                      <p className="text-lg font-semibold">
                        {stats.totalTrades || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
