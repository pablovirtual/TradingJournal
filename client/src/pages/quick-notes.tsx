import { useState } from 'react';
import { useQuickNotes, useCreateQuickNote, useUpdateQuickNote, useDeleteQuickNote, QuickNote, QuickNoteFormData } from '@/hooks/use-quick-notes';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { PageTitle } from '@/components/ui/page-title';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, StickyNote, Plus, MoreVertical, Edit, Trash2, Archive, Clock, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

// Schema para validación del formulario
const quickNoteFormSchema = z.object({
  content: z.string().min(3, 'El contenido debe tener al menos 3 caracteres'),
  tags: z.string().optional().transform(val => val ? val.split(',').map(tag => tag.trim()).filter(Boolean) : []),
  color: z.string().optional(),
});

type FormData = z.infer<typeof quickNoteFormSchema>;

// Colores disponibles para las notas
const noteColors = [
  { value: 'default', label: 'Por defecto', bg: 'bg-white' },
  { value: 'red', label: 'Rojo', bg: 'bg-red-50' },
  { value: 'orange', label: 'Naranja', bg: 'bg-orange-50' },
  { value: 'yellow', label: 'Amarillo', bg: 'bg-yellow-50' },
  { value: 'green', label: 'Verde', bg: 'bg-green-50' },
  { value: 'blue', label: 'Azul', bg: 'bg-blue-50' },
  { value: 'purple', label: 'Púrpura', bg: 'bg-purple-50' },
  { value: 'pink', label: 'Rosa', bg: 'bg-pink-50' },
];

export default function QuickNotesPage() {
  const { toast } = useToast();
  const [openDialog, setOpenDialog] = useState(false);
  const [editingNote, setEditingNote] = useState<QuickNote | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  
  // Consultas y mutaciones
  const { data: quickNotes = [], isLoading, refetch } = useQuickNotes(activeTab === 'all');
  const createNoteMutation = useCreateQuickNote();
  const updateNoteMutation = useUpdateQuickNote();
  const deleteNoteMutation = useDeleteQuickNote();
  
  // Formulario
  const form = useForm<FormData>({
    resolver: zodResolver(quickNoteFormSchema),
    defaultValues: {
      content: '',
      tags: '',
      color: 'default',
    },
  });

  // Notas filtradas según el tab activo
  const filteredNotes = quickNotes.filter(note => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return !note.isArchived;
    if (activeTab === 'archived') return note.isArchived;
    return true;
  });

  // Obtener el color de fondo para una nota
  const getNoteBgColor = (colorValue: string | undefined) => {
    const color = noteColors.find(c => c.value === colorValue);
    return color ? color.bg : 'bg-white';
  };

  // Abrir diálogo para editar
  const handleEdit = (note: QuickNote) => {
    setEditingNote(note);
    form.reset({
      content: note.content,
      tags: note.tags && note.tags.length > 0 ? note.tags.join(', ') : '',
      color: note.color || 'default',
    });
    setOpenDialog(true);
  };

  // Crear o actualizar nota
  const onSubmit = (data: FormData) => {
    // Aseguramos que tags sea un array
    const tags = typeof data.tags === 'string' 
      ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      : Array.isArray(data.tags) ? data.tags : [];

    const noteData: QuickNoteFormData = {
      content: data.content,
      tags,
      color: data.color !== 'default' ? data.color : undefined,
    };

    if (editingNote) {
      updateNoteMutation.mutate(
        {
          id: editingNote.id,
          data: noteData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Nota actualizada",
              description: "La nota se actualizó correctamente"
            });
            setOpenDialog(false);
            setEditingNote(null);
            form.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo actualizar la nota",
              variant: "destructive",
            });
          }
        }
      );
    } else {
      createNoteMutation.mutate(
        noteData,
        {
          onSuccess: () => {
            toast({
              title: "Nota creada",
              description: "La nota se creó correctamente"
            });
            setOpenDialog(false);
            form.reset();
          },
          onError: (error) => {
            toast({
              title: "Error",
              description: "No se pudo crear la nota",
              variant: "destructive",
            });
          }
        }
      );
    }
  };

  // Archivar o desarchivar nota
  const handleArchiveToggle = (note: QuickNote) => {
    updateNoteMutation.mutate(
      {
        id: note.id,
        data: { isArchived: !note.isArchived }
      },
      {
        onSuccess: () => {
          toast({
            title: note.isArchived ? "Nota desarchivada" : "Nota archivada",
            description: note.isArchived 
              ? "La nota se desarchivó correctamente" 
              : "La nota se archivó correctamente"
          });
        }
      }
    );
  };

  // Eliminar nota
  const handleDelete = (id: number) => {
    deleteNoteMutation.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Nota eliminada",
          description: "La nota se eliminó correctamente"
        });
      }
    });
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <PageTitle 
          title="Notas Rápidas" 
          description="Captura ideas rápidas, observaciones y recordatorios relacionados con tu trading"
          icon={<StickyNote className="h-6 w-6" />}
        />
        
        <Button onClick={() => {
          setEditingNote(null);
          form.reset();
          setOpenDialog(true);
        }}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Nota
        </Button>
      </div>
      
      <Tabs defaultValue="active" value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList>
          <TabsTrigger value="active">Activas</TabsTrigger>
          <TabsTrigger value="archived">Archivadas</TabsTrigger>
          <TabsTrigger value="all">Todas</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {isLoading ? (
        <div className="flex justify-center my-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="text-center py-12 bg-muted/20 rounded-lg">
          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay notas</h3>
          <p className="text-muted-foreground">
            {activeTab === 'active' && "No tienes notas activas."}
            {activeTab === 'archived' && "No tienes notas archivadas."}
            {activeTab === 'all' && "No hay notas creadas."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <Card 
              key={note.id} 
              className={cn(
                "overflow-hidden border shadow-sm hover:shadow transition-shadow",
                getNoteBgColor(note.color),
                note.isArchived && "opacity-75"
              )}
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 overflow-hidden">
                    {note.isArchived && (
                      <Badge variant="outline" className="mb-2">
                        Archivada
                      </Badge>
                    )}
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(note)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleArchiveToggle(note)}>
                        <Archive className="mr-2 h-4 w-4" />
                        {note.isArchived ? "Desarchivar" : "Archivar"}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => handleDelete(note.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div className="whitespace-pre-wrap break-words text-sm">
                  {note.content}
                </div>
                
                {note.tags && note.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1">
                    {note.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="mt-4 pt-2 border-t flex items-center text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 mr-1" />
                  {format(new Date(note.createdAt), 'Pp', { locale: es })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      {/* Diálogo para crear/editar nota */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingNote ? "Editar Nota" : "Nueva Nota"}
            </DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contenido</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Escribe tu nota aquí..." 
                        className="min-h-[150px]"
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
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Etiquetas</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Etiquetas separadas por comas" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Color</FormLabel>
                      <Select 
                        value={field.value} 
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un color" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {noteColors.map((color) => (
                            <SelectItem 
                              key={color.value} 
                              value={color.value}
                              className="flex items-center"
                            >
                              <div className={cn(
                                "w-4 h-4 rounded-full mr-2 border",
                                color.bg === 'bg-white' ? 'bg-neutral-100' : color.bg
                              )} />
                              {color.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancelar</Button>
                </DialogClose>
                <Button 
                  type="submit" 
                  disabled={createNoteMutation.isPending || updateNoteMutation.isPending}
                >
                  {(createNoteMutation.isPending || updateNoteMutation.isPending) && (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></span>
                  )}
                  {editingNote ? "Actualizar" : "Crear"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}