import { db } from "./index";
import { users, trades, tradingGoals } from "@shared/schema";
import { eq } from "drizzle-orm";

async function addSampleData() {
  console.log("Adding sample data...");
  
  try {
    // Get the default user
    const [defaultUser] = await db.select().from(users).where(eq(users.username, "demo"));
    
    if (!defaultUser) {
      console.log("No default user found, please run seed.ts first");
      process.exit(1);
    }
    
    console.log(`Found default user with ID: ${defaultUser.id}`);
    
    // Check if trades already exist
    const existingTrades = await db.select().from(trades);
    
    if (existingTrades.length === 0) {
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
          tradeDate: "2023-05-12",
          closeDate: "2023-05-13",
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
          tradeDate: "2023-05-10",
          closeDate: "2023-05-11",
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
          tradeDate: "2023-05-08",
          closeDate: "2023-05-09",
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
          tradeDate: "2023-05-05",
          closeDate: "2023-05-06",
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
    } else {
      console.log(`Trades already exist, skipping trade creation`);
    }
    
    // Check if goals already exist
    const existingGoals = await db.select().from(tradingGoals);
    
    if (existingGoals.length === 0) {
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
          startDate: "2023-10-01",
          endDate: "2023-10-31",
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
          startDate: "2023-10-01",
          endDate: "2023-12-31",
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
          startDate: "2023-10-01",
          endDate: "2023-10-31",
          status: "active",
          reminderFrequency: "daily",
          isPublic: false
        }
      ];
      
      for (const goal of sampleGoals) {
        await db.insert(tradingGoals).values(goal);
      }
      
      console.log(`Created ${sampleGoals.length} sample trading goals`);
    } else {
      console.log(`Goals already exist, skipping goal creation`);
    }
    
    console.log("Sample data addition completed successfully!");
    
  } catch (error) {
    console.error("Adding sample data failed:", error);
    process.exit(1);
  }
}

addSampleData();