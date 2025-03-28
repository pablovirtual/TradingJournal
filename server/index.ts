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
// que la aplicación está funcionando, antes de inicializar todo
app.get('/health', (_req, res) => {
  res.status(200).send('OK');
});

// Iniciar el servidor inmediatamente para que Replit detecte que está funcionando
const port = 5000;
const server = app.listen({
  port,
  host: "0.0.0.0",
  reusePort: true,
}, () => {
  log(`servidor básico iniciado en puerto ${port}`);
});

(async () => {
  // Registrar rutas después de que el servidor ya esté escuchando
  await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error(`[ERROR] ${message}`, err);
    res.status(status).json({ message });
    // No lanzamos el error para evitar que el servidor se detenga
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // El servidor ya está escuchando en el puerto 5000
  log("Configuración del servidor completada");
  
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    // No cerramos el proceso para mantenerlo vivo
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // No cerramos el proceso para mantenerlo vivo
  });
})();
