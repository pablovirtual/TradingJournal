import express, { type Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  tradeSchema, 
  tradeUpdateSchema, 
  tradingGoalSchema, 
  tradingGoalUpdateSchema 
} from "@shared/schema";
import multer from "multer";
import path from "path";
import { nanoid } from "nanoid";
import fs from "fs";
import { z } from "zod";
import { setupAuth } from "./auth";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage_config = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const fileExt = path.extname(file.originalname);
    const fileName = `${nanoid()}${fileExt}`;
    cb(null, fileName);
  }
});

const upload = multer({ 
  storage: storage_config,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication middleware and routes
  const { requireAuth } = setupAuth(app);
  
  // Create API routes
  const apiRouter = express.Router();
  
  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));
  
  // Trade routes - protegidas con autenticación
  apiRouter.get('/trades', requireAuth, async (req: Request, res: Response) => {
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
    const trades = await storage.getTrades(userId);
    res.json(trades);
  });
  
  apiRouter.get('/trades/:id', requireAuth, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid trade ID" });
    }
    
    const trade = await storage.getTrade(id);
    
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }
    
    res.json(trade);
  });
  
  apiRouter.post('/trades', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
    try {
      // Obtener y verificar que tengamos datos en el cuerpo de la solicitud
      if (!req.body.tradeData) {
        return res.status(400).json({ message: "Missing trade data" });
      }
      
      console.log("Received trade data:", req.body.tradeData);
      
      // Obtener la URL de la imagen si se subió una
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      
      // Parsear los datos del trade del cuerpo de la solicitud
      let tradeData;
      try {
        tradeData = JSON.parse(req.body.tradeData);
      } catch (parseError) {
        console.error("Error parsing trade data:", parseError);
        return res.status(400).json({ message: "Invalid JSON in trade data" });
      }
      
      console.log("Parsed trade data:", tradeData);
      
      // Preparar los datos para validación y asegurar que todos los campos numéricos sean números
      const dataToValidate = {
        ...tradeData,
        imageUrl,
        entryPrice: tradeData.entryPrice ? String(tradeData.entryPrice) : undefined,
        stopLoss: tradeData.stopLoss ? String(tradeData.stopLoss) : undefined,
        takeProfit: tradeData.takeProfit ? String(tradeData.takeProfit) : undefined,
        positionSize: tradeData.positionSize ? String(tradeData.positionSize) : undefined,
        rsi: tradeData.rsi ? String(tradeData.rsi) : undefined,
        ac: tradeData.ac ? String(tradeData.ac) : undefined,
        dominantCycles: tradeData.dominantCycles ? String(tradeData.dominantCycles) : undefined,
        support: tradeData.support ? String(tradeData.support) : undefined,
        resistance: tradeData.resistance ? String(tradeData.resistance) : undefined,
        duration: tradeData.duration ? String(tradeData.duration) : undefined,
        riskRewardRatio: tradeData.riskRewardRatio ? String(tradeData.riskRewardRatio) : undefined,
        // Convertir la fecha de string a objeto Date
        tradeDate: tradeData.tradeDate ? new Date(tradeData.tradeDate) : undefined,
      };
      
      console.log("Data to validate:", dataToValidate);
      
      // Validar los datos del trade usando el esquema
      const validatedData = tradeSchema.parse(dataToValidate);
      
      console.log("Validated data:", validatedData);
      
      // Calcular el ratio de riesgo/recompensa si se proporcionan los precios necesarios
      if (validatedData.entryPrice && validatedData.takeProfit && validatedData.stopLoss) {
        const direction = validatedData.direction;
        const entryPrice = Number(validatedData.entryPrice);
        const takeProfit = Number(validatedData.takeProfit);
        const stopLoss = Number(validatedData.stopLoss);
        
        let riskAmount, rewardAmount;
        
        if (direction === "long") {
          riskAmount = entryPrice - stopLoss;
          rewardAmount = takeProfit - entryPrice;
        } else { // short
          riskAmount = stopLoss - entryPrice;
          rewardAmount = entryPrice - takeProfit;
        }
        
        if (riskAmount > 0 && rewardAmount > 0) {
          validatedData.riskRewardRatio = String((rewardAmount / riskAmount).toFixed(2));
        }
      }
      
      // Crear el trade en el almacenamiento
      const trade = await storage.createTrade(validatedData);
      res.status(201).json(trade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos del trade inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error creating trade:", error);
      res.status(500).json({ message: "Error al crear el trade" });
    }
  });
  
  apiRouter.put('/trades/:id', requireAuth, upload.single('image'), async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid trade ID" });
      }
      
      const existingTrade = await storage.getTrade(id);
      
      if (!existingTrade) {
        return res.status(404).json({ message: "Trade not found" });
      }
      
      // Obtener y verificar que tengamos datos en el cuerpo de la solicitud
      if (!req.body.tradeData) {
        return res.status(400).json({ message: "Missing trade data" });
      }
      
      console.log("Received update trade data:", req.body.tradeData);
      
      // Obtener la URL de la imagen si se subió una
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      
      // Parsear los datos del trade del cuerpo de la solicitud
      let tradeData;
      try {
        tradeData = JSON.parse(req.body.tradeData);
      } catch (parseError) {
        console.error("Error parsing trade data:", parseError);
        return res.status(400).json({ message: "Invalid JSON in trade data" });
      }
      
      // Preparar los datos para validación - convertir valores numéricos a string y manejar fechas
      const dataToValidate = {
        ...tradeData,
        ...(imageUrl && { imageUrl }),
        entryPrice: tradeData.entryPrice ? String(tradeData.entryPrice) : undefined,
        stopLoss: tradeData.stopLoss ? String(tradeData.stopLoss) : undefined,
        takeProfit: tradeData.takeProfit ? String(tradeData.takeProfit) : undefined,
        positionSize: tradeData.positionSize ? String(tradeData.positionSize) : undefined,
        exitPrice: tradeData.exitPrice ? String(tradeData.exitPrice) : undefined,
        rsi: tradeData.rsi ? String(tradeData.rsi) : undefined,
        ac: tradeData.ac ? String(tradeData.ac) : undefined,
        dominantCycles: tradeData.dominantCycles ? String(tradeData.dominantCycles) : undefined,
        support: tradeData.support ? String(tradeData.support) : undefined,
        resistance: tradeData.resistance ? String(tradeData.resistance) : undefined,
        duration: tradeData.duration ? String(tradeData.duration) : undefined,
        riskRewardRatio: tradeData.riskRewardRatio ? String(tradeData.riskRewardRatio) : undefined,
        profitLoss: tradeData.profitLoss ? String(tradeData.profitLoss) : undefined,
        profitLossPercentage: tradeData.profitLossPercentage ? String(tradeData.profitLossPercentage) : undefined,
        // Convertir fechas de string a objeto Date
        tradeDate: tradeData.tradeDate ? new Date(tradeData.tradeDate) : undefined,
        closeDate: tradeData.closeDate ? new Date(tradeData.closeDate) : undefined,
      };
      
      console.log("Data to validate for update:", dataToValidate);
      
      // Validar los datos del trade usando el esquema
      const validatedData = tradeUpdateSchema.parse(dataToValidate);
      
      console.log("Validated update data:", validatedData);
      
      // Si el trade se está cerrando, calcular P/L
      if (validatedData.status === "closed" && validatedData.exitPrice) {
        const direction = existingTrade.direction;
        const entryPrice = Number(existingTrade.entryPrice);
        const exitPrice = Number(validatedData.exitPrice);
        const positionSize = Number(existingTrade.positionSize);
        
        let profitLoss;
        
        if (direction === "long") {
          profitLoss = (exitPrice - entryPrice) * positionSize;
        } else { // short
          profitLoss = (entryPrice - exitPrice) * positionSize;
        }
        
        // Convertir el P/L a número con 2 decimales
        validatedData.profitLoss = Number(profitLoss.toFixed(2));
        validatedData.profitLossPercentage = Number(((profitLoss / (entryPrice * positionSize)) * 100).toFixed(2));
        validatedData.isWin = profitLoss > 0;
        validatedData.closeDate = new Date(); // Usar un objeto Date en lugar de string
      }
      
      const updatedTrade = await storage.updateTrade(id, validatedData);
      res.json(updatedTrade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Datos del trade inválidos", 
          errors: error.errors 
        });
      }
      console.error("Error updating trade:", error);
      res.status(500).json({ message: "Error al actualizar el trade" });
    }
  });
  
  apiRouter.delete('/trades/:id', requireAuth, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid trade ID" });
    }
    
    const trade = await storage.getTrade(id);
    
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }
    
    // Delete the image file if it exists
    if (trade.imageUrl) {
      const imagePath = path.join(process.cwd(), trade.imageUrl.replace('/uploads', 'uploads'));
      
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    const deleted = await storage.deleteTrade(id);
    
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(500).json({ message: "Failed to delete trade" });
    }
  });
  
  // Settings routes
  apiRouter.get('/settings/:userId', requireAuth, async (req: Request, res: Response) => {
    const userId = parseInt(req.params.userId);
    
    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    const settings = await storage.getSettings(userId);
    
    if (!settings) {
      return res.status(404).json({ message: "Settings not found" });
    }
    
    res.json(settings);
  });
  
  apiRouter.post('/settings', requireAuth, async (req: Request, res: Response) => {
    try {
      const settings = await storage.createSettings(req.body);
      res.status(201).json(settings);
    } catch (error) {
      console.error("Error creating settings:", error);
      res.status(500).json({ message: "Failed to create settings" });
    }
  });
  
  apiRouter.put('/settings/:userId', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const updatedSettings = await storage.updateSettings(userId, req.body);
      
      if (!updatedSettings) {
        return res.status(404).json({ message: "Settings not found" });
      }
      
      res.json(updatedSettings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });
  
  // Stats endpoints
  apiRouter.get('/stats/:userId', requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const trades = await storage.getTrades(userId);
      const closedTrades = trades.filter(trade => trade.status === "closed");
      
      if (closedTrades.length === 0) {
        return res.json({
          winRate: 0,
          profitFactor: 0,
          avgRiskReward: 0,
          totalTrades: 0,
          averageProfitLoss: 0,
          totalProfitLoss: 0
        });
      }
      
      const winningTrades = closedTrades.filter(trade => trade.isWin === true);
      const losingTrades = closedTrades.filter(trade => trade.isWin === false);
      
      const winRate = (winningTrades.length / closedTrades.length) * 100;
      
      const totalProfit = winningTrades.reduce((sum: number, trade) => {
        const profitValue = trade.profitLoss != null ? Number(trade.profitLoss) : 0;
        return sum + profitValue;
      }, 0);
      
      const totalLoss = Math.abs(losingTrades.reduce((sum: number, trade) => {
        const profitValue = trade.profitLoss != null ? Number(trade.profitLoss) : 0;
        return sum + profitValue;
      }, 0));
      
      // Asegurarse de que las variables sean numéricas
      const profitFactor = totalLoss === 0 ? Number(totalProfit) : Number(totalProfit) / Number(totalLoss);
      
      const avgRiskReward = closedTrades.reduce((sum: number, trade) => {
        const rrValue = trade.riskRewardRatio != null ? Number(trade.riskRewardRatio) : 0;
        return sum + rrValue;
      }, 0) / closedTrades.length;
      
      const totalProfitLoss = closedTrades.reduce((sum: number, trade) => {
        const plValue = trade.profitLoss != null ? Number(trade.profitLoss) : 0;
        return sum + plValue;
      }, 0);
      
      const averageProfitLoss = totalProfitLoss / closedTrades.length;
      
      res.json({
        winRate: Number(winRate.toFixed(2)),
        profitFactor: isNaN(profitFactor) ? 0 : Number(profitFactor.toFixed(2)),
        avgRiskReward: isNaN(avgRiskReward) ? 0 : Number(avgRiskReward.toFixed(2)),
        totalTrades: closedTrades.length,
        averageProfitLoss: isNaN(averageProfitLoss) ? 0 : Number(averageProfitLoss.toFixed(2)),
        totalProfitLoss: isNaN(totalProfitLoss) ? 0 : Number(totalProfitLoss.toFixed(2))
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
  
  // Trading Goals routes
  apiRouter.get('/goals', requireAuth, async (req: Request, res: Response) => {
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
    const goals = await storage.getTradingGoals(userId);
    res.json(goals);
  });
  
  apiRouter.get('/goals/:id', requireAuth, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid goal ID" });
    }
    
    const goal = await storage.getTradingGoal(id);
    
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    
    res.json(goal);
  });
  
  apiRouter.post('/goals', requireAuth, async (req: Request, res: Response) => {
    try {
      // Validate goal data
      const validatedData = tradingGoalSchema.parse(req.body);
      
      const goal = await storage.createTradingGoal(validatedData);
      res.status(201).json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid goal data", errors: error.errors });
      }
      console.error("Error creating goal:", error);
      res.status(500).json({ message: "Failed to create goal" });
    }
  });
  
  apiRouter.put('/goals/:id', requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid goal ID" });
      }
      
      const existingGoal = await storage.getTradingGoal(id);
      
      if (!existingGoal) {
        return res.status(404).json({ message: "Goal not found" });
      }
      
      // Validate update data
      const validatedData = tradingGoalUpdateSchema.parse(req.body);
      
      const updatedGoal = await storage.updateTradingGoal(id, validatedData);
      res.json(updatedGoal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid goal data", errors: error.errors });
      }
      console.error("Error updating goal:", error);
      res.status(500).json({ message: "Failed to update goal" });
    }
  });
  
  apiRouter.delete('/goals/:id', requireAuth, async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid goal ID" });
    }
    
    const goal = await storage.getTradingGoal(id);
    
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }
    
    const deleted = await storage.deleteTradingGoal(id);
    
    if (deleted) {
      res.status(204).send();
    } else {
      res.status(500).json({ message: "Failed to delete goal" });
    }
  });
  
  // Register API routes
  app.use('/api', apiRouter);

  // Crear y retornar el servidor HTTP
  const httpServer = createServer(app);

  return httpServer;
}
