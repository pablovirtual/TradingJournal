import { z } from "zod";

// Validación de fórmula de métrica personalizada
export function validateFormula(formula: string): string | null {
  try {
    // Lista de operadores y funciones permitidas
    const allowedOperators = ['+', '-', '*', '/', '(', ')', ',', '.', ' '];
    const allowedFunctions = ['sum', 'avg', 'count', 'max', 'min', 'if', 'abs', 'round'];
    
    // Comprueba si hay caracteres no permitidos en la fórmula
    const chars = formula.split('');
    for (const char of chars) {
      // Si es una letra o número, se permite
      if (/[a-zA-Z0-9]/.test(char)) continue;
      
      // Si es un operador permitido, se permite
      if (allowedOperators.includes(char)) continue;
      
      // Si no es ni letra, ni número, ni operador permitido, no se permite
      return `Carácter no permitido en la fórmula: ${char}`;
    }
    
    // Comprueba si hay funciones no permitidas
    const functionMatches = formula.match(/[a-zA-Z]+\(/g);
    if (functionMatches) {
      for (const match of functionMatches) {
        const func = match.slice(0, -1); // Elimina el paréntesis
        if (!allowedFunctions.includes(func)) {
          return `Función no permitida en la fórmula: ${func}`;
        }
      }
    }
    
    // Comprueba si hay paréntesis balanceados
    let openParenthesis = 0;
    for (const char of chars) {
      if (char === '(') openParenthesis++;
      if (char === ')') openParenthesis--;
      
      if (openParenthesis < 0) {
        return 'Error de sintaxis: hay más paréntesis cerrados que abiertos';
      }
    }
    
    if (openParenthesis > 0) {
      return 'Error de sintaxis: hay paréntesis sin cerrar';
    }
    
    // Si pasa todas las validaciones, la fórmula es válida
    return null;
  } catch (error) {
    return 'Error al validar la fórmula';
  }
}

// Ya no necesitamos estas funciones, las simplificamos directamente en el esquema

// Esquema de validación para el formulario de métricas personalizadas
export const customMetricFormSchema = z.object({
  name: z.string()
    .min(3, { message: 'El nombre debe tener al menos 3 caracteres' })
    .max(50, { message: 'El nombre debe tener como máximo 50 caracteres' }),
  description: z.string().optional(),
  formula: z.string()
    .min(1, { message: 'La fórmula es obligatoria' })
    .refine((formula) => validateFormula(formula) === null, {
      message: 'La fórmula no es válida'
    }),
  variables: z.record(z.string(), z.string()).optional(),
  unit: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().optional().default(0)
});

// Esquema de validación para el formulario de tableros
export const dashboardFormSchema = z.object({
  name: z.string()
    .min(3, { message: 'El nombre debe tener al menos 3 caracteres' })
    .max(50, { message: 'El nombre debe tener como máximo 50 caracteres' }),
  description: z.string().optional(),
  isDefault: z.boolean().optional().default(false),
  layout: z.any().optional()
});

// Exportamos con la primera letra mayúscula para mantener la consistencia con el nombre en custom-dashboards.tsx
export const DashboardFormSchema = dashboardFormSchema;

// Tipo inferido del esquema
export type DashboardFormData = z.infer<typeof dashboardFormSchema>;

// Esquema de validación para el formulario de widgets de tablero
export const dashboardWidgetFormSchema = z.object({
  title: z.string()
    .min(3, { message: 'El título debe tener al menos 3 caracteres' })
    .max(50, { message: 'El título debe tener como máximo 50 caracteres' }),
  type: z.string({
    required_error: 'El tipo de widget es obligatorio',
  }),
  dashboardId: z.number({
    required_error: 'El ID del tablero es obligatorio',
  }),
  metricId: z.number().optional().nullable(),
  goalId: z.number().optional().nullable(),
  chartType: z.string().optional(),
  timeframe: z.string().optional(),
  widgetConfig: z.any().optional(),
  sortOrder: z.number().optional().default(0),
  width: z.number().optional().default(1),
  height: z.number().optional().default(1),
  positionX: z.number().optional().default(0),
  positionY: z.number().optional().default(0)
});