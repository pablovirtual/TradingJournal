import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "@/pages/dashboard";
import RiskCalculator from "@/pages/risk-calculator";
import TradeJournal from "@/pages/trade-journal";
import Statistics from "@/pages/statistics";
import PatternAnalysis from "@/pages/pattern-analysis";
import TradingGoals from "@/pages/trading-goals";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/main-layout";

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/risk-calculator" component={RiskCalculator} />
        <Route path="/trade-journal" component={TradeJournal} />
        <Route path="/statistics" component={Statistics} />
        <Route path="/pattern-analysis" component={PatternAnalysis} />
        <Route path="/trading-goals" component={TradingGoals} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
