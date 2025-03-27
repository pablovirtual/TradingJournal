import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Trade } from "@shared/schema";
import { ArrowUp, ArrowDown } from "lucide-react";
import { useMemo } from "react";

interface TradeDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  trade: Trade;
}

export default function TradeDetailsModal({ isOpen, onClose, trade }: TradeDetailsModalProps) {
  // Procesamos los valores para asegurar el correcto manejo de tipos
  const profitLoss = useMemo(() => trade.profitLoss ? Number(trade.profitLoss) : null, [trade.profitLoss]);
  const isProfitable = profitLoss !== null && profitLoss > 0;
  const isLoss = profitLoss !== null && profitLoss < 0;
  
  // URL segura para la imagen
  const safeImageUrl = trade.imageUrl || "";
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Trade Details</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-medium mb-4">Trade Information</h4>
            
            <div className="space-y-3">
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Symbol:</div>
                <div className="w-2/3 font-medium">{trade.symbol}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Direction:</div>
                <div className="w-2/3">
                  {trade.direction === "long" ? (
                    <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">
                      <ArrowUp className="mr-1 h-3 w-3" /> Long
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">
                      <ArrowDown className="mr-1 h-3 w-3" /> Short
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Date & Time:</div>
                <div className="w-2/3">
                  {new Date(trade.tradeDate).toLocaleString()}
                </div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Entry Price:</div>
                <div className="w-2/3 font-mono">{trade.entryPrice}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Exit Price:</div>
                <div className="w-2/3 font-mono">{trade.exitPrice || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Stop Loss:</div>
                <div className="w-2/3 font-mono">{trade.stopLoss}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Take Profit:</div>
                <div className="w-2/3 font-mono">{trade.takeProfit}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Position Size:</div>
                <div className="w-2/3 font-mono">{trade.positionSize}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">P/L:</div>
                <div className={`w-2/3 font-mono font-medium ${
                  isProfitable ? "text-green-600" : isLoss ? "text-red-600" : ""
                }`}>
                  {profitLoss !== null ? formatCurrency(profitLoss) : "-"}
                </div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">R:R Ratio:</div>
                <div className="w-2/3 font-mono">{trade.riskRewardRatio || "-"}</div>
              </div>

              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Status:</div>
                <div className="w-2/3">
                  <Badge variant={
                    trade.status === "open" ? "default" : 
                    trade.status === "closed" ? "secondary" : 
                    "outline"
                  }>
                    {trade.status}
                  </Badge>
                </div>
              </div>
            </div>
            
            <h4 className="text-lg font-medium mt-6 mb-4">Technical Analysis</h4>
            
            <div className="space-y-3">
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">RSI:</div>
                <div className="w-2/3 font-mono">{trade.rsi || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">A/C:</div>
                <div className="w-2/3 font-mono">{trade.ac || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Dominant Cycles:</div>
                <div className="w-2/3 font-mono">{trade.dominantCycles || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Support:</div>
                <div className="w-2/3 font-mono">{trade.support || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">Resistance:</div>
                <div className="w-2/3 font-mono">{trade.resistance || "-"}</div>
              </div>
              
              <div className="flex">
                <div className="w-1/3 text-muted-foreground">EMA Inclination:</div>
                <div className="w-2/3">
                  {trade.emaInclination === "up" ? "Upward" : 
                   trade.emaInclination === "down" ? "Downward" : 
                   trade.emaInclination === "sideways" ? "Sideways" : "-"}
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-medium mb-4">Chart Screenshot</h4>
            {safeImageUrl ? (
              <div className="rounded-md overflow-hidden flex items-center justify-center">
                <img 
                  src={safeImageUrl} 
                  alt="Chart Screenshot" 
                  className="w-full h-auto object-contain cursor-pointer hover:opacity-90"
                  onClick={() => window.open(safeImageUrl, '_blank')}
                  title="Click para ver en tamaño completo"
                />
              </div>
            ) : (
              <div className="bg-muted rounded-md h-64 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 mx-auto">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>
                    <circle cx="9" cy="9" r="2"></circle>
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
                  </svg>
                  <p>No Chart Screenshot</p>
                </div>
              </div>
            )}
            
            <h4 className="text-lg font-medium mt-6 mb-4">Trade Notes</h4>
            <div className="bg-muted rounded-md p-4 h-40 overflow-y-auto">
              <p className="text-sm">
                {trade.notes || "No notes provided for this trade."}
              </p>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
