/**
 * Japan 2026–2027 Invoice System (2割特例 → 新3割特例 vs 簡易課税 vs 本則7割控除)
 * & Amazon FBA Japan Profit Engine
 *
 * Verified 2026 Japanese tax reform rules:
 * - 2割特例 (20% of output VAT): ends for sole proprietors after FY2026 (2026年分が最終年)
 * - 新・3割特例 (30% of output VAT, sole proprietors only): applies FY2027 & FY2028 (令和9・10年分)
 * - 免税事業者からの仕入 経過措置: shifts from 80% to 70% deduction starting Oct 1, 2026 (7割控除)
 * - 簡易課税 みなし仕入率: 第1種 90%, 第2種 80%, 第3種 70%, 第4種 60%, 第5種 50% (IT/サービス), 第6種 40%
 */

export type JapanSimplifiedClass = 1 | 2 | 3 | 4 | 5 | 6;

export const JP_SIMPLIFIED_CLASSES: Record<
  JapanSimplifiedClass,
  { label: string; deemedRate: number }
> = {
  1: { label: '第1種（卸売業 — みなし仕入率 90%）', deemedRate: 0.9 },
  2: { label: '第2種（小売業 — みなし仕入率 80%）', deemedRate: 0.8 },
  3: { label: '第3種（製造・建設・出版 — みなし仕入率 70%）', deemedRate: 0.7 },
  4: { label: '第4種（飲食・その他 — みなし仕入率 60%）', deemedRate: 0.6 },
  5: { label: '第5種（IT・Web・デザイン・コンサル — みなし仕入率 50%）', deemedRate: 0.5 },
  6: { label: '第6種（不動産業 — みなし仕入率 40%）', deemedRate: 0.4 },
};

export interface JapanInvoiceInput {
  annualSalesInclTax: number; // 税込売上高（10%対象）
  taxableExpensesInclTax: number; // インボイスあり課税経費（税込）
  exemptSupplierExpensesInclTax: number; // 免税事業者への外注費等（税込・2026年10月〜7割控除）
  nonTaxableExpenses: number; // 非課税・不課税経費（家賃・保険等）
  simplifiedClass: JapanSimplifiedClass;
  blueReturnDeduction: 650_000 | 550_000 | 100_000 | 0;
  socialInsuranceAnnual: number; // 国保＋国民年金
}

export interface JapanInvoiceResult {
  salesExclTax: number;
  outputVat: number;
  vatTwoWari2026: number; // 2割特例（2026年分最終）
  vatThreeWari2027: number; // 新3割特例（2027-2028年分・個人限定）
  vatSimplified: number; // 簡易課税
  vatStandard70PctTransition: number; // 本則課税（免税仕入7割控除）
  best2026Regime: 'two_wari' | 'simplified' | 'standard';
  best2027Regime: 'three_wari' | 'simplified' | 'standard';
  best2026Vat: number;
  best2027Vat: number;
  savings2027BestVsStandard: number;
  estimatedIncomeTax: number;
  estimatedResidentTax: number;
  netTakeHome2026: number;
  netTakeHome2027: number;
}

export function calcJapanIncomeTax(taxableIncome: number): number {
  const t = Math.floor(Math.max(0, taxableIncome) / 1000) * 1000;
  let base = 0;
  if (t <= 1_949_000) base = t * 0.05;
  else if (t <= 3_299_000) base = t * 0.1 - 97_500;
  else if (t <= 6_949_000) base = t * 0.2 - 427_500;
  else if (t <= 8_999_000) base = t * 0.23 - 636_000;
  else if (t <= 17_999_000) base = t * 0.33 - 1_536_000;
  else if (t <= 39_999_000) base = t * 0.4 - 2_796_000;
  else base = t * 0.45 - 4_796_000;

  // 復興特別所得税 2.1%
  return Math.floor(Math.max(0, base) * 1.021);
}

export function calcJapanInvoice2026(input: JapanInvoiceInput): JapanInvoiceResult {
  const salesIncl = Math.max(0, input.annualSalesInclTax);
  const salesExclTax = Math.round(salesIncl / 1.1);
  const outputVat = salesIncl - salesExclTax;

  const taxableExpIncl = Math.max(0, input.taxableExpensesInclTax);
  const taxableInputVat = taxableExpIncl - Math.round(taxableExpIncl / 1.1);

  const exemptExpIncl = Math.max(0, input.exemptSupplierExpensesInclTax);
  const exemptFullVat = exemptExpIncl - Math.round(exemptExpIncl / 1.1);
  // 2026年10月〜 免税事業者からの課税仕入は 70%（7割）控除
  const exemptDeductibleVat = Math.round(exemptFullVat * 0.7);

  const vatTwoWari2026 = Math.round(outputVat * 0.2);
  const vatThreeWari2027 = Math.round(outputVat * 0.3);

  const deemedRate = JP_SIMPLIFIED_CLASSES[input.simplifiedClass].deemedRate;
  const vatSimplified = Math.round(outputVat * (1 - deemedRate));

  const vatStandard70PctTransition = Math.max(0, outputVat - taxableInputVat - exemptDeductibleVat);

  // Best for 2026 (includes 2割特例)
  const options2026: Array<{ key: JapanInvoiceResult['best2026Regime']; vat: number }> = [
    { key: 'two_wari', vat: vatTwoWari2026 },
    { key: 'simplified', vat: vatSimplified },
    { key: 'standard', vat: vatStandard70PctTransition },
  ];
  options2026.sort((a, b) => a.vat - b.vat);

  // Best for 2027–2028 (2割特例 ended → 新3割特例 vs 簡易課税 vs 本則課税)
  const options2027: Array<{ key: JapanInvoiceResult['best2027Regime']; vat: number }> = [
    { key: 'three_wari', vat: vatThreeWari2027 },
    { key: 'simplified', vat: vatSimplified },
    { key: 'standard', vat: vatStandard70PctTransition },
  ];
  options2027.sort((a, b) => a.vat - b.vat);

  const best2026Regime = options2026[0].key;
  const best2026Vat = options2026[0].vat;
  const best2027Regime = options2027[0].key;
  const best2027Vat = options2027[0].vat;

  const totalCashExpenses =
    taxableExpIncl + exemptExpIncl + Math.max(0, input.nonTaxableExpenses);
  const businessProfitBeforeVat = Math.max(0, salesIncl - totalCashExpenses);

  // Compute income tax + resident tax (税込経理: VAT payable is deductible business expense)
  const basicDeductionIncome = 480_000;
  const basicDeductionResident = 430_000;

  const taxableIncome2026 = Math.max(
    0,
    businessProfitBeforeVat -
      best2026Vat -
      input.blueReturnDeduction -
      Math.max(0, input.socialInsuranceAnnual) -
      basicDeductionIncome,
  );
  const estimatedIncomeTax = calcJapanIncomeTax(taxableIncome2026);
  const residentBase = Math.max(
    0,
    businessProfitBeforeVat -
      best2026Vat -
      input.blueReturnDeduction -
      Math.max(0, input.socialInsuranceAnnual) -
      basicDeductionResident,
  );
  const estimatedResidentTax = residentBase > 0 ? Math.round(residentBase * 0.1 + 5_000) : 0;

  const netTakeHome2026 = Math.max(
    0,
    businessProfitBeforeVat -
      best2026Vat -
      Math.max(0, input.socialInsuranceAnnual) -
      estimatedIncomeTax -
      estimatedResidentTax,
  );

  // 2027 net take-home using best2027Vat
  const taxableIncome2027 = Math.max(
    0,
    businessProfitBeforeVat -
      best2027Vat -
      input.blueReturnDeduction -
      Math.max(0, input.socialInsuranceAnnual) -
      basicDeductionIncome,
  );
  const incomeTax2027 = calcJapanIncomeTax(taxableIncome2027);
  const residentBase2027 = Math.max(
    0,
    businessProfitBeforeVat -
      best2027Vat -
      input.blueReturnDeduction -
      Math.max(0, input.socialInsuranceAnnual) -
      basicDeductionResident,
  );
  const residentTax2027 = residentBase2027 > 0 ? Math.round(residentBase2027 * 0.1 + 5_000) : 0;
  const netTakeHome2027 = Math.max(
    0,
    businessProfitBeforeVat -
      best2027Vat -
      Math.max(0, input.socialInsuranceAnnual) -
      incomeTax2027 -
      residentTax2027,
  );

  return {
    salesExclTax,
    outputVat,
    vatTwoWari2026,
    vatThreeWari2027,
    vatSimplified,
    vatStandard70PctTransition,
    best2026Regime,
    best2027Regime,
    best2026Vat,
    best2027Vat,
    savings2027BestVsStandard: Math.max(0, vatStandard70PctTransition - best2027Vat),
    estimatedIncomeTax,
    estimatedResidentTax,
    netTakeHome2026,
    netTakeHome2027,
  };
}

export type FbaSizeTier = 'small' | 'std1' | 'std2' | 'std3' | 'large';

export const JP_FBA_TIERS: Record<FbaSizeTier, { label: string; feeJpy: number }> = {
  small: { label: '小型（25×18×2cm・250g以下）— ¥288', feeJpy: 288 },
  std1: { label: '標準-1（3辺合計60cm以下）— ¥318', feeJpy: 318 },
  std2: { label: '標準-2（3辺合計80cm以下）— ¥434', feeJpy: 434 },
  std3: { label: '標準-3（3辺合計100cm以下）— ¥513', feeJpy: 513 },
  large: { label: '大型-1（3辺合計120cm以下）— ¥589', feeJpy: 589 },
};

export interface AmazonFbaJpInput {
  sellingPriceJpy: number;
  cogsJpy: number;
  inboundShippingJpy: number;
  referralFeePct: number; // e.g., 8%, 10%, 15%
  sizeTier: FbaSizeTier;
  adTacosPct: number; // e.g., 10%
  monthlyUnits: number;
}

export interface AmazonFbaJpResult {
  referralFeeJpy: number;
  fbaFeeJpy: number;
  adCostPerUnitJpy: number;
  profitPerUnitJpy: number;
  marginPct: number;
  roiPct: number;
  monthlyRevenueJpy: number;
  monthlyNetProfitJpy: number;
}

export function calcAmazonFbaJapan(input: AmazonFbaJpInput): AmazonFbaJpResult {
  const price = Math.max(0, input.sellingPriceJpy);
  const referralFeeJpy = Math.round(price * (Math.max(0, input.referralFeePct) / 100));
  const fbaFeeJpy = JP_FBA_TIERS[input.sizeTier].feeJpy;
  const adCostPerUnitJpy = Math.round(price * (Math.max(0, input.adTacosPct) / 100));
  const landedCost = Math.max(0, input.cogsJpy) + Math.max(0, input.inboundShippingJpy);
  const profitPerUnitJpy = price - referralFeeJpy - fbaFeeJpy - adCostPerUnitJpy - landedCost;
  const marginPct = price > 0 ? Math.round((profitPerUnitJpy / price) * 1000) / 10 : 0;
  const roiPct = landedCost > 0 ? Math.round((profitPerUnitJpy / landedCost) * 1000) / 10 : 0;
  const units = Math.max(0, Math.round(input.monthlyUnits));

  return {
    referralFeeJpy,
    fbaFeeJpy,
    adCostPerUnitJpy,
    profitPerUnitJpy,
    marginPct,
    roiPct,
    monthlyRevenueJpy: price * units,
    monthlyNetProfitJpy: profitPerUnitJpy * units,
  };
}
