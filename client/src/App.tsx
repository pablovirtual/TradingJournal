import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { lazy, Suspense } from "react";
import { LoadingPage } from "@/components/ui/loading-page";
import MainLayout from "@/components/layout/main-layout";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";

// Importación de páginas con lazy loading
const Dashboard = lazy(() => import("@/pages/dashboard-new"));
const RiskCalculator = lazy(() => import("@/pages/risk-calculator"));
const TradeJournal = lazy(() => import("@/pages/trade-journal"));
const Statistics = lazy(() => import("@/pages/statistics"));
const PatternAnalysis = lazy(() => import("@/pages/pattern-analysis"));
const EmotionalAnalysis = lazy(() => import("@/pages/emotional-analysis"));
const TradingGoals = lazy(() => import("@/pages/trading-goals"));
const Settings = lazy(() => import("@/pages/settings"));
const Reports = lazy(() => import("@/pages/reports"));
const BrokerIntegration = lazy(() => import("@/pages/broker-integration"));
const CustomMetrics = lazy(() => import("@/pages/custom-metrics"));
const CustomDashboards = lazy(() => import("@/pages/custom-dashboards"));
const Reminders = lazy(() => import("@/pages/reminders"));
const Checklists = lazy(() => import("@/pages/checklists"));
const QuickNotes = lazy(() => import("@/pages/quick-notes"));
const AuthPage = lazy(() => import("@/pages/auth-page"));
const ForgotPassword = lazy(() => import("@/pages/forgot-password"));
const ResetPassword = lazy(() => import("@/pages/reset-password"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Componente de carga para usar con Suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={() => (
        <Suspense fallback={<PageLoader />}>
          <AuthPage />
        </Suspense>
      )} />
      
      <Route path="/forgot-password" component={() => (
        <Suspense fallback={<PageLoader />}>
          <ForgotPassword />
        </Suspense>
      )} />
      
      <Route path="/reset-password" component={() => (
        <Suspense fallback={<PageLoader />}>
          <ResetPassword />
        </Suspense>
      )} />
      
      <ProtectedRoute path="/" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Dashboard />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/risk-calculator" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <RiskCalculator />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/trade-journal" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <TradeJournal />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/statistics" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Statistics />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/pattern-analysis" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <PatternAnalysis />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/emotional-analysis" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <EmotionalAnalysis />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/trading-goals" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <TradingGoals />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/settings" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Settings />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/reports" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Reports />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/broker-integration" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <BrokerIntegration />
          </Suspense>
        </MainLayout>
      )} />

      <ProtectedRoute path="/custom-metrics" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <CustomMetrics />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/custom-dashboards" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <CustomDashboards />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/reminders" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Reminders />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/checklists" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <Checklists />
          </Suspense>
        </MainLayout>
      )} />
      
      <ProtectedRoute path="/quick-notes" component={() => (
        <MainLayout>
          <Suspense fallback={<PageLoader />}>
            <QuickNotes />
          </Suspense>
        </MainLayout>
      )} />
      
      <Route component={() => (
        <Suspense fallback={<PageLoader />}>
          <NotFound />
        </Suspense>
      )} />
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
