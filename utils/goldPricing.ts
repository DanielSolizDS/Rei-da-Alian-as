export interface GoldCalculationInput {
  pureGoldPricePerGram: number;
  purityFactor: number; // e.g. 0.75 for 18K 750, 0.585 for 14K, 0.416 for 10K
  pieceWeightGrams: number;
  fabricationCost: number;
  finishCost: number;
  stoneCost: number;
  engravingCost: number;
  packagingCost: number;
  taxesPercent: number; // % over selling price
  marginPercent: number; // % margin over selling price (profit / selling price)
  maxAuthorizedDiscountPercent: number;
}

export interface GoldCalculationBreakdown {
  effectiveGoldPricePerGram: number;
  goldMaterialCost: number;
  directAdditionalCosts: number;
  totalDirectCost: number;
  suggestedSellingPrice: number;
  taxesAmount: number;
  netProfitAmount: number;
  grossMarginOnSalePercent: number;
  markupOnCostPercent: number;
  minimumPriceWithMaxDiscount: number;
  warnings: string[];
}

export function calculateGoldPricing(input: GoldCalculationInput): GoldCalculationBreakdown {
  const warnings: string[] = [];
  const purePrice = Math.max(0, input.pureGoldPricePerGram);
  const purity = Math.min(1, Math.max(0, input.purityFactor));
  const weight = Math.max(0, input.pieceWeightGrams);

  const effectiveGoldPricePerGram = purePrice * purity;
  const goldMaterialCost = effectiveGoldPricePerGram * weight;
  const directAdditionalCosts =
    Math.max(0, input.fabricationCost) +
    Math.max(0, input.finishCost) +
    Math.max(0, input.stoneCost) +
    Math.max(0, input.engravingCost) +
    Math.max(0, input.packagingCost);

  const totalDirectCost = goldMaterialCost + directAdditionalCosts;

  const taxesRate = Math.max(0, input.taxesPercent) / 100;
  const marginRate = Math.max(0, input.marginPercent) / 100;

  let denominator = 1 - taxesRate - marginRate;
  if (denominator <= 0.05) {
    warnings.push(
      'Soma de impostos e margem sobre venda está igual ou acima de 95%. Ajustado limite técnico para evitar divisão inválida.'
    );
    denominator = 0.05;
  }

  // Selling Price = Cost / (1 - TaxRate - MarginRate)
  const suggestedSellingPrice = totalDirectCost > 0 ? totalDirectCost / denominator : 0;
  const taxesAmount = suggestedSellingPrice * taxesRate;
  const netProfitAmount = suggestedSellingPrice - totalDirectCost - taxesAmount;

  const grossMarginOnSalePercent =
    suggestedSellingPrice > 0 ? (netProfitAmount / suggestedSellingPrice) * 100 : 0;
  const markupOnCostPercent =
    totalDirectCost > 0 ? ((suggestedSellingPrice - totalDirectCost) / totalDirectCost) * 100 : 0;

  const maxDiscountRate = Math.min(0.9, Math.max(0, input.maxAuthorizedDiscountPercent) / 100);
  const minimumPriceWithMaxDiscount = suggestedSellingPrice * (1 - maxDiscountRate);

  if (minimumPriceWithMaxDiscount < totalDirectCost + taxesAmount) {
    warnings.push(
      'O desconto máximo autorizado reduz o valor final abaixo do custo total somado às taxas.'
    );
  }

  return {
    effectiveGoldPricePerGram,
    goldMaterialCost,
    directAdditionalCosts,
    totalDirectCost,
    suggestedSellingPrice,
    taxesAmount,
    netProfitAmount,
    grossMarginOnSalePercent,
    markupOnCostPercent,
    minimumPriceWithMaxDiscount,
    warnings,
  };
}
