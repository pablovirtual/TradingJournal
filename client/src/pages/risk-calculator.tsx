import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RiskCalculator from "@/components/trade/risk-calculator";

export default function RiskCalculatorPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Calculadora de Riesgo</h2>
          <p className="text-muted-foreground">Calcula el tamaño de posición y ratios de riesgo-beneficio para tus operaciones</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <RiskCalculator />
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Directrices para la Gestión de Riesgo</CardTitle>
              <CardDescription>
                Mejores prácticas para gestionar el riesgo en trading
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">La Regla del 1%</h3>
                <p className="text-muted-foreground text-sm">
                  Nunca arriesgues más del 1% de tu cuenta total en una sola operación. Esto asegura que una serie de pérdidas no agotará significativamente tu capital.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Ratio Riesgo-Beneficio Mínimo 1:2</h3>
                <p className="text-muted-foreground text-sm">
                  Busca operaciones con un ratio de riesgo-beneficio de al menos 1:2. Esto significa que tu beneficio potencial debería ser al menos el doble de tu pérdida potencial.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Tamaño de Posición</h3>
                <p className="text-muted-foreground text-sm">
                  Ajusta el tamaño de tu posición basándote en la distancia a tu stop loss. Las operaciones con stops más amplios deberían tener tamaños de posición más pequeños para mantener un riesgo consistente.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Riesgo Diario Máximo</h3>
                <p className="text-muted-foreground text-sm">
                  Considera limitar tu riesgo diario total al 3-5% de tu cuenta. Si alcanzas este límite, deja de operar por el día.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Diversificación</h3>
                <p className="text-muted-foreground text-sm">
                  Evita tomar múltiples operaciones que estén altamente correlacionadas. Diversifica tu riesgo en diferentes mercados o instrumentos.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
