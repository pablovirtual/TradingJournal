import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRiskCalculator } from "@/hooks/use-risk-calculator";
import { formatCurrency } from "@/lib/utils";

const riskCalculatorSchema = z.object({
  accountSize: z.coerce.number().min(1, { message: "Account size is required" }),
  riskPercentage: z.coerce.number().min(0.1).max(10, { message: "Risk percentage should be between 0.1 and 10%" }),
  entryPrice: z.coerce.number().positive({ message: "Entry price is required" }),
  stopLoss: z.coerce.number().positive({ message: "Stop loss is required" }),
  takeProfit: z.coerce.number().positive({ message: "Take profit is required" }).optional(),
  direction: z.enum(["long", "short"]),
  currency: z.string().optional().default("USD"),
});

type RiskCalculatorFormValues = z.infer<typeof riskCalculatorSchema>;

export default function RiskCalculator() {
  const [results, setResults] = useState<{
    riskAmount: number;
    positionSize: number;
    potentialProfit: number;
    potentialLoss: number; // Añadimos la potencial pérdida
    riskRewardRatio: number;
  } | null>(null);

  // Fetch user settings
  const { data: settings } = useQuery({
    queryKey: ["/api/settings/1"],
  });

  const { calculateRiskAmount, calculatePositionSize, calculatePotentialProfit, calculateRiskReward } = useRiskCalculator();

  const form = useForm<RiskCalculatorFormValues>({
    resolver: zodResolver(riskCalculatorSchema),
    defaultValues: {
      accountSize: settings?.accountSize || 10000,
      riskPercentage: settings?.defaultRiskPercentage || 1,
      entryPrice: 0,
      stopLoss: 0,
      takeProfit: 0,
      direction: "long",
      currency: settings?.currency || "USD",
    },
  });

  function onSubmit(data: RiskCalculatorFormValues) {
    const riskAmount = calculateRiskAmount(data.accountSize, data.riskPercentage);
    
    const priceDifference = data.direction === "long" 
      ? Math.abs(data.entryPrice - data.stopLoss)
      : Math.abs(data.stopLoss - data.entryPrice);
    
    const positionSize = calculatePositionSize(riskAmount, priceDifference, data.entryPrice);
    
    // Calculamos la pérdida potencial (esto siempre es igual al monto de riesgo)
    const potentialLoss = riskAmount;
    
    let potentialProfit = 0;
    let riskRewardRatio = 0;
    
    if (data.takeProfit) {
      const profitPriceDifference = data.direction === "long"
        ? Math.abs(data.takeProfit - data.entryPrice)
        : Math.abs(data.entryPrice - data.takeProfit);
      
      potentialProfit = calculatePotentialProfit(positionSize, profitPriceDifference, data.entryPrice);
      riskRewardRatio = calculateRiskReward(
        data.direction, 
        data.entryPrice, 
        data.stopLoss, 
        data.takeProfit
      );
    }
    
    setResults({
      riskAmount,
      positionSize,
      potentialProfit,
      potentialLoss, // Añadimos la pérdida potencial a los resultados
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
              name="accountSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Size</FormLabel>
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
                  <FormLabel>Risk %</FormLabel>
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
                <FormLabel>Direction</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select direction" />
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

          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="entryPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Entry</FormLabel>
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
            <FormField
              control={form.control}
              name="takeProfit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Take Profit</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.0001" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="w-full">Calculate</Button>
        </form>
      </Form>

      {results && (
        <Card className="mt-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Results</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Risk Amount</p>
                <p className="text-lg font-semibold">{formatCurrency(results.riskAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Position Size</p>
                <p className="text-lg font-semibold">{results.positionSize.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potential Profit</p>
                <p className="text-lg font-semibold text-green-500">{formatCurrency(results.potentialProfit)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potential Loss</p>
                <p className="text-lg font-semibold text-red-500">{formatCurrency(results.potentialLoss)}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Risk/Reward Ratio</p>
                <p className="text-lg font-semibold">{results.riskRewardRatio.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}