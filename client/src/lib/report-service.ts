import { Trade } from '@shared/schema';
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import * as ExcelJS from 'exceljs';
import { formatCurrency, formatNumber, formatPercentage } from './utils';

export type ReportConfig = {
  title: string;
  description?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  includeStats: boolean;
  includeTrades: boolean;
  includeCharts: boolean;
  format: 'pdf' | 'excel';
  tradeFilter?: {
    symbols?: string[];
    directions?: ('long' | 'short')[];
    setupTypes?: string[];
    isWin?: boolean;
  };
};

export interface TradeStats {
  winRate: number;
  profitFactor: number;
  avgRiskReward: number;
  totalTrades: number;
  averageProfitLoss: number;
  totalProfitLoss: number;
}

/**
 * Genera un reporte PDF basado en la configuración
 */
export async function generatePdfReport(
  trades: Trade[],
  stats: TradeStats,
  config: ReportConfig
): Promise<void> {
  // Crear nuevo documento PDF con metadatos para evitar problemas de antivirus
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  
  // Agregar metadatos para reducir las alertas de antivirus
  doc.setProperties({
    title: config.title,
    subject: "Trading Journal Report",
    author: "Trading Journal Application",
    keywords: "trading, report, finance",
    creator: "Trading Journal App"
  });

  // Filtrar los trades según la configuración
  const filteredTrades = filterTrades(trades, config);

  // Añadir encabezado
  doc.setFontSize(22);
  doc.text(config.title, 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  if (config.description) {
    doc.text(config.description, 105, 30, { align: 'center' });
  }

  // Añadir fecha
  const dateText = config.dateRange
    ? `Período: ${config.dateRange.start.toLocaleDateString()} - ${config.dateRange.end.toLocaleDateString()}`
    : `Fecha: ${new Date().toLocaleDateString()}`;
  doc.text(dateText, 105, 40, { align: 'center' });

  let currentY = 50;

  // Añadir estadísticas si se solicitan
  if (config.includeStats) {
    currentY = addStatsToPdf(doc, stats, currentY);
  }

  // Añadir trades si se solicitan
  if (config.includeTrades && filteredTrades.length > 0) {
    currentY = addTradesToPdf(doc, filteredTrades, currentY);
  }

  // Preparar nombre de archivo seguro con menos problemas para antivirus
  const sanitizedTitle = config.title.replace(/\\s+/g, '_')
    .replace(/[^\w\-_.]/g, '') // Eliminar caracteres especiales
    .substring(0, 50); // Limitar longitud
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `Trading_Report_${sanitizedTitle}_${dateStr}.pdf`;
  
  // Guardar el documento
  try {
    doc.save(filename);
  } catch (error) {
    console.error("Error al guardar PDF:", error);
    // Método alternativo si el principal falla
    const blob = doc.output('blob');
    // @ts-ignore - msSaveOrOpenBlob solo disponible en IE/Edge
    if (window.navigator && 'msSaveOrOpenBlob' in window.navigator) {
      // Para IE/Edge
      // @ts-ignore
      window.navigator.msSaveOrOpenBlob(blob, filename);
    } else {
      // Para otros navegadores
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }
  }
}

/**
 * Genera un reporte Excel basado en la configuración
 */
export async function generateExcelReport(
  trades: Trade[],
  stats: TradeStats,
  config: ReportConfig
): Promise<void> {
  // Crear nuevo libro Excel con metadatos adicionales
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Trading Journal App';
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.lastModifiedBy = 'Trading Journal User';
  workbook.properties.date1904 = false; // Usar formato de fecha estándar
  
  // Propiedades adicionales para reducir alertas de antivirus
  workbook.company = 'Trading Journal';
  workbook.manager = 'User';
  workbook.title = config.title;
  workbook.subject = 'Trading Report';

  // Filtrar los trades según la configuración
  const filteredTrades = filterTrades(trades, config);

  // Añadir hoja de resumen
  const summarySheet = workbook.addWorksheet('Resumen');
  addSummaryToExcel(summarySheet, stats, config);

  // Añadir hoja de operaciones si se solicitan
  if (config.includeTrades && filteredTrades.length > 0) {
    const tradesSheet = workbook.addWorksheet('Operaciones');
    addTradesToExcel(tradesSheet, filteredTrades);
  }

  // Preparar nombre de archivo seguro con menos problemas para antivirus
  const sanitizedTitle = config.title.replace(/\\s+/g, '_')
    .replace(/[^\w\-_.]/g, '') // Eliminar caracteres especiales
    .substring(0, 50); // Limitar longitud
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `Trading_Report_${sanitizedTitle}_${dateStr}.xlsx`;

  // Generar archivo y descargar
  try {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    
    // @ts-ignore - msSaveOrOpenBlob solo disponible en IE/Edge
    if (window.navigator && 'msSaveOrOpenBlob' in window.navigator) {
      // Para IE/Edge
      // @ts-ignore
      window.navigator.msSaveOrOpenBlob(blob, filename);
    } else {
      // Para navegadores modernos
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }
  } catch (error) {
    console.error("Error al guardar Excel:", error);
    alert("Error al generar el reporte Excel. Por favor intente nuevamente o pruebe con el formato PDF.");
  }
}

/**
 * Función principal para generar reportes
 */
export async function generateReport(
  trades: Trade[],
  stats: TradeStats,
  config: ReportConfig
): Promise<void> {
  if (config.format === 'pdf') {
    return generatePdfReport(trades, stats, config);
  } else {
    return generateExcelReport(trades, stats, config);
  }
}

// Funciones auxiliares

/**
 * Filtra los trades según la configuración del reporte
 */
function filterTrades(trades: Trade[], config: ReportConfig): Trade[] {
  return trades.filter(trade => {
    // Filtro por fecha
    if (config.dateRange) {
      const tradeDate = new Date(trade.createdAt);
      if (tradeDate < config.dateRange.start || tradeDate > config.dateRange.end) {
        return false;
      }
    }

    // Filtro por símbolos
    if (config.tradeFilter?.symbols && config.tradeFilter.symbols.length > 0) {
      if (!config.tradeFilter.symbols.includes(trade.symbol)) {
        return false;
      }
    }

    // Filtro por dirección
    if (config.tradeFilter?.directions && config.tradeFilter.directions.length > 0) {
      if (!config.tradeFilter.directions.includes(trade.direction as 'long' | 'short')) {
        return false;
      }
    }

    // Filtro por setup
    if (config.tradeFilter?.setupTypes && config.tradeFilter.setupTypes.length > 0) {
      if (!trade.setupType || !config.tradeFilter.setupTypes.includes(trade.setupType)) {
        return false;
      }
    }

    // Filtro por resultado
    if (config.tradeFilter?.isWin !== undefined) {
      const isWin = parseFloat(trade.profitLoss as unknown as string) > 0;
      if (isWin !== config.tradeFilter.isWin) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Añade sección de estadísticas al PDF
 */
function addStatsToPdf(doc: jsPDF, stats: TradeStats, startY: number): number {
  let y = startY + 10;
  
  doc.setFontSize(16);
  doc.text('Estadísticas de Trading', 105, y, { align: 'center' });
  y += 10;

  doc.setFontSize(12);
  doc.text(`Porcentaje de Aciertos: ${formatPercentage(stats.winRate)}`, 20, y);
  y += 8;
  
  doc.text(`Factor de Beneficio: ${formatNumber(stats.profitFactor)}`, 20, y);
  y += 8;
  
  doc.text(`Riesgo/Recompensa Promedio: ${formatNumber(stats.avgRiskReward)}`, 20, y);
  y += 8;
  
  doc.text(`Total de Operaciones: ${stats.totalTrades}`, 20, y);
  y += 8;
  
  doc.text(`Ganancia/Pérdida Promedio: ${formatCurrency(stats.averageProfitLoss)}`, 20, y);
  y += 8;
  
  doc.text(`Ganancia/Pérdida Total: ${formatCurrency(stats.totalProfitLoss)}`, 20, y);
  y += 15;

  return y;
}

/**
 * Añade sección de operaciones al PDF
 */
function addTradesToPdf(doc: jsPDF, trades: Trade[], startY: number): number {
  let y = startY + 10;
  
  doc.setFontSize(16);
  doc.text('Operaciones', 105, y, { align: 'center' });
  y += 10;
  
  // Si hay muchas operaciones, podemos limitar cuántas mostrar
  const tradesForReport = trades.slice(0, 20); // Mostrar máximo 20 operaciones
  
  if (tradesForReport.length === 0) {
    doc.setFontSize(12);
    doc.text('No hay operaciones para mostrar con los filtros seleccionados.', 20, y);
    return y + 10;
  }
  
  // Columnas de la tabla
  const headers = ['Fecha', 'Símbolo', 'Dirección', 'Resultado'];
  const columnWidths = [30, 25, 25, 25];
  const startX = 20;
  
  // Dibujar encabezados
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  
  let currentX = startX;
  headers.forEach((header, i) => {
    doc.text(header, currentX, y);
    currentX += columnWidths[i];
  });
  
  y += 8;
  doc.setFont('helvetica', 'normal');
  
  // Dibujar datos
  tradesForReport.forEach(trade => {
    if (y > 270) {
      // Nueva página si estamos cerca del final
      doc.addPage();
      y = 20;
      
      // Repetir encabezados en nueva página
      currentX = startX;
      doc.setFont('helvetica', 'bold');
      headers.forEach((header, i) => {
        doc.text(header, currentX, y);
        currentX += columnWidths[i];
      });
      
      y += 8;
      doc.setFont('helvetica', 'normal');
    }
    
    currentX = startX;
    
    // Fecha
    const date = new Date(trade.createdAt).toLocaleDateString();
    doc.text(date, currentX, y);
    currentX += columnWidths[0];
    
    // Símbolo
    doc.text(trade.symbol, currentX, y);
    currentX += columnWidths[1];
    
    // Dirección
    doc.text(trade.direction === 'long' ? 'Compra' : 'Venta', currentX, y);
    currentX += columnWidths[2];
    
    // Resultado
    const pl = parseFloat(trade.profitLoss as unknown as string);
    doc.text(formatCurrency(pl), currentX, y);
    
    y += 6;
  });
  
  // Si hay más operaciones de las que mostramos, agregar nota
  if (trades.length > tradesForReport.length) {
    y += 5;
    doc.setFontSize(9);
    doc.text(`* Se muestran solo las primeras ${tradesForReport.length} de ${trades.length} operaciones.`, 20, y);
    y += 5;
  }
  
  return y;
}

/**
 * Añade el resumen al Excel
 */
function addSummaryToExcel(sheet: ExcelJS.Worksheet, stats: TradeStats, config: ReportConfig): void {
  // Formatear la hoja
  sheet.columns = [
    { header: 'Métrica', key: 'metric', width: 30 },
    { header: 'Valor', key: 'value', width: 20 },
  ];
  
  // Título y descripción
  sheet.mergeCells('A1:B1');
  sheet.getCell('A1').value = config.title;
  sheet.getCell('A1').font = { size: 16, bold: true };
  sheet.getCell('A1').alignment = { horizontal: 'center' };
  
  if (config.description) {
    sheet.mergeCells('A2:B2');
    sheet.getCell('A2').value = config.description;
    sheet.getCell('A2').alignment = { horizontal: 'center' };
  }
  
  // Período
  const rowOffset = config.description ? 3 : 2;
  sheet.mergeCells(`A${rowOffset}:B${rowOffset}`);
  const dateText = config.dateRange
    ? `Período: ${config.dateRange.start.toLocaleDateString()} - ${config.dateRange.end.toLocaleDateString()}`
    : `Fecha: ${new Date().toLocaleDateString()}`;
  sheet.getCell(`A${rowOffset}`).value = dateText;
  sheet.getCell(`A${rowOffset}`).alignment = { horizontal: 'center' };
  
  // Encabezado de estadísticas
  const statsOffset = rowOffset + 2;
  sheet.mergeCells(`A${statsOffset}:B${statsOffset}`);
  sheet.getCell(`A${statsOffset}`).value = 'Estadísticas de Trading';
  sheet.getCell(`A${statsOffset}`).font = { size: 14, bold: true };
  sheet.getCell(`A${statsOffset}`).alignment = { horizontal: 'center' };
  
  // Datos de estadísticas
  const data = [
    { metric: 'Porcentaje de Aciertos', value: formatPercentage(stats.winRate) },
    { metric: 'Factor de Beneficio', value: formatNumber(stats.profitFactor) },
    { metric: 'Riesgo/Recompensa Promedio', value: formatNumber(stats.avgRiskReward) },
    { metric: 'Total de Operaciones', value: stats.totalTrades },
    { metric: 'Ganancia/Pérdida Promedio', value: formatCurrency(stats.averageProfitLoss) },
    { metric: 'Ganancia/Pérdida Total', value: formatCurrency(stats.totalProfitLoss) },
  ];
  
  // Añadir datos
  data.forEach((row, i) => {
    const rowNum = statsOffset + i + 1;
    sheet.getCell(`A${rowNum}`).value = row.metric;
    sheet.getCell(`B${rowNum}`).value = row.value;
  });
  
  // Aplicar estilo a las celdas
  for (let i = 1; i <= statsOffset + data.length; i++) {
    ['A', 'B'].forEach(col => {
      sheet.getCell(`${col}${i}`).border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  }
}

/**
 * Añade operaciones al Excel
 */
function addTradesToExcel(sheet: ExcelJS.Worksheet, trades: Trade[]): void {
  // Formatear la hoja
  sheet.columns = [
    { header: 'Fecha', key: 'date', width: 15 },
    { header: 'Símbolo', key: 'symbol', width: 12 },
    { header: 'Dirección', key: 'direction', width: 12 },
    { header: 'Precio Entrada', key: 'entryPrice', width: 15 },
    { header: 'Precio Salida', key: 'exitPrice', width: 15 },
    { header: 'Tamaño', key: 'size', width: 12 },
    { header: 'Stop Loss', key: 'stopLoss', width: 12 },
    { header: 'Take Profit', key: 'takeProfit', width: 12 },
    { header: 'Resultado', key: 'profitLoss', width: 15 },
    { header: 'Tipo de Setup', key: 'setupType', width: 20 },
    { header: 'Notas', key: 'notes', width: 30 },
  ];
  
  // Añadir datos
  trades.forEach((trade, i) => {
    const row = {
      date: new Date(trade.createdAt).toLocaleDateString(),
      symbol: trade.symbol,
      direction: trade.direction === 'long' ? 'Compra' : 'Venta',
      entryPrice: trade.entryPrice,
      exitPrice: trade.exitPrice || '',
      size: trade.positionSize,
      stopLoss: trade.stopLoss,
      takeProfit: trade.takeProfit,
      profitLoss: formatCurrency(parseFloat(trade.profitLoss as unknown as string)),
      setupType: trade.setupType || '',
      notes: trade.notes || '',
    };
    
    sheet.addRow(row);
  });
  
  // Aplicar estilos a encabezados
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).alignment = { horizontal: 'center' };
  
  // Estilo para celdas
  for (let i = 1; i <= trades.length + 1; i++) {
    sheet.getRow(i).eachCell(cell => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  }
}