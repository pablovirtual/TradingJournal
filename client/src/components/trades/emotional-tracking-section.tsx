import * as React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { FormProvider, useFormContext } from "react-hook-form";
import { TradeFormData, UpdateTrade } from "@shared/schema";
import { UseFormReturn } from "react-hook-form";

interface EmotionalTrackingSectionProps {
  className?: string;
  form: UseFormReturn<TradeFormData | UpdateTrade>;
  isEditing?: boolean;
}

const emotionalStates = [
  { value: "calm", label: "Calmado" },
  { value: "focused", label: "Concentrado" },
  { value: "anxious", label: "Ansioso" },
  { value: "stressed", label: "Estresado" },
  { value: "euphoric", label: "Eufórico" },
  { value: "depressed", label: "Deprimido" },
  { value: "frustrated", label: "Frustrado" },
  { value: "insecure", label: "Inseguro" },
  { value: "confident", label: "Confiado" },
  { value: "impatient", label: "Impaciente" },
  { value: "fearful", label: "Temeroso" },
  { value: "greedy", label: "Codicioso" },
  { value: "impulsive", label: "Impulsivo" },
  { value: "tired", label: "Cansado" },
];

export function EmotionalTrackingSection({
  className,
  form,
  isEditing = false,
}: EmotionalTrackingSectionProps) {
  // Access the form context
  const { control, register, formState: { errors } } = form;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Seguimiento Emocional</CardTitle>
        <CardDescription>
          Registra cómo te sentiste durante esta operación para identificar patrones emocionales.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Estado psicológico general */}
          <FormField
            control={control}
            name="psychologicalState"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado Psicológico</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona tu estado psicológico" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {emotionalStates.map((state) => (
                      <SelectItem key={state.value} value={state.value}>
                        {state.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  ¿Cómo describirías tu estado mental general durante la operación?
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Desencadenante emocional */}
          <FormField
            control={control}
            name="emotionalTrigger"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Desencadenante Emocional</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ej: Pérdida anterior, noticia de mercado, presión por rendimiento..."
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  ¿Qué causó tu reacción emocional?
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Sliders para intensidades emocionales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Intensidad emocional */}
          <FormField
            control={control}
            name="emotionalIntensity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Intensidad Emocional (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Baja</span>
                      <span>Media</span>
                      <span>Alta</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Nivel de estrés */}
          <FormField
            control={control}
            name="stressLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel de Estrés (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Calmado</span>
                      <span>Moderado</span>
                      <span>Muy estresado</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Nivel de confianza */}
          <FormField
            control={control}
            name="confidence"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel de Confianza (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Inseguro</span>
                      <span>Neutral</span>
                      <span>Muy confiado</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Nivel de concentración */}
          <FormField
            control={control}
            name="focusLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel de Concentración (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Distraído</span>
                      <span>Moderado</span>
                      <span>Muy enfocado</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Impulsividad */}
          <FormField
            control={control}
            name="impulsivity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Impulsividad (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Medido</span>
                      <span>Moderado</span>
                      <span>Muy impulsivo</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Nivel de miedo */}
          <FormField
            control={control}
            name="fearLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel de Miedo (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Sin miedo</span>
                      <span>Moderado</span>
                      <span>Muy temeroso</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Nivel de codicia */}
          <FormField
            control={control}
            name="greedLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nivel de Codicia (1-10)</FormLabel>
                <FormControl>
                  <div className="flex flex-col space-y-2">
                    <Slider
                      defaultValue={[field.value || 5]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(vals) => field.onChange(vals[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Conservador</span>
                      <span>Moderado</span>
                      <span>Muy codicioso</span>
                    </div>
                    <span className="text-center font-medium">
                      {field.value || "-"}
                    </span>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Notas emocionales */}
        <FormField
          control={control}
          name="emotionalNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas emocionales</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe en detalle tu estado emocional y cómo afectó a tu operativa..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Explica cómo te sentiste durante diferentes momentos de la operación, qué cambios emocionales experimentaste y cómo influyeron en tus decisiones.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}