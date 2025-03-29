import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowDown, 
  ArrowUp, 
  Calendar, 
  ChevronDown, 
  Eye, 
  Filter, 
  Pencil, 
  Plus, 
  Search, 
  Trash2 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, api } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Trade } from "@shared/schema";
import { formatCurrency } from "@/lib/utils";
import TradeEntryForm from "@/components/trade/trade-entry-form";
import TradeDetailsModal from "@/components/trade/trade-details-modal";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export default function TradeJournal() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("all");
  const [selectedDirection, setSelectedDirection] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [showNewTradeForm, setShowNewTradeForm] = useState(false);
  const [showEditTradeForm, setShowEditTradeForm] = useState(false);
  const [showTradeDetailsModal, setShowTradeDetailsModal] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const { toast } = useToast();

  // Usuario actual (temporal, debería venir de autenticación)
  const userId = 1; // Esto debería ser dinámico en una implementación real
  
  // Fetch trades
  const { data: trades = [], isLoading } = useQuery({
    queryKey: [`/api/trades?userId=${userId}`],
  });

  // Delete trade mutation
  const deleteTradeMutation = useMutation({
    mutationFn: async (id: number) => {
      try {
        console.log(`Intentando eliminar operación con ID: ${id}`);
        // Usamos el nuevo método api.delete
        const response = await api.delete(`/api/trades/${id}`, [404]);
        
        if (response.status === 404) {
          console.log("La operación ya fue eliminada (404)");
          toast({
            title: "Información",
            description: "La operación ya ha sido eliminada o no existe",
          });
          return;
        }
        
        console.log(`Operación eliminada correctamente, status: ${response.status}`);
        return response;
      } catch (error) {
        console.error("Error al eliminar operación:", error);
        throw error;
      }
    },
    onSuccess: () => {
      console.log("Mutation completada con éxito, invalidando consultas");
      // Invalidar la consulta específica que estamos usando en esta página
      queryClient.invalidateQueries({ queryKey: [`/api/trades?userId=${userId}`] });
      // También invalidar la consulta general para otros componentes
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      // Invalidar estadísticas que podrían verse afectadas
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      
      toast({
        title: "Operación eliminada",
        description: "La operación ha sido eliminada correctamente",
      });
    },
    onError: (error) => {
      console.error("Error en onError:", error);
      // Solo mostramos errores que no sean 404
      if (!String(error).includes("404")) {
        toast({
          title: "Error",
          description: `No se pudo eliminar la operación: ${error}`,
          variant: "destructive",
        });
      }
    },
  });

  const handleNewTrade = () => {
    setShowNewTradeForm(true);
  };

  const handleCloseNewTradeForm = () => {
    setShowNewTradeForm(false);
  };

  const handleEditTrade = (trade: Trade) => {
    setSelectedTrade(trade);
    setShowEditTradeForm(true);
  };

  const handleCloseEditTradeForm = async () => {
    setShowEditTradeForm(false);
    
    // Si hay una operación seleccionada, actualizamos sus datos
    if (selectedTrade?.id) {
      try {
        // Obtener los datos actualizados de la operación
        const response = await fetch(`/api/trades/${selectedTrade.id}`);
        if (response.ok) {
          const updatedTrade = await response.json();
          
          // Actualizar la operación seleccionada con los datos frescos
          if (updatedTrade) {
            setSelectedTrade(updatedTrade);
            // Si queremos mostrar los detalles de la operación después de editar
            setShowTradeDetailsModal(true);
            return;
          }
        }
      } catch (error) {
        console.error("Error al actualizar los datos de la operación:", error);
      }
    }
    
    // Si hay algún error o no hay operación seleccionada, limpiamos el estado
    setSelectedTrade(null);
  };

  const handleViewTrade = async (trade: Trade) => {
    try {
      // Obtener datos actualizados del servidor antes de mostrar
      const response = await fetch(`/api/trades/${trade.id}`);
      if (response.ok) {
        const freshTrade = await response.json();
        if (freshTrade) {
          setSelectedTrade(freshTrade);
        } else {
          setSelectedTrade(trade); // Fallback a los datos proporcionados si hay error
        }
      } else {
        setSelectedTrade(trade);
      }
    } catch (error) {
      console.error("Error al obtener los datos actualizados:", error);
      setSelectedTrade(trade); // Usar los datos proporcionados en caso de error
    }
    
    setShowTradeDetailsModal(true);
  };

  const handleCloseTradeDetails = () => {
    setShowTradeDetailsModal(false);
    setSelectedTrade(null);
  };

  const handleDeleteTrade = (id: number) => {
    if (confirm("Are you sure you want to delete this trade?")) {
      deleteTradeMutation.mutate(id);
    }
  };

  // Get unique symbols for filter
  const uniqueSymbols = Array.from(new Set(trades.map((trade: Trade) => trade.symbol)));

  // Filter trades based on search query and filters
  const filteredTrades = trades.filter((trade: Trade) => {
    // Search query filter
    const matchesSearch = 
      trade.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trade.notes && trade.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Symbol filter
    const matchesSymbol = selectedSymbol === "all" || trade.symbol === selectedSymbol;
    
    // Direction filter
    const matchesDirection = selectedDirection === "all" || trade.direction === selectedDirection;
    
    // Status filter
    const matchesStatus = selectedStatus === "all" || trade.status === selectedStatus;
    
    return matchesSearch && matchesSymbol && matchesDirection && matchesStatus;
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Trade Journal</h2>
          <p className="text-muted-foreground">Record and manage your trading activities</p>
        </div>
        <Button onClick={handleNewTrade} className="mt-4 md:mt-0">
          <Plus className="mr-2 h-4 w-4" /> New Trade
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader className="pb-2">
          <CardTitle>Trade History</CardTitle>
          <CardDescription>
            Manage and review your past trades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search trades..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex gap-2 items-center">
                <Label className="whitespace-nowrap">Symbol:</Label>
                <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="All Symbols" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Symbols</SelectItem>
                    {uniqueSymbols.map((symbol) => (
                      <SelectItem key={symbol} value={symbol}>
                        {symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 items-center">
                <Label>Direction:</Label>
                <Select value={selectedDirection} onValueChange={setSelectedDirection}>
                  <SelectTrigger className="w-[110px]">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="long">Long</SelectItem>
                    <SelectItem value="short">Short</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 items-center">
                <Label>Status:</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-[110px]">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Direction</TableHead>
                  <TableHead>Entry</TableHead>
                  <TableHead>Exit</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>P/L</TableHead>
                  <TableHead>R:R</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      Loading trades...
                    </TableCell>
                  </TableRow>
                ) : filteredTrades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      No trades found. Create your first trade!
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTrades.map((trade: Trade) => (
                    <TableRow key={trade.id}>
                      <TableCell>
                        {new Date(trade.tradeDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-medium">{trade.symbol}</TableCell>
                      <TableCell>
                        {trade.direction === "long" ? (
                          <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">
                            <ArrowUp className="mr-1 h-3 w-3" /> Long
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">
                            <ArrowDown className="mr-1 h-3 w-3" /> Short
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono">{trade.entryPrice}</TableCell>
                      <TableCell className="font-mono">{trade.exitPrice || "-"}</TableCell>
                      <TableCell className="font-mono">{trade.positionSize}</TableCell>
                      <TableCell className={`font-mono ${trade.profitLoss ? (trade.profitLoss > 0 ? "text-green-600" : "text-red-600") : ""}`}>
                        {trade.profitLoss ? formatCurrency(trade.profitLoss) : "-"}
                      </TableCell>
                      <TableCell className="font-mono">{trade.riskRewardRatio || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={
                          trade.status === "open" ? "default" : 
                          trade.status === "closed" ? "secondary" : 
                          "outline"
                        }>
                          {trade.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleViewTrade(trade)}
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Edit"
                          onClick={() => handleEditTrade(trade)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteTrade(trade.id)}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* New Trade Form Dialog */}
      <Dialog open={showNewTradeForm} onOpenChange={handleCloseNewTradeForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Trade</DialogTitle>
          </DialogHeader>
          <TradeEntryForm onComplete={handleCloseNewTradeForm} />
        </DialogContent>
      </Dialog>

      {/* Trade Details Modal */}
      {selectedTrade && (
        <TradeDetailsModal
          isOpen={showTradeDetailsModal}
          onClose={handleCloseTradeDetails}
          trade={selectedTrade}
        />
      )}

      {/* Edit Trade Form Dialog */}
      {selectedTrade && (
        <Dialog open={showEditTradeForm} onOpenChange={handleCloseEditTradeForm}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Trade</DialogTitle>
            </DialogHeader>
            <TradeEntryForm 
              onComplete={handleCloseEditTradeForm} 
              tradeData={selectedTrade}
              isEditing={true}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
