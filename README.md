# Trading Journal - Aplicación de Diario de Trading

Esta aplicación es una herramienta profesional para traders diseñada para registrar, analizar y mejorar operaciones comerciales. Permite a los usuarios realizar un seguimiento detallado de sus transacciones, analizar patrones de comportamiento y rendimiento, establecer y monitorear objetivos de trading, y visualizar estadísticas clave a través de gráficos interactivos.

## Stack Tecnológico

### Frontend
- **Framework principal**: React (con TypeScript)
- **Manejo de estado**: TanStack Query (React Query) para gestión de estado del servidor
- **Enrutamiento**: Wouter - Biblioteca de enrutamiento minimalista
- **Formularios**: React Hook Form con validación Zod
- **Componentes UI**: 
  - Radix UI para componentes accesibles
  - Shadcn/UI para componentes estilizados
  - Tailwind CSS para estilizado
- **Gráficos**: Recharts para visualización de datos
- **Iconos**: Lucide React y React Icons

### Backend
- **Framework principal**: Express.js (Node.js)
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL
- **ORM**: Drizzle ORM para gestión de la base de datos
- **Autenticación**: Passport.js con sesiones
- **Validación**: Zod para validación de esquemas
- **Integración con brokers**: API de Interactive Brokers

### Herramientas de Desarrollo
- **Bundler**: Vite
- **Linting/Formatter**: TypeScript ESLint
- **Package Manager**: npm
- **Hosting/Deployment**: Replit

## Estructura del Proyecto

```
└── trading-journal/
    ├── client/                # Código del frontend
    │   ├── src/
    │   │   ├── assets/        # Recursos estáticos (imágenes, etc.)
    │   │   ├── components/    # Componentes reutilizables
    │   │   │   ├── ui/        # Componentes de UI básicos (shadcn/ui)
    │   │   │   └── ...        # Componentes de mayor nivel
    │   │   ├── hooks/         # Hooks personalizados (React Query, etc.)
    │   │   ├── lib/           # Utilidades y configuraciones
    │   │   ├── pages/         # Componentes de página
    │   │   └── App.tsx        # Componente raíz de la aplicación
    │
    ├── server/                # Código del backend
    │   ├── routes/            # Rutas API Express
    │   ├── services/          # Servicios y lógica de negocio
    │   │   ├── interactive-brokers.ts          # Servicio real para Interactive Brokers
    │   │   ├── interactive-brokers-demo.ts     # Servicio de demo para entornos restringidos
    │   │   └── broker-service-factory.ts       # Factory para seleccionar servicio adecuado
    │   ├── index.ts           # Punto de entrada del servidor
    │   ├── auth.ts            # Configuración de autenticación
    │   ├── db.ts              # Configuración de base de datos
    │   └── storage.ts         # Interfaz e implementación de almacenamiento
    │
    ├── shared/                # Código compartido entre frontend y backend
    │   └── schema.ts          # Esquemas Zod/Drizzle compartidos
    │
    ├── migrations/            # Migraciones de base de datos
    │
    ├── uploads/               # Directorio para archivos subidos
    │
    ├── drizzle.config.ts      # Configuración de Drizzle ORM
    ├── package.json           # Dependencias del proyecto
    └── vite.config.ts         # Configuración de Vite
```

## Módulos Principales

### 1. Gestión de Operaciones (Trades)
- Registro completo de operaciones con múltiples campos personalizables
- Carga y asociación de imágenes de gráficos
- Análisis de rendimiento por operación
- Etiquetado y categorización

### 2. Dashboard y Analytics
- Paneles configurables
- Widgets personalizables
- Métricas clave (win rate, profit factor, etc.)
- Gráficos de rendimiento y tendencias

### 3. Sistema de Objetivos
- Configuración de objetivos de trading
- Seguimiento de progreso
- Notificaciones de cumplimiento

### 4. Integración con Brokers
- Conexión con Interactive Brokers
- Importación automática de operaciones
- Sincronización de datos de cuenta
- Modo demo para pruebas y desarrollo

### 5. Módulo de Productividad
- **Sistema de recordatorios**: Recordatorios con prioridad, recurrencias y colaboraciones
- **Listas de verificación**: Checklists para pre-trade, ejecución y post-trade
- **Notas rápidas**: Captura de ideas y observaciones relacionadas con trades

## Arquitectura

La aplicación sigue una arquitectura cliente-servidor con las siguientes características:

1. **Frontend Desacoplado**: La interfaz de usuario está completamente separada del backend, comunicándose a través de API REST.

2. **API REST**: El backend expone endpoints RESTful para todas las operaciones.

3. **Gestión de Estado**: 
   - React Query para estado del servidor en el cliente
   - Estado local con hooks de React donde sea apropiado

4. **Patrones de Diseño**:
   - Repository Pattern (a través de la interfaz de storage)
   - Factory Pattern (para servicios de broker)
   - Strategy Pattern (para diferentes implementaciones de servicios)

5. **Adaptación a Entornos Restrictivos**:
   - Detección automática de entornos restrictivos (como Replit)
   - Conmutación a servicios de demo cuando sea necesario

## Características de Seguridad y Rendimiento

- Autenticación por sesiones
- Validación de datos con Zod en frontend y backend
- Caché optimizada en React Query
- Manejo de errores robusto
- Diseño responsivo para dispositivos móviles y de escritorio
- Soporte para modo claro/oscuro

## Variables de Entorno

La aplicación utiliza las siguientes variables de entorno:

- `DATABASE_URL`: URL de conexión a la base de datos PostgreSQL
- `IBKR_API_KEY`: Clave API para Interactive Brokers
- `IBKR_QUERY_ID`: ID de consulta para Interactive Brokers
- `DISABLE_NETWORK_RESTRICTIONS`: Controla si se deben eludir las restricciones de red

## Ejecución Local

Para ejecutar el proyecto localmente:

```bash
# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

Esto iniciará el servidor Express en el puerto 5000, que servirá tanto el backend como el frontend a través de Vite.