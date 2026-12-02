/**
 * France 2026 Micro-Entrepreneur (URSSAF) vs Portage Salarial Engine
 *
 * Verified 2026 statutory parameters (urssaf.fr / economie.gouv.fr):
 * - BNC prestations de services (régime général): 25.6% cotisations sociales
 * - BNC professions libérales CIPAV: 23.2%
 * - BIC prestations de services commerciales/artisanales: 21.2%
 * - BIC achat-revente de marchandises: 12.3%
 * - Plafonds CA 2026: 83,600 EUR (services BNC/BIC) / 203,100 EUR (ventes BIC)
 * - Abattement forfaitaire IR: 34% (BNC) / 50% (BIC services) / 71% (BIC ventes)
 */

export type FranceActivityType = 'bnc_general' | 'bnc_cipav' | 'bic_services' | 'bic_ventes';

export const FR_2026_ACTIVITY: Record<
  FranceActivityType,
  {
    label: string;
    urssafRate: number;
    cfpRate: number;
    vflRate: number;
    abattement: number;
    caCeiling: number;
    tvaThreshold: number;
  }
> = {
  bnc_general: {
    label: 'BNC — Prestations de services / Consulting / IT (25,6 %)',
    urssafRate: 0.256,
    cfpRate: 0.002,
    vflRate: 0.022,
    abattement: 0.34,
    caCeiling: 83_600,
    tvaThreshold: 37_500,
  },
  bnc_cipav: {
    label: 'BNC — Profession libérale réglementée CIPAV (23,2 %)',
    urssafRate: 0.232,
    cfpRate: 0.002,
    vflRate: 0.022,
    abattement: 0.34,
    caCeiling: 83_600,
    tvaThreshold: 37_500,
  },
  bic_services: {
    label: 'BIC — Prestations commerciales / artisanales (21,2 %)',
    urssafRate: 0.212,
    cfpRate: 0.002,
    vflRate: 0.017,
    abattement: 0.5,
    caCeiling: 83_600,
    tvaThreshold: 37_500,
  },
  bic_ventes: {
    label: 'BIC — Achat-revente / E-commerce (12,3 %)',
    urssafRate: 0.123,
    cfpRate: 0.001,
    vflRate: 0.01,
    abattement: 0.71,
    caCeiling: 203_100,
    tvaThreshold: 85_000,
  },
};

export function calcFranceIR2026(netImposable: number, parts: number): number {
  const p = Math.max(1, parts);
  const q = Math.max(0, netImposable) / p;
  let taxPerPart = 0;

  const brackets: Array<[number, number, number]> = [
    [0, 11_497, 0],
    [11_497, 29_315, 0.11],
    [29_315, 83_823, 0.3],
    [83_823, 180_294, 0.41],
    [180_294, Infinity, 0.45],
  ];

  for (const [low, high, rate] of brackets) {
    if (q > low) {
      taxPerPart += (Math.min(q, high) - low) * rate;
    }
  }
  return Math.round(taxPerPart * p);
}

export interface FranceSimulatorInput {
  tjmEur: number; // Taux Journalier Moyen HT
  billableDaysPerYear: number;
  activityType: FranceActivityType;
  annualProExpenses: number; // matériel, déplacements, logiciels (déductible en portage, non déductible en micro)
  hasAcre: boolean;
  useVersementLiberatoire: boolean;
  fiscalParts: number; // 1 = célibataire, 2 = couple
  portageManagementFeePct: number; // typiquement 5% à 10%
}

export interface FranceComparisonResult {
  annualRevenueHt: number;
  micro: {
    exceedsCeiling: boolean;
    exceedsTvaThreshold: boolean;
    caCeiling: number;
    tvaThreshold: number;
    urssafCotisations: number;
    incomeTax: number;
    realExpensesOutOfPocket: number;
    annualNetAfterTax: number;
    monthlyNetAfterTax: number;
    retentionPct: number;
  };
  portage: {
    managementFees: number;
    expensesReimbursedTaxFree: number;
    grossSalary: number;
    employerCharges: number;
    employeeCharges: number;
    netBeforeIr: number;
    incomeTax: number;
    annualCashTotalAfterTax: number; // net salary after IR + tax-free expense reimbursement
    monthlyCashTotalAfterTax: number;
    retentionPct: number;
  };
  deltaAnnualEur: number; // positive => Micro yields more cash; negative => Portage yields more cash
  recommendationKey: 'micro_advantage' | 'ceiling_exceeded_portage' | 'portage_competitive';
}

export function calcFranceMicroVsPortage2026(input: FranceSimulatorInput): FranceComparisonResult {
  const annualRevenueHt = Math.max(0, input.tjmEur * input.billableDaysPerYear);
  const cfg = FR_2026_ACTIVITY[input.activityType];
  const expenses = Math.min(annualRevenueHt, Math.max(0, input.annualProExpenses));

  // 1. Micro-Entreprise 2026
  const effectiveUrssafRate = input.hasAcre ? cfg.urssafRate * 0.5 : cfg.urssafRate;
  const urssafCotisations = Math.round(annualRevenueHt * (effectiveUrssafRate + cfg.cfpRate));

  const microTaxableBase = Math.max(0, annualRevenueHt * (1 - cfg.abattement));
  const microIr = input.useVersementLiberatoire
    ? Math.round(annualRevenueHt * cfg.vflRate)
    : calcFranceIR2026(microTaxableBase, input.fiscalParts);

  const microNetAfterTax = Math.max(0, Math.round(annualRevenueHt - urssafCotisations - microIr - expenses));

  // 2. Portage Salarial 2026
  const feeRate = Math.min(0.2, Math.max(0, input.portageManagementFeePct / 100));
  const managementFees = Math.round(annualRevenueHt * feeRate);
  const envelopeAfterFeeAndExpenses = Math.max(0, annualRevenueHt - managementFees - expenses);

  // Typical French cadre portage salarial ratios (~45% charges patronales, ~22% charges salariales)
  const employerRate = 0.45;
  const employeeRate = 0.22;
  const grossSalary = Math.round(envelopeAfterFeeAndExpenses / (1 + employerRate));
  const employerCharges = Math.round(envelopeAfterFeeAndExpenses - grossSalary);
  const employeeCharges = Math.round(grossSalary * employeeRate);
  const netBeforeIr = Math.max(0, grossSalary - employeeCharges);

  // Net imposable (~ netBeforeIr * 1.029 CSG non déductible) with 10% standard employee deduction
  const portageTaxable = Math.round(netBeforeIr * 1.029 * 0.9);
  const portageIr = calcFranceIR2026(portageTaxable, input.fiscalParts);
  const portageNetAfterIr = Math.max(0, netBeforeIr - portageIr);
  // Note: expenses are reimbursed out of CA without social/tax burden; user's disposable cash after paying them = portageNetAfterIr
  const annualCashTotalAfterTax = portageNetAfterIr;

  const exceedsCeiling = annualRevenueHt > cfg.caCeiling;
  const exceedsTvaThreshold = annualRevenueHt > cfg.tvaThreshold;
  const deltaAnnualEur = microNetAfterTax - annualCashTotalAfterTax;

  let recommendationKey: FranceComparisonResult['recommendationKey'] = 'micro_advantage';
  if (exceedsCeiling) {
    recommendationKey = 'ceiling_exceeded_portage';
  } else if (deltaAnnualEur < 3_500) {
    recommendationKey = 'portage_competitive';
  }

  return {
    annualRevenueHt: Math.round(annualRevenueHt),
    micro: {
      exceedsCeiling,
      exceedsTvaThreshold,
      caCeiling: cfg.caCeiling,
      tvaThreshold: cfg.tvaThreshold,
      urssafCotisations,
      incomeTax: microIr,
      realExpensesOutOfPocket: Math.round(expenses),
      annualNetAfterTax: microNetAfterTax,
      monthlyNetAfterTax: Math.round(microNetAfterTax / 12),
      retentionPct: annualRevenueHt > 0 ? Math.round((microNetAfterTax / annualRevenueHt) * 1000) / 10 : 0,
    },
    portage: {
      managementFees,
      expensesReimbursedTaxFree: Math.round(expenses),
      grossSalary,
      employerCharges,
      employeeCharges,
      netBeforeIr,
      incomeTax: portageIr,
      annualCashTotalAfterTax,
      monthlyCashTotalAfterTax: Math.round(annualCashTotalAfterTax / 12),
      retentionPct:
        annualRevenueHt > 0 ? Math.round((annualCashTotalAfterTax / annualRevenueHt) * 1000) / 10 : 0,
    },
    deltaAnnualEur,
    recommendationKey,
  };
}
