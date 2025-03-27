import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRiskCalculator } from "@/hooks/use-risk-calculator";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

const riskCalculatorSchema = z.object({
  date: z.date().default(() => new Date()),
  ticket: z.string().optional(),
  entryPrice: z.coerce.number().positive({ message: "Precio de entrada es requerido" }),
  numShares: z.coerce.number().positive({ message: "Número de acciones es requerido" }),
  takeProfit: z.coerce.number().positive({ message: "Precio objetivo es requerido" }),
  stopLoss: z.coerce.number().positive({ message: "Stop loss es requerido" }),
  direction: z.enum(["long", "short"]),
  accountSize: z.coerce.number().min(1, { message: "Capital inicial es requerido" }),
  riskPercentage: z.coerce.number().min(0.1).max(10, { message: "Porcentaje de riesgo debe estar entre 0.1 y 10%" }),
});

type RiskCalculatorFormValues = z.infer<typeof riskCalculatorSchema>;

export default function RiskCalculator() {
  const [results, setResults] = useState<{
    date: Date;
    ticket: string;
    entryPrice: number;
    numShares: number;
    totalAmount: number;
    takeProfit: number;
    potentialProfit: number;
    stopLoss: number;
    potentialLoss: number;
    riskRewardRatio: number;
  } | null>(null);

  // Fetch user settings
  const { data: settings } = useQuery({
    queryKey: ["/api/settings/1"],
  });

  const { calculateRiskReward } = useRiskCalculator();

  const form = useForm<RiskCalculatorFormValues>({
    resolver: zodResolver(riskCalculatorSchema),
    defaultValues: {
      date: new Date(),
      ticket: "",
      entryPrice: 0,
      numShares: 0,
      takeProfit: 0,
      stopLoss: 0,
      direction: "long",
      accountSize: settings?.accountSize || 10000,
      riskPercentage: settings?.defaultRiskPercentage || 1,
    },
  });

  function onSubmit(data: RiskCalculatorFormValues) {
    const totalAmount = data.entryPrice * data.numShares;
    
    let potentialProfit = 0;
    let potentialLoss = 0;
    
    if (data.direction === "long") {
      potentialProfit = (data.takeProfit - data.entryPrice) * data.numShares;
      potentialLoss = (data.entryPrice - data.stopLoss) * data.numShares;
    } else { // short
      potentialProfit = (data.entryPrice - data.takeProfit) * data.numShares;
      potentialLoss = (data.stopLoss - data.entryPrice) * data.numShares;
    }

    const riskRewardRatio = potentialLoss > 0 ? potentialProfit / potentialLoss : 0;
    
    setResults({
      date: data.date,
      ticket: data.ticket || "",
      entryPrice: data.entryPrice,
      numShares: data.numShares,
      totalAmount,
      takeProfit: data.takeProfit,
      potentialProfit,
      stopLoss: data.stopLoss,
      potentialLoss,
      riskRewardRatio,
    });
  }

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      value={field.value ? format(field.value, 'yyyy-MM-dd') : ''}
                      onChange={(e) => {
                        const date = e.target.value ? new Date(e.target.value) : new Date();
                        field.onChange(date);
                      }}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ticket"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ticket</FormLabel>
                  <FormControl>
                    <Input type="text" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="accountSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Capital Inicial</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="riskPercentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Riesgo %</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.1" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="direction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Dirección</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar dirección" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="long">Long</SelectItem>
                    <SelectItem value="short">Short</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="entryPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio de entrada</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.0001" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="numShares"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número de acciones</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="takeProfit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio objetivo (Take Profit)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.0001" {...field} />
                  </FormControl>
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
                    <Input type="number" step="0.0001" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="w-full">Calcular</Button>
        </form>
      </Form>

      {results && (
        <Card className="mt-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Resultados del Cálculo</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-muted text-xs">
                    <th className="p-2 border text-left">FECHA</th>
                    <th className="p-2 border text-left">Ticket</th>
                    <th className="p-2 border text-left">Precio entrada</th>
                    <th className="p-2 border text-left">No. acciones</th>
                    <th className="p-2 border text-left">Monto Total</th>
                    <th className="p-2 border text-left">Take Profit</th>
                    <th className="p-2 border text-left">Monto a ganar</th>
                    <th className="p-2 border text-left">Stop Loss</th>
                    <th className="p-2 border text-left">Monto a perder</th>
                    <th className="p-2 border text-left">Ratio ganancia-beneficio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-2 border text-sm">{format(results.date, 'dd-MM-yyyy')}</td>
                    <td className="p-2 border text-sm">{results.ticket}</td>
                    <td className="p-2 border text-sm">{results.entryPrice.toFixed(2)}</td>
                    <td className="p-2 border text-sm">{results.numShares}</td>
                    <td className="p-2 border text-sm">{formatCurrency(results.totalAmount)}</td>
                    <td className="p-2 border text-sm">{results.takeProfit.toFixed(2)}</td>
                    <td className="p-2 border text-sm text-green-500">{formatCurrency(results.potentialProfit)}</td>
                    <td className="p-2 border text-sm">{results.stopLoss.toFixed(2)}</td>
                    <td className="p-2 border text-sm text-red-500">{formatCurrency(results.potentialLoss)}</td>
                    <td className="p-2 border text-sm">{results.riskRewardRatio.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}