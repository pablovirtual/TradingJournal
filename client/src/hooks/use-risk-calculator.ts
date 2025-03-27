export function useRiskCalculator() {
  /**
   * Calculate the risk amount based on account size and risk percentage
   */
  const calculateRiskAmount = (accountSize: number, riskPercentage: number): number => {
    return accountSize * (riskPercentage / 100);
  };

  /**
   * Calculate the position size based on risk amount and price difference
   */
  const calculatePositionSize = (riskAmount: number, priceDifference: number, entryPrice: number): number => {
    if (priceDifference === 0) return 0;
    // Calculate shares/contracts/units based on risk and price difference
    return riskAmount / priceDifference;
  };

  /**
   * Calculate the potential profit based on position size and price difference
   */
  const calculatePotentialProfit = (positionSize: number, priceDifference: number, _entryPrice: number): number => {
    return positionSize * priceDifference;
  };

  /**
   * Calculate the risk to reward ratio based on direction and price levels
   */
  const calculateRiskReward = (
    direction: string,
    entryPrice: number,
    stopLoss: number,
    takeProfit: number
  ): number => {
    if (!entryPrice || !stopLoss || !takeProfit) return 0;

    const risk = Math.abs(entryPrice - stopLoss);
    const reward = Math.abs(entryPrice - takeProfit);

    // Avoid division by zero
    return risk === 0 ? 0 : reward / risk;
  };

  return {
    calculateRiskAmount,
    calculatePositionSize,
    calculatePotentialProfit,
    calculateRiskReward,
  };
}