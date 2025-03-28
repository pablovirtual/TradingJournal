import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useReminders, useCreateReminder, useUpdateReminder, useDeleteReminder, Reminder, ReminderFormData } from '@/hooks/use-reminders';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { PageTitle } from '@/components/ui/page-title';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { CalendarIcon, Check, Clock, Plus, MoreVertical, AlertCircle, Bell, Calendar as CalendarIcon2, Edit, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Schema para validación del formulario
const reminderFormSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  description: z.string().optional(),
  scheduledDate: z.string().min(1, 'La fecha es obligatoria'),
  priority: z.string().optional(),
  recurringType: z.string().optional(),
});

type FormData = z.infer<typeof reminderFormSchema>;

export default function RemindersPage() {
  const { toast } = useToast();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [activeTab, setActiveTab] = useState('pending');
  
  // Consultas y mutaciones
  const { data, isLoading, refetch } = useReminders();
  const reminders = data?.data || []; // Accedemos a la propiedad data de la respuesta
  const createReminderMutation = useCreateReminder();
  const updateReminderMutation = useUpdateReminder();
  const deleteReminderMutation = useDeleteReminder();
  
  // Formulario
  const form = useForm<FormData>({
    resolver: zodResolver(reminderFormSchema),
    defaultValues: {
      title: '',
      description: '',
      scheduledDate: '',
      priority: 'medium',
      recurringType: 'none',
    },
  });

  // Recordatorios filtrados según el tab activo
  const filteredReminders = reminders.filter(reminder => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return reminder.status === 'pending';
    if (activeTab === 'completed') return reminder.status === 'completed';
    if (activeTab === 'overdue') return reminder.status === 'overdue';
    return true;
  });

  // Abrir diálogo para editar
  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
    form.reset({
      title: reminder.title,
      description: reminder.description || '',
      scheduledDate: reminder.scheduledDate,
      priority: reminder.priority || 'medium',
      recurringType: reminder.recurringType || 'none',
    });
    setOpenDialog(true);
  };

  // Crear o actualizar recordatorio
  const onSubmit = (data: FormData) => {
    if (editingReminder) {
      updateReminderMutation.mutate(
        {
          id: editingReminder.id,
          data: data as ReminderFormData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Recordatorio actualizado",
              description: "El recordatorio se actualizó correctamente"
            });
            setOpenDialog(false);
            setEditingReminder(null);
            form.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo actualizar el recordatorio",
              variant: "destructive",
            });
          }
        }
      );
    } else {
      createReminderMutation.mutate(
        data as ReminderFormData,
        {
          onSuccess: () => {
            toast({
              title: "Recordatorio creado",
              description: "El recordatorio se creó correctamente"
            });
            setOpenDialog(false);
            form.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo crear el recordatorio",
              variant: "destructive",
            });
          }
        }
      );
    }
  };

  // Marcar como completado
  const handleComplete = (id: number) => {
    const now = new Date().toISOString(); // Usamos ISO string para la fecha
    console.log('Completando recordatorio:', id, now);
    
    updateReminderMutation.mutate(
      {
        id,
        data: { 
          status: 'completed', 
          completedDate: now 
        }
      },
      {
        onSuccess: () => {
          toast({
            title: "Recordatorio completado",
            description: "El recordatorio se marcó como completado"
          });
        },
        onError: (error) => {
          console.error('Error al completar recordatorio:', error);
          toast({
            title: "Error",
            description: "No se pudo completar el recordatorio",
            variant: "destructive",
          });
        }
      }
    );
  };

  // Eliminar recordatorio
  const handleDelete = (id: number) => {
    deleteReminderMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Recordatorio eliminado",
          description: "El recordatorio se eliminó correctamente"
        });
      }
    });
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <PageTitle 
          title="Sistema de Recordatorios" 
          description="Gestiona tus recordatorios para revisar operaciones pasadas y tareas pendientes"
          icon={<Bell className="h-6 w-6" />}
        />
        
        <Button onClick={() => {
          setEditingReminder(null);
          form.reset();
          setOpenDialog(true);
        }}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Recordatorio
        </Button>
      </div>
      
      <Tabs defaultValue="pending" value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="pending">Pendientes</TabsTrigger>
          <TabsTrigger value="completed">Completados</TabsTrigger>
          <TabsTrigger value="overdue">Vencidos</TabsTrigger>
          <TabsTrigger value="all">Todos</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {isLoading ? (
        <div className="flex justify-center my-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredReminders.length === 0 ? (
        <div className="text-center py-12 bg-muted/20 rounded-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay recordatorios</h3>
          <p className="text-muted-foreground">
            {activeTab === 'pending' && "No tienes recordatorios pendientes."}
            {activeTab === 'completed' && "No tienes recordatorios completados."}
            {activeTab === 'overdue' && "No tienes recordatorios vencidos."}
            {activeTab === 'all' && "No hay recordatorios creados."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReminders.map((reminder) => (
            <Card key={reminder.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1 overflow-hidden">
                    <CardTitle className="truncate">{reminder.title}</CardTitle>
                    <CardDescription>
                      <div className="flex items-center mt-1">
                        <CalendarIcon2 className="h-3.5 w-3.5 mr-1" />
                        {format(new Date(reminder.scheduledDate), 'PPP', { locale: es })}
                      </div>
                    </CardDescription>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {reminder.status !== 'completed' && (
                        <DropdownMenuItem onClick={() => handleComplete(reminder.id)}>
                          <Check className="mr-2 h-4 w-4" />
                          Completar
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleEdit(reminder)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleDelete(reminder.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="flex gap-2 mt-2">
                  <Badge variant={
                    reminder.status === 'completed' ? 'outline' : 
                    reminder.status === 'pending' ? 'default' : 
                    'destructive'
                  }>
                    {reminder.status === 'completed' ? 'Completado' : 
                     reminder.status === 'pending' ? 'Pendiente' : 
                     'Vencido'}
                  </Badge>
                  
                  {reminder.priority && (
                    <Badge variant="outline" className={cn(
                      reminder.priority === 'high' ? 'border-red-500 text-red-500' :
                      reminder.priority === 'medium' ? 'border-yellow-500 text-yellow-500' :
                      'border-blue-500 text-blue-500'
                    )}>
                      {reminder.priority === 'high' ? 'Alta' :
                       reminder.priority === 'medium' ? 'Media' : 'Baja'}
                    </Badge>
                  )}
                  
                  {reminder.recurringType && reminder.recurringType !== 'none' && (
                    <Badge variant="outline" className="border-purple-500 text-purple-500">
                      <Clock className="mr-1 h-3 w-3" />
                      Recurrente
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                {reminder.description ? (
                  <p className="text-sm text-muted-foreground">
                    {reminder.description}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Sin descripción
                  </p>
                )}
              </CardContent>
              
              <CardFooter className="pt-1 border-t flex justify-between">
                {reminder.tradeId ? (
                  <span className="text-xs text-muted-foreground flex items-center">
                    Operación: #{reminder.tradeId}
                  </span>
                ) : (
                  <span></span>
                )}
                
                {reminder.status === 'completed' && reminder.completedDate && (
                  <span className="text-xs text-muted-foreground flex items-center">
                    Completado: {format(new Date(reminder.completedDate), 'Pp', { locale: es })}
                  </span>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
      
      {/* Diálogo para crear/editar recordatorio */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingReminder ? "Editar Recordatorio" : "Nuevo Recordatorio"}
            </DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título del recordatorio" {...field} />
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
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descripción del recordatorio (opcional)" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="scheduledDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Fecha programada</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className="w-full pl-3 text-left font-normal"
                            >
                              {field.value ? (
                                format(new Date(field.value), "PPP", { locale: es })
                              ) : (
                                <span>Selecciona una fecha</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value ? new Date(field.value) : undefined}
                            onSelect={(date) => field.onChange(date ? date.toISOString() : '')}
                            locale={es}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridad</FormLabel>
                      <Select 
                        value={field.value} 
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona la prioridad" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Baja</SelectItem>
                          <SelectItem value="medium">Media</SelectItem>
                          <SelectItem value="high">Alta</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="recurringType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recurrencia</FormLabel>
                    <Select 
                      value={field.value} 
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona el tipo de recurrencia" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Sin repetición</SelectItem>
                        <SelectItem value="daily">Diaria</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                        <SelectItem value="monthly">Mensual</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Define si este recordatorio se repite periódicamente
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={createReminderMutation.isPending || updateReminderMutation.isPending}
                >
                  {(createReminderMutation.isPending || updateReminderMutation.isPending) && (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></span>
                  )}
                  {editingReminder ? "Actualizar" : "Crear"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}