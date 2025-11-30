import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { insertUserSchema, userLoginSchema, userPasswordResetRequestSchema, userPasswordResetSchema } from "@shared/schema";
import { User } from "@shared/schema";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { z } from "zod";
import { emailService } from "./services/email-service";

declare global {
  namespace Express {
    // Extiende la interfaz User para Express.User sin el campo password
    interface User {
      id: number;
      username: string;
      email: string | null;
      firstName: string | null;
      lastName: string | null;
      profileImageUrl: string | null;
      isActive: boolean;
      role: string;
      createdAt: Date;
      updatedAt: Date;
    }
  }
}

const scryptAsync = promisify(scrypt);

// Función para hashear contraseñas
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// Función para comparar contraseñas
async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Generar token para restablecimiento de contraseña
function generateResetToken(): string {
  return randomBytes(32).toString("hex");
}

// Hashear token para almacenamiento seguro
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function setupAuth(app: Express) {
  // Configurar almacenamiento de sesión con PostgreSQL
  const PostgresSessionStore = connectPg(session);
  
  // Configuración de sesión
  const sessionSettings: session.SessionOptions = {
    store: new PostgresSessionStore({
      pool,
      tableName: 'session', // Nombre de la tabla para almacenar sesiones
      createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET || "default_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 días
      httpOnly: true
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // Configurar estrategia de autenticación local
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Nombre de usuario o contraseña incorrectos" });
        }
        
        if (!user.isActive) {
          return done(null, false, { message: "Cuenta desactivada. Contacte al administrador" });
        }
        
        const isValid = await comparePasswords(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Nombre de usuario o contraseña incorrectos" });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Middleware para proteger rutas que requieren autenticación
  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "No autorizado. Debe iniciar sesión" });
    }
    next();
  };

  // Middleware para restringir el acceso solo a administradores
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "No autorizado. Debe iniciar sesión" });
    }
    
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: "Acceso prohibido. Solo administradores" });
    }
    
    next();
  };

  // Ruta de registro de usuario
  app.post("/api/register", async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validar datos de entrada
      const validatedData = insertUserSchema.parse(req.body);
      
      // Verificar si el usuario ya existe
      const existingUserByUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUserByUsername) {
        return res.status(400).json({ message: "Este nombre de usuario ya está en uso" });
      }
      
      // Crear usuario con contraseña hasheada
      const hashedPassword = await hashPassword(validatedData.password);
      const userData = {
        ...validatedData,
        password: hashedPassword
      };
      
      const user = await storage.createUser(userData);
      
      // Iniciar sesión automáticamente tras el registro
      req.login(user, (err) => {
        if (err) return next(err);
        
        // Excluir la contraseña de la respuesta
        const { password, ...userWithoutPassword } = user;
        res.status(201).json(userWithoutPassword);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos de registro inválidos", 
          errors: error.errors 
        });
      }
      next(error);
    }
  });

  // Ruta de inicio de sesión
  app.post("/api/login", (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validar datos de entrada
      userLoginSchema.parse(req.body);
      
      passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);
        if (!user) {
          return res.status(401).json({ message: info?.message || "Credenciales inválidas" });
        }
        
        req.login(user, (loginErr) => {
          if (loginErr) return next(loginErr);
          
          // Excluir la contraseña de la respuesta
          const { password, ...userWithoutPassword } = user;
          return res.json(userWithoutPassword);
        });
      })(req, res, next);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos de inicio de sesión inválidos", 
          errors: error.errors 
        });
      }
      next(error);
    }
  });

  // Ruta de cierre de sesión
  app.post("/api/logout", (req: Request, res: Response, next: NextFunction) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy((sessionErr) => {
        if (sessionErr) {
          return res.status(500).json({ message: "Error al cerrar sesión" });
        }
        res.clearCookie("connect.sid");
        res.status(200).json({ message: "Sesión cerrada exitosamente" });
      });
    });
  });

  // Ruta para obtener el usuario actual
  app.get("/api/user", (req: Request, res: Response) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "No autenticado" });
    }
    
    // Excluir la contraseña de la respuesta
    const { password, ...userWithoutPassword } = req.user as User;
    res.json(userWithoutPassword);
  });

  // Ruta para solicitar restablecimiento de contraseña
  app.post("/api/request-password-reset", async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validar datos de entrada
      const { email } = userPasswordResetRequestSchema.parse(req.body);
      
      // Buscar usuario por email
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Por seguridad, no revelar si el email existe o no
        return res.status(200).json({ 
          message: "Si el email está registrado, recibirás un correo con instrucciones para restablecer tu contraseña." 
        });
      }
      
      // Generar token y establecer fecha de expiración (1 hora)
      const resetToken = generateResetToken();
      const hashedToken = hashToken(resetToken);
      const expiryDate = new Date(Date.now() + 3600000); // 1 hora
      
      // Almacenar token hasheado (el token original se envía por email)
      await storage.updateUserResetToken(user.id, hashedToken, expiryDate);
      
      // Obtener la URL base para el enlace de restablecimiento
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
      const host = req.headers['x-forwarded-host'] || req.headers.host || req.hostname;
      const baseUrl = `${protocol}://${host}`;
      
      // Enviar email con el token
      try {
        const emailSent = await emailService.sendPasswordResetEmail(email, resetToken, baseUrl);
        
        if (!emailSent) {
          console.error('Failed to send password reset email');
        }
      } catch (emailError) {
        console.error('Error sending password reset email:', emailError);
        // Continuar aunque falle el envío del email
      }
      
      res.status(200).json({ 
        message: "Si el email está registrado, recibirás un correo con instrucciones para restablecer tu contraseña." 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos inválidos", 
          errors: error.errors 
        });
      }
      next(error);
    }
  });

  // Ruta para restablecer contraseña con token
  app.post("/api/reset-password", async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validar datos de entrada
      const { token, password } = userPasswordResetSchema.parse(req.body);
      
      // Hashear el token recibido para comparar con el almacenado
      const hashedToken = hashToken(token);
      
      // Buscar usuario por token hasheado y verificar que no haya expirado
      const user = await storage.getUserByResetToken(hashedToken);
      
      if (!user || !user.passwordResetExpires || new Date() > new Date(user.passwordResetExpires)) {
        return res.status(400).json({ message: "Token inválido o expirado" });
      }
      
      // Actualizar contraseña
      const hashedPassword = await hashPassword(password);
      
      // Nota: Necesitamos implementar esta función en storage
      await storage.updateUserPassword(user.id, hashedPassword);
      
      // Limpiar token de restablecimiento
      await storage.clearUserResetToken(user.id);
      
      res.status(200).json({ message: "Contraseña actualizada con éxito" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos inválidos", 
          errors: error.errors 
        });
      }
      next(error);
    }
  });

  return {
    requireAuth,
    requireAdmin
  };
}