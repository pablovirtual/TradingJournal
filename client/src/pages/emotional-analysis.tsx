import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageTitle } from "@/components/ui/page-title";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trade } from "@shared/schema";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

// Mapa de traducción para estados psicológicos - disponible globalmente
const psychologicalStateMap: {[key: string]: string} = {
  "calm": "Calmado",
  "focused": "Concentrado",
  "anxious": "Ansioso",
  "stressed": "Estresado",
  "euphoric": "Eufórico",
  "depressed": "Deprimido",
  "frustrated": "Frustrado",
  "insecure": "Inseguro",
  "confident": "Confiado",
  "impatient": "Impaciente",
  "fearful": "Temeroso",
  "greedy": "Codicioso",
  "impulsive": "Impulsivo",
  "tired": "Cansado"
};

// Componente para mostrar insights emocionales de una operación
function EmotionalInsights({ trade }: { trade: Trade }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-medium">{trade.symbol} - {trade.direction === "long" ? "Compra" : "Venta"}</h3>
          <p className="text-sm text-muted-foreground">
            {format(new Date(trade.tradeDate), "d 'de' MMMM, yyyy", { locale: es })}
          </p>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-medium ${trade.isWin ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {trade.isWin ? "Ganancia" : "Pérdida"} 
          {trade.profitLoss && ` (${Number(trade.profitLoss) > 0 ? "+" : ""}${trade.profitLoss})`}
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
        {trade.emotionalIntensity && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Intensidad Emocional</div>
            <div className="font-medium">{trade.emotionalIntensity}/10</div>
          </div>
        )}
        
        {trade.stressLevel && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Nivel de Estrés</div>
            <div className="font-medium">{trade.stressLevel}/10</div>
          </div>
        )}
        
        {trade.confidence && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Confianza</div>
            <div className="font-medium">{trade.confidence}/10</div>
          </div>
        )}
        
        {trade.fearLevel && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Nivel de Miedo</div>
            <div className="font-medium">{trade.fearLevel}/10</div>
          </div>
        )}
        
        {trade.greedLevel && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Nivel de Codicia</div>
            <div className="font-medium">{trade.greedLevel}/10</div>
          </div>
        )}
        
        {trade.focusLevel && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Nivel de Concentración</div>
            <div className="font-medium">{trade.focusLevel}/10</div>
          </div>
        )}
        
        {trade.impulsivity && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Impulsividad</div>
            <div className="font-medium">{trade.impulsivity}/10</div>
          </div>
        )}
        
        {trade.psychologicalState && (
          <div className="bg-slate-50 p-2 rounded-md">
            <div className="text-xs text-gray-500">Estado Psicológico</div>
            <div className="font-medium">{psychologicalStateMap[trade.psychologicalState] || trade.psychologicalState}</div>
          </div>
        )}
      </div>
      
      {trade.notes && (
        <div className="mt-3 text-sm">
          <strong>Notas:</strong> {trade.notes}
        </div>
      )}
    </div>
  );
}

