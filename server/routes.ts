import express, { type Express, Request, Response } from "express";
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
  // Create API routes
  const apiRouter = express.Router();
  
  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));
  
  // User routes (simplified as we're using in-memory storage)
  apiRouter.post('/users/login', async (req: Request, res: Response) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    
    const user = await storage.getUserByUsername(username);
    
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // Just return the user without the password
    const { password: _, ...userWithoutPassword } = user;
    return res.json(userWithoutPassword);
  });
  
  // Trade routes
  apiRouter.get('/trades', async (req: Request, res: Response) => {
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
    const trades = await storage.getTrades(userId);
    res.json(trades);
  });
  
  apiRouter.get('/trades/:id', async (req: Request, res: Response) => {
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
  
  apiRouter.post('/trades', upload.single('image'), async (req: Request, res: Response) => {
    try {
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const tradeData = JSON.parse(req.body.tradeData || '{}');
      
      // Validate trade data
      const validatedData = tradeSchema.parse({
        ...tradeData,
        imageUrl
      });
      
      // Calculate risk/reward ratio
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
          validatedData.riskRewardRatio = Number((rewardAmount / riskAmount).toFixed(2));
        }
      }
      
      const trade = await storage.createTrade(validatedData);
      res.status(201).json(trade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid trade data", errors: error.errors });
      }
      console.error("Error creating trade:", error);
      res.status(500).json({ message: "Failed to create trade" });
    }
  });
  
  apiRouter.put('/trades/:id', upload.single('image'), async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid trade ID" });
      }
      
      const existingTrade = await storage.getTrade(id);
      
      if (!existingTrade) {
        return res.status(404).json({ message: "Trade not found" });
      }
      
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
      const tradeData = JSON.parse(req.body.tradeData || '{}');
      
      // Validate update data
      const validatedData = tradeUpdateSchema.parse({
        ...tradeData,
        ...(imageUrl && { imageUrl })
      });
      
      // If trade is being closed, calculate P/L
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
        
        validatedData.profitLoss = profitLoss;
        validatedData.profitLossPercentage = Number((profitLoss / (entryPrice * positionSize) * 100).toFixed(2));
        validatedData.isWin = profitLoss > 0;
        validatedData.closeDate = validatedData.closeDate || new Date();
      }
      
      const updatedTrade = await storage.updateTrade(id, validatedData);
      res.json(updatedTrade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid trade data", errors: error.errors });
      }
      console.error("Error updating trade:", error);
      res.status(500).json({ message: "Failed to update trade" });
    }
  });
  
  apiRouter.delete('/trades/:id', async (req: Request, res: Response) => {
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
  apiRouter.get('/settings/:userId', async (req: Request, res: Response) => {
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
  
  apiRouter.post('/settings', async (req: Request, res: Response) => {
    try {
      const settings = await storage.createSettings(req.body);
      res.status(201).json(settings);
    } catch (error) {
      console.error("Error creating settings:", error);
      res.status(500).json({ message: "Failed to create settings" });
    }
  });
  
  apiRouter.put('/settings/:userId', async (req: Request, res: Response) => {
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
  apiRouter.get('/stats/:userId', async (req: Request, res: Response) => {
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
      
      const totalProfit = winningTrades.reduce((sum, trade) => 
        sum + (trade.profitLoss || 0), 0);
      
      const totalLoss = Math.abs(losingTrades.reduce((sum, trade) => 
        sum + (trade.profitLoss || 0), 0));
      
      const profitFactor = totalLoss === 0 ? totalProfit : totalProfit / totalLoss;
      
      const avgRiskReward = closedTrades.reduce((sum, trade) => 
        sum + (trade.riskRewardRatio || 0), 0) / closedTrades.length;
      
      const totalProfitLoss = closedTrades.reduce((sum, trade) => 
        sum + (trade.profitLoss || 0), 0);
      
      const averageProfitLoss = totalProfitLoss / closedTrades.length;
      
      res.json({
        winRate: Number(winRate.toFixed(2)),
        profitFactor: Number(profitFactor.toFixed(2)),
        avgRiskReward: Number(avgRiskReward.toFixed(2)),
        totalTrades: closedTrades.length,
        averageProfitLoss: Number(averageProfitLoss.toFixed(2)),
        totalProfitLoss: Number(totalProfitLoss.toFixed(2))
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
  
  // Trading Goals routes
  apiRouter.get('/goals', async (req: Request, res: Response) => {
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
    const goals = await storage.getTradingGoals(userId);
    res.json(goals);
  });
  
  apiRouter.get('/goals/:id', async (req: Request, res: Response) => {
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
  
  apiRouter.post('/goals', async (req: Request, res: Response) => {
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
  
  apiRouter.put('/goals/:id', async (req: Request, res: Response) => {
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
  
  apiRouter.delete('/goals/:id', async (req: Request, res: Response) => {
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

  const httpServer = createServer(app);

  return httpServer;
}
