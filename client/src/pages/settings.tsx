import { useForm } from "react-hook-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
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
  SelectValue 
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const settingsFormSchema = z.object({
  accountSize: z.coerce.number().positive("El tamaño de cuenta debe ser positivo"),
  defaultRiskPercentage: z.coerce.number().min(0.1).max(10, "El porcentaje de riesgo debe estar entre 0.1 y 10"),
  currency: z.string().min(1, "La moneda es obligatoria"),
  preferredTimeframes: z.array(z.string()).optional(),
  favoriteSymbols: z.array(z.string()).optional(),
});

type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export default function Settings() {
  const { toast } = useToast();

  // Fetch current settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ["/api/settings/1"],
  });

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      accountSize: settings?.accountSize || 10000,
      defaultRiskPercentage: settings?.defaultRiskPercentage || 1,
      currency: settings?.currency || "USD",
      preferredTimeframes: settings?.preferredTimeframes || ["1h", "4h", "1d"],
      favoriteSymbols: settings?.favoriteSymbols || ["EURUSD", "GBPUSD", "BTCUSD", "AAPL"],
    },
  });

  // Update form values when settings are loaded
  useEffect(() => {
    if (settings) {
      form.reset({
        accountSize: settings.accountSize,
        defaultRiskPercentage: settings.defaultRiskPercentage,
        currency: settings.currency,
        preferredTimeframes: settings.preferredTimeframes,
        favoriteSymbols: settings.favoriteSymbols,
      });
    }
  }, [settings, form]);

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: SettingsFormValues) => {
      return apiRequest("PUT", `/api/settings/1`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings/1"] });
      toast({
        title: "Configuración actualizada",
        description: "Tu configuración ha sido guardada exitosamente",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Error al actualizar la configuración: ${error}`,
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: SettingsFormValues) {
    updateSettingsMutation.mutate(data);
  }

  const currencies = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF"];
  const timeframes = ["1m", "5m", "15m", "30m", "1h", "2h", "4h", "1d", "1w", "1M"];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Configuración</h2>
          <p className="text-muted-foreground">Configura tus preferencias de trading</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Configuración de Cuenta</CardTitle>
            <CardDescription>
              Configura los ajustes de tu cuenta y parámetros de riesgo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="accountSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tamaño de Cuenta</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormDescription>
                          Tu capital total de trading
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="defaultRiskPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Porcentaje de Riesgo Predeterminado</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                        <FormDescription>
                          Porcentaje de riesgo predeterminado por operación (%)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Moneda</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar moneda" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {currencies.map((currency) => (
                              <SelectItem key={currency} value={currency}>
                                {currency}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Moneda para mostrar valores monetarios
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit">Guardar Cambios</Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferencias de Trading</CardTitle>
              <CardDescription>
                Establece tus marcos temporales y símbolos preferidos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Marcos Temporales Preferidos</Label>
                  <div className="grid grid-cols-5 gap-2 mt-2">
                    {timeframes.map(tf => (
                      <Button
                        key={tf}
                        variant="outline"
                        className={settings?.preferredTimeframes?.includes(tf) ? "bg-primary text-white" : ""}
                        onClick={() => {
                          const current = form.getValues("preferredTimeframes") || [];
                          if (current.includes(tf)) {
                            form.setValue("preferredTimeframes", current.filter(t => t !== tf));
                          } else {
                            form.setValue("preferredTimeframes", [...current, tf]);
                          }
                        }}
                      >
                        {tf}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <Label>Símbolos Comunes</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD", "BTCUSD", "ETHUSD", "AAPL", "MSFT", "AMZN", "TSLA", "META"].map(symbol => (
                      <Button
                        key={symbol}
                        variant="outline"
                        className={settings?.favoriteSymbols?.includes(symbol) ? "bg-primary text-white" : ""}
                        onClick={() => {
                          const current = form.getValues("favoriteSymbols") || [];
                          if (current.includes(symbol)) {
                            form.setValue("favoriteSymbols", current.filter(s => s !== symbol));
                          } else {
                            form.setValue("favoriteSymbols", [...current, symbol]);
                          }
                        }}
                      >
                        {symbol}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={form.handleSubmit(onSubmit)}
                className="w-full"
              >
                Guardar Preferencias
              </Button>
            </CardFooter>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Gestión de Datos</CardTitle>
              <CardDescription>
                Administra tus datos de trading
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Button variant="outline" className="w-full">
                  Exportar Todas las Operaciones (CSV)
                </Button>
              </div>
              <div>
                <Button variant="outline" className="w-full">
                  Importar Operaciones
                </Button>
              </div>
              <div>
                <Button variant="destructive" className="w-full">
                  Reiniciar Todos los Datos
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
