import React, { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  BookOpen,
  Calendar,
  ChevronDown,
  LineChart,
  LogOut,
  PieChart,
  Settings,
  Target,
  FileBarChart,
  Link as LinkIcon,
  Calculator
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const navItems = [
    {
      title: "Dashboard",
      href: "/",
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      title: "Diario de Trading",
      href: "/trade-journal",
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      title: "Estadísticas",
      href: "/statistics",
      icon: <LineChart className="h-5 w-5" />,
    },
    {
      title: "Análisis de Patrones",
      href: "/pattern-analysis",
      icon: <PieChart className="h-5 w-5" />,
    },
    {
      title: "Análisis Emocional",
      href: "/emotional-analysis",
      icon: <LineChart className="h-5 w-5" />,
    },
    {
      title: "Metas de Trading",
      href: "/trading-goals",
      icon: <Target className="h-5 w-5" />,
    },
    {
      title: "Calculadora de Riesgo",
      href: "/risk-calculator",
      icon: <Calculator className="h-5 w-5" />,
    },
    {
      title: "Integración con Brokers",
      href: "/broker-integration",
      icon: <LinkIcon className="h-5 w-5" />,
    },
    {
      title: "Informes",
      href: "/reports",
      icon: <FileBarChart className="h-5 w-5" />,
    },
    {
      title: "Configuración",
      href: "/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <div className="hidden border-r bg-muted/40 md:block md:w-64 2xl:w-72">
        <div className="flex h-full flex-col">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
              </svg>
              <span className="text-lg">Trading Journal</span>
            </Link>
          </div>
          <ScrollArea className="flex-1 py-4">
            <nav className="grid gap-1 px-2 group-[[data-collapsed=true]]:justify-center lg:px-4">
              {navItems.map((item, index) => (
                <Link key={index} href={item.href}>
                  <Button
                    variant={location === item.href ? "secondary" : "ghost"}
                    className={`w-full justify-start gap-2 ${
                      location === item.href ? "bg-muted" : ""
                    }`}
                  >
                    {item.icon}
                    <span className="group-[[data-collapsed=true]]:hidden truncate">
                      {item.title}
                    </span>
                  </Button>
                </Link>
              ))}
            </nav>
          </ScrollArea>
          <div className="border-t p-4">
            <div className="flex items-center gap-2">
              <div className="grid flex-1 gap-1">
                <div className="font-semibold">{user?.username}</div>
                <div className="text-xs text-muted-foreground">{user?.email}</div>
              </div>
              <Button variant="outline" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Mobile header */}
      <div className="flex flex-col w-full">
        <header className="sticky top-0 flex h-14 items-center gap-4 border-b bg-background px-4 md:hidden lg:h-[60px] lg:px-6">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            </svg>
            <span className="text-lg font-semibold">Trading Journal</span>
          </div>
          <div className="flex-1">
            <nav className="hidden md:flex items-center gap-4 lg:gap-6">
              <Link href="/" className="text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/trade-journal" className="text-sm font-medium">
                Diario
              </Link>
              <Link href="/statistics" className="text-sm font-medium">
                Estadísticas
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 bg-muted/10">{children}</main>
      </div>
    </div>
  );
}