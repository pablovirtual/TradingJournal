import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useBrokerIntegrations } from "@/hooks/use-broker-integrations";
import { useImportedTrades } from "@/hooks/use-imported-trades";
import { useBrokerSync } from "@/hooks/use-broker-sync";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { BrokerIntegrationFormData, UpdateBrokerIntegration } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertCircle, Check, ChevronDown, ChevronUp, Loader2, RefreshCw, Trash2, Upload, CloudCog } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { format } from "date-fns";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

// Definir el esquema de validación para el formulario de integración
const brokerFormSchema = z.object({
  brokerName: z.string().min(1, "Se requiere el nombre del broker"),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  accountId: z.string().optional(),
  accountName: z.string().optional(),
  isActive: z.boolean().default(true),
  syncEnabled: z.boolean().default(false)
});

// Definir el esquema de validación para el formulario de procesamiento de trade
const processingFormSchema = z.object({
  stopLoss: z.string().min(1, "Se requiere el stop loss"),
  takeProfit: z.string().min(1, "Se requiere el take profit"),
  notes: z.string().optional()
});

export default function BrokerIntegrationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { 
    integrations, 
    isLoading: isLoadingIntegrations, 
    createMutation, 
    updateMutation, 
    deleteMutation 
  } = useBrokerIntegrations();
  
  const {
    syncTradesWithBroker,
    isSyncing
  } = useBrokerSync();
  
  const [selectedBrokerId, setSelectedBrokerId] = useState<number | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isProcessDialogOpen, setIsProcessDialogOpen] = useState(false);
  const [selectedTradeId, setSelectedTradeId] = useState<number | null>(null);
  
  const { 
    importedTrades, 
    isLoading: isLoadingTrades, 
    processTradeMutation, 
    deleteImportedTradeMutation,
    refetch: refetchTrades
  } = useImportedTrades(selectedBrokerId || undefined);
  
  const form = useForm<BrokerIntegrationFormData>({
    resolver: zodResolver(brokerFormSchema),
    defaultValues: {
      brokerName: "",
      apiKey: "",
      apiSecret: "",
      accountId: "",
      accountName: "",
      isActive: true,
      syncEnabled: false
    }
  });
  
  const processingForm = useForm<z.infer<typeof processingFormSchema>>({
    resolver: zodResolver(processingFormSchema),
    defaultValues: {
      stopLoss: "",
      takeProfit: "",
      notes: ""
    }
  });
  
  // Manejar la creación de una nueva integración
  const onSubmitIntegration = (data: BrokerIntegrationFormData) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setIsAddDialogOpen(false);
        form.reset();
      }
    });
  };
  
  // Manejar la actualización de una integración existente
  const handleStatusToggle = (integration: any, field: 'isActive' | 'syncEnabled') => {
    const updateData: UpdateBrokerIntegration = {
      [field]: !integration[field]
    };
    
    updateMutation.mutate({ id: integration.id, data: updateData });
  };
  
  // Manejar la eliminación de una integración
  const handleDeleteIntegration = (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta integración?")) {
      deleteMutation.mutate(id);
      if (selectedBrokerId === id) {
        setSelectedBrokerId(null);
      }
    }
  };
  
  // Manejar el procesamiento de un trade importado
  const handleProcessTrade = (data: z.infer<typeof processingFormSchema>) => {
    if (selectedTradeId) {
      processTradeMutation.mutate({
        id: selectedTradeId,
        stopLoss: data.stopLoss,
        takeProfit: data.takeProfit,
        notes: data.notes
      }, {
        onSuccess: () => {
          setIsProcessDialogOpen(false);
          processingForm.reset();
          setSelectedTradeId(null);
        }
      });
    }
  };
  
  // Manejar la eliminación de un trade importado
  const handleDeleteImportedTrade = (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar este trade importado?")) {
      deleteImportedTradeMutation.mutate(id);
    }
  };
  
  if (!user) {
    return <div className="flex items-center justify-center h-screen">Debe iniciar sesión para acceder a esta página</div>;
  }
  
  // Obtener trades no procesados
  const pendingTrades = importedTrades.filter(trade => !trade.processed);
  const processedTrades = importedTrades.filter(trade => trade.processed);
  
  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Integración con Brokers</h1>
          <p className="text-muted-foreground">Conecta con tus plataformas de trading e importa operaciones automáticamente</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Agregar Broker</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Agregar Nueva Integración</DialogTitle>
              <DialogDescription>
                Ingresa los detalles para conectar con tu broker. La información de API se almacena de forma segura.
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmitIntegration)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="brokerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Broker*</FormLabel>
                      <FormControl>
                        <Input placeholder="Interactive Brokers, TD Ameritrade, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Key</FormLabel>
                      <FormControl>
                        <Input placeholder="Tu API Key" {...field} />
                      </FormControl>
                      <FormDescription>
                        La clave API proporcionada por tu broker
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="apiSecret"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Secret</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Tu API Secret" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="accountId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID de Cuenta</FormLabel>
                      <FormControl>
                        <Input placeholder="ID de tu cuenta" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de Cuenta</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre descriptivo para esta cuenta" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Activo</FormLabel>
                        <FormDescription>
                          Activar o desactivar esta integración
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
                
                <FormField
                  control={form.control}
                  name="syncEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Sincronización Automática</FormLabel>
                        <FormDescription>
                          Importar trades automáticamente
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
                
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Guardar
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      {isLoadingIntegrations ? (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : integrations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <AlertCircle className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl font-medium text-center mb-2">No hay integraciones configuradas</p>
            <p className="text-muted-foreground text-center mb-6">Agrega tu primera integración con un broker para comenzar a importar operaciones.</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>Agregar Broker</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-4">
            <Card>
              <CardHeader>
                <CardTitle>Brokers Conectados</CardTitle>
                <CardDescription>Gestiona tus conexiones con brokers</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y">
                  {integrations.map((integration) => (
                    <div 
                      key={integration.id} 
                      className={`p-4 cursor-pointer transition-colors ${selectedBrokerId === integration.id ? 'bg-muted' : 'hover:bg-muted/50'}`}
                      onClick={() => setSelectedBrokerId(integration.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{integration.brokerName}</div>
                          <div className="text-sm text-muted-foreground">
                            {integration.accountName || integration.accountId || 'Sin cuenta específica'}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={integration.isActive ? "default" : "outline"}>
                            {integration.isActive ? "Activo" : "Inactivo"}
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteIntegration(integration.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={integration.isActive}
                            onCheckedChange={(checked) => {
                              handleStatusToggle(integration, 'isActive');
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className="text-sm">Activo</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={integration.syncEnabled}
                            onCheckedChange={(checked) => {
                              handleStatusToggle(integration, 'syncEnabled');
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className="text-sm">Sincronizar</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="border-t p-4">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setIsAddDialogOpen(true)}
                >
                  Agregar Broker
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          <div className="md:col-span-8">
            {selectedBrokerId ? (
              <Tabs defaultValue="pending">
                <div className="flex justify-between items-center mb-4">
                  <TabsList>
                    <TabsTrigger value="pending" className="relative">
                      Operaciones Pendientes
                      {pendingTrades.length > 0 && (
                        <Badge className="ml-2">{pendingTrades.length}</Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="processed">Operaciones Procesadas</TabsTrigger>
                  </TabsList>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => refetchTrades()}
                    disabled={isLoadingTrades}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingTrades ? 'animate-spin' : ''}`} />
                    Actualizar
                  </Button>
                </div>
                
                <TabsContent value="pending">
                  <Card>
                    <CardHeader>
                      <CardTitle>Operaciones Pendientes de Procesar</CardTitle>
                      <CardDescription>
                        Estas operaciones están importadas pero aún no han sido agregadas a tu journal
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoadingTrades ? (
                        <div className="flex justify-center items-center h-40">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : pendingTrades.length === 0 ? (
                        <div className="text-center py-8">
                          <Check className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                          <p className="text-lg font-medium">No hay operaciones pendientes</p>
                          <p className="text-muted-foreground mb-4">Todas las operaciones han sido procesadas o aún no se han importado</p>
                          <Button 
                            variant="default"
                            size="sm"
                            onClick={() => {
                              const integration = integrations.find(i => i.id === selectedBrokerId);
                              if (integration) {
                                syncTradesWithBroker(integration);
                              }
                            }}
                            disabled={isSyncing}
                          >
                            <CloudCog className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                            {isSyncing ? 'Sincronizando...' : 'Sincronizar con Broker'}
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="border rounded-md">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Símbolo</TableHead>
                                  <TableHead>Dirección</TableHead>
                                  <TableHead>Precio Entrada</TableHead>
                                  <TableHead>Precio Salida</TableHead>
                                  <TableHead>Cantidad</TableHead>
                                  <TableHead>Fecha</TableHead>
                                  <TableHead>Acciones</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {pendingTrades.map((trade) => (
                                  <TableRow key={trade.id}>
                                    <TableCell className="font-medium">{trade.symbol}</TableCell>
                                    <TableCell>
                                      <Badge variant={trade.direction === 'long' ? 'default' : 'destructive'}>
                                        {trade.direction === 'long' ? 'Compra' : 'Venta'}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>{Number(trade.entryPrice).toFixed(2)}</TableCell>
                                    <TableCell>{trade.exitPrice ? Number(trade.exitPrice).toFixed(2) : '-'}</TableCell>
                                    <TableCell>{Number(trade.quantity).toFixed(2)}</TableCell>
                                    <TableCell>{format(new Date(trade.executionDate), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell>
                                      <div className="flex space-x-2">
                                        <Button 
                                          variant="outline" 
                                          size="sm"
                                          onClick={() => {
                                            setSelectedTradeId(trade.id);
                                            setIsProcessDialogOpen(true);
                                          }}
                                        >
                                          <Upload className="h-4 w-4 mr-1" />
                                          Procesar
                                        </Button>
                                        <Button 
                                          variant="ghost" 
                                          size="icon"
                                          onClick={() => handleDeleteImportedTrade(trade.id)}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                          
                          <div className="flex justify-center mt-4">
                            <Button 
                              variant="outline"
                              onClick={() => {
                                const integration = integrations.find(i => i.id === selectedBrokerId);
                                if (integration) {
                                  syncTradesWithBroker(integration);
                                }
                              }}
                              disabled={isSyncing}
                            >
                              <CloudCog className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                              {isSyncing ? 'Sincronizando...' : 'Sincronizar más operaciones'}
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="processed">
                  <Card>
                    <CardHeader>
                      <CardTitle>Operaciones Procesadas</CardTitle>
                      <CardDescription>
                        Estas operaciones ya han sido agregadas a tu journal
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoadingTrades ? (
                        <div className="flex justify-center items-center h-40">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : processedTrades.length === 0 ? (
                        <div className="text-center py-8">
                          <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                          <p className="text-lg font-medium">No hay operaciones procesadas</p>
                          <p className="text-muted-foreground">Aún no has procesado ninguna operación importada</p>
                        </div>
                      ) : (
                        <Accordion type="single" collapsible className="w-full">
                          {processedTrades.map((trade) => (
                            <AccordionItem key={trade.id} value={`trade-${trade.id}`}>
                              <AccordionTrigger className="py-3">
                                <div className="flex items-center w-full">
                                  <div className="flex-1 mr-4 text-left">{trade.symbol}</div>
                                  <Badge variant={trade.direction === 'long' ? 'default' : 'destructive'} className="mr-4">
                                    {trade.direction === 'long' ? 'Compra' : 'Venta'}
                                  </Badge>
                                  <div className="text-sm text-muted-foreground mr-4">
                                    {format(new Date(trade.executionDate), 'dd/MM/yyyy')}
                                  </div>
                                  {trade.profitLoss && (
                                    <div className={`mr-4 ${Number(trade.profitLoss) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                      {Number(trade.profitLoss) >= 0 ? '+' : ''}{Number(trade.profitLoss).toFixed(2)}
                                    </div>
                                  )}
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/40 rounded-md">
                                  <div>
                                    <div className="text-sm font-medium">Precio de Entrada:</div>
                                    <div>{Number(trade.entryPrice).toFixed(2)}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">Precio de Salida:</div>
                                    <div>{trade.exitPrice ? Number(trade.exitPrice).toFixed(2) : '-'}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">Cantidad:</div>
                                    <div>{Number(trade.quantity).toFixed(2)}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">Trade ID:</div>
                                    <div>{trade.tradeId || '-'}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">Fecha Ejecución:</div>
                                    <div>{format(new Date(trade.executionDate), 'dd/MM/yyyy HH:mm')}</div>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">Fecha Cierre:</div>
                                    <div>{trade.closedDate ? format(new Date(trade.closedDate), 'dd/MM/yyyy HH:mm') : '-'}</div>
                                  </div>
                                  <div className="col-span-2">
                                    <div className="text-sm font-medium">ID Externo:</div>
                                    <div className="truncate">{trade.externalId}</div>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <AlertCircle className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-xl font-medium text-center mb-2">Selecciona un broker</p>
                  <p className="text-muted-foreground text-center">
                    Selecciona una integración de la lista para ver las operaciones importadas.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
      
      {/* Dialog para procesar un trade importado */}
      <Dialog open={isProcessDialogOpen} onOpenChange={setIsProcessDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Procesar Operación</DialogTitle>
            <DialogDescription>
              Ingresa información adicional necesaria para agregar esta operación a tu journal
            </DialogDescription>
          </DialogHeader>
          
          <Form {...processingForm}>
            <form onSubmit={processingForm.handleSubmit(handleProcessTrade)} className="space-y-4">
              <FormField
                control={processingForm.control}
                name="stopLoss"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stop Loss*</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormDescription>
                      Valor del stop loss para esta operación
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={processingForm.control}
                name="takeProfit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Take Profit*</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormDescription>
                      Valor del take profit para esta operación
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={processingForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notas</FormLabel>
                    <FormControl>
                      <Input placeholder="Notas adicionales sobre esta operación" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="mt-6">
                <Button type="submit" disabled={processTradeMutation.isPending}>
                  {processTradeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Procesar
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}