import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { tradeFormSchema, TradeFormData } from "@shared/schema";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Card, 
  CardContent
} from "@/components/ui/card";
import { fileUpload } from "@/lib/file-upload";
import { useRiskCalculator } from "@/hooks/use-risk-calculator";
import { EmotionalTrackingSection } from "@/components/trades/emotional-tracking-section";

interface TradeEntryFormProps {
  onComplete?: () => void;
  tradeData?: any; // Usar el tipo Trade si está disponible
  isEditing?: boolean;
}

export default function TradeEntryForm({ onComplete, tradeData, isEditing = false }: TradeEntryFormProps) {
  const { toast } = useToast();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string>(tradeData?.status || "open");

  // Get user settings for default values
  const { data: settings } = useQuery({
    queryKey: ["/api/settings/1"],
  });

  // Prepare default values, using tradeData if editing
  const defaultValues = isEditing && tradeData
  ? {
      userId: tradeData.userId || 1,
      symbol: tradeData.symbol || "",
      direction: tradeData.direction || "long",
      entryPrice: parseFloat(tradeData.entryPrice) || undefined,
      stopLoss: parseFloat(tradeData.stopLoss) || undefined,
      takeProfit: parseFloat(tradeData.takeProfit) || undefined,
      positionSize: parseFloat(tradeData.positionSize) || undefined,
      exitPrice: tradeData.exitPrice ? parseFloat(tradeData.exitPrice) : undefined,
      closeDate: tradeData.closeDate ? new Date(tradeData.closeDate) : undefined,
      tradeDate: tradeData.tradeDate ? new Date(tradeData.tradeDate) : new Date(),
      notes: tradeData.notes || "",
      status: tradeData.status || "open",
      rsi: tradeData.rsi ? parseFloat(tradeData.rsi) : undefined,
      ac: tradeData.ac ? parseFloat(tradeData.ac) : undefined,
      dominantCycles: tradeData.dominantCycles || undefined,
      support: tradeData.support ? parseFloat(tradeData.support) : undefined,
      resistance: tradeData.resistance ? parseFloat(tradeData.resistance) : undefined,
      emaInclination: tradeData.emaInclination || "up",
      
      // Pattern analysis fields
      setupType: tradeData.setupType || "",
      marketCondition: tradeData.marketCondition || "",
      duration: tradeData.duration ? parseFloat(tradeData.duration) : undefined,
      timeframe: tradeData.timeframe || "",
      entryReason: tradeData.entryReason || "",
      exitReason: tradeData.exitReason || "",
      
      // Emotional tracking fields
      psychologicalState: tradeData.psychologicalState || "",
      emotionalIntensity: tradeData.emotionalIntensity !== undefined ? parseFloat(tradeData.emotionalIntensity) : 5,
      stressLevel: tradeData.stressLevel !== undefined ? parseFloat(tradeData.stressLevel) : 5,
      confidence: tradeData.confidence !== undefined ? parseFloat(tradeData.confidence) : 5,
      focusLevel: tradeData.focusLevel !== undefined ? parseFloat(tradeData.focusLevel) : 5,
      impulsivity: tradeData.impulsivity !== undefined ? parseFloat(tradeData.impulsivity) : 5,
      fearLevel: tradeData.fearLevel !== undefined ? parseFloat(tradeData.fearLevel) : 5,
      greedLevel: tradeData.greedLevel !== undefined ? parseFloat(tradeData.greedLevel) : 5,
      emotionalTrigger: tradeData.emotionalTrigger || "",
      emotionalNotes: tradeData.emotionalNotes || "",
      
      conviction: tradeData.conviction || "",
      lessonLearned: tradeData.lessonLearned || "",
    }
  : {
      userId: 1,
      symbol: "",
      direction: "long",
      entryPrice: undefined,
      stopLoss: undefined,
      takeProfit: undefined,
      positionSize: undefined,
      exitPrice: undefined,
      closeDate: undefined,
      tradeDate: new Date(),
      notes: "",
      status: "open",
      rsi: undefined,
      ac: undefined,
      dominantCycles: undefined,
      support: undefined,
      resistance: undefined,
      emaInclination: "up",
      
      // Pattern analysis fields
      setupType: "",
      marketCondition: "",
      duration: undefined,
      timeframe: "",
      entryReason: "",
      exitReason: "",
      
      // Emotional tracking fields
      psychologicalState: "",
      emotionalIntensity: 5,
      stressLevel: 5,
      confidence: 5,
      focusLevel: 5,
      impulsivity: 5,
      fearLevel: 5,
      greedLevel: 5,
      emotionalTrigger: "",
      emotionalNotes: "",
      
      conviction: "",
      lessonLearned: "",
    };

  // Initialize form 
  const form = useForm<TradeFormData>({
    resolver: zodResolver(tradeFormSchema),
    defaultValues
  });

  // Calculate risk/reward ratio
  const { entryPrice, stopLoss, takeProfit, direction } = form.watch();
  const formStatus = form.watch("status");
  const { calculateRiskReward } = useRiskCalculator();
  const riskRewardRatio = calculateRiskReward(
    direction, 
    Number(entryPrice), 
    Number(stopLoss), 
    Number(takeProfit)
  );

  // Cargar imagen existente si estamos en modo edición
  useEffect(() => {
    if (isEditing && tradeData && tradeData.imageUrl) {
      setImagePreview(tradeData.imageUrl);
    }
  }, [isEditing, tradeData]);
  
  // Actualizar el estado local cuando cambie el valor del status en el formulario
  useEffect(() => {
    const currentStatus = form.watch("status");
    setStatus(currentStatus || "open");
  }, [form]);

  // Create trade mutation
  const createTradeMutation = useMutation({
    mutationFn: async (data: TradeFormData) => {
      try {
        const formData = new FormData();
        
        if (imageFile) {
          formData.append("image", imageFile);
        }
        
        // Verificar que la fecha y hora se están enviando correctamente
        console.log("Fecha y hora seleccionadas antes de enviar:", data.tradeDate, 
          "Día:", data.tradeDate.getDate(),
          "Mes:", data.tradeDate.getMonth() + 1,
          "Año:", data.tradeDate.getFullYear(),
          "Hora:", data.tradeDate.getHours(),
          "Minutos:", data.tradeDate.getMinutes()
        );
        
        // Include calculated R:R ratio and ensure all required fields are present
        const tradeData = {
          ...data,
          riskRewardRatio,
          // Asegurarse de tener todos los campos numéricos como strings
          entryPrice: String(data.entryPrice),
          stopLoss: String(data.stopLoss),
          takeProfit: String(data.takeProfit),
          positionSize: String(data.positionSize),
          userId: 1,
          tradeDate: data.tradeDate.toISOString()
        };
        
        // Si el estado es "closed", asegurarnos de que tenga exitPrice y closeDate
        if (data.status === "closed") {
          // Verificar si falta exitPrice y añadir uno por defecto si es necesario
          if (!data.exitPrice) {
            console.warn("Trade marked as closed but missing exitPrice. Using entryPrice as fallback.");
            tradeData.exitPrice = String(data.entryPrice);
          } else {
            tradeData.exitPrice = String(data.exitPrice);
          }
          
          // Verificar si falta closeDate y añadir uno por defecto si es necesario
          if (!data.closeDate) {
            console.warn("Trade marked as closed but missing closeDate. Using current date as fallback.");
            tradeData.closeDate = new Date().toISOString();
          } else {
            tradeData.closeDate = data.closeDate.toISOString();
          }
          
          // Calcular P/L si tanto el precio de entrada como de salida están presentes
          const entryPrice = Number(data.entryPrice);
          const exitPrice = Number(tradeData.exitPrice);
          const positionSize = Number(data.positionSize);
          
          if (data.direction === "long") {
            tradeData.profitLoss = String((exitPrice - entryPrice) * positionSize);
            tradeData.profitLossPercentage = String(((exitPrice - entryPrice) / entryPrice) * 100);
          } else { // short
            tradeData.profitLoss = String((entryPrice - exitPrice) * positionSize);
            tradeData.profitLossPercentage = String(((entryPrice - exitPrice) / entryPrice) * 100);
          }
          
          // Determinar si la operación es ganadora
          tradeData.isWin = Number(tradeData.profitLoss) > 0;
        } else {
          // Para operaciones que no están cerradas, añadir campos de salida solo si existen
          if (data.exitPrice) {
            tradeData.exitPrice = String(data.exitPrice);
          }
          
          if (data.closeDate) {
            tradeData.closeDate = data.closeDate.toISOString();
          }
        }
        
        console.log("Datos a enviar:", tradeData);
        formData.append("tradeData", JSON.stringify(tradeData));
        
        const response = await fileUpload("/api/trades", formData);
        return response;
      } catch (error) {
        console.error("Error en mutación de creación:", error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con trades y estadísticas
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trades?userId=1"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Trade creado",
        description: "Tu operación ha sido guardada correctamente",
      });
      form.reset();
      setImageFile(null);
      setImagePreview(null);
      if (onComplete) onComplete();
    },
    onError: (error: any) => {
      // Tratar de extraer el mensaje de error más detallado si existe
      let errorMessage = String(error);
      
      try {
        if (error.message && error.message.includes("{")) {
          const errorData = JSON.parse(error.message.substring(error.message.indexOf("{")));
          if (errorData.message) {
            errorMessage = errorData.message;
            
            // Si hay errores de validación específicos, mostrarlos
            if (errorData.errors && errorData.errors.length > 0) {
              errorMessage += ": " + errorData.errors.map((e: any) => e.message).join(", ");
            }
          }
        }
      } catch (parseError) {
        console.error("Error parseando mensaje de error:", parseError);
      }
      
      toast({
        title: "Error",
        description: `Error al crear la operación: ${errorMessage}`,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      
      // Create a preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Edit trade mutation
  const updateTradeMutation = useMutation({
    mutationFn: async (data: TradeFormData) => {
      try {
        const formData = new FormData();
        
        if (imageFile) {
          formData.append("image", imageFile);
        }
        
        // Verificar que la fecha y hora se están enviando correctamente
        console.log("UPDATE - Fecha y hora seleccionadas antes de enviar:", data.tradeDate, 
          "Día:", data.tradeDate.getDate(),
          "Mes:", data.tradeDate.getMonth() + 1,
          "Año:", data.tradeDate.getFullYear(),
          "Hora:", data.tradeDate.getHours(),
          "Minutos:", data.tradeDate.getMinutes()
        );
        
        // Preparar datos para enviar al API
        const updatedTradeData = {
          ...data,
          riskRewardRatio,
          // Convertir campos numéricos a string
          entryPrice: String(data.entryPrice),
          stopLoss: String(data.stopLoss),
          takeProfit: String(data.takeProfit),
          positionSize: String(data.positionSize),
          userId: 1,
          tradeDate: data.tradeDate.toISOString()
        };
        
        // Si el estado es "closed", asegurarnos de que tenga exitPrice y closeDate
        if (data.status === "closed") {
          // Verificar si falta exitPrice y añadir uno por defecto si es necesario
          if (!data.exitPrice) {
            console.warn("Trade marked as closed but missing exitPrice. Using entryPrice as fallback.");
            updatedTradeData.exitPrice = String(data.entryPrice);
          } else {
            updatedTradeData.exitPrice = String(data.exitPrice);
          }
          
          // Verificar si falta closeDate y añadir uno por defecto si es necesario
          if (!data.closeDate) {
            console.warn("Trade marked as closed but missing closeDate. Using current date as fallback.");
            updatedTradeData.closeDate = new Date().toISOString();
          } else {
            updatedTradeData.closeDate = data.closeDate.toISOString();
          }
        } else {
          // Para operaciones que no están cerradas, añadir campos de salida solo si existen
          if (data.exitPrice) {
            updatedTradeData.exitPrice = String(data.exitPrice);
          }
          
          if (data.closeDate) {
            updatedTradeData.closeDate = data.closeDate.toISOString();
          }
        }
        
        // Calcular P/L si tanto el precio de entrada como de salida están presentes
        if (updatedTradeData.exitPrice && data.entryPrice && data.positionSize) {
          const entryPrice = Number(data.entryPrice);
          const exitPrice = Number(updatedTradeData.exitPrice);
          const positionSize = Number(data.positionSize);
          
          if (data.direction === "long") {
            updatedTradeData.profitLoss = String((exitPrice - entryPrice) * positionSize);
            updatedTradeData.profitLossPercentage = String(((exitPrice - entryPrice) / entryPrice) * 100);
          } else { // short
            updatedTradeData.profitLoss = String((entryPrice - exitPrice) * positionSize);
            updatedTradeData.profitLossPercentage = String(((entryPrice - exitPrice) / entryPrice) * 100);
          }
          
          // Determinar si la operación es ganadora
          updatedTradeData.isWin = Number(updatedTradeData.profitLoss) > 0;
        }
        
        console.log("Actualizando datos:", updatedTradeData);
        formData.append("tradeData", JSON.stringify(updatedTradeData));
        
        // Usar PUT para actualizar la operación existente
        const response = await fileUpload(`/api/trades/${tradeData.id}`, formData, 'PUT');
        return response;
      } catch (error) {
        console.error("Error en mutación de actualización:", error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con trades y estadísticas
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trades?userId=1"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Trade actualizado",
        description: "Tu operación ha sido actualizada correctamente",
      });
      if (onComplete) onComplete();
    },
    onError: (error: any) => {
      // Extraer mensaje de error
      let errorMessage = String(error);
      
      try {
        if (error.message && error.message.includes("{")) {
          const errorData = JSON.parse(error.message.substring(error.message.indexOf("{")));
          if (errorData.message) {
            errorMessage = errorData.message;
            if (errorData.errors && errorData.errors.length > 0) {
              errorMessage += ": " + errorData.errors.map((e: any) => e.message).join(", ");
            }
          }
        }
      } catch (parseError) {
        console.error("Error parseando mensaje de error:", parseError);
      }
      
      toast({
        title: "Error",
        description: `Error al actualizar la operación: ${errorMessage}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TradeFormData) => {
    if (isEditing && tradeData) {
      updateTradeMutation.mutate(data);
    } else {
      createTradeMutation.mutate(data);
    }
  };

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="symbol"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Símbolo/Activo</FormLabel>
                    <FormControl>
                      <Input placeholder="ej. EURUSD, AAPL" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección</FormLabel>
                    <Select 
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar dirección" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="long">Compra</SelectItem>
                        <SelectItem value="short">Venta</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="entryPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio de Entrada</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.00001" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="stopLoss"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stop Loss</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.00001" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="takeProfit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Toma de Beneficios</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.00001" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {riskRewardRatio > 0 && (
              <div className="bg-blue-50 p-3 rounded-md border border-blue-200">
                <p className="text-sm text-blue-800 font-medium">
                  Calculated Risk/Reward Ratio: {riskRewardRatio.toFixed(2)}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="positionSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tamaño de Posición</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="Amount" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado de la Operación</FormLabel>
                    <Select 
                      defaultValue={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        setStatus(value);
                      }}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tradeDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha y Hora de Entrada</FormLabel>
                    <FormControl>
                      <Input 
                        type="datetime-local" 
                        value={field.value instanceof Date ? field.value.toISOString().slice(0, 16) : ""} 
                        onChange={(e) => {
                          if (e.target.value) {
                            // Formato recibido: YYYY-MM-DDThh:mm (ejemplo: 2023-12-31T15:30)
                            // Debemos preservar la hora exacta seleccionada por el usuario
                            // 1. Extraer fecha y hora del valor seleccionado
                            const rawValue = e.target.value;
                            console.log("Valor raw del campo:", rawValue);
                            
                            // 2. Crear fecha con la hora exacta seleccionada
                            const [datePart, timePart] = rawValue.split('T');
                            const [year, month, day] = datePart.split('-').map(Number);
                            const [hours, minutes] = timePart.split(':').map(Number);
                            
                            // Crear un objeto Date que represente la fecha y hora LOCAL seleccionada
                            // Para evitar que Date ajuste automáticamente la zona horaria, usamos UTC
                            // para mantener los valores exactos que el usuario seleccionó
                            // (Las fechas en JS se almacenan internamente en UTC pero se manipulan en zona horaria local)
                            const date = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0, 0));
                            
                            console.log("Nueva estrategia - Fecha creada con UTC:", 
                              date.toISOString(), 
                              "Componentes:", {
                                año: year, mes: month, día: day,
                                hora: hours, minutos: minutes
                              });
                              
                            field.onChange(date);
                          } else {
                            field.onChange(null);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormLabel>Captura del Gráfico</FormLabel>
              <div 
                className="border-2 border-dashed border-neutral-300 rounded-md p-4 text-center mt-1 cursor-pointer"
                onClick={() => document.getElementById("chart-upload")?.click()}
              >
                {imagePreview ? (
                  <div className="relative">
                    <img 
                      src={imagePreview} 
                      alt="Chart preview" 
                      className="max-h-48 mx-auto rounded-md"
                    />
                    <Button 
                      type="button" 
                      variant="secondary" 
                      size="sm" 
                      className="mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                    >
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="text-muted-foreground mb-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6 mx-auto mb-2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                        />
                      </svg>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Drag and drop a file here, or{" "}
                      <span className="text-primary font-medium">browse</span>
                    </p>
                  </>
                )}
                <input
                  id="chart-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <FormLabel>Indicadores Técnicos</FormLabel>
                <div className="space-y-4 mt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="rsi"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-12 text-muted-foreground">RSI:</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Value" {...field} className="w-full" />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="ac"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-12 text-muted-foreground">A/C:</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.0001" placeholder="Value" {...field} className="w-full" />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="dominantCycles"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center">
                          <FormLabel className="w-36 text-muted-foreground">Dominant Cycles:</FormLabel>
                          <Select 
                            value={field.value || ""}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Seleccionar" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="arriba">Arriba</SelectItem>
                              <SelectItem value="rango">Rango</SelectItem>
                              <SelectItem value="abajo">Abajo</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              
              <div>
                <FormLabel>Soporte & Resistencia</FormLabel>
                <div className="space-y-4 mt-2">
                  <FormField
                    control={form.control}
                    name="support"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center">
                          <FormLabel className="w-24 text-muted-foreground">Support:</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.00001" placeholder="Value" {...field} className="w-full" />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="resistance"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center">
                          <FormLabel className="w-24 text-muted-foreground">Resistance:</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.00001" placeholder="Value" {...field} className="w-full" />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="emaInclination"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center">
                          <FormLabel className="w-36 text-muted-foreground">Inclinación EMA:</FormLabel>
                          <Select 
                            defaultValue={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Seleccionar" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="up">Ascendente</SelectItem>
                              <SelectItem value="down">Descendente</SelectItem>
                              <SelectItem value="sideways">Lateral</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-primary mb-2">Análisis de Patrones</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <FormField
                  control={form.control}
                  name="setupType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Setup</FormLabel>
                      <Select
                        value={field.value || ""}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Tipo de setup" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="breakout">Ruptura</SelectItem>
                          <SelectItem value="pullback">Retroceso</SelectItem>
                          <SelectItem value="reversal">Reversión</SelectItem>
                          <SelectItem value="trend-following">Seguimiento de Tendencia</SelectItem>
                          <SelectItem value="support-resistance">Soporte/Resistencia</SelectItem>
                          <SelectItem value="gap-fill">Relleno de Hueco</SelectItem>
                          <SelectItem value="swing">Swing</SelectItem>
                          <SelectItem value="scalp">Scalping</SelectItem>
                          <SelectItem value="other">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="marketCondition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condición del Mercado</FormLabel>
                      <Select
                        value={field.value || ""}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Condición del mercado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="trending">Tendencia</SelectItem>
                          <SelectItem value="ranging">Rango</SelectItem>
                          <SelectItem value="volatile">Volátil</SelectItem>
                          <SelectItem value="calm">Calmado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timeframe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Marco Temporal</FormLabel>
                      <Select
                        value={field.value || ""}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Marco temporal utilizado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1m">1 minuto</SelectItem>
                          <SelectItem value="5m">5 minutos</SelectItem>
                          <SelectItem value="15m">15 minutos</SelectItem>
                          <SelectItem value="30m">30 minutos</SelectItem>
                          <SelectItem value="1h">1 hora</SelectItem>
                          <SelectItem value="4h">4 horas</SelectItem>
                          <SelectItem value="1d">Diario</SelectItem>
                          <SelectItem value="1w">Semanal</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duración (días)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Duración en días" {...field} />
                      </FormControl>
                      <FormDescription className="text-xs">
                        Duración aproximada de la operación en días
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conviction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nivel de Convicción</FormLabel>
                      <Select
                        value={field.value || ""}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Nivel de convicción" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="high">Alta</SelectItem>
                          <SelectItem value="medium">Media</SelectItem>
                          <SelectItem value="low">Baja</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="psychologicalState"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado Psicológico</FormLabel>
                      <Select
                        value={field.value || ""}
                        onValueChange={(value) => {
                          console.log("Estado psicológico seleccionado:", value);
                          field.onChange(value);
                        }}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona tu estado psicológico" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="calm">Calmado</SelectItem>
                          <SelectItem value="focused">Concentrado</SelectItem>
                          <SelectItem value="anxious">Ansioso</SelectItem>
                          <SelectItem value="stressed">Estresado</SelectItem>
                          <SelectItem value="euphoric">Eufórico</SelectItem>
                          <SelectItem value="depressed">Deprimido</SelectItem>
                          <SelectItem value="frustrated">Frustrado</SelectItem>
                          <SelectItem value="insecure">Inseguro</SelectItem>
                          <SelectItem value="confident">Confiado</SelectItem>
                          <SelectItem value="impatient">Impaciente</SelectItem>
                          <SelectItem value="fearful">Temeroso</SelectItem>
                          <SelectItem value="greedy">Codicioso</SelectItem>
                          <SelectItem value="impulsive">Impulsivo</SelectItem>
                          <SelectItem value="tired">Cansado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Selecciona cómo te sentías durante esta operación
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <FormField
                control={form.control}
                name="entryReason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Razón de Entrada</FormLabel>
                    <FormControl>
                      <Textarea placeholder="¿Por qué entraste en esta operación?" {...field} className="h-20 resize-none" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="exitReason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Razón de Salida</FormLabel>
                    <FormControl>
                      <Textarea placeholder="¿Por qué saliste o planeas salir de esta operación?" {...field} className="h-20 resize-none" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Estado de la operación */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado de la Operación</FormLabel>
                  <Select 
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="open">Abierta</SelectItem>
                      <SelectItem value="closed">Cerrada</SelectItem>
                      <SelectItem value="cancelled">Cancelada</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Campos de cierre de operación - se muestran solo cuando el estado es "closed" */}
            {status === "closed" && (
              <div className="space-y-4 border border-neutral-200 rounded-md p-4 mt-4">
                <h3 className="text-sm font-medium">Detalles de Cierre de Operación</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="exitPrice"
                    render={({ field: { value, onChange, ...fieldProps } }) => (
                      <FormItem>
                        <FormLabel>Precio de Salida</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.00001" 
                            placeholder="0.00" 
                            value={value || ""} 
                            onChange={(e) => {
                              const newValue = e.target.value ? parseFloat(e.target.value) : null;
                              onChange(newValue);
                              console.log("Nuevo precio de salida:", newValue);
                            }}
                            {...fieldProps} 
                          />
                        </FormControl>
                        <FormDescription>
                          Precio al que cerraste la operación
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="closeDate"
                    render={({ field: { value, onChange, ...fieldProps } }) => (
                      <FormItem>
                        <FormLabel>Fecha y Hora de Cierre</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local" 
                            value={value instanceof Date ? value.toISOString().slice(0, 16) : ""} 
                            onChange={(e) => {
                              if (e.target.value) {
                                // Formato recibido: YYYY-MM-DDThh:mm (ejemplo: 2023-12-31T15:30)
                                const rawValue = e.target.value;
                                console.log("Valor raw del campo closeDate:", rawValue);
                                
                                const [datePart, timePart] = rawValue.split('T');
                                const [year, month, day] = datePart.split('-').map(Number);
                                const [hours, minutes] = timePart.split(':').map(Number);
                                
                                // Usar UTC para mantener los valores exactos que el usuario seleccionó
                                const date = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0, 0));
                                console.log("Fecha de cierre creada:", date.toISOString());
                                
                                // Actualizar el valor en el formulario
                                onChange(date);
                                
                                // Forzar la actualización del campo exitPrice si está vacío
                                const formValues = form.getValues();
                                if (!formValues.exitPrice) {
                                  const exitPriceField = form.getValues("entryPrice");
                                  form.setValue("exitPrice", exitPriceField);
                                }
                              } else {
                                onChange(null);
                              }
                            }}
                            {...fieldProps}
                          />
                        </FormControl>
                        <FormDescription>
                          Selecciona la fecha y hora en que cerraste la operación
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Notas de la operación, estrategia aplicada, condiciones del mercado, etc." 
                      className="h-20 resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sección de Seguimiento Emocional */}
            <EmotionalTrackingSection 
              form={form} 
              className="mt-8"
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => form.reset()}>
                Reiniciar
              </Button>
              <Button 
                type="submit" 
                disabled={createTradeMutation.isPending || updateTradeMutation.isPending}
                onClick={() => {
                  // Verificar si es una operación cerrada y tiene los datos necesarios
                  if (status === "closed") {
                    const formValues = form.getValues();
                    
                    // Si falta precio de salida, usar precio de entrada
                    if (!formValues.exitPrice) {
                      form.setValue("exitPrice", formValues.entryPrice);
                    }
                    
                    // Si falta fecha de cierre, usar fecha actual
                    if (!formValues.closeDate) {
                      const now = new Date();
                      // Crear fecha UTC para mantener exactamente los valores
                      const date = new Date(Date.UTC(
                        now.getFullYear(),
                        now.getMonth(),
                        now.getDate(),
                        now.getHours(),
                        now.getMinutes(),
                        0,
                        0
                      ));
                      form.setValue("closeDate", date);
                    }

                    console.log("Estado final del formulario antes de enviar:", form.getValues());
                  }
                }}
              >
                {(createTradeMutation.isPending || updateTradeMutation.isPending) ? 
                  "Guardando..." : "Guardar Operación"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
