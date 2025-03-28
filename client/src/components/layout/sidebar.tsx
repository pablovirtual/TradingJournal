import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/use-auth";
import { 
  Home, 
  Calculator, 
  BookOpen, 
  BarChart2, 
  Settings, 
  TrendingUp, 
  Target,
  LogOut,
  FileText,
  Link2,
  Brain,
  LineChart,
  LayoutDashboard,
  Bell,
  CheckSquare,
  StickyNote
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
    if (onClose) onClose();
  };

  const navItems = [
    {
      href: "/",
      label: "Dashboard",
      icon: <Home className="mr-3 h-5 w-5" />,
    },
    {
      href: "/risk-calculator",
      label: "Risk Calculator",
      icon: <Calculator className="mr-3 h-5 w-5" />,
    },
    {
      href: "/trade-journal",
      label: "Trade Journal",
      icon: <BookOpen className="mr-3 h-5 w-5" />,
    },
    {
      href: "/statistics",
      label: "Statistics",
      icon: <BarChart2 className="mr-3 h-5 w-5" />,
    },
    {
      href: "/pattern-analysis",
      label: "Pattern Analysis",
      icon: <TrendingUp className="mr-3 h-5 w-5" />,
    },
    {
      href: "/emotional-analysis",
      label: "Análisis Emocional",
      icon: <Brain className="mr-3 h-5 w-5" />,
    },
    {
      href: "/custom-metrics",
      label: "Métricas Personalizadas",
      icon: <LineChart className="mr-3 h-5 w-5" />,
    },
    {
      href: "/custom-dashboards",
      label: "Dashboards",
      icon: <LayoutDashboard className="mr-3 h-5 w-5" />,
    },
    {
      href: "/reminders",
      label: "Recordatorios",
      icon: <Bell className="mr-3 h-5 w-5" />,
    },
    {
      href: "/checklists",
      label: "Listas de Verificación",
      icon: <CheckSquare className="mr-3 h-5 w-5" />,
    },
    {
      href: "/quick-notes",
      label: "Notas Rápidas",
      icon: <StickyNote className="mr-3 h-5 w-5" />,
    },
    {
      href: "/trading-goals",
      label: "Trading Goals",
      icon: <Target className="mr-3 h-5 w-5" />,
    },
    {
      href: "/broker-integration",
      label: "Broker Integration",
      icon: <Link2 className="mr-3 h-5 w-5" />,
    },
    {
      href: "/reports",
      label: "Reports",
      icon: <FileText className="mr-3 h-5 w-5" />,
    },
    {
      href: "/settings",
      label: "Settings",
      icon: <Settings className="mr-3 h-5 w-5" />,
    },
  ];

  return (
    <div
      className={cn(
        "bg-white shadow-md w-64 flex-shrink-0 h-full overflow-hidden transition-all duration-300 ease-in-out fixed md:relative z-50",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}
    >
      <div className="p-4 border-b border-neutral-200">
        <h1 className="text-xl font-semibold text-primary">Trading Journal</h1>
      </div>
      <ScrollArea className="h-[calc(100vh-4rem)]">
        <nav className="mt-4 px-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
            >
              <Button
                variant="ghost"
                className={cn(
                  "flex items-center w-full justify-start px-4 py-3 rounded-md mt-1",
                  location === item.href
                    ? "bg-blue-50 text-primary"
                    : "text-secondary hover:bg-neutral-100"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Button>
            </Link>
          ))}
          
          {/* Botón para cerrar sesión */}
          <div className="mt-8 border-t border-gray-200 pt-4">
            <Button
              variant="ghost"
              className="flex items-center w-full justify-start px-4 py-3 rounded-md text-red-500 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-5 w-5" />
              <span>Cerrar Sesión</span>
            </Button>
          </div>
        </nav>
      </ScrollArea>
    </div>
  );
}
