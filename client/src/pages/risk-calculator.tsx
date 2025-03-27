import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RiskCalculator from "@/components/trade/risk-calculator";

export default function RiskCalculatorPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Risk Calculator</h2>
          <p className="text-muted-foreground">Calculate position sizes and risk-to-reward ratios for your trades</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <RiskCalculator />
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Risk Management Guidelines</CardTitle>
              <CardDescription>
                Best practices for managing trading risk
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">The 1% Rule</h3>
                <p className="text-muted-foreground text-sm">
                  Never risk more than 1% of your total account on a single trade. This ensures that a string of losses won't significantly deplete your capital.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Minimum 1:2 Risk-Reward</h3>
                <p className="text-muted-foreground text-sm">
                  Aim for trades with a risk-to-reward ratio of at least 1:2. This means your potential profit should be at least twice your potential loss.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Position Sizing</h3>
                <p className="text-muted-foreground text-sm">
                  Adjust your position size based on the distance to your stop loss. Trades with wider stops should have smaller position sizes to maintain consistent risk.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Maximum Daily Risk</h3>
                <p className="text-muted-foreground text-sm">
                  Consider limiting your total daily risk to 3-5% of your account. If you reach this limit, stop trading for the day.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Diversification</h3>
                <p className="text-muted-foreground text-sm">
                  Avoid taking multiple trades that are highly correlated. Diversify your risk across different markets or instruments.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
