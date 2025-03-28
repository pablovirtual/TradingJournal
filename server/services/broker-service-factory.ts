import { BrokerIntegration } from '../../shared/schema';
import { IStorage } from '../storage';
// Importar tanto la versión real como la de demostración
import { InteractiveBrokersDemoService } from './interactive-brokers-demo';
import { InteractiveBrokersService } from './interactive-brokers';

// Interfaz común para todos los servicios de broker
export interface IBrokerService {
  connect(integration: BrokerIntegration): Promise<boolean>;
  syncTrades(integration: BrokerIntegration): Promise<any[]>;
}

export class BrokerServiceFactory {
  private storage: IStorage;
  
  constructor(storage: IStorage) {
    this.storage = storage;
  }
  
  /**
   * Crea una instancia del servicio específico según el tipo de broker
   */
  createService(integration: BrokerIntegration): IBrokerService {
    const brokerName = integration.brokerName.toLowerCase().trim();
    
    // Verificar para Interactive Brokers con diferentes formatos de nombre
    if (brokerName.includes('interactive') && brokerName.includes('broker') || 
        brokerName === 'ibkr' || 
        brokerName === 'ib' ||
        brokerName === 'interactive_brokers') {
      
      // Si tiene apiKey, usar la versión real
      if (integration.apiKey) {
        console.log('Usando la integración REAL con Interactive Brokers');
        const service = new InteractiveBrokersService(this.storage);
        
        // Si hay un ID de consulta en los settings o en el accountId, establecerlo
        const queryId = integration.accountId || 
                        (integration.settings && integration.settings.queryId as string) || 
                        '';
                        
        if (queryId) {
          console.log(`Configurando ID de consulta: ${queryId}`);
          service.setQueryId(queryId);
        }
        
        return service;
      } else {
        // De lo contrario, usar la versión de demostración
        console.log('Usando la integración de DEMOSTRACIÓN con Interactive Brokers');
        return new InteractiveBrokersDemoService(this.storage);
      }
    }
    
    // Aquí se pueden agregar más casos para otros brokers
    
    // Si llegamos aquí, el broker no está soportado
    throw new Error(`Broker no soportado: ${integration.brokerName}. Los brokers soportados son: Interactive Brokers (IBKR)`);
  }
}