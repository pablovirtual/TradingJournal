import { BrokerIntegration } from '../../shared/schema';
import { IStorage } from '../storage';
import { IBrokerService } from './broker-service-factory';

// Servicio simplificado de Interactive Brokers para demostración
export class InteractiveBrokersDemoService implements IBrokerService {
  private storage: IStorage;
  
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  // Simula conexión con el broker
  async connect(): Promise<boolean> {
    console.log('Conectando en modo DEMO con Interactive Brokers');
    return true;
  }
  
  // Sincroniza operaciones (modo de demostración)
  async syncTrades(integration: BrokerIntegration): Promise<any[]> {
    try {
      console.log('Sincronizando operaciones en modo DEMO');
      
      // Simular una pequeña demora para que parezca más realista
      await new Promise(resolve => setTimeout(resolve, Math.random() * 1500 + 500));
      
      // Símbolos más comunes para trading
      const availableSymbols = [
        { symbol: 'AAPL', name: 'Apple Inc.', price: 188.47 },
        { symbol: 'MSFT', name: 'Microsoft Corp.', price: 415.32 },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.25 },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 147.68 },
        { symbol: 'META', name: 'Meta Platforms Inc.', price: 478.22 },
        { symbol: 'TSLA', name: 'Tesla Inc.', price: 175.82 },
        { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 889.45 },
        { symbol: 'JPM', name: 'JPMorgan Chase & Co.', price: 188.47 },
        { symbol: 'BAC', name: 'Bank of America Corp.', price: 38.24 },
        { symbol: 'DIS', name: 'The Walt Disney Co.', price: 115.34 }
      ];
      
      // Seleccionar un número aleatorio de símbolos (mínimo 2, máximo 5)
      const numTrades = Math.floor(Math.random() * 4) + 2;
      const selectedSymbols = [];
      
      // Seleccionar símbolos aleatorios sin repetición
      while (selectedSymbols.length < numTrades && availableSymbols.length > 0) {
        const index = Math.floor(Math.random() * availableSymbols.length);
        selectedSymbols.push(availableSymbols.splice(index, 1)[0]);
      }
      
      // Generar trades con los símbolos seleccionados
      const demoTrades = selectedSymbols.map(stock => {
        // Aplicar un pequeño ajuste aleatorio al precio base (-3% a +3%)
        const priceAdjustment = (Math.random() * 0.06) - 0.03;
        const adjustedPrice = stock.price * (1 + priceAdjustment);
        const finalPrice = Math.round(adjustedPrice * 100) / 100;
        
        // Cantidad aleatoria entre 1 y 20
        const quantity = Math.floor(Math.random() * 20) + 1;
        
        // Dirección aleatoria (compra o venta)
        const isBuy = Math.random() > 0.5;
        
        return {
          symbol: stock.symbol,
          quantity: quantity,
          price: finalPrice,
          side: isBuy ? 'BUY' : 'SELL',
          commission: Math.round((quantity * finalPrice * 0.0005) * 100) / 100,
          description: stock.name,
          execId: `demo_${stock.symbol.toLowerCase()}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        };
      });
      
      // Importar operaciones simuladas una por una
      const results = [];
      
      for (const trade of demoTrades) {
        try {
          // Verificar si ya existe esta operación
          const existingTrade = await this.storage.getImportedTradeByExternalId(
            integration.id, 
            trade.execId
          );
          
          if (!existingTrade) {
            // Crear registro de operación
            const importedTrade = {
              userId: integration.userId,
              brokerIntegrationId: integration.id,
              externalId: trade.execId,
              rawData: trade,
              symbol: trade.symbol,
              quantity: String(trade.quantity),
              entryPrice: String(trade.price),
              direction: trade.side === 'BUY' ? 'long' : 'short',
              executionDate: new Date(),
              commissions: String(trade.commission),
              fees: "0"
            };
            
            // Guardar en la base de datos
            const savedTrade = await this.storage.createImportedTrade(importedTrade);
            console.log('Operación importada correctamente:', savedTrade.symbol);
            results.push(savedTrade);
          }
        } catch (err) {
          console.error('Error al importar operación:', err);
        }
      }
      
      console.log(`Se importaron ${results.length} operaciones con éxito`);
      return results;
    } catch (error) {
      console.error('Error en la sincronización:', error);
      throw new Error('Error al sincronizar operaciones de demostración');
    }
  }
}