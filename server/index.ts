import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Instalar una ruta básica de salud para que Replit pueda verificar
// que la aplicación está funcionando
app.get('/health', (_req, res) => {
  res.status(200).send('OK');
});

// Iniciar el servidor inmediatamente para que Replit detecte que está funcionando
const port = 5000; // Restaurado al puerto original para compatibilidad con Replit
const server = app.listen({
  port,
  host: "0.0.0.0",
}, () => {
  log(`servidor iniciado en puerto ${port}`);
});

// Manejar excepciones no capturadas
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // No cerramos el proceso para mantenerlo vivo
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // No cerramos el proceso para mantenerlo vivo
});

// Configurar el resto de la aplicación en un proceso asíncrono 
// después de que el servidor ya está escuchando
(async () => {
  try {
    // Registrar rutas API
    await registerRoutes(app, server);
    
    // Configurar middleware de error
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      console.error(`[ERROR] ${message}`, err);
      res.status(status).json({ message });
    });
    
    // Configurar Vite para el frontend
    if (app.get("env") === "development") {
      await setupVite(app, server);
      log("Configuración de Vite completada");
    } else {
      serveStatic(app);
      log("Configuración estática completada");
    }
    
    log("Configuración del servidor completada");
  } catch (error) {
    console.error('Error durante la inicialización:', error);
    // No cerramos el servidor, seguimos respondiendo
  }
})();
