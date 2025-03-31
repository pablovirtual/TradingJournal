import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Common chart configuration options
interface ChartConfig {
  [k: string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<string, string> }
  );
}

// Context to share chart configuration between chart components
const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

export function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("useChart must be used within a ChartProvider");
  }
  return context;
}

export function ChartProvider({
  children,
  config = {},
}: {
  children: React.ReactNode;
  config: ChartConfig;
}) {
  return (
    <ChartContext.Provider value={{ config }}>{children}</ChartContext.Provider>
  );
}

// Helper to generate styles for chart components
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const styles = Object.entries(config).map(([key, value]) => {
    const color = value.color || "#888";
    return `.${id} .${key} { fill: ${color}; stroke: ${color}; }`;
  });
  return <style>{styles.join("\n")}</style>;
};

// Line Chart Component
interface LineChartProps {
  data: any[];
  xField: string;
  yField: string;
  categories: string[];
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  height?: number;
}

export function LineChart({
  data,
  xField,
  yField,
  categories,
  colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
  showLegend = true,
  showGrid = true,
  height = 300,
}: LineChartProps) {
  const chartId = React.useId().replace(/:/g, "");
  
  return (
    <div style={{ width: "100%", height: height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
          className={chartId}
        >
          {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.2} />}
          <XAxis 
            dataKey={xField} 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip />
          {showLegend && <Legend />}
          {categories.map((category, index) => (
            <Line
              key={category}
              type="monotone"
              dataKey={category}
              stroke={colors[index % colors.length]}
              activeDot={{ r: 8 }}
              strokeWidth={2}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

// Bar Chart Component
interface BarChartProps {
  data: any[];
  xField: string;
  yField: string;
  categories: string[];
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  height?: number;
  layout?: "horizontal" | "vertical";
}

export function BarChart({
  data,
  xField,
  yField,
  categories,
  colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
  showLegend = true,
  showGrid = true,
  height = 300,
  layout = "horizontal",
}: BarChartProps) {
  const chartId = React.useId().replace(/:/g, "");
  
  // Layout determines which axis gets the data key
  
  return (
    <div style={{ width: "100%", height: height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          layout={layout}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
          className={chartId}
        >
          {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.2} />}
          {layout === "horizontal" ? (
            <XAxis 
              dataKey={xField} 
              tick={{ fontSize: 12 }} 
              tickLine={false}
              axisLine={{ stroke: "#e5e7eb" }}
            />
          ) : (
            <YAxis 
              dataKey={xField} 
              tick={{ fontSize: 12 }} 
              tickLine={false}
              axisLine={{ stroke: "#e5e7eb" }}
            />
          )}
          {layout === "horizontal" ? (
            <YAxis 
              tick={{ fontSize: 12 }} 
              tickLine={false}
              axisLine={{ stroke: "#e5e7eb" }}
            />
          ) : (
            <XAxis 
              tick={{ fontSize: 12 }} 
              tickLine={false}
              axisLine={{ stroke: "#e5e7eb" }}
            />
          )}
          <Tooltip />
          {showLegend && <Legend />}
          {categories.map((category, index) => (
            <Bar
              key={category}
              dataKey={category}
              fill={colors[index % colors.length]}
              radius={[4, 4, 0, 0]}
            >
              {/* Aplicar colores dinámicamente basado en si los valores son positivos o negativos */}
              {Array.isArray(colors) && colors.length > 1 && 
                data.map((entry, i) => {
                  // Si estamos en un layout vertical, usamos el primer color para positivos y el segundo para negativos
                  const value = entry[categories[0]];
                  const colorIndex = layout === "vertical" && value !== undefined 
                    ? (Number(value) >= 0 ? 0 : 1)  // 0 para verde (positivo), 1 para rojo (negativo)
                    : i % colors.length;
                  
                  return <Cell key={`cell-${i}`} fill={colors[colorIndex]} />;
                })
              }
            </Bar>
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Pie Chart Component
interface PieChartProps {
  data: any[];
  categories: string[];
  colors?: string[];
  showLegend?: boolean;
  height?: number;
  index: string;
  nameKey?: string;
  dataKey?: string;
}

export function PieChart({
  data,
  categories,
  colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
  showLegend = true,
  height = 300,
  index,
  nameKey = "name",
  dataKey = "value",
}: PieChartProps) {
  const chartId = React.useId().replace(/:/g, "");
  
  return (
    <div style={{ width: "100%", height: height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart className={chartId}>
          <Tooltip />
          {showLegend && <Legend />}
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey={dataKey}
            nameKey={nameKey}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}