import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CalendarIcon, FileText, Download, FileSpreadsheet } from "lucide-react";
import { format } from "date-fns";
import { ReportConfig, TradeStats, generateReport } from "@/lib/report-service";
import { Trade } from "@shared/schema";

export default function Reports() {
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    title: "Informe de Trading",
    description: "",
    includeStats: true,
    includeTrades: true,
    includeCharts: false, // Not implemented yet
    format: "pdf",
    tradeFilter: {
      symbols: [],
      directions: [],
      setupTypes: [],
    }
  });

  const [dateRange, setDateRange] = useState<{
    start: Date | undefined;
    end: Date | undefined;
  }>({
    start: undefined,
    end: undefined
  });

  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [selectedDirections, setSelectedDirections] = useState<("long" | "short")[]>([]);
  const [selectedSetupTypes, setSelectedSetupTypes] = useState<string[]>([]);
  
  // Fetch trades and stats
  const { data: trades = [], isLoading: isLoadingTrades } = useQuery({
    queryKey: ["/api/trades"],
  });
  
  const { data: stats = {}, isLoading: isLoadingStats } = useQuery({
    queryKey: ["/api/stats/1"],
  });

  // Extract unique values from trades
  const uniqueSymbols = Array.from(new Set((trades as Trade[]).map(t => t.symbol)));
  const uniqueSetupTypes = Array.from(new Set((trades as Trade[]).filter(t => t.setupType).map(t => t.setupType || "")));

  const handleDateRangeChange = (type: "start" | "end", date?: Date) => {
    setDateRange(prev => ({
      ...prev,
      [type]: date
    }));
  };

  const handleGenerateReport = async () => {
    try {
      // Build final config
      const finalConfig: ReportConfig = {
        ...reportConfig,
        dateRange: dateRange.start && dateRange.end ? {
          start: dateRange.start,
          end: dateRange.end
        } : undefined,
        tradeFilter: {
          symbols: selectedSymbols.length > 0 ? selectedSymbols : undefined,
          directions: selectedDirections.length > 0 ? selectedDirections : undefined,
          setupTypes: selectedSetupTypes.length > 0 ? selectedSetupTypes : undefined
        }
      };

      await generateReport(trades as Trade[], stats as TradeStats, finalConfig);
    } catch (error) {
      console.error("Error generating report:", error);
      alert("Error generando el reporte: " + error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Informes</h2>
          <p className="text-muted-foreground">Genera y exporta tus informes de trading</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Report Configuration */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Informe</CardTitle>
              <CardDescription>Personaliza tu informe de trading</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="general" className="space-y-6">
                <TabsList>
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="filters">Filtros</TabsTrigger>
                  <TabsTrigger value="content">Contenido</TabsTrigger>
                </TabsList>
                
                {/* General Tab */}
                <TabsContent value="general" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título del Informe</Label>
                    <Input 
                      id="title" 
                      value={reportConfig.title}
                      onChange={(e) => setReportConfig({...reportConfig, title: e.target.value})}
                      placeholder="Ingresa el título del informe"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción (opcional)</Label>
                    <Input 
                      id="description" 
                      value={reportConfig.description || ""}
                      onChange={(e) => setReportConfig({...reportConfig, description: e.target.value})}
                      placeholder="Ingresa la descripción del informe"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Formato</Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <Button
                          type="button"
                          variant={reportConfig.format === "pdf" ? "default" : "outline"}
                          className="h-10"
                          onClick={() => setReportConfig({...reportConfig, format: "pdf"})}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          PDF
                        </Button>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          type="button"
                          variant={reportConfig.format === "excel" ? "default" : "outline"}
                          className="h-10"
                          onClick={() => setReportConfig({...reportConfig, format: "excel"})}
                        >
                          <FileSpreadsheet className="h-4 w-4 mr-2" />
                          Excel
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Rango de Fechas</Label>
                    <div className="flex flex-wrap gap-4">
                      <div className="space-y-1">
                        <Label>Fecha de Inicio</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-[240px] justify-start text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateRange.start ? (
                                format(dateRange.start, "PPP")
                              ) : (
                                <span>Selecciona fecha de inicio</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={dateRange.start}
                              onSelect={(date) => handleDateRangeChange("start", date)}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      
                      <div className="space-y-1">
                        <Label>Fecha Final</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-[240px] justify-start text-left font-normal"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {dateRange.end ? (
                                format(dateRange.end, "PPP")
                              ) : (
                                <span>Selecciona fecha final</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={dateRange.end}
                              onSelect={(date) => handleDateRangeChange("end", date)}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                {/* Filters Tab */}
                <TabsContent value="filters" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Símbolos</Label>
                    <div className="space-y-2 border rounded-md p-4 max-h-60 overflow-y-auto">
                      {uniqueSymbols.map((symbol) => (
                        <div key={symbol} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`symbol-${symbol}`}
                            checked={selectedSymbols.includes(symbol)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedSymbols([...selectedSymbols, symbol]);
                              } else {
                                setSelectedSymbols(selectedSymbols.filter(s => s !== symbol));
                              }
                            }}
                          />
                          <label
                            htmlFor={`symbol-${symbol}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {symbol}
                          </label>
                        </div>
                      ))}
                      {uniqueSymbols.length === 0 && (
                        <p className="text-sm text-muted-foreground">No hay símbolos disponibles</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Dirección</Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="direction-long"
                          checked={selectedDirections.includes("long")}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedDirections([...selectedDirections, "long"]);
                            } else {
                              setSelectedDirections(selectedDirections.filter(d => d !== "long"));
                            }
                          }}
                        />
                        <label
                          htmlFor="direction-long"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Long
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="direction-short"
                          checked={selectedDirections.includes("short")}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedDirections([...selectedDirections, "short"]);
                            } else {
                              setSelectedDirections(selectedDirections.filter(d => d !== "short"));
                            }
                          }}
                        />
                        <label
                          htmlFor="direction-short"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Short
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Tipos de Setup</Label>
                    <div className="space-y-2 border rounded-md p-4 max-h-60 overflow-y-auto">
                      {uniqueSetupTypes.map((setup) => (
                        <div key={setup} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`setup-${setup}`}
                            checked={selectedSetupTypes.includes(setup)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedSetupTypes([...selectedSetupTypes, setup]);
                              } else {
                                setSelectedSetupTypes(selectedSetupTypes.filter(s => s !== setup));
                              }
                            }}
                          />
                          <label
                            htmlFor={`setup-${setup}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {setup}
                          </label>
                        </div>
                      ))}
                      {uniqueSetupTypes.length === 0 && (
                        <p className="text-sm text-muted-foreground">No hay tipos de setup disponibles</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Result</Label>
                    <Select
                      onValueChange={(value) => {
                        if (value === "all") {
                          setReportConfig({
                            ...reportConfig,
                            tradeFilter: {
                              ...reportConfig.tradeFilter,
                              isWin: undefined
                            }
                          });
                        } else if (value === "wins") {
                          setReportConfig({
                            ...reportConfig,
                            tradeFilter: {
                              ...reportConfig.tradeFilter,
                              isWin: true
                            }
                          });
                        } else {
                          setReportConfig({
                            ...reportConfig,
                            tradeFilter: {
                              ...reportConfig.tradeFilter,
                              isWin: false
                            }
                          });
                        }
                      }}
                      defaultValue="all"
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select result type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Trades</SelectItem>
                        <SelectItem value="wins">Winning Trades</SelectItem>
                        <SelectItem value="losses">Losing Trades</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
                
                {/* Content Tab */}
                <TabsContent value="content" className="space-y-4">
                  <div className="space-y-6">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="include-stats"
                        checked={reportConfig.includeStats}
                        onCheckedChange={(checked) => 
                          setReportConfig({...reportConfig, includeStats: checked})
                        }
                      />
                      <Label htmlFor="include-stats">Include Statistics</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="include-trades"
                        checked={reportConfig.includeTrades}
                        onCheckedChange={(checked) => 
                          setReportConfig({...reportConfig, includeTrades: checked})
                        }
                      />
                      <Label htmlFor="include-trades">Include Trade List</Label>
                    </div>
                    
                    {/* Disabled for now as charts are not implemented in the report service */}
                    <div className="flex items-center space-x-2 opacity-50">
                      <Switch
                        id="include-charts"
                        checked={false}
                        disabled={true}
                      />
                      <Label htmlFor="include-charts" className="cursor-not-allowed">
                        Include Charts (Coming Soon)
                      </Label>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Report Preview & Actions */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Report Summary</CardTitle>
              <CardDescription>Preview and generate your report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Report Title</p>
                  <p className="text-sm">{reportConfig.title}</p>
                </div>
                
                {reportConfig.description && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Description</p>
                    <p className="text-sm">{reportConfig.description}</p>
                  </div>
                )}
                
                <div className="space-y-1">
                  <p className="text-sm font-medium">Format</p>
                  <p className="text-sm flex items-center">
                    {reportConfig.format === "pdf" ? (
                      <>
                        <FileText className="h-4 w-4 mr-1" />
                        PDF Document
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="h-4 w-4 mr-1" />
                        Excel Spreadsheet
                      </>
                    )}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm font-medium">Date Range</p>
                  <p className="text-sm">
                    {dateRange.start && dateRange.end ? (
                      `${format(dateRange.start, "PPP")} to ${format(dateRange.end, "PPP")}`
                    ) : (
                      "All time"
                    )}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm font-medium">Filters Applied</p>
                  <div className="text-sm space-y-1">
                    {selectedSymbols.length > 0 && (
                      <p>Symbols: {selectedSymbols.join(", ")}</p>
                    )}
                    {selectedDirections.length > 0 && (
                      <p>Direction: {selectedDirections.join(", ")}</p>
                    )}
                    {selectedSetupTypes.length > 0 && (
                      <p>Setup Types: {selectedSetupTypes.join(", ")}</p>
                    )}
                    {reportConfig.tradeFilter?.isWin !== undefined && (
                      <p>Result: {reportConfig.tradeFilter.isWin ? "Winning trades" : "Losing trades"}</p>
                    )}
                    {selectedSymbols.length === 0 && 
                     selectedDirections.length === 0 && 
                     selectedSetupTypes.length === 0 && 
                     reportConfig.tradeFilter?.isWin === undefined && (
                      <p>No filters applied</p>
                    )}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm font-medium">Included Content</p>
                  <ul className="text-sm list-disc list-inside space-y-1">
                    {reportConfig.includeStats && <li>Trading statistics</li>}
                    {reportConfig.includeTrades && <li>Trade list</li>}
                  </ul>
                </div>
                
                <Button
                  className="w-full mt-6"
                  onClick={handleGenerateReport}
                  disabled={isLoadingTrades || isLoadingStats}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}