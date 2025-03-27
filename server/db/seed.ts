import { db } from "./index";
import { users, settings, trades, tradingGoals } from "@shared/schema";

async function seed() {
  console.log("Seeding database with initial data...");
  
  try {
    // Check if default user exists
    const existingUsers = await db.select().from(users);
    
    // If no users exist, create a default user
    if (existingUsers.length === 0) {
      console.log("Creating default user...");
      
      // Create default user
      const [defaultUser] = await db.insert(users).values({
        username: "demo",
        password: "demo123"
      }).returning();
      
      console.log(`Created default user with ID: ${defaultUser.id}`);
      
      // Create default settings for the user
      const [defaultSettings] = await db.insert(settings).values({
        userId: defaultUser.id,
        accountSize: "10000",
        defaultRiskPercentage: "1",
        currency: "USD",
        preferredTimeframes: ["1h", "4h", "1d"],
        favoriteSymbols: ["EURUSD", "GBPUSD", "BTCUSD", "AAPL", "TSLA"]
      }).returning();
      
      console.log(`Created default settings with ID: ${defaultSettings.id}`);
      
      // Create sample trades for the default user
      const sampleTrades = [
        {
          userId: defaultUser.id,
          symbol: "EURUSD",
          direction: "long",
          entryPrice: "1.0765",
          exitPrice: "1.0842",
          stopLoss: "1.0730",
          takeProfit: "1.0845",
          positionSize: "0.5",
          tradeDate: new Date(2023, 4, 12).toISOString(), // May 12, 2023
          closeDate: new Date(2023, 4, 13).toISOString(), // May 13, 2023
          riskRewardRatio: "2.3",
          profitLoss: "385",
          profitLossPercentage: "3.85",
          notes: "Entré en posición larga después de un rebote en el soporte",
          imageUrl: "",
          rsi: "62.8",
          ac: "0.0023",
          dominantCycles: "14",
          support: "1.0725",
          resistance: "1.0850",
          emaInclination: "up",
          status: "closed",
          isWin: true,
          marketCondition: "uptrend",
          setupType: "support_bounce"
        },
        {
          userId: defaultUser.id,
          symbol: "GBPJPY",
          direction: "short",
          entryPrice: "168.852",
          exitPrice: "168.341",
          stopLoss: "169.100",
          takeProfit: "168.200",
          positionSize: "0.25",
          tradeDate: new Date(2023, 4, 10).toISOString(), // May 10, 2023
          closeDate: new Date(2023, 4, 11).toISOString(), // May 11, 2023
          riskRewardRatio: "1.8",
          profitLoss: "153",
          profitLossPercentage: "1.53",
          notes: "Short en resistencia con divergencia bajista",
          imageUrl: "",
          rsi: "73.5",
          ac: "-0.0015",
          dominantCycles: "10",
          support: "168.200",
          resistance: "169.200",
          emaInclination: "down",
          status: "closed",
          isWin: true,
          marketCondition: "downtrend",
          setupType: "divergence"
        },
        {
          userId: defaultUser.id,
          symbol: "AAPL",
          direction: "long",
          entryPrice: "173.50",
          exitPrice: "171.22",
          stopLoss: "171.00",
          takeProfit: "176.50",
          positionSize: "10",
          tradeDate: new Date(2023, 4, 8).toISOString(), // May 8, 2023
          closeDate: new Date(2023, 4, 9).toISOString(), // May 9, 2023
          riskRewardRatio: "1.2",
          profitLoss: "-22.8",
          profitLossPercentage: "-0.228",
          notes: "Trade para aprovechar reporte de ganancias pero no funcionó",
          imageUrl: "",
          rsi: "56.2",
          ac: "0.0009",
          dominantCycles: "20",
          support: "170.50",
          resistance: "177.00",
          emaInclination: "sideways",
          status: "closed",
          isWin: false,
          marketCondition: "neutral",
          setupType: "earnings"
        },
        {
          userId: defaultUser.id,
          symbol: "BTCUSD",
          direction: "short",
          entryPrice: "29450",
          exitPrice: "28790",
          stopLoss: "29800",
          takeProfit: "28500",
          positionSize: "0.05",
          tradeDate: new Date(2023, 4, 5).toISOString(), // May 5, 2023
          closeDate: new Date(2023, 4, 6).toISOString(), // May 6, 2023
          riskRewardRatio: "2.1",
          profitLoss: "330",
          profitLossPercentage: "3.3",
          notes: "Rechazo en resistencia con confirmación de volumen",
          imageUrl: "",
          rsi: "68.9",
          ac: "-0.0032",
          dominantCycles: "12",
          support: "28500",
          resistance: "29700",
          emaInclination: "down",
          status: "closed",
          isWin: true,
          marketCondition: "downtrend",
          setupType: "rejection"
        }
      ];
      
      for (const trade of sampleTrades) {
        await db.insert(trades).values(trade);
      }
      
      console.log(`Created ${sampleTrades.length} sample trades`);
      
      // Create sample trading goals for the default user
      const sampleGoals = [
        {
          userId: defaultUser.id,
          title: "Meta de Ganancias Mensuales",
          description: "Lograr $1000 en ganancias para el mes actual",
          targetValue: "1000",
          currentValue: "0",
          goalType: "profit",
          timeframeType: "monthly",
          startDate: new Date(2023, 9, 1).toISOString(), // October 1, 2023
          endDate: new Date(2023, 9, 31).toISOString(), // October 31, 2023
          status: "active",
          reminderFrequency: "weekly",
          isPublic: false
        },
        {
          userId: defaultUser.id,
          title: "Mejorar la Tasa de Aciertos",
          description: "Lograr una tasa de aciertos del 70% durante el próximo trimestre",
          targetValue: "70",
          currentValue: "0",
          goalType: "win_rate",
          timeframeType: "quarterly",
          startDate: new Date(2023, 9, 1).toISOString(), // October 1, 2023
          endDate: new Date(2023, 11, 31).toISOString(), // December 31, 2023
          status: "active",
          reminderFrequency: "weekly",
          isPublic: true
        },
        {
          userId: defaultUser.id,
          title: "Aumentar el Tamaño de la Cuenta",
          description: "Hacer crecer la cuenta un 5% este mes a través del trading",
          targetValue: "5",
          currentValue: "0",
          goalType: "profit_percentage",
          timeframeType: "monthly",
          startDate: new Date(2023, 9, 1).toISOString(), // October 1, 2023
          endDate: new Date(2023, 9, 31).toISOString(), // October 31, 2023
          status: "active",
          reminderFrequency: "daily",
          isPublic: false
        }
      ];
      
      for (const goal of sampleGoals) {
        await db.insert(tradingGoals).values(goal);
      }
      
      console.log(`Created ${sampleGoals.length} sample trading goals`);
      
      console.log("Seeding completed successfully!");
    } else {
      console.log("Users already exist, skipping seed operation.");
    }
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();