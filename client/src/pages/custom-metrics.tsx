import { useState } from "react";
import { useCustomMetrics, useDeleteCustomMetric } from "@/hooks/use-custom-metrics";
import { CustomMetric } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, AlertCircle, FileText, BarChart } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { customMetricFormSchema } from "@/lib/validations";
import { z } from "zod";
import { useCreateCustomMetric, useUpdateCustomMetric } from "@/hooks/use-custom-metrics";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function CustomMetricsPage() {
  const { data: metricsData, isLoading, isError } = useCustomMetrics();
  const metrics = metricsData?.data as CustomMetric[] || [];
  
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<CustomMetric | null>(null);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [metricToDelete, setMetricToDelete] = useState<number | null>(null);
  
  const createMutation = useCreateCustomMetric();
  const updateMutation = useUpdateCustomMetric(selectedMetric?.id || 0);
  const deleteMutation = useDeleteCustomMetric();
  
  // Definimos el tipo para el formulario basado en el esquema Zod
  type CustomMetricFormData = z.infer<typeof customMetricFormSchema>;
  
  const form = useForm<CustomMetricFormData>({
    resolver: zodResolver(customMetricFormSchema),
    defaultValues: {
      name: "",
      description: "",
      formula: "",
      variables: {}
    }
  });

  const resetForm = () => {
    form.reset({
      name: "",
      description: "",
      formula: "",
      variables: {}
    });
  };

  const handleCreate = () => {
    setSelectedMetric(null);
    resetForm();
    setIsCreating(true);
    setIsEditing(false);
  };

  const handleEdit = (metric: CustomMetric) => {
    setSelectedMetric(metric);
    form.reset({
      name: metric.name,
      description: metric.description || "",
      formula: metric.formula,
      variables: metric.variables || {}
    });
    setIsEditing(true);
    setIsCreating(false);
  };

  const handleDelete = (id: number) => {
    setMetricToDelete(id);
    setAlertDialogOpen(true);
  };

  const confirmDelete = () => {
    if (metricToDelete) {
      deleteMutation.mutate(metricToDelete);
    }
    setAlertDialogOpen(false);
  };

  const onSubmit = (data: CustomMetricFormData) => {
    if (isEditing && selectedMetric) {
      updateMutation.mutate(data);
      setIsEditing(false);
    } else if (isCreating) {
      createMutation.mutate({
        ...data,
        userId: 0 // Será reemplazado por el backend con el ID del usuario autenticado
      });
      setIsCreating(false);
    }
    resetForm();
  };

  // Componente para renderizar variables en la fórmula
  const renderVariables = (variables?: Record<string, string> | null) => {
    // Convertir null a undefined y proporcionar un objeto vacío como valor predeterminado
    const safeVariables = variables || {};
    
    if (Object.keys(safeVariables).length === 0) {
      return <span className="text-gray-400">No hay variables definidas</span>;
    }

    return (
      <div className="grid grid-cols-2 gap-2 text-sm">
        {Object.entries(safeVariables).map(([key, value]) => (
          <div key={key} className="flex gap-2">
            <span className="font-medium">{key}:</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h2 className="text-xl font-semibold">Error al cargar las métricas</h2>
        <p className="text-gray-500">No se pudieron cargar las métricas personalizadas. Intenta de nuevo más tarde.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Métricas Personalizadas</h1>
          <p className="text-gray-500 mt-1">
            Crea y gestiona tus propias métricas para analizar tu rendimiento de trading.
          </p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" />
          Nueva Métrica
        </Button>
      </div>

      {metrics.length === 0 ? (
        <Card className="bg-gray-50 border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-medium text-gray-700 mb-2">No hay métricas personalizadas</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              Crea tu primera métrica personalizada para comenzar a medir aspectos específicos de tu rendimiento de trading.
            </p>
            <Button onClick={handleCreate} className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4" />
              Crear primera métrica
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {metrics.map((metric) => (
            <Card key={metric.id} className="overflow-hidden transition-all hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{metric.name}</CardTitle>
                    {metric.description && (
                      <CardDescription className="mt-1">{metric.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(metric)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(metric.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Fórmula</h4>
                    <div className="bg-gray-50 p-2 rounded text-sm font-mono">
                      {metric.formula}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Variables</h4>
                    <div className="p-2 rounded">
                      {renderVariables(metric.variables)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog para crear/editar métricas */}
      <Dialog 
        open={isCreating || isEditing} 
        onOpenChange={(open) => {
          if (!open) {
            setIsCreating(false);
            setIsEditing(false);
            resetForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {isCreating ? "Crear nueva métrica" : "Editar métrica"}
            </DialogTitle>
            <DialogDescription>
              {isCreating 
                ? "Define una nueva métrica personalizada para medir tu rendimiento" 
                : "Modifica los datos de tu métrica personalizada"}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la métrica</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Rentabilidad ajustada al riesgo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción (opcional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe qué mide esta métrica y cómo interpretarla" 
                        className="resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="formula"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fórmula</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Ej. (ganancias_totales / perdidas_totales) * 100" 
                        className="font-mono resize-none" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Puedes usar funciones matemáticas y referencias a variables predefinidas. Consulta la documentación para más detalles.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Variables section (simplified for now) */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Variables (Opcional)</Label>
                </div>
                <div className="bg-gray-50 p-3 rounded border">
                  <p className="text-sm text-gray-500">
                    Las variables permiten definir elementos reutilizables en tu fórmula. Puedes referenciar a métricas del sistema como "winRate", "profitFactor", etc.
                  </p>
                </div>
              </div>
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsCreating(false);
                    setIsEditing(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Guardando...
                    </span>
                  ) : (
                    isCreating ? "Crear métrica" : "Actualizar métrica"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <AlertDialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la métrica personalizada y todos sus datos asociados. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              {deleteMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Eliminando...
                </span>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}