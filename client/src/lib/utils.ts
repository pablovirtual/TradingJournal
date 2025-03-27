import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency: string = "USD"): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercentage(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(value / 100);
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

export function calculateRiskReward(
  direction: string,
  entryPrice: number,
  stopLoss: number,
  takeProfit: number
): number {
  if (!entryPrice || !stopLoss || !takeProfit) return 0;
  
  let riskAmount: number, rewardAmount: number;
  
  if (direction === "long") {
    riskAmount = entryPrice - stopLoss;
    rewardAmount = takeProfit - entryPrice;
  } else { // short
    riskAmount = stopLoss - entryPrice;
    rewardAmount = entryPrice - takeProfit;
  }
  
  // Avoid division by zero
  if (riskAmount <= 0 || rewardAmount <= 0) return 0;
  
  return parseFloat((rewardAmount / riskAmount).toFixed(2));
}

export function calculateRiskAmount(
  accountSize: number,
  riskPercentage: number
): number {
  return (accountSize * riskPercentage) / 100;
}

export function calculatePositionSize(
  riskAmount: number,
  entryPrice: number, 
  stopLoss: number
): number {
  if (!entryPrice || !stopLoss || entryPrice === stopLoss) return 0;
  
  const priceDifference = Math.abs(entryPrice - stopLoss);
  return parseFloat((riskAmount / priceDifference).toFixed(2));
}

export function calculatePotentialProfit(
  positionSize: number,
  entryPrice: number,
  takeProfit: number
): number {
  if (!positionSize || !entryPrice || !takeProfit) return 0;
  
  return parseFloat((positionSize * Math.abs(entryPrice - takeProfit)).toFixed(2));
}

export function getLastNDaysArray(n: number) {
  const result = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    result.push(date.toISOString().split('T')[0]);
  }
  return result;
}
