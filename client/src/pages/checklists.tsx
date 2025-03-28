import { useState } from 'react';
import { useChecklists, useChecklist, useCreateChecklist, useUpdateChecklist, useDeleteChecklist, useCreateChecklistItem, useUpdateChecklistItem, useDeleteChecklistItem, Checklist, ChecklistFormData, ChecklistItem, ChecklistItemFormData } from '@/hooks/use-checklists';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { PageTitle } from '@/components/ui/page-title';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, CheckSquare, Plus, MoreVertical, Edit, Trash2, Move, Pencil, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Schema para validación del formulario de checklist
const checklistFormSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  description: z.string().optional(),
  checklistType: z.string().min(1, 'El tipo es obligatorio'),
  isDefault: z.boolean().optional(),
});

type ChecklistFormValues = z.infer<typeof checklistFormSchema>;

// Schema para validación del formulario de items
const checklistItemFormSchema = z.object({
  content: z.string().min(3, 'El contenido debe tener al menos 3 caracteres'),
  description: z.string().optional(),
  isRequired: z.boolean().optional(),
});

type ChecklistItemFormValues = z.infer<typeof checklistItemFormSchema>;

export default function ChecklistsPage() {
  const { toast } = useToast();
  const [openDialog, setOpenDialog] = useState(false);
  const [openItemDialog, setOpenItemDialog] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [editingItem, setEditingItem] = useState<ChecklistItem | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [expandedChecklist, setExpandedChecklist] = useState<number | null>(null);
  
  // Consultas y mutaciones
  const { data: checklists = [], isLoading, refetch } = useChecklists();
  const createChecklistMutation = useCreateChecklist();
  const updateChecklistMutation = useUpdateChecklist();
  const deleteChecklistMutation = useDeleteChecklist();
  const createChecklistItemMutation = useCreateChecklistItem();
  const updateChecklistItemMutation = useUpdateChecklistItem();
  const deleteChecklistItemMutation = useDeleteChecklistItem();
  
  // Formulario para checklist
  const checklistForm = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistFormSchema),
    defaultValues: {
      title: '',
      description: '',
      checklistType: 'pre-trade',
      isDefault: false,
    },
  });
  
  // Formulario para items de checklist
  const itemForm = useForm<ChecklistItemFormValues>({
    resolver: zodResolver(checklistItemFormSchema),
    defaultValues: {
      content: '',
      description: '',
      isRequired: false,
    },
  });

  // Checklists filtrados según el tab activo
  const filteredChecklists = checklists.filter(checklist => {
    if (activeTab === 'all') return true;
    return checklist.type === activeTab;
  });

  // Abrir diálogo para editar checklist
  const handleEditChecklist = (checklist: Checklist) => {
    setSelectedChecklist(checklist);
    checklistForm.reset({
      title: checklist.title,
      description: checklist.description || '',
      checklistType: checklist.type,
      isDefault: checklist.isDefault,
    });
    setOpenDialog(true);
  };

  // Abrir diálogo para editar item
  const handleEditItem = (item: ChecklistItem) => {
    setEditingItem(item);
    itemForm.reset({
      content: item.content,
      description: item.description || '',
      isRequired: item.isRequired || false,
    });
    setOpenItemDialog(true);
  };

  // Abrir diálogo para añadir item
  const handleAddItem = (checklist: Checklist) => {
    setSelectedChecklist(checklist);
    setEditingItem(null);
    itemForm.reset({
      content: '',
      description: '',
      isRequired: false,
    });
    setOpenItemDialog(true);
  };

  // Crear o actualizar checklist
  const onSubmitChecklist = (data: ChecklistFormValues) => {
    if (selectedChecklist) {
      updateChecklistMutation.mutate(
        {
          id: selectedChecklist.id,
          data: data as ChecklistFormData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Lista de verificación actualizada",
              description: "La lista se actualizó correctamente"
            });
            setOpenDialog(false);
            setSelectedChecklist(null);
            checklistForm.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo actualizar la lista",
              variant: "destructive",
            });
          }
        }
      );
    } else {
      createChecklistMutation.mutate(
        data as ChecklistFormData,
        {
          onSuccess: () => {
            toast({
              title: "Lista de verificación creada",
              description: "La lista se creó correctamente"
            });
            setOpenDialog(false);
            checklistForm.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo crear la lista",
              variant: "destructive",
            });
          }
        }
      );
    }
  };

  // Crear o actualizar item
  const onSubmitItem = (data: ChecklistItemFormValues) => {
    if (editingItem) {
      updateChecklistItemMutation.mutate(
        {
          id: editingItem.id,
          data: data as ChecklistItemFormData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Ítem actualizado",
              description: "El ítem se actualizó correctamente"
            });
            setOpenItemDialog(false);
            setEditingItem(null);
            itemForm.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo actualizar el ítem",
              variant: "destructive",
            });
          }
        }
      );
    } else if (selectedChecklist) {
      createChecklistItemMutation.mutate(
        {
          checklistId: selectedChecklist.id,
          data: data as ChecklistItemFormData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Ítem creado",
              description: "El ítem se añadió correctamente"
            });
            setOpenItemDialog(false);
            itemForm.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo crear el ítem",
              variant: "destructive",
            });
          }
        }
      );
    }
  };

  // Eliminar checklist
  const handleDeleteChecklist = (id: number) => {
    deleteChecklistMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Lista eliminada",
          description: "La lista de verificación se eliminó correctamente"
        });
      }
    });
  };

  // Eliminar item
  const handleDeleteItem = (itemId: number, checklistId: number) => {
    deleteChecklistItemMutation.mutate(
      { id: itemId, checklistId },
      {
        onSuccess: () => {
          toast({
            title: "Ítem eliminado",
            description: "El ítem se eliminó correctamente"
          });
        }
      }
    );
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <PageTitle 
          title="Listas de Verificación" 
          description="Crea y gestiona listas de verificación para diferentes etapas de tus operaciones"
          icon={<CheckSquare className="h-6 w-6" />}
        />
        
        <Button onClick={() => {
          setSelectedChecklist(null);
          checklistForm.reset();
          setOpenDialog(true);
        }}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Lista
        </Button>
      </div>
      
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="pre-trade">Pre-operación</TabsTrigger>
          <TabsTrigger value="during-trade">Durante operación</TabsTrigger>
          <TabsTrigger value="post-trade">Post-operación</TabsTrigger>
          <TabsTrigger value="custom">Personalizadas</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {isLoading ? (
        <div className="flex justify-center my-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredChecklists.length === 0 ? (
        <div className="text-center py-12 bg-muted/20 rounded-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay listas de verificación</h3>
          <p className="text-muted-foreground">
            Crea tu primera lista de verificación para mejorar tu proceso de trading
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredChecklists.map((checklist) => (
            <Card key={checklist.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center space-x-2">
                      <CardTitle className="truncate">{checklist.title}</CardTitle>
                      {checklist.isDefault && (
                        <Badge variant="outline" className="border-green-500 text-green-500">
                          Predeterminada
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="flex flex-col">
                      Tipo:&nbsp;
                      <span className="flex items-center mt-1">
                        <Badge variant="secondary">
                          {checklist.type === 'pre-trade' ? 'Pre-operación' :
                           checklist.type === 'during-trade' ? 'Durante operación' :
                           checklist.type === 'post-trade' ? 'Post-operación' : 'Personalizada'}
                        </Badge>
                        <span className="text-xs ml-2">
                          {checklist.items?.length || 0} ítems
                        </span>
                      </span>
                    </CardDescription>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditChecklist(checklist)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAddItem(checklist)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Añadir ítem
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleDeleteChecklist(checklist.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              
              <CardContent>
                {checklist.description && (
                  <p className="text-sm text-muted-foreground mb-4">
                    {checklist.description}
                  </p>
                )}
                
                <Accordion
                  type="single"
                  collapsible
                  value={expandedChecklist === checklist.id ? 'items' : undefined}
                  onValueChange={(value) => setExpandedChecklist(value === 'items' ? checklist.id : null)}
                >
                  <AccordionItem value="items" className="border-none">
                    <AccordionTrigger className="py-2 hover:no-underline">
                      <span className="text-sm font-medium">
                        Ver ítems de la lista
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      {checklist.items && checklist.items.length > 0 ? (
                        <ul className="space-y-3 mt-2">
                          {checklist.items.map((item) => (
                            <li key={item.id} className="flex items-start p-2 border rounded-md bg-muted/10">
                              <Checkbox
                                id={`item-${item.id}`}
                                className="mt-0.5 disabled:opacity-100"
                                disabled={true}
                                checked={false}
                              />
                              <div className="ml-3 flex-1">
                                <label
                                  htmlFor={`item-${item.id}`}
                                  className="text-sm font-medium cursor-pointer"
                                >
                                  {item.content}
                                  {item.isRequired && (
                                    <span className="text-red-500 ml-1">*</span>
                                  )}
                                </label>
                                {item.description && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              <div className="flex space-x-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7"
                                  onClick={() => handleEditItem(item)}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7 text-destructive"
                                  onClick={() => handleDeleteItem(item.id, checklist.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground italic py-2">
                          Esta lista no tiene ítems. Añade algunos haciendo clic en "Añadir ítem".
                        </p>
                      )}
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="mt-4"
                        onClick={() => handleAddItem(checklist)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Añadir ítem
                      </Button>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
              
              <CardFooter className="pt-1 border-t">
                <span className="text-xs text-muted-foreground">
                  Creada: {format(new Date(checklist.createdAt), 'Pp', { locale: es })}
                </span>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
      
      {/* Diálogo para crear/editar lista de verificación */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {selectedChecklist ? "Editar Lista de Verificación" : "Nueva Lista de Verificación"}
            </DialogTitle>
            <DialogDescription>
              {selectedChecklist 
                ? "Modifica los detalles de tu lista de verificación existente" 
                : "Crea una nueva lista de verificación para tu flujo de trabajo"}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...checklistForm}>
            <form onSubmit={checklistForm.handleSubmit(onSubmitChecklist)} className="space-y-6">
              <FormField
                control={checklistForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título de la lista" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={checklistForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descripción de la lista (opcional)" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={checklistForm.control}
                name="checklistType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select 
                      value={field.value} 
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona el tipo de lista" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pre-trade">Pre-operación</SelectItem>
                        <SelectItem value="during-trade">Durante operación</SelectItem>
                        <SelectItem value="post-trade">Post-operación</SelectItem>
                        <SelectItem value="custom">Personalizada</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Define en qué fase del trading se utilizará esta lista
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={checklistForm.control}
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Establecer como predeterminada</FormLabel>
                      <FormDescription>
                        Esta lista se utilizará automáticamente en su categoría correspondiente
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={createChecklistMutation.isPending || updateChecklistMutation.isPending}
                >
                  {(createChecklistMutation.isPending || updateChecklistMutation.isPending) && (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></span>
                  )}
                  {selectedChecklist ? "Actualizar" : "Crear"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para crear/editar ítem */}
      <Dialog open={openItemDialog} onOpenChange={setOpenItemDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Editar Ítem" : "Nuevo Ítem"}
            </DialogTitle>
            <DialogDescription>
              {editingItem 
                ? "Modifica los detalles de este ítem" 
                : "Añade un nuevo ítem a tu lista de verificación"}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...itemForm}>
            <form onSubmit={itemForm.handleSubmit(onSubmitItem)} className="space-y-6">
              <FormField
                control={itemForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contenido</FormLabel>
                    <FormControl>
                      <Input placeholder="Contenido del ítem" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={itemForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descripción adicional (opcional)" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={itemForm.control}
                name="isRequired"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Ítem obligatorio</FormLabel>
                      <FormDescription>
                        Marca esta opción si este ítem es obligatorio para completar la lista
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={createChecklistItemMutation.isPending || updateChecklistItemMutation.isPending}
                >
                  {(createChecklistItemMutation.isPending || updateChecklistItemMutation.isPending) && (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></span>
                  )}
                  {editingItem ? "Actualizar" : "Crear"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}