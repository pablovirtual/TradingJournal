import { BrokerIntegration } from '../../shared/schema';
import { IStorage } from '../storage';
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
    switch (integration.brokerName.toLowerCase()) {
      case 'interactive_brokers':
      case 'ibkr':
        return new InteractiveBrokersService(this.storage);
      
      // Aquí se pueden agregar más casos para otros brokers
      
      default:
        throw new Error(`Broker no soportado: ${integration.brokerName}`);
    }
  }
}