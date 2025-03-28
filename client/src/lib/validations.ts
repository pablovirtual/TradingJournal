import * as z from "zod";

// Esquema para el formulario de métricas personalizadas
export const CustomMetricFormSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  formula: z.string().min(1, "La fórmula es obligatoria"),
  variables: z.record(z.string()).optional(),
});

export type CustomMetricFormData = z.infer<typeof CustomMetricFormSchema>;

// Esquema para el formulario de dashboards
export const DashboardFormSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  isDefault: z.boolean().default(false),
});

export type DashboardFormData = z.infer<typeof DashboardFormSchema>;

// Esquema para el formulario de widgets
export const WidgetFormSchema = z.object({
  title: z.string().min(1, "El título es obligatorio"),
  type: z.string().min(1, "El tipo de widget es obligatorio"),
  metricId: z.number().optional(),
  goalId: z.number().optional(),
  timeframe: z.string().optional(),
  chartType: z.string().optional(),
  sortOrder: z.number().default(0),
  widgetConfig: z.record(z.any()).optional(),
  width: z.number().min(1).default(1),
  height: z.number().min(1).default(1),
});

export type WidgetFormData = z.infer<typeof WidgetFormSchema>;