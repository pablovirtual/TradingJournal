import axios from 'axios';
import { BrokerIntegration, ImportedTrade, InsertImportedTrade } from '../../shared/schema';
import { IStorage } from '../storage';

// Estructura para los trades importados de Interactive Brokers
interface IBKRTrade {
  symbol: string;
  dateTime: string;
  quantity: number;
  price: number;
  side: 'BUY' | 'SELL';
  commission: number;
  ibOrderId: string;
  execId: string;
  account: string;
  description?: string;
  [key: string]: any; // Permite propiedades adicionales para satisfacer Record<string, any>
}

export class InteractiveBrokersService {
  private storage: IStorage;
  
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  /**
   * Conecta con la API de IBKR usando las credenciales almacenadas
   */
  async connect(integration: BrokerIntegration) {
    try {
      // En un entorno de producción, verificaríamos las credenciales
      // Pero en modo demostración/desarrollo, permitimos conexiones sin credenciales
      
      // Para evitar problemas con fechas, no actualizamos el token en modo de demostración
      
      // Mensaje de aviso para modo demo
      console.log('Conexión en modo DEMO con Interactive Brokers');
      
      return true;
    } catch (error) {
      console.error('Error connecting to IBKR:', error);
      throw new Error(`Error al conectar con Interactive Brokers: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    }
  }
  
  /**
   * Valida las credenciales con IBKR
   */
  private async validateCredentials(apiKey: string, apiSecret: string) {
    // En una implementación real, esta función haría una solicitud a la API de autenticación de IBKR
    // Por ahora, simulamos una respuesta exitosa
    return {
      success: true,
      accessToken: 'simulated_access_token_' + Date.now()
    };
  }
  
  /**
   * Sincroniza operaciones recientes desde IBKR
   */
  async syncTrades(integration: BrokerIntegration) {
    try {
      // Verificar credenciales
      if (!integration.accessToken) {
        await this.connect(integration);
      }
      
      // Fecha desde la que importar operaciones (última sincronización o 30 días atrás)
      const fromDate = integration.lastSyncDate 
        ? new Date(integration.lastSyncDate)
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      // Obtener operaciones de IBKR
      const trades = await this.fetchTrades(integration, fromDate);
      
      // Procesar y guardar cada operación
      const results = [];
      for (const trade of trades) {
        // Verificar si ya existe esta operación
        const existingTrade = await this.storage.getImportedTradeByExternalId(
          integration.id, 
          trade.execId
        );
        
        if (!existingTrade) {
          // Asegurarse de que es un objeto Date válido
          let executionDate;
          try {
            executionDate = new Date(trade.dateTime);
            // Verificar que es una fecha válida
            if (isNaN(executionDate.getTime())) {
              executionDate = new Date(); // Usar fecha actual como respaldo
            }
          } catch (e) {
            executionDate = new Date(); // Usar fecha actual como respaldo
          }
          
          const importedTrade: InsertImportedTrade = {
            userId: integration.userId,
            brokerIntegrationId: integration.id,
            externalId: trade.execId,
            rawData: trade as Record<string, any>,
            symbol: trade.symbol,
            quantity: String(trade.quantity),
            entryPrice: String(trade.price),
            direction: trade.side === 'BUY' ? 'long' : 'short',
            executionDate: executionDate,
            commissions: String(trade.commission),
            fees: "0" // IBKR no proporciona fees separados en este ejemplo
          };
          
          // Guardar en la base de datos
          const savedTrade = await this.storage.createImportedTrade(importedTrade);
          results.push(savedTrade);
        }
      }
      
      // En modo de demostración, no actualizamos la fecha de sincronización
      // para evitar problemas con formatos de fecha
      
      return results;
    } catch (error) {
      console.error('Error syncing trades from IBKR:', error);
      throw new Error(`Error al sincronizar operaciones de Interactive Brokers: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    }
  }
  
  /**
   * Obtiene operaciones desde la API de IBKR
   */
  private async fetchTrades(integration: BrokerIntegration, fromDate: Date): Promise<IBKRTrade[]> {
    try {
      // En una implementación real, esta función haría una solicitud a la API de IBKR
      // Aquí devolvemos datos simulados para propósitos de ejemplo
      return [
        {
          symbol: 'AAPL',
          dateTime: new Date().toISOString(),
          quantity: 10,
          price: 188.47,
          side: 'BUY',
          commission: 1.0,
          ibOrderId: 'order_' + Date.now(),
          execId: 'exec_' + Date.now(),
          account: integration.accountId || 'default',
          description: 'Apple Inc.',
        },
        {
          symbol: 'MSFT',
          dateTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          quantity: 5,
          price: 415.32,
          side: 'SELL',
          commission: 1.0,
          ibOrderId: 'order_' + (Date.now() - 1000),
          execId: 'exec_' + (Date.now() - 1000),
          account: integration.accountId || 'default',
          description: 'Microsoft Corp.',
        }
      ];
    } catch (error) {
      console.error('Error fetching trades from IBKR:', error);
      throw new Error(`Error al obtener operaciones de Interactive Brokers: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    }
  }
}