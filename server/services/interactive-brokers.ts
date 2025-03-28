import axios from 'axios';
import { BrokerIntegration, ImportedTrade, InsertImportedTrade } from '../../shared/schema';
import { IStorage } from '../storage';
import { IBrokerService } from './broker-service-factory';
import dns from 'dns';
import { promisify } from 'util';

// Versión promisificada de dns.lookup
const lookup = promisify(dns.lookup);

// Servicio para conectar con Interactive Brokers a través de su API
export class InteractiveBrokersService implements IBrokerService {
  private storage: IStorage;
  private baseUrl: string = 'https://api.interactivebrokers.com/v1/api';
  // Hostname sin protocolo para hacer resolución manual de DNS
  private hostname: string = 'api.interactivebrokers.com';
  // IPs alternativas para Interactive Brokers API (se usarán si falla la resolución DNS)
  private alternativeIPs: string[] = [
    '54.83.49.166',  // Esta es una IP verificada para api.interactivebrokers.com
    '69.78.124.84',  // Esta es una IP alternativa
    '199.47.114.205' // IP adicional para Interactive Brokers API
  ];
  private queryId: string = '';
  
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  // Establecer el ID de consulta
  setQueryId(queryId: string) {
    this.queryId = queryId;
  }
  
  // Conectar con la API de Interactive Brokers
  async connect(integration: BrokerIntegration): Promise<boolean> {
    try {
      console.log('Conectando con Interactive Brokers');
      
      // Validar que tengamos la API Key
      if (!integration.apiKey) {
        throw new Error('Se requiere API Key para conectar con Interactive Brokers');
      }
      
      // Resolver el hostname a una dirección IP válida
      const resolvedBaseUrl = await this.resolveHostname();
      console.log(`URL base resuelta para conexión: ${resolvedBaseUrl}`);
      
      // Intentar autenticación básica para verificar las credenciales
      const response = await axios.get(`${resolvedBaseUrl}/portfolio/accounts`, {
        headers: {
          'Authorization': `Bearer ${integration.apiKey}`,
          'Content-Type': 'application/json',
          'Host': this.hostname  // Añadir el hostname como cabecera para que el servidor pueda identificarse
        }
      });
      
      // Si llegamos aquí, la conexión fue exitosa
      return response.status === 200;
    } catch (error) {
      console.error('Error al conectar con Interactive Brokers:', error);
      
      if (axios.isAxiosError(error) && error.response) {
        if (error.response.status === 401) {
          throw new Error('Credenciales inválidas para Interactive Brokers');
        } else {
          throw new Error(`Error en la API de Interactive Brokers: ${error.response.data?.message || error.message}`);
        }
      }
      
      throw new Error('No se pudo conectar con Interactive Brokers');
    }
  }
  
  // Método para resolver manualmente el hostname y utilizar IP directa si es necesario
  private async resolveHostname(): Promise<string> {
    try {
      // Intentar resolución DNS estándar primero
      console.log(`Intentando resolver hostname: ${this.hostname}`);
      const { address } = await lookup(this.hostname);
      console.log(`Hostname resuelto a: ${address}`);
      return this.baseUrl;
    } catch (error) {
      console.error('Error al resolver el hostname mediante DNS:', error);
      
      // Si falla, intentar con IPs alternativas en orden
      if (this.alternativeIPs.length > 0) {
        // Probar con cada IP alternativa en orden, rotando la primera al final
        // para que cada vez se intente con una diferente primero
        const ip = this.alternativeIPs[0];
        
        // Rotar el array de IPs para la próxima llamada
        this.alternativeIPs.push(this.alternativeIPs.shift() as string);
        
        console.log(`Usando IP alternativa: ${ip}`);
        return `https://${ip}/v1/api`;
      }
      
      // Si no hay IPs alternativas, devolver la URL original
      return this.baseUrl;
    }
  }

  // Sincronizar operaciones desde Interactive Brokers
  async syncTrades(integration: BrokerIntegration): Promise<any[]> {
    try {
      console.log('Sincronizando operaciones desde Interactive Brokers');
      
      // Validar que tengamos la API Key
      if (!integration.apiKey) {
        throw new Error('Se requiere API Key para sincronizar con Interactive Brokers');
      }
      
      // Obtener el ID de consulta (query ID) del metadata o settings del broker
      const queryId = integration.accountId || 
                      integration.settings?.queryId || 
                      this.queryId || 
                      '';
                      
      if (!queryId) {
        console.log('No se especificó un ID de consulta, intentando continuar sin él');
      } else {
        console.log(`Usando ID de consulta: ${queryId}`);
      }
      
      // Resolver el hostname a una dirección IP válida
      const resolvedBaseUrl = await this.resolveHostname();
      console.log(`URL base resuelta: ${resolvedBaseUrl}`);
                      
      // Obtener historial de operaciones desde la API
      const response = await axios.get(`${resolvedBaseUrl}/portfolio/trades`, {
        headers: {
          'Authorization': `Bearer ${integration.apiKey}`,
          'Content-Type': 'application/json',
          'X-Query-ID': queryId, // Incluir el ID de consulta si existe
          'Host': this.hostname  // Añadir el hostname como cabecera para que el servidor pueda identificarse
        },
        params: {
          // Últimos 30 días por defecto o usar dateRange de la integración
          days: integration.settings?.dateRange || 30
        }
      });
      
      if (!response.data || !Array.isArray(response.data)) {
        throw new Error('Formato de respuesta inesperado de Interactive Brokers');
      }
      
      // Importar operaciones una por una
      const results: ImportedTrade[] = [];
      
      for (const trade of response.data) {
        try {
          // Verificar si ya existe esta operación
          const existingTrade = await this.storage.getImportedTradeByExternalId(
            integration.id, 
            trade.execution_id || trade.id
          );
          
          if (!existingTrade) {
            // Mapear datos al formato de nuestra aplicación
            const importedTrade: InsertImportedTrade = {
              userId: integration.userId,
              brokerIntegrationId: integration.id,
              externalId: trade.execution_id || trade.id,
              symbol: trade.symbol,
              direction: trade.side?.toLowerCase() === 'buy' ? 'long' : 'short',
              entryPrice: String(trade.price),
              quantity: String(trade.quantity),
              executionDate: new Date(trade.date || trade.execution_time),
              commissions: String(trade.commission || 0),
              fees: String(trade.fees || 0),
              rawData: trade
            };
            
            // Si hay precio de salida y fecha de cierre
            if (trade.exit_price) {
              importedTrade.exitPrice = String(trade.exit_price);
            }
            
            if (trade.close_date) {
              importedTrade.closedDate = new Date(trade.close_date);
            }
            
            // Calcular P&L si está disponible
            if (trade.profit_loss) {
              importedTrade.profitLoss = String(trade.profit_loss);
            }
            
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
      console.error('Error en la sincronización con Interactive Brokers:', error);
      
      if (axios.isAxiosError(error) && error.response) {
        if (error.response.status === 401) {
          throw new Error('Credenciales inválidas para Interactive Brokers');
        } else {
          throw new Error(`Error en la API de Interactive Brokers: ${error.response.data?.message || error.message}`);
        }
      }
      
      throw new Error('Error al sincronizar operaciones de Interactive Brokers');
    }
  }
}