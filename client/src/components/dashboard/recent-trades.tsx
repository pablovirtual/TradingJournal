import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Trade } from "@shared/schema";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";

interface RecentTradesProps {
  trades: Trade[];
  limit?: number;
  showViewAll?: boolean;
  onViewTrade: (trade: Trade) => void;
}

export default function RecentTrades({ 
  trades, 
  limit = 5, 
  showViewAll = false, 
  onViewTrade 
}: RecentTradesProps) {
  const limitedTrades = trades.slice(0, limit);

  const renderStatus = (status: string) => {
    switch (status) {
      case "open":
        return <Badge className="bg-blue-500">Open</Badge>;
      case "closed":
        return <Badge className="bg-green-500">Closed</Badge>;
      case "canceled":
        return <Badge className="bg-yellow-500">Canceled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const renderProfitLoss = (trade: Trade) => {
    if (trade.status !== "closed" || !trade.profitLoss) return "-";
    
    const isPositive = trade.isWin;
    return (
      <span className={isPositive ? "text-green-500" : "text-red-500"}>
        {isPositive ? "+" : ""}{formatCurrency(Number(trade.profitLoss), "USD")}
      </span>
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Trades</CardTitle>
        {showViewAll && (
          <Link href="/trade-journal">
            <Button variant="ghost" size="sm">
              View All <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Entry Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>P/L</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {limitedTrades.length > 0 ? (
                limitedTrades.map((trade: Trade) => (
                  <TableRow 
                    key={trade.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => onViewTrade(trade)}
                  >
                    <TableCell className="font-medium">{trade.symbol}</TableCell>
                    <TableCell>
                      <Badge variant={trade.direction === "long" ? "default" : "destructive"}>
                        {trade.direction === "long" ? "Long" : "Short"}
                      </Badge>
                    </TableCell>
                    <TableCell>{trade.entryPrice}</TableCell>
                    <TableCell>{renderStatus(trade.status)}</TableCell>
                    <TableCell>{renderProfitLoss(trade)}</TableCell>
                    <TableCell className="text-right">
                      {new Date(trade.tradeDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No trades recorded yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}