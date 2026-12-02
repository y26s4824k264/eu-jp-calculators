import { describe, expect, it } from 'vitest';
import {
  calcAbfindung2026,
  calcEinkommensteuer2026,
  calcGermanFreelancer2026,
  calcSolidaritaetszuschlag2026,
  DE_2026,
} from '../src/engines/germany2026';
import { calcFranceMicroVsPortage2026 } from '../src/engines/france2026';
import { calcAmazonFbaJapan, calcJapanInvoice2026 } from '../src/engines/japan2026';

describe('Germany 2026 Statutory Tax & Freelance Engine', () => {
  it('applies exact 2026 Grundfreibetrag (12,348 EUR) and Soli threshold', () => {
    expect(calcEinkommensteuer2026(DE_2026.grundfreibetrag, false)).toBe(0);
    expect(calcEinkommensteuer2026(DE_2026.grundfreibetrag * 2, true)).toBe(0);
    expect(calcEinkommensteuer2026(70_000, false)).toBeGreaterThan(18_000);
    expect(calcSolidaritaetszuschlag2026(19_950, false)).toBe(0);
    expect(calcSolidaritaetszuschlag2026(25_000, false)).toBeGreaterThan(0);
  });

  it('computes Freelancer Stundensatz, GKV BBG cap, and reverse target hourly rate', () => {
    const res = calcGermanFreelancer2026({
      hourlyRateNet: 95,
      vacationDays: 25,
      sickAndAdminDays: 10,
      billableRatioPct: 75,
      annualBusinessExpenses: 8_000,
      insuranceType: 'gkv',
      pkvMonthlyPremium: 650,
      hasChildren: false,
      married: false,
      churchTaxRatePct: 0,
      annualVoluntaryPension: 6_000,
      desiredMonthlyNet: 5_000,
    });
    expect(res.billableDaysPerYear).toBe(161);
    expect(res.annualRevenueNet).toBe(161 * 8 * 95);
    expect(res.annualHealthAndCare).toBeLessThanOrEqual(
      Math.ceil(DE_2026.bbgGkvAnnual * (DE_2026.gkvCombinedRate + DE_2026.pvChildlessRate)),
    );
    expect(res.requiredHourlyRateForTargetNet).toBeGreaterThan(60);
    expect(res.requiredDailyRateForTargetNet).toBe(res.requiredHourlyRateForTargetNet * 8);
  });

  it('produces strictly positive tax savings under § 34 EStG Fünftelregelung for mid-income severance', () => {
    const res = calcAbfindung2026({
      regularAnnualTaxableIncome: 38_000,
      grossSeverance: 45_000,
      married: false,
      churchTaxRatePct: 0,
    });
    expect(res.taxWithFuenftel).toBeLessThan(res.taxWithoutFuenftel);
    expect(res.fuenftelSavings).toBeGreaterThan(500);
    expect(res.netSeverancePayout + res.totalTaxOnSeverance).toBe(45_000);
  });
});

describe('France 2026 Micro-Entrepreneur vs Portage Salarial Engine', () => {
  it('enforces 2026 URSSAF 25.6% BNC rate and 83,600 EUR ceiling alert', () => {
    const under = calcFranceMicroVsPortage2026({
      tjmEur: 450,
      billableDaysPerYear: 160, // 72,000 EUR <= 83,600
      activityType: 'bnc_general',
      annualProExpenses: 3_000,
      hasAcre: false,
      useVersementLiberatoire: false,
      fiscalParts: 1,
      portageManagementFeePct: 7,
    });
    expect(under.annualRevenueHt).toBe(72_000);
    expect(under.micro.exceedsCeiling).toBe(false);
    expect(under.micro.exceedsTvaThreshold).toBe(true);
    expect(under.micro.urssafCotisations).toBe(Math.round(72_000 * 0.258));
    expect(under.micro.annualNetAfterTax).toBeGreaterThan(under.portage.annualCashTotalAfterTax);

    const over = calcFranceMicroVsPortage2026({
      tjmEur: 600,
      billableDaysPerYear: 180, // 108,000 EUR > 83,600
      activityType: 'bnc_general',
      annualProExpenses: 6_000,
      hasAcre: false,
      useVersementLiberatoire: false,
      fiscalParts: 1,
      portageManagementFeePct: 7,
    });
    expect(over.micro.exceedsCeiling).toBe(true);
    expect(over.recommendationKey).toBe('ceiling_exceeded_portage');
  });
});

describe('Japan 2026-2027 Invoice System & Amazon FBA Engine', () => {
  it('compares 2割特例 (2026), 新3割特例 (2027-2028), 簡易課税, and 本則課税 (7割控除)', () => {
    const res = calcJapanInvoice2026({
      annualSalesInclTax: 8_800_000, // output VAT = 800,000 JPY
      taxableExpensesInclTax: 1_100_000, // input VAT = 100,000 JPY
      exemptSupplierExpensesInclTax: 550_000, // exempt VAT = 50,000 -> 70% = 35,000 JPY
      nonTaxableExpenses: 600_000,
      simplifiedClass: 5, // IT/Design 50% deemed purchase -> 400,000 JPY VAT
      blueReturnDeduction: 650_000,
      socialInsuranceAnnual: 720_000,
    });
    expect(res.outputVat).toBe(800_000);
    expect(res.vatTwoWari2026).toBe(160_000);
    expect(res.vatThreeWari2027).toBe(240_000);
    expect(res.vatSimplified).toBe(400_000);
    expect(res.vatStandard70PctTransition).toBe(800_000 - 100_000 - 35_000);
    expect(res.best2026Regime).toBe('two_wari');
    expect(res.best2027Regime).toBe('three_wari');
    expect(res.savings2027BestVsStandard).toBe(665_000 - 240_000);
  });

  it('computes Amazon FBA Japan per-unit profit, margin, and ROI accurately', () => {
    const fba = calcAmazonFbaJapan({
      sellingPriceJpy: 3_980,
      cogsJpy: 1_050,
      inboundShippingJpy: 150,
      referralFeePct: 10,
      sizeTier: 'std2', // 434 JPY
      adTacosPct: 10,
      monthlyUnits: 150,
    });
    expect(fba.referralFeeJpy).toBe(398);
    expect(fba.fbaFeeJpy).toBe(434);
    expect(fba.profitPerUnitJpy).toBe(3_980 - 398 - 434 - 398 - 1_200);
    expect(fba.monthlyNetProfitJpy).toBe(fba.profitPerUnitJpy * 150);
  });
});