export default function EmotionalAnalysis() {
  const [timeFilter, setTimeFilter] = useState("month");
  const [selectedMetric, setSelectedMetric] = useState("emotionalIntensity");
  
  const { data: trades = [] } = useQuery({ 
    queryKey: ["/api/trades"],
  });
  
  // Filtrar operaciones por el período de tiempo seleccionado
  const filteredTrades = trades.filter((trade: Trade) => {
    const tradeDate = new Date(trade.tradeDate);
    const now = new Date();
    
    switch (timeFilter) {
      case "week":
        const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
        return tradeDate >= oneWeekAgo;
      case "month":
        const oneMonthAgo = new Date(now.setMonth(now.getMonth() - 1));
        return tradeDate >= oneMonthAgo;
      case "quarter":
        const threeMonthsAgo = new Date(now.setMonth(now.getMonth() - 3));
        return tradeDate >= threeMonthsAgo;
      case "year":
        const oneYearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
        return tradeDate >= oneYearAgo;
      default:
        return true;
    }
  });
  
  // Definir las métricas emocionales disponibles
  const emotionalMetrics = [
    { id: "emotionalIntensity", name: "Intensidad Emocional" },
    { id: "stressLevel", name: "Nivel de Estrés" },
    { id: "confidence", name: "Confianza" },
    { id: "fearLevel", name: "Nivel de Miedo" },
    { id: "greedLevel", name: "Nivel de Codicia" },
    { id: "focusLevel", name: "Concentración" },
    { id: "impulsivity", name: "Impulsividad" }
  ];
  
  // Calcular datos para el gráfico de línea temporal
  const timelineData = filteredTrades
    .filter((trade: Trade) => trade[selectedMetric as keyof Trade] !== undefined)
    .sort((a: Trade, b: Trade) => new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime())
    .map((trade: Trade) => ({
      fecha: format(new Date(trade.tradeDate), "dd/MM/yy"),
      [selectedMetric]: trade[selectedMetric as keyof Trade]
    }));
  
  // Calcular datos para el gráfico de correlación
  const correlationData = emotionalMetrics.map(metric => {
    // Filtrar operaciones cerradas (status = "closed") y con datos para la métrica actual
    const closedTrades = filteredTrades.filter((t: Trade) => 
      t.status === "closed" && 
      t[metric.id as keyof Trade] !== undefined && 
      t.isWin !== undefined
    );
    
    // Separar entre ganadoras y perdedoras basado en el campo isWin
    const winningTrades = closedTrades.filter((t: Trade) => t.isWin === true);
    const losingTrades = closedTrades.filter((t: Trade) => t.isWin === false);
    
    const avgWinning = winningTrades.length 
      ? winningTrades.reduce((sum, t) => sum + (t[metric.id as keyof Trade] as number || 0), 0) / winningTrades.length
      : 0;
      
    const avgLosing = losingTrades.length 
      ? losingTrades.reduce((sum, t) => sum + (t[metric.id as keyof Trade] as number || 0), 0) / losingTrades.length
      : 0;
    
    return {
      name: metric.name,
      ganancia: Number(avgWinning.toFixed(1)),
      pérdida: Number(avgLosing.toFixed(1))
    };
  });
  


  // Calcular datos para el gráfico de estados emocionales
  const emotionalStatesData = filteredTrades
    .filter((t: Trade) => t.psychologicalState)
    .reduce((acc: {estado: string, cantidad: number}[], trade: Trade) => {
      if (!trade.psychologicalState) return acc;
      
      // Usar el texto descriptivo en español o el código si no hay traducción
      const estadoMostrado = psychologicalStateMap[trade.psychologicalState] || trade.psychologicalState;
      
      const existingState = acc.find(s => s.estado === estadoMostrado);
      if (existingState) {
        existingState.cantidad += 1;
      } else {
        acc.push({ estado: estadoMostrado, cantidad: 1 });
      }
      return acc;
    }, [])
    .sort((a, b) => b.cantidad - a.cantidad);
  
  // Calcular datos para el gráfico de tasa de acierto por nivel de métrica
  const winRateByMetricRange = (() => {
    const ranges = ['1-2', '3-4', '5-6', '7-8', '9-10'];
    return ranges.map(range => {
      const [min, max] = range.split('-').map(Number);
      
      // Filtrar operaciones cerradas (status = "closed") y con datos para la métrica actual en el rango especificado
      const tradesInRange = filteredTrades.filter((t: Trade) => {
        const value = t[selectedMetric as keyof Trade] as number;
        return t.status === "closed" && 
               t.isWin !== undefined && 
               value !== undefined && 
               value >= min && 
               value <= max;
      });
      
      // Contar operaciones ganadoras basadas en el campo isWin
      const winningTrades = tradesInRange.filter(t => t.isWin === true);
      const winRate = tradesInRange.length ? (winningTrades.length / tradesInRange.length) * 100 : 0;
      
      return {
        rango: range,
        ratio: Math.round(winRate),
        cantidad: tradesInRange.length
      };
    });
  })();
  
  // Calcular resumen de métricas emocionales
  const emotionalSummary = {
    avgIntensity: filteredTrades
      .filter((t: Trade) => t.emotionalIntensity !== undefined)
      .reduce((sum, t) => sum + (t.emotionalIntensity || 0), 0) / 
      filteredTrades.filter((t: Trade) => t.emotionalIntensity !== undefined).length || 0,
    
    avgStress: filteredTrades
      .filter((t: Trade) => t.stressLevel !== undefined)
      .reduce((sum, t) => sum + (t.stressLevel || 0), 0) / 
      filteredTrades.filter((t: Trade) => t.stressLevel !== undefined).length || 0,
    
    avgConfidence: filteredTrades
      .filter((t: Trade) => t.confidence !== undefined)
      .reduce((sum, t) => sum + (t.confidence || 0), 0) / 
      filteredTrades.filter((t: Trade) => t.confidence !== undefined).length || 0,
    
    commonState: (() => {
      const stateCounts: Record<string, number> = {};
      filteredTrades.forEach((t: Trade) => {
        if (t.psychologicalState) {
          stateCounts[t.psychologicalState] = (stateCounts[t.psychologicalState] || 0) + 1;
        }
      });
      
      let maxCount = 0;
      let mostCommon = "ninguno";
      
      Object.entries(stateCounts).forEach(([state, count]) => {
        if (count > maxCount) {
          maxCount = count;
          mostCommon = state;
        }
      });
      
      // Traducir el código al nombre en español
      return psychologicalStateMap[mostCommon] || mostCommon;
    })()
  };
  
  // Calcular datos para el gráfico de radar por tipo de resultado (ganadas/perdidas)
  const radarChartData = (() => {
    // Filtrar operaciones cerradas
    const closedTrades = filteredTrades.filter((t: Trade) => 
      t.status === "closed" && t.isWin !== undefined
    );
    
    // Separar operaciones ganadoras y perdedoras
    const winningTrades = closedTrades.filter((t: Trade) => t.isWin === true);
    const losingTrades = closedTrades.filter((t: Trade) => t.isWin === false);
    const neutralTrades = closedTrades.filter((t: Trade) => t.isWin === undefined);
    
    // Función para calcular promedios
    const calculateAverage = (trades: Trade[], field: string) => {
      const validTrades = trades.filter(t => t[field as keyof Trade] !== undefined);
      if (validTrades.length === 0) return 0;
      
      return validTrades.reduce((sum, t) => sum + (t[field as keyof Trade] as number || 0), 0) / validTrades.length;
    };
    
    // Crear datos para el gráfico de radar con todas las métricas emocionales
    const metrics = [
      { key: "emotionalIntensity", name: "Intensidad" },
      { key: "stressLevel", name: "Estrés" },
      { key: "confidence", name: "Confianza" },
      { key: "focusLevel", name: "Concentración" },
      { key: "impulsivity", name: "Impulsividad" },
      { key: "fearLevel", name: "Miedo" },
      { key: "greedLevel", name: "Codicia" }
    ];
    
    // Transformar los datos para el gráfico de radar
    return metrics.map(metric => {
      return {
        metric: metric.name,
        ganadas: Number(calculateAverage(winningTrades, metric.key).toFixed(1)),
        perdidas: Number(calculateAverage(losingTrades, metric.key).toFixed(1)),
        general: Number(calculateAverage(closedTrades, metric.key).toFixed(1))
      };
    });
  })();
  
  // Comprobar si hay suficientes datos emocionales para mostrar análisis
  const hasEmotionalData = filteredTrades.some((trade: Trade) => 
    trade.emotionalIntensity || trade.stressLevel || trade.confidence || 
    trade.focusLevel || trade.impulsivity || trade.fearLevel || 
    trade.greedLevel || trade.psychologicalState
  );

  return (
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
                  <div className="text-2xl font-bold">{emotionalSummary.avgIntensity.toFixed(1)}/10</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Nivel de Estrés Medio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.avgStress.toFixed(1)}/10</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Confianza Media</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{emotionalSummary.avgConfidence.toFixed(1)}/10</div>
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
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
                <TabsTrigger value="timeline">Línea de Tiempo</TabsTrigger>
                <TabsTrigger value="correlation">Correlación</TabsTrigger>
                <TabsTrigger value="radar">Gráfico Araña</TabsTrigger>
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
                    {timelineData.length > 0 ? (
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
                    ) : (
                      <div className="h-[400px] w-full flex flex-col items-center justify-center">
                        <div className="text-4xl text-gray-300 mb-4">📅</div>
                        <h3 className="text-xl font-medium text-gray-500">No hay datos para mostrar la evolución</h3>
                        <p className="text-center text-muted-foreground mt-2 max-w-md">
                          Para ver este gráfico, necesitas tener operaciones con el campo {emotionalMetrics.find(m => m.id === selectedMetric)?.name} registrado.
                          Prueba a seleccionar otra métrica emocional o agregar más datos a tus operaciones.
                        </p>
                      </div>
                    )}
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
                    {correlationData.some(item => item.ganancia > 0 || item.pérdida > 0) ? (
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
                    ) : (
                      <div className="h-[400px] w-full flex flex-col items-center justify-center">
                        <div className="text-4xl text-gray-300 mb-4">🔍</div>
                        <h3 className="text-xl font-medium text-gray-500">No hay suficientes datos para la comparación</h3>
                        <p className="text-center text-muted-foreground mt-2 max-w-md">
                          Para ver este gráfico, necesitas tener operaciones cerradas (con resultado ganancia o pérdida) 
                          que incluyan datos emocionales. Registra más métricas emocionales en tus operaciones.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Pestaña de gráfico de radar */}
              <TabsContent value="radar" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Gráfico Araña de Métricas Emocionales</CardTitle>
                    <CardDescription>
                      Visualización multidimensional de tus métricas emocionales
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {radarChartData.some(item => item.ganadas > 0 || item.perdidas > 0 || item.general > 0) ? (
                      <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="metric" />
                            <PolarRadiusAxis angle={30} domain={[0, 10]} />
                            <Radar name="General" dataKey="general" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                            <Radar name="Operaciones Ganadas" dataKey="ganadas" stroke="#4ADE80" fill="#4ADE80" fillOpacity={0.4} />
                            <Radar name="Operaciones Perdidas" dataKey="perdidas" stroke="#F87171" fill="#F87171" fillOpacity={0.4} />
                            <Legend />
                            <Tooltip formatter={(value) => [`${value}/10`]} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-[400px] w-full flex flex-col items-center justify-center">
                        <div className="text-4xl text-gray-300 mb-4">📊</div>
                        <h3 className="text-xl font-medium text-gray-500">No hay suficientes datos para el gráfico araña</h3>
                        <p className="text-center text-muted-foreground mt-2 max-w-md">
                          Para ver este gráfico, necesitas tener operaciones con múltiples métricas emocionales registradas.
                          Registra datos de estrés, confianza, concentración y otras métricas en tus operaciones.
                        </p>
                      </div>
                    )}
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
                    {emotionalStatesData.length > 0 ? (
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
                    ) : (
                      <div className="h-[400px] w-full flex flex-col items-center justify-center">
                        <div className="text-4xl text-gray-300 mb-4">📊</div>
                        <h3 className="text-xl font-medium text-gray-500">No hay datos de estados psicológicos</h3>
                        <p className="text-center text-muted-foreground mt-2 max-w-md">
                          Para ver este gráfico, registra el campo "Estado Psicológico" en tus operaciones. 
                          Este campo te permite etiquetar cómo te sentías durante la operación: calmado, 
                          ansioso, eufórico, etc.
                        </p>
                      </div>
                    )}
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
                    {winRateByMetricRange.some(range => range.cantidad > 0) ? (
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
                    ) : (
                      <div className="h-[400px] w-full flex flex-col items-center justify-center">
                        <div className="text-4xl text-gray-300 mb-4">📈</div>
                        <h3 className="text-xl font-medium text-gray-500">No hay suficientes datos para este análisis</h3>
                        <p className="text-center text-muted-foreground mt-2 max-w-md">
                          Para ver este gráfico, necesitas tener operaciones cerradas con el campo {emotionalMetrics.find(m => m.id === selectedMetric)?.name} registrado.
                          Prueba a seleccionar otra métrica emocional o agregar más datos a tus operaciones.
                        </p>
                      </div>
                    )}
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
  );
}