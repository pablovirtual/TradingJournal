import { BrokerIntegration } from '../../shared/schema';
import { IStorage } from '../storage';

// Servicio simplificado de Interactive Brokers para demostración
export class InteractiveBrokersDemoService {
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
      
      // Datos estáticos para demostración (no usamos Date objects para evitar problemas)
      const demoTrades = [
        {
          symbol: 'AAPL',
          quantity: 10,
          price: 188.47,
          side: 'BUY',
          commission: 1.0,
          execId: 'demo_aapl_' + Math.floor(Math.random() * 1000),
        },
        {
          symbol: 'MSFT',
          quantity: 5,
          price: 415.32,
          side: 'SELL',
          commission: 1.0,
          execId: 'demo_msft_' + Math.floor(Math.random() * 1000),
        }
      ];
      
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