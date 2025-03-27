import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trade } from "@shared/schema";
import { PieChart, BarChart, LineChart } from "@/components/ui/chart";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function PatternAnalysisPage() {
  const [timeframe, setTimeframe] = useState("all");
  const [category, setCategory] = useState("overall");
  const { data: trades, isLoading } = useQuery({
    queryKey: ["/api/trades"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Only analyze closed trades
  const closedTrades = trades ? trades.filter((t: Trade) => t.status === "closed") : [];
  
  // Filter trades by timeframe if needed
  const filteredTrades = timeframe === "all" 
    ? closedTrades 
    : (() => {
        const now = new Date();
        const cutoffDate = new Date();
        
        if (timeframe === "1w") cutoffDate.setDate(now.getDate() - 7);
        else if (timeframe === "1m") cutoffDate.setMonth(now.getMonth() - 1);
        else if (timeframe === "3m") cutoffDate.setMonth(now.getMonth() - 3);
        else if (timeframe === "6m") cutoffDate.setMonth(now.getMonth() - 6);
        else if (timeframe === "1y") cutoffDate.setFullYear(now.getFullYear() - 1);
        
        return closedTrades.filter((t: Trade) => new Date(t.closeDate as string) >= cutoffDate);
      })();

  // No trades available
  if (!filteredTrades.length) {
    return (
      <div className="container mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold mb-6">Análisis de Patrones de Trading</h2>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>No hay datos suficientes</CardTitle>
            <CardDescription>
              No hay operaciones cerradas para analizar en el periodo seleccionado.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Analyze Win Rate by Day of Week
  const dayOfWeekData = (() => {
    const daysOfWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const data = daysOfWeek.map(day => {
      const dayIndex = daysOfWeek.indexOf(day);
      const tradesOnDay = filteredTrades.filter((t: Trade) => 
        new Date(t.closeDate as string).getDay() === dayIndex
      );
      
      const wins = tradesOnDay.filter((t: Trade) => t.isWin).length;
      const winRate = tradesOnDay.length ? (wins / tradesOnDay.length) * 100 : 0;
      
      return {
        day,
        trades: tradesOnDay.length,
        winRate: Math.round(winRate)
      };
    });
    
    return data.filter(d => d.trades > 0); // Only show days with trades
  })();

  // Analyze Win Rate by Time of Day
  const timeOfDayData = (() => {
    const timeSlots = [
      { name: "Pre-market (4-9:30 AM)", start: 4, end: 9.5 },
      { name: "Morning (9:30 AM-12 PM)", start: 9.5, end: 12 },
      { name: "Afternoon (12-4 PM)", start: 12, end: 16 },
      { name: "Evening (4-8 PM)", start: 16, end: 20 },
      { name: "Night (8 PM-4 AM)", start: 20, end: 4 }
    ];

    return timeSlots.map(slot => {
      const tradesInSlot = filteredTrades.filter((t: Trade) => {
        const closeHour = new Date(t.closeDate as string).getHours() + 
          (new Date(t.closeDate as string).getMinutes() / 60);
        
        if (slot.start < slot.end) {
          return closeHour >= slot.start && closeHour < slot.end;
        } else {
          // Handle time periods that cross midnight
          return closeHour >= slot.start || closeHour < slot.end;
        }
      });
      
      const wins = tradesInSlot.filter((t: Trade) => t.isWin).length;
      const winRate = tradesInSlot.length ? (wins / tradesInSlot.length) * 100 : 0;
      
      return {
        timeSlot: slot.name,
        trades: tradesInSlot.length,
        winRate: Math.round(winRate)
      };
    }).filter(d => d.trades > 0); // Only show time slots with trades
  })();

  // Analyze by Market Conditions
  const marketConditionData = (() => {
    // Group trades by market condition
    const conditions = ["trending", "ranging", "volatile", "calm"];
    return conditions.map(condition => {
      const tradesInCondition = filteredTrades.filter(
        (t: Trade) => t.marketCondition === condition
      );
      
      const wins = tradesInCondition.filter((t: Trade) => t.isWin).length;
      const totalPnL = tradesInCondition.reduce(
        (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
        0
      );
      const winRate = tradesInCondition.length ? (wins / tradesInCondition.length) * 100 : 0;
      
      return {
        condition,
        trades: tradesInCondition.length,
        winRate: Math.round(winRate),
        pnl: totalPnL
      };
    }).filter(d => d.trades > 0); // Only show conditions with trades
  })();

  // Analyze by Setup Type
  const setupTypeData = (() => {
    const setups = Array.from(
      new Set(filteredTrades.map((t: Trade) => t.setupType).filter(Boolean))
    );
    
    return setups.map(setup => {
      const tradesWithSetup = filteredTrades.filter(
        (t: Trade) => t.setupType === setup
      );
      
      const wins = tradesWithSetup.filter((t: Trade) => t.isWin).length;
      const totalPnL = tradesWithSetup.reduce(
        (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
        0
      );
      const winRate = tradesWithSetup.length ? (wins / tradesWithSetup.length) * 100 : 0;
      
      return {
        setup,
        trades: tradesWithSetup.length,
        winRate: Math.round(winRate),
        pnl: totalPnL
      };
    }).sort((a, b) => b.trades - a.trades); // Sort by number of trades
  })();

  // Analyze by Trade Duration
  const durationData = (() => {
    const durationRanges = [
      { name: "< 5 min", max: 5 },
      { name: "5-15 min", min: 5, max: 15 },
      { name: "15-30 min", min: 15, max: 30 },
      { name: "30-60 min", min: 30, max: 60 },
      { name: "1-4 horas", min: 60, max: 240 },
      { name: "> 4 horas", min: 240 }
    ];
    
    return durationRanges.map(range => {
      const tradesInRange = filteredTrades.filter((t: Trade) => {
        if (!t.duration) return false;
        
        const durMin = Number(t.duration);
        if (range.min && range.max) {
          return durMin >= range.min && durMin < range.max;
        } else if (range.min) {
          return durMin >= range.min;
        } else if (range.max) {
          return durMin < range.max;
        }
        return false;
      });
      
      const wins = tradesInRange.filter((t: Trade) => t.isWin).length;
      const totalPnL = tradesInRange.reduce(
        (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
        0
      );
      const winRate = tradesInRange.length ? (wins / tradesInRange.length) * 100 : 0;
      
      return {
        duration: range.name,
        trades: tradesInRange.length,
        winRate: Math.round(winRate),
        pnl: totalPnL
      };
    }).filter(d => d.trades > 0); // Only show durations with trades
  })();

  // Analyze by Risk-Reward Ratio
  const rrRatioData = (() => {
    const rrRanges = [
      { name: "< 1:1", max: 1 },
      { name: "1:1 - 2:1", min: 1, max: 2 },
      { name: "2:1 - 3:1", min: 2, max: 3 },
      { name: "3:1 - 5:1", min: 3, max: 5 },
      { name: "> 5:1", min: 5 }
    ];
    
    return rrRanges.map(range => {
      const tradesInRange = filteredTrades.filter((t: Trade) => {
        if (!t.riskRewardRatio) return false;
        
        const rr = Number(t.riskRewardRatio);
        if (range.min && range.max) {
          return rr >= range.min && rr < range.max;
        } else if (range.min) {
          return rr >= range.min;
        } else if (range.max) {
          return rr < range.max;
        }
        return false;
      });
      
      const wins = tradesInRange.filter((t: Trade) => t.isWin).length;
      const totalPnL = tradesInRange.reduce(
        (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
        0
      );
      const winRate = tradesInRange.length ? (wins / tradesInRange.length) * 100 : 0;
      
      return {
        rrRatio: range.name,
        trades: tradesInRange.length,
        winRate: Math.round(winRate),
        pnl: totalPnL
      };
    }).filter(d => d.trades > 0); // Only show RR ratios with trades
  })();

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Análisis de Patrones de Trading</h2>
          <p className="text-muted-foreground">
            Identifica patrones en tu comportamiento de trading para mejorar tus estrategias
          </p>
        </div>
        <div className="flex gap-2 mt-2 md:mt-0">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Periodo de tiempo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todo el tiempo</SelectItem>
              <SelectItem value="1w">Última semana</SelectItem>
              <SelectItem value="1m">Último mes</SelectItem>
              <SelectItem value="3m">Últimos 3 meses</SelectItem>
              <SelectItem value="6m">Últimos 6 meses</SelectItem>
              <SelectItem value="1y">Último año</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="timing" className="mb-8">
        <TabsList className="mb-4">
          <TabsTrigger value="timing">Timing</TabsTrigger>
          <TabsTrigger value="setup">Setups</TabsTrigger>
          <TabsTrigger value="risk">Gestión de Riesgo</TabsTrigger>
          <TabsTrigger value="performance">Rendimiento</TabsTrigger>
        </TabsList>
        
        {/* TIMING ANALYSIS */}
        <TabsContent value="timing">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Day of Week Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Día de la Semana</CardTitle>
                <CardDescription>
                  Análisis de tus operaciones según el día de la semana
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dayOfWeekData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={dayOfWeekData}
                      xField="day"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#10b981"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Time of Day Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Hora del Día</CardTitle>
                <CardDescription>
                  Análisis de tus operaciones según la hora del día
                </CardDescription>
              </CardHeader>
              <CardContent>
                {timeOfDayData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={timeOfDayData}
                      xField="timeSlot"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#3b82f6"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Market Condition Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Condición de Mercado</CardTitle>
                <CardDescription>
                  Análisis según la condición del mercado durante la operación
                </CardDescription>
              </CardHeader>
              <CardContent>
                {marketConditionData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={marketConditionData}
                      xField="condition"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#f59e0b"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Trade Duration Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Duración</CardTitle>
                <CardDescription>
                  Análisis según la duración de tus operaciones
                </CardDescription>
              </CardHeader>
              <CardContent>
                {durationData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={durationData}
                      xField="duration"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#8b5cf6"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* SETUP ANALYSIS */}
        <TabsContent value="setup">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Setup Type Analysis */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Rendimiento por Tipo de Setup</CardTitle>
                <CardDescription>
                  Análisis de tus operaciones según el tipo de setup utilizado
                </CardDescription>
              </CardHeader>
              <CardContent>
                {setupTypeData.length > 0 ? (
                  <div className="h-[400px]">
                    <BarChart
                      data={setupTypeData}
                      xField="setup"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#ec4899"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Setup Performance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>P&L por Tipo de Setup</CardTitle>
                <CardDescription>
                  Comparación del rendimiento financiero de cada setup
                </CardDescription>
              </CardHeader>
              <CardContent>
                {setupTypeData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={setupTypeData}
                      xField="setup"
                      yField="pnl"
                      categories={["pnl"]}
                      colors={["#a855f7"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Setup Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Distribución de Setups</CardTitle>
                <CardDescription>
                  Distribución de tus operaciones según el tipo de setup
                </CardDescription>
              </CardHeader>
              <CardContent>
                {setupTypeData.length > 0 ? (
                  <div className="h-[300px]">
                    <PieChart
                      data={setupTypeData.map(item => ({
                        name: item.setup,
                        value: item.trades
                      }))}
                      categories={setupTypeData.map(item => item.setup)}
                      index="name"
                      dataKey="value"
                      nameKey="name"
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* RISK MANAGEMENT ANALYSIS */}
        <TabsContent value="risk">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risk-Reward Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Ratio Riesgo-Beneficio</CardTitle>
                <CardDescription>
                  Análisis según el ratio de riesgo-beneficio de tus operaciones
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rrRatioData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={rrRatioData}
                      xField="rrRatio"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#0ea5e9"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* Risk-Reward P&L Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>P&L por Ratio Riesgo-Beneficio</CardTitle>
                <CardDescription>
                  Comparación del rendimiento financiero según el ratio RR
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rrRatioData.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={rrRatioData}
                      xField="rrRatio"
                      yField="pnl"
                      categories={["pnl"]}
                      colors={["#06b6d4"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* RR Ratio Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Distribución de Ratios RR</CardTitle>
                <CardDescription>
                  Distribución de tus operaciones según el ratio riesgo-beneficio
                </CardDescription>
              </CardHeader>
              <CardContent>
                {rrRatioData.length > 0 ? (
                  <div className="h-[300px]">
                    <PieChart
                      data={rrRatioData.map(item => ({
                        name: item.rrRatio,
                        value: item.trades
                      }))}
                      categories={rrRatioData.map(item => item.rrRatio)}
                      index="name"
                      dataKey="value"
                      nameKey="name"
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* PERFORMANCE ANALYSIS */}
        <TabsContent value="performance">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Performance Summary */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Resumen de Rendimiento</CardTitle>
                <CardDescription>
                  Vista general de métricas clave de rendimiento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-muted rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Total Operaciones</h3>
                    <p className="text-2xl font-bold">{filteredTrades.length}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Win Rate</h3>
                    <p className="text-2xl font-bold">
                      {formatPercentage(
                        filteredTrades.filter((t: Trade) => t.isWin).length / filteredTrades.length
                      )}
                    </p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground">P&L Total</h3>
                    <p className="text-2xl font-bold">
                      {formatCurrency(
                        filteredTrades.reduce(
                          (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
                          0
                        )
                      )}
                    </p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h3 className="text-sm font-medium text-muted-foreground">P&L Promedio</h3>
                    <p className="text-2xl font-bold">
                      {formatCurrency(
                        filteredTrades.reduce(
                          (sum: number, t: Trade) => sum + (Number(t.profitLoss) || 0), 
                          0
                        ) / filteredTrades.length
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Performance by Symbol */}
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Símbolo</CardTitle>
                <CardDescription>
                  Análisis de tus operaciones según el símbolo o instrumento
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredTrades.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={(() => {
                        const symbolGroups = filteredTrades.reduce((acc: any, t: Trade) => {
                          if (!acc[t.symbol]) {
                            acc[t.symbol] = { wins: 0, total: 0, pnl: 0 };
                          }
                          acc[t.symbol].total += 1;
                          if (t.isWin) acc[t.symbol].wins += 1;
                          acc[t.symbol].pnl += Number(t.profitLoss) || 0;
                          return acc;
                        }, {});
                        
                        return Object.entries(symbolGroups)
                          .map(([symbol, data]: [string, any]) => ({
                            symbol,
                            winRate: (data.wins / data.total) * 100,
                            trades: data.total,
                            pnl: data.pnl
                          }))
                          .sort((a, b) => b.trades - a.trades)
                          .slice(0, 10); // Top 10 most traded symbols
                      })()}
                      xField="symbol"
                      yField="winRate"
                      categories={["winRate"]}
                      colors={["#f43f5e"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
            
            {/* P&L by Symbol */}
            <Card>
              <CardHeader>
                <CardTitle>P&L por Símbolo</CardTitle>
                <CardDescription>
                  Comparación del rendimiento financiero por símbolo
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredTrades.length > 0 ? (
                  <div className="h-[300px]">
                    <BarChart
                      data={(() => {
                        const symbolGroups = filteredTrades.reduce((acc: any, t: Trade) => {
                          if (!acc[t.symbol]) {
                            acc[t.symbol] = { wins: 0, total: 0, pnl: 0 };
                          }
                          acc[t.symbol].total += 1;
                          if (t.isWin) acc[t.symbol].wins += 1;
                          acc[t.symbol].pnl += Number(t.profitLoss) || 0;
                          return acc;
                        }, {});
                        
                        return Object.entries(symbolGroups)
                          .map(([symbol, data]: [string, any]) => ({
                            symbol,
                            winRate: (data.wins / data.total) * 100,
                            trades: data.total,
                            pnl: data.pnl
                          }))
                          .sort((a, b) => b.trades - a.trades)
                          .slice(0, 10); // Top 10 most traded symbols
                      })()}
                      xField="symbol"
                      yField="pnl"
                      categories={["pnl"]}
                      colors={["#f97316"]}
                      showLegend={false}
                    />
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No hay suficientes datos para este análisis
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}