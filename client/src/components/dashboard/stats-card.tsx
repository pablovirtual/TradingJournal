import { Card, CardContent } from "@/components/ui/card";
import { 
  BarChart, 
  ChartLine, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  PieChart
} from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  icon: string;
  colorClass: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function StatsCard({ title, value, icon, colorClass, className = "", style }: StatsCardProps) {
  const renderIcon = () => {
    switch (icon) {
      case "chart-line":
        return <ChartLine className="h-5 w-5" />;
      case "trending-up":
        return <TrendingUp className="h-5 w-5" />;
      case "trending-down":
        return <TrendingDown className="h-5 w-5" />;
      case "wallet":
        return <Wallet className="h-5 w-5" />;
      case "calendar":
        return <Calendar className="h-5 w-5" />;
      case "users":
        return <Users className="h-5 w-5" />;
      case "arrow-up":
        return <ArrowUpRight className="h-5 w-5" />;
      case "arrow-down":
        return <ArrowDownRight className="h-5 w-5" />;
      case "exchange-alt":
        return <Activity className="h-5 w-5" />;
      case "bar-chart":
        return <BarChart className="h-5 w-5" />;
      case "chart-pie":
        return <PieChart className="h-5 w-5" />;
      default:
        return <Activity className="h-5 w-5" />;
    }
  };

  return (
    <Card className={className} style={style}>
      <CardContent className="p-6 flex justify-between items-center">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-full ${colorClass}`}>
          {renderIcon()}
        </div>
      </CardContent>
    </Card>
  );
}