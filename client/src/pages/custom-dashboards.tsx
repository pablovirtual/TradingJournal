import { useState, useEffect } from "react";
import { useDashboards, useDeleteDashboard, useDashboard, useDashboardWidgets, useCreateDashboard, useUpdateDashboard } from "@/hooks/use-dashboards";
import { useCustomMetrics } from "@/hooks/use-custom-metrics";
import { Dashboard, DashboardWidget, CustomMetric } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { PlusCircle, Edit, Trash2, AlertCircle, LayoutDashboard, BarChart, LineChart, PieChart, ArrowLeft, Star, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { DashboardFormSchema, DashboardFormData } from "@/lib/validations";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function CustomDashboardsPage() {
  const { data: dashboardsData, isLoading, isError } = useDashboards();
  const { data: metricsData } = useCustomMetrics();
  
  const dashboards = dashboardsData?.data as Dashboard[] || [];
  const metrics = metricsData?.data as CustomMetric[] || [];
  
  const [selectedDashboardId, setSelectedDashboardId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "detail">("list");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);
  const [dashboardToDelete, setDashboardToDelete] = useState<number | null>(null);
  
  const { data: selectedDashboardData } = useDashboard(selectedDashboardId || 0);
  const selectedDashboard = selectedDashboardData?.data as Dashboard | undefined;
  
  const { data: dashboardWidgetsData } = useDashboardWidgets(selectedDashboardId || 0);
  const dashboardWidgets = dashboardWidgetsData?.data as DashboardWidget[] || [];
  
  const createMutation = useCreateDashboard();
  const updateMutation = useUpdateDashboard(selectedDashboardId || 0);
  const deleteMutation = useDeleteDashboard();
  
  const form = useForm<DashboardFormData>({
    resolver: zodResolver(DashboardFormSchema),
    defaultValues: {
      name: "",
      description: "",
      isDefault: false
    }
  });

  // Seleccionar el primer dashboard si hay dashboards y no hay ninguno seleccionado
  useEffect(() => {
    if (dashboards.length > 0 && !selectedDashboardId && viewMode === "list") {
      setSelectedDashboardId(dashboards[0].id);
    }
  }, [dashboards, selectedDashboardId, viewMode]);

  const resetForm = () => {
    form.reset({
      name: "",
      description: "",
      isDefault: false
    });
  };

  const handleViewDashboard = (id: number) => {
    setSelectedDashboardId(id);
    setViewMode("detail");
  };

  const handleBackToList = () => {
    setViewMode("list");
  };

  const handleCreate = () => {
    resetForm();
    setIsCreating(true);
    setIsEditing(false);
  };

  const handleEdit = (dashboard: Dashboard) => {
    form.reset({
      name: dashboard.name,
      description: dashboard.description || "",
      isDefault: dashboard.isDefault
    });
    setSelectedDashboardId(dashboard.id);
    setIsEditing(true);
    setIsCreating(false);
  };

  const handleDelete = (id: number) => {
    setDashboardToDelete(id);
    setAlertDialogOpen(true);
  };

  const confirmDelete = () => {
    if (dashboardToDelete) {
      deleteMutation.mutate(dashboardToDelete);
      if (selectedDashboardId === dashboardToDelete) {
        setSelectedDashboardId(null);
        setViewMode("list");
      }
    }
    setAlertDialogOpen(false);
  };

  const onSubmit = (data: DashboardFormData) => {
    if (isEditing && selectedDashboardId) {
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

  // Determinar el icono adecuado para un widget según su tipo
  const getWidgetIcon = (type: string) => {
    switch (type) {
      case "metric":
        return <BarChart className="h-8 w-8 text-blue-500" />;
      case "chart":
        return <LineChart className="h-8 w-8 text-green-500" />;
      case "goal_progress":
        return <PieChart className="h-8 w-8 text-purple-500" />;
      default:
        return <LayoutDashboard className="h-8 w-8 text-gray-500" />;
    }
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
        <h2 className="text-xl font-semibold">Error al cargar los dashboards</h2>
        <p className="text-gray-500">No se pudieron cargar los dashboards personalizados. Intenta de nuevo más tarde.</p>
      </div>
    );
  }

  // Vista detallada de un dashboard específico
  if (viewMode === "detail" && selectedDashboard) {
    return (
      <div className="container mx-auto py-6 max-w-7xl">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={handleBackToList} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center">
              {selectedDashboard.name}
              {selectedDashboard.isDefault && (
                <Star className="h-5 w-5 text-yellow-500 ml-2" />
              )}
            </h1>
            {selectedDashboard.description && (
              <p className="text-gray-500 mt-1">{selectedDashboard.description}</p>
            )}
          </div>
          <div className="ml-auto flex space-x-2">
            <Button variant="outline" onClick={() => handleEdit(selectedDashboard)}>
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
            <Button variant="outline" className="border-blue-500 text-blue-600 hover:bg-blue-50">
              <PlusCircle className="h-4 w-4 mr-2" />
              Añadir Widget
            </Button>
          </div>
        </div>

        {dashboardWidgets.length === 0 ? (
          <Card className="bg-gray-50 border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <LayoutDashboard className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-medium text-gray-700 mb-2">Sin widgets</h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                Este dashboard no tiene widgets. Añade algunos para visualizar tus métricas y datos de trading.
              </p>
              <Button className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                Añadir primer widget
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardWidgets.map((widget) => (
              <Card key={widget.id} className="overflow-hidden transition-all hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{widget.title}</CardTitle>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-center py-6">
                    {getWidgetIcon(widget.type)}
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 text-sm text-gray-500 flex justify-between">
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {widget.timeframe || "Todo el periodo"}
                  </div>
                  <div>
                    {widget.chartType && `Gráfico: ${widget.chartType}`}
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Vista de lista de dashboards
  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboards Personalizados</h1>
          <p className="text-gray-500 mt-1">
            Crea y gestiona dashboards para visualizar tus métricas de trading
          </p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" />
          Nuevo Dashboard
        </Button>
      </div>

      {dashboards.length === 0 ? (
        <Card className="bg-gray-50 border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <LayoutDashboard className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-medium text-gray-700 mb-2">No hay dashboards personalizados</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              Crea tu primer dashboard personalizado para visualizar tus métricas de trading de manera organizada.
            </p>
            <Button onClick={handleCreate} className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4" />
              Crear primer dashboard
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboards.map((dashboard) => (
            <Card 
              key={dashboard.id} 
              className={cn(
                "overflow-hidden transition-all hover:shadow-md cursor-pointer", 
                selectedDashboardId === dashboard.id && "ring-2 ring-primary ring-opacity-50"
              )}
              onClick={() => setSelectedDashboardId(dashboard.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center">
                    <CardTitle className="text-lg">{dashboard.name}</CardTitle>
                    {dashboard.isDefault && (
                      <Star className="h-4 w-4 text-yellow-500 ml-2" />
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(dashboard);
                    }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(dashboard.id);
                    }}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                {dashboard.description && (
                  <CardDescription className="mt-1">{dashboard.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex justify-center py-6">
                  <LayoutDashboard className="h-12 w-12 text-gray-400" />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center bg-gray-50 pt-3 pb-3">
                <span className="text-sm text-gray-500">
                  {dashboard.isDefault ? "Dashboard predeterminado" : "Dashboard personalizado"}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDashboard(dashboard.id);
                  }}
                >
                  Ver detalles
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog para crear/editar dashboards */}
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {isCreating ? "Crear nuevo dashboard" : "Editar dashboard"}
            </DialogTitle>
            <DialogDescription>
              {isCreating 
                ? "Configura un nuevo dashboard para visualizar tus métricas" 
                : "Modifica la configuración de tu dashboard"}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del dashboard</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Dashboard principal" {...field} />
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
                        placeholder="Describe el propósito de este dashboard" 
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
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Establecer como dashboard predeterminado</FormLabel>
                      <FormDescription>
                        Se mostrará automáticamente al acceder a la sección de dashboards
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              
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
                    isCreating ? "Crear dashboard" : "Actualizar dashboard"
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
              Esta acción eliminará permanentemente el dashboard y todos sus widgets. Esta acción no se puede deshacer.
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