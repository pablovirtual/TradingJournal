import React, { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTrades } from "@/hooks/use-trades";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trade } from "@shared/schema";
import { PageTitle } from "@/components/ui/page-title";
import { Loader2 } from "lucide-react";
import { Layout } from "@/components/layout";
import { EmotionalInsights } from "@/components/trades/emotional-insights";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  Cell
} from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function EmotionalAnalysisPage() {
  const { user } = useAuth();
  const { trades, isLoading } = useTrades();
  const [selectedMetric, setSelectedMetric] = useState<string>("emotionalIntensity");
  const [timeFilter, setTimeFilter] = useState<string>("month");

  // Lista de métricas emocionales disponibles
  const emotionalMetrics = [
    { id: "emotionalIntensity", name: "Intensidad Emocional" },
    { id: "stressLevel", name: "Nivel de Estrés" },
    { id: "confidence", name: "Confianza" },
    { id: "focusLevel", name: "Nivel de Concentración" },
    { id: "impulsivity", name: "Impulsividad" },
    { id: "fearLevel", name: "Nivel de Miedo" },
    { id: "greedLevel", name: "Nivel de Codicia" },
  ];

  // Función para filtrar operaciones por tiempo
  const filterTradesByTime = (trades: Trade[]) => {
    if (!trades || trades.length === 0) return [];
    
    const now = new Date();
    let filterDate = new Date();
    
    switch (timeFilter) {
      case "week":
        filterDate.setDate(now.getDate() - 7);
        break;
      case "month":
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case "quarter":
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case "year":
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        filterDate.setMonth(now.getMonth() - 1); // Default al mes
    }
    
    return trades.filter(trade => {
      const tradeDate = new Date(trade.tradeDate);
      return tradeDate >= filterDate;
    });
  };

  // Función para calcular el promedio de una métrica
  const calculateAverage = (trades: Trade[], metric: string): number => {
    if (!trades || trades.length === 0) return 0;
    
    const validTrades = trades.filter(trade => trade[metric as keyof Trade] !== null && trade[metric as keyof Trade] !== undefined);
    if (validTrades.length === 0) return 0;
    
    const sum = validTrades.reduce((acc, trade) => {
      return acc + (trade[metric as keyof Trade] as number);
    }, 0);
    
    return sum / validTrades.length;
  };

  // Preparar datos para gráfico de línea temporal
  const prepareTimelineData = (trades: Trade[]) => {
    const filteredTrades = filterTradesByTime(trades);
    if (!filteredTrades || filteredTrades.length === 0) return [];
    
    // Ordenar por fecha
    const sortedTrades = [...filteredTrades].sort((a, b) => {
      return new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime();
    });
    
    return sortedTrades.map(trade => ({
      fecha: format(new Date(trade.tradeDate), 'dd MMM', { locale: es }),
      [selectedMetric]: trade[selectedMetric as keyof Trade] || 0,
      resultado: trade.isWin ? 'Ganancia' : 'Pérdida',
      symbol: trade.symbol
    }));
  };

  // Preparar datos para gráfico de correlación de resultado vs métricas emocionales
  const prepareCorrelationData = (trades: Trade[]) => {
    if (!trades || trades.length === 0) return [];
    
    const winTrades = trades.filter(trade => trade.isWin);
    const lossTrades = trades.filter(trade => trade.isWin === false);
    
    const metrics = emotionalMetrics.map(metric => {
      const winAvg = calculateAverage(winTrades, metric.id);
      const lossAvg = calculateAverage(lossTrades, metric.id);
      
      return {
        name: metric.name,
        ganancia: winAvg,
        pérdida: lossAvg
      };
    });
    
    return metrics;
  };

  // Preparar datos para gráfico de distribución de estados psicológicos
  const prepareEmotionalStatesData = (trades: Trade[]) => {
    if (!trades || trades.length === 0) return [];
    
    const stateCount: Record<string, number> = {};
    
    trades.forEach(trade => {
      if (trade.psychologicalState) {
        stateCount[trade.psychologicalState] = (stateCount[trade.psychologicalState] || 0) + 1;
      }
    });
    
    return Object.entries(stateCount).map(([state, count]) => ({
      estado: state,
      cantidad: count
    }));
  };

  // Preparar datos para análisis de correlación entre impulsividad y operaciones ganadoras
  const calculateWinRateByMetricRange = (trades: Trade[], metric: string) => {
    if (!trades || trades.length === 0) return [];
    
    // Categorizar operaciones por rango del indicador
    const ranges = [
      { min: 1, max: 3, label: 'Bajo (1-3)' },
      { min: 4, max: 7, label: 'Medio (4-7)' },
      { min: 8, max: 10, label: 'Alto (8-10)' }
    ];
    
    return ranges.map(range => {
      const tradesInRange = trades.filter(trade => {
        const value = trade[metric as keyof Trade] as number;
        return value !== null && value !== undefined && value >= range.min && value <= range.max;
      });
      
      if (tradesInRange.length === 0) return { rango: range.label, ratio: 0, cantidad: 0 };
      
      const winTrades = tradesInRange.filter(trade => trade.isWin);
      const winRate = (winTrades.length / tradesInRange.length) * 100;
      
      return {
        rango: range.label,
        ratio: parseFloat(winRate.toFixed(2)),
        cantidad: tradesInRange.length
      };
    });
  };

  // Prepare data for summary cards
  const prepareEmotionalSummary = (trades: Trade[]) => {
    if (!trades || trades.length === 0) return {
      avgIntensity: 0,
      avgStress: 0,
      avgConfidence: 0,
      commonState: 'No disponible'
    };
    
    const avgIntensity = calculateAverage(trades, 'emotionalIntensity');
    const avgStress = calculateAverage(trades, 'stressLevel');
    const avgConfidence = calculateAverage(trades, 'confidence');
    
    // Find most common psychological state
    const stateCount: Record<string, number> = {};
    trades.forEach(trade => {
      if (trade.psychologicalState) {
        stateCount[trade.psychologicalState] = (stateCount[trade.psychologicalState] || 0) + 1;
      }
    });
    
    let commonState = 'No disponible';
    let maxCount = 0;
    
    Object.entries(stateCount).forEach(([state, count]) => {
      if (count > maxCount) {
        maxCount = count;
        commonState = state;
      }
    });
    
    return {
      avgIntensity: parseFloat(avgIntensity.toFixed(1)),
      avgStress: parseFloat(avgStress.toFixed(1)),
      avgConfidence: parseFloat(avgConfidence.toFixed(1)),
      commonState
    };
  };
  
  // Proceso de carga
  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }
  
  const filteredTrades = filterTradesByTime(trades || []);
  const timelineData = prepareTimelineData(filteredTrades);
  const correlationData = prepareCorrelationData(filteredTrades);
  const emotionalStatesData = prepareEmotionalStatesData(filteredTrades);
  const winRateByMetricRange = calculateWinRateByMetricRange(filteredTrades, selectedMetric);
  const emotionalSummary = prepareEmotionalSummary(filteredTrades);
  
  // Verificar si hay suficientes datos
  const hasEmotionalData = filteredTrades.some(trade => 
    trade.emotionalIntensity || trade.stressLevel || trade.confidence || 
    trade.focusLevel || trade.impulsivity || trade.fearLevel || 
    trade.greedLevel || trade.psychologicalState
  );

  return (
    <Layout>
      <div className="container py-6 space-y-6">
        <PageTitle title="Análisis Emocional" description="Analiza cómo tus emociones afectan a tus resultados de trading" />
        
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Periodo de tiempo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Última semana</SelectItem>
              <SelectItem value="month">Último mes</SelectItem>
              <SelectItem value="quarter">Último trimestre</SelectItem>
              <SelectItem value="year">Último año</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="w-full md:w-[220px]">
              <SelectValue placeholder="Métrica emocional" />
            </SelectTrigger>
            <SelectContent>
              {emotionalMetrics.map(metric => (
                <SelectItem key={metric.id} value={metric.id}>
                  {metric.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {hasEmotionalData ? (
          <>
            {/* Resumen emocional */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Intensidad Emocional Media</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.avgIntensity}/10</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Nivel de Estrés Medio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.avgStress}/10</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Confianza Media</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.avgConfidence}/10</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Estado Más Común</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.commonState}</div>
                </CardContent>
              </Card>
            </div>
            
            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                <TabsTrigger value="timeline">Línea de Tiempo</TabsTrigger>
                <TabsTrigger value="correlation">Correlación</TabsTrigger>
                <TabsTrigger value="states">Estados Emocionales</TabsTrigger>
                <TabsTrigger value="winrate">Tasa de Acierto</TabsTrigger>
              </TabsList>
              
              {/* Pestaña de línea de tiempo */}
              <TabsContent value="timeline" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Evolución de {emotionalMetrics.find(m => m.id === selectedMetric)?.name}</CardTitle>
                    <CardDescription>
                      Ver cómo ha evolucionado tu {emotionalMetrics.find(m => m.id === selectedMetric)?.name.toLowerCase()} a lo largo del tiempo
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={timelineData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="fecha" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip
                            formatter={(value, name, props) => {
                              if (name === selectedMetric) {
                                return [`${value}/10`, emotionalMetrics.find(m => m.id === selectedMetric)?.name];
                              }
                              return [value, name];
                            }}
                            labelFormatter={(label) => `Fecha: ${label}`}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey={selectedMetric}
                            name={emotionalMetrics.find(m => m.id === selectedMetric)?.name}
                            stroke="#6366f1"
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Pestaña de correlación */}
              <TabsContent value="correlation" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Métricas Emocionales por Resultado</CardTitle>
                    <CardDescription>
                      Comparación de métricas emocionales en operaciones ganadoras vs perdedoras
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={correlationData}
                          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="ganancia" fill="#4ADE80" name="Operaciones Ganadoras" />
                          <Bar dataKey="pérdida" fill="#F87171" name="Operaciones Perdedoras" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Pestaña de estados emocionales */}
              <TabsContent value="states" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Distribución de Estados Psicológicos</CardTitle>
                    <CardDescription>
                      Frecuencia de los diferentes estados psicológicos en tus operaciones
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={emotionalStatesData}
                          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="estado" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="cantidad" fill="#6366f1" name="Número de operaciones" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Pestaña de tasa de acierto */}
              <TabsContent value="winrate" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Tasa de Acierto por {emotionalMetrics.find(m => m.id === selectedMetric)?.name}</CardTitle>
                    <CardDescription>
                      Cómo afecta tu {emotionalMetrics.find(m => m.id === selectedMetric)?.name.toLowerCase()} a tu tasa de operaciones ganadoras
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={winRateByMetricRange}
                          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="rango" />
                          <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                          <Tooltip 
                            formatter={(value, name) => {
                              if (name === "ratio") return [`${value}%`, "Tasa de Acierto"];
                              return [value, name === "cantidad" ? "Número de operaciones" : name];
                            }}
                          />
                          <Legend />
                          <Bar dataKey="ratio" fill="#6366f1" name="Tasa de Acierto %" />
                          <Bar dataKey="cantidad" fill="#94A3B8" name="Número de operaciones" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            
            {/* Operaciones recientes con análisis emocional */}
            <Card>
              <CardHeader>
                <CardTitle>Operaciones Recientes con Análisis Emocional</CardTitle>
                <CardDescription>
                  Tus operaciones más recientes que incluyen seguimiento emocional
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {filteredTrades
                    .filter(trade => 
                      trade.emotionalIntensity || trade.stressLevel || trade.confidence || 
                      trade.focusLevel || trade.impulsivity || trade.fearLevel || 
                      trade.greedLevel || trade.psychologicalState
                    )
                    .sort((a, b) => new Date(b.tradeDate).getTime() - new Date(a.tradeDate).getTime())
                    .slice(0, 3)
                    .map(trade => (
                      <EmotionalInsights key={trade.id} trade={trade} />
                    ))}
                    
                  {filteredTrades.filter(trade => 
                      trade.emotionalIntensity || trade.stressLevel || trade.confidence || 
                      trade.focusLevel || trade.impulsivity || trade.fearLevel || 
                      trade.greedLevel || trade.psychologicalState
                    ).length === 0 && (
                    <p className="text-center text-muted-foreground py-6">
                      No hay operaciones recientes con datos emocionales detallados.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No hay suficientes datos emocionales</CardTitle>
              <CardDescription>
                Necesitas registrar datos emocionales en tus operaciones para ver análisis aquí.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Para empezar a ver análisis emocionales, añade información sobre tu estado emocional cuando registres nuevas operaciones o edita tus operaciones existentes para incluir esta información.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}