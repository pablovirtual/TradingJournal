import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import {
  tradingGoalFormSchema,
  type TradingGoalFormData,
  type TradingGoal
} from "@shared/schema";
import { useTradingGoals } from "@/hooks/use-trading-goals";
import { useToast } from "@/hooks/use-toast";

interface GoalFormProps {
  onComplete?: () => void;
  defaultValues?: Partial<TradingGoalFormData>;
  existingGoal?: TradingGoal;
  isEditing?: boolean;
}

export default function GoalForm({ 
  onComplete, 
  defaultValues,
  existingGoal,
  isEditing = false
}: GoalFormProps) {
  const { createGoal, updateGoal, isCreating, isUpdating } = useTradingGoals();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Default form values
  const formDefaults: Partial<TradingGoalFormData> = {
    userId: 1, // Default user
    title: "",
    description: "",
    targetValue: 0,
    goalType: "profit",
    timeframeType: "monthly",
    startDate: new Date(),
    endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
    reminderFrequency: "weekly",
    isPublic: false,
    ...defaultValues
  };

  // Initialize form
  const form = useForm<TradingGoalFormData>({
    resolver: zodResolver(tradingGoalFormSchema),
    defaultValues: formDefaults,
  });

  const onSubmit = async (data: TradingGoalFormData) => {
    try {
      setIsSubmitting(true);
      
      if (isEditing && existingGoal) {
        await updateGoal({
          id: existingGoal.id,
          data: {
            ...data,
            currentValue: existingGoal.currentValue,
            status: existingGoal.status
          }
        });
        toast({
          title: "Meta Actualizada",
          description: "Tu meta de trading ha sido actualizada exitosamente."
        });
      } else {
        await createGoal(data);
        toast({
          title: "Meta Creada",
          description: "Tu nueva meta de trading ha sido creada exitosamente."
        });
      }
      
      form.reset(formDefaults);
      
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error("Error saving goal:", error);
      toast({
        title: "Error",
        description: "Hubo un problema al guardar tu meta. Por favor, intenta nuevamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Título de la Meta</FormLabel>
              <FormControl>
                <Input placeholder="ej., Meta Mensual de Beneficios" {...field} />
              </FormControl>
              <FormDescription>
                Dale a tu meta de trading un título claro y conciso.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe tu meta en detalle..."
                  className="min-h-[100px] resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Añade detalles sobre lo que quieres lograr.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="goalType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Meta</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un tipo de meta" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="profit">Cantidad de Beneficio</SelectItem>
                    <SelectItem value="profit_percentage">Crecimiento de Cuenta %</SelectItem>
                    <SelectItem value="win_rate">Tasa de Aciertos %</SelectItem>
                    <SelectItem value="trade_count">Número de Operaciones</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Selecciona el tipo de meta que quieres establecer.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="targetValue"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor Objetivo</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Ingresa tu objetivo" 
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
                <FormDescription>
                  El valor que aspiras alcanzar con esta meta.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="timeframeType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Período de Tiempo</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un período de tiempo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="daily">Diario</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensual</SelectItem>
                    <SelectItem value="quarterly">Trimestral</SelectItem>
                    <SelectItem value="yearly">Anual</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Selecciona el período de tiempo para tu meta.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="reminderFrequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frecuencia de Recordatorios</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona la frecuencia de recordatorios" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="daily">Diario</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensual</SelectItem>
                    <SelectItem value="never">Nunca</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  ¿Con qué frecuencia quieres recibir recordatorios sobre esta meta?
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Fecha de Inicio</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Elige una fecha</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription>
                  La fecha en la que quieres empezar a seguir esta meta.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Fecha de Finalización</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Elige una fecha</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date(form.getValues().startDate)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription>
                  La fecha para la cual quieres alcanzar esta meta.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="isPublic"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">
                  Hacer Meta Pública
                </FormLabel>
                <FormDescription>
                  Cuando está activado, esta meta será visible para otros traders (si la función de compartir está implementada).
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-4">
          {onComplete && (
            <Button type="button" variant="outline" onClick={onComplete}>
              Cancelar
            </Button>
          )}
          <Button 
            type="submit" 
            disabled={isSubmitting || isCreating || isUpdating}
          >
            {isSubmitting ? 
              (isEditing ? "Actualizando..." : "Creando...") : 
              (isEditing ? "Actualizar Meta" : "Crear Meta")
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}