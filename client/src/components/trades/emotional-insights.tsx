import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trade } from "@shared/schema";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface EmotionalInsightsProps {
  trade: Trade;
  className?: string;
}

export function EmotionalInsights({ trade, className }: EmotionalInsightsProps) {
  // Preparar datos para el gráfico de radar
  const emotionalData = [
    {
      metric: "Intensidad",
      value: trade.emotionalIntensity || 0,
      fullMark: 10,
    },
    {
      metric: "Estrés",
      value: trade.stressLevel || 0,
      fullMark: 10,
    },
    {
      metric: "Confianza",
      value: trade.confidence || 0,
      fullMark: 10,
    },
    {
      metric: "Foco",
      value: trade.focusLevel || 0,
      fullMark: 10,
    },
    {
      metric: "Impulsividad",
      value: trade.impulsivity || 0,
      fullMark: 10,
    },
    {
      metric: "Miedo",
      value: trade.fearLevel || 0,
      fullMark: 10,
    },
    {
      metric: "Codicia",
      value: trade.greedLevel || 0,
      fullMark: 10,
    },
  ];

  // Verificar si hay datos emocionales para mostrar
  const hasEmotionalData = emotionalData.some((item) => item.value > 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Análisis Emocional</CardTitle>
        <CardDescription>
          Información sobre tu estado emocional durante esta operación
        </CardDescription>
      </CardHeader>
      <CardContent>
        {hasEmotionalData ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Estado Psicológico</h4>
                <Badge variant="outline" className="font-normal text-sm px-3 py-1">
                  {trade.psychologicalState || "No registrado"}
                </Badge>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-1">Desencadenante</h4>
                <Badge variant="outline" className="font-normal text-sm px-3 py-1">
                  {trade.emotionalTrigger || "No registrado"}
                </Badge>
              </div>
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={emotionalData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <Tooltip />
                  <Radar
                    name="Nivel"
                    dataKey="value"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            
            {trade.emotionalNotes && (
              <div>
                <h4 className="text-sm font-medium mb-2">Notas Emocionales</h4>
                <ScrollArea className="h-[100px] w-full rounded-md border p-4">
                  <p className="text-sm text-muted-foreground">
                    {trade.emotionalNotes}
                  </p>
                </ScrollArea>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-muted-foreground">
              No se han registrado datos emocionales para esta operación.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}