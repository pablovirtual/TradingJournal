import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "@/pages/dashboard";
import RiskCalculator from "@/pages/risk-calculator";
import TradeJournal from "@/pages/trade-journal";
import Statistics from "@/pages/statistics";
import PatternAnalysis from "@/pages/pattern-analysis";
import EmotionalAnalysis from "@/pages/emotional-analysis";
import TradingGoals from "@/pages/trading-goals";
import Settings from "@/pages/settings";
import Reports from "@/pages/reports";
import BrokerIntegration from "@/pages/broker-integration";
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/main-layout";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      
      <ProtectedRoute path="/" component={() => (
        <MainLayout>
          <Dashboard />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/risk-calculator" component={() => (
        <MainLayout>
          <RiskCalculator />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/trade-journal" component={() => (
        <MainLayout>
          <TradeJournal />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/statistics" component={() => (
        <MainLayout>
          <Statistics />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/pattern-analysis" component={() => (
        <MainLayout>
          <PatternAnalysis />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/emotional-analysis" component={() => (
        <MainLayout>
          <EmotionalAnalysis />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/trading-goals" component={() => (
        <MainLayout>
          <TradingGoals />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/settings" component={() => (
        <MainLayout>
          <Settings />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/reports" component={() => (
        <MainLayout>
          <Reports />
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/broker-integration" component={() => (
        <MainLayout>
          <BrokerIntegration />
        </MainLayout>
      )} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
