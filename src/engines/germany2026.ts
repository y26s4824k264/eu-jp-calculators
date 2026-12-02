/**
 * Germany 2026 Statutory Tax & Freelance Engine (§ 32a EStG, § 34 EStG Fünftelregelung, BBG 2026)
 *
 * Verified 2026 statutory anchors:
 * - Grundfreibetrag 2026: 12,348 EUR (single) / 24,696 EUR (married splitting)
 * - Zone 2: 12,349 .. 17,799 EUR (14% -> 23.97%)
 * - Zone 3: 17,800 .. 69,878 EUR (23.97% -> 42%)
 * - Zone 4: 69,879 .. 277,825 EUR (42%)
 * - Zone 5: >= 277,826 EUR (45%)
 * - BBG GKV / PV 2026: 69,750 EUR/yr (5,812.50 EUR/mo)
 * - BBG RV / AV 2026: 101,400 EUR/yr (8,450.00 EUR/mo)
 */

export const DE_2026 = {
  grundfreibetrag: 12_348,
  zone2End: 17_799,
  zone3End: 69_878,
  zone4End: 277_825,
  bbgGkvAnnual: 69_750,
  bbgRvAnnual: 101_400,
  soliFreigrenzeSingle: 19_950,
  soliRate: 0.055,
  soliMilderungRate: 0.119,
  gkvCombinedRate: 0.171, // 14.6% base + ~2.5% average Zusatzbeitrag 2026
  pvChildlessRate: 0.042,
  pvWithChildRate: 0.036,
} as const;

// Continuous marginal-rate progression matching § 32a EStG 2026 boundaries
function calcSingleESt2026(rawZve: number): number {
  const x = Math.floor(Math.max(0, rawZve));
  const { grundfreibetrag: g, zone2End: z2, zone3End: z3, zone4End: z4 } = DE_2026;

  if (x <= g) return 0;

  const rate1 = 0.14;
  const rate2 = 0.2397;
  const rate3 = 0.42;
  const rate4 = 0.45;

  const span2 = z2 - g; // 5,451
  const a2 = (rate2 - rate1) / (2 * span2);
  const taxAtZ2 = a2 * span2 * span2 + rate1 * span2;

  if (x <= z2) {
    const d = x - g;
    return Math.floor(a2 * d * d + rate1 * d);
  }

  const span3 = z3 - z2; // 52,079
  const a3 = (rate3 - rate2) / (2 * span3);
  const taxAtZ3 = taxAtZ2 + a3 * span3 * span3 + rate2 * span3;

  if (x <= z3) {
    const d = x - z2;
    return Math.floor(taxAtZ2 + a3 * d * d + rate2 * d);
  }

  const taxAtZ4 = taxAtZ3 + rate3 * (z4 - z3);
  if (x <= z4) {
    return Math.floor(taxAtZ3 + rate3 * (x - z3));
  }

  return Math.floor(taxAtZ4 + rate4 * (x - z4));
}

export function calcEinkommensteuer2026(zve: number, married: boolean): number {
  if (married) {
    return 2 * calcSingleESt2026(zve / 2);
  }
  return calcSingleESt2026(zve);
}

export function calcSolidaritaetszuschlag2026(est: number, married: boolean): number {
  const threshold = married ? DE_2026.soliFreigrenzeSingle * 2 : DE_2026.soliFreigrenzeSingle;
  if (est <= threshold) return 0;
  const full = est * DE_2026.soliRate;
  const mild = (est - threshold) * DE_2026.soliMilderungRate;
  return Math.round(Math.min(full, mild) * 100) / 100;
}

export type GermanHealthInsuranceType = 'gkv' | 'ksk' | 'pkv';

export interface GermanFreelancerInput {
  hourlyRateNet: number;
  vacationDays: number;
  sickAndAdminDays: number;
  billableRatioPct: number; // e.g., 75% of remaining working days are billable
  annualBusinessExpenses: number;
  insuranceType: GermanHealthInsuranceType;
  pkvMonthlyPremium: number; // used only when insuranceType === 'pkv'
  hasChildren: boolean;
  married: boolean;
  churchTaxRatePct: 0 | 8 | 9;
  annualVoluntaryPension: number; // Rürup / RV
  desiredMonthlyNet: number;
}

export interface GermanFreelancerResult {
  billableDaysPerYear: number;
  billableHoursPerYear: number;
  annualRevenueNet: number;
  annualProfitBeforeSocial: number;
  annualHealthAndCare: number;
  taxableIncomeZve: number;
  incomeTax: number;
  solidaritySurcharge: number;
  churchTax: number;
  totalTaxes: number;
  annualNetTakeHome: number;
  monthlyNetTakeHome: number;
  effectiveBurdenPct: number;
  requiredHourlyRateForTargetNet: number;
  requiredDailyRateForTargetNet: number;
}

function evaluateGermanFreelancerAtRate(
  input: GermanFreelancerInput,
  hourlyRate: number,
): Omit<GermanFreelancerResult, 'requiredHourlyRateForTargetNet' | 'requiredDailyRateForTargetNet'> {
  const baseWorkDays = 250;
  const availableDays = Math.max(20, baseWorkDays - input.vacationDays - input.sickAndAdminDays);
  const billableDaysPerYear = Math.round(availableDays * (Math.min(100, Math.max(20, input.billableRatioPct)) / 100));
  const billableHoursPerYear = billableDaysPerYear * 8;

  const annualRevenueNet = billableHoursPerYear * hourlyRate;
  const annualProfitBeforeSocial = Math.max(0, annualRevenueNet - input.annualBusinessExpenses);

  const pvRate = input.hasChildren ? DE_2026.pvWithChildRate : DE_2026.pvChildlessRate;
  const insuredBase = Math.min(annualProfitBeforeSocial, DE_2026.bbgGkvAnnual);

  let annualHealthAndCare = 0;
  if (input.insuranceType === 'gkv') {
    annualHealthAndCare = insuredBase * (DE_2026.gkvCombinedRate + pvRate);
  } else if (input.insuranceType === 'ksk') {
    // Künstlersozialkasse covers 50% (employer share) of GKV, PV & RV
    const rvBase = Math.min(annualProfitBeforeSocial, DE_2026.bbgRvAnnual);
    annualHealthAndCare = insuredBase * ((DE_2026.gkvCombinedRate + pvRate) / 2) + rvBase * (0.186 / 2);
  } else {
    annualHealthAndCare = Math.max(0, input.pkvMonthlyPremium) * 12;
  }

  // Deductible Vorsorgeaufwendungen (approx 88% of GKV/PKV basic + 100% Rürup/RV within statutory cap)
  const deductibleInsurance = annualHealthAndCare * 0.88;
  const deductiblePension = Math.min(Math.max(0, input.annualVoluntaryPension), 29_344);
  const taxableIncomeZve = Math.max(0, annualProfitBeforeSocial - deductibleInsurance - deductiblePension);

  const incomeTax = calcEinkommensteuer2026(taxableIncomeZve, input.married);
  const solidaritySurcharge = calcSolidaritaetszuschlag2026(incomeTax, input.married);
  const churchTax = Math.round(incomeTax * (input.churchTaxRatePct / 100));
  const totalTaxes = incomeTax + solidaritySurcharge + churchTax;

  const annualNetTakeHome = Math.max(
    0,
    annualProfitBeforeSocial - annualHealthAndCare - input.annualVoluntaryPension - totalTaxes,
  );
  const monthlyNetTakeHome = annualNetTakeHome / 12;
  const effectiveBurdenPct =
    annualProfitBeforeSocial > 0
      ? ((totalTaxes + annualHealthAndCare) / annualProfitBeforeSocial) * 100
      : 0;

  return {
    billableDaysPerYear,
    billableHoursPerYear,
    annualRevenueNet: Math.round(annualRevenueNet),
    annualProfitBeforeSocial: Math.round(annualProfitBeforeSocial),
    annualHealthAndCare: Math.round(annualHealthAndCare),
    taxableIncomeZve: Math.round(taxableIncomeZve),
    incomeTax: Math.round(incomeTax),
    solidaritySurcharge: Math.round(solidaritySurcharge),
    churchTax: Math.round(churchTax),
    totalTaxes: Math.round(totalTaxes),
    annualNetTakeHome: Math.round(annualNetTakeHome),
    monthlyNetTakeHome: Math.round(monthlyNetTakeHome),
    effectiveBurdenPct: Math.round(effectiveBurdenPct * 10) / 10,
  };
}

export function calcGermanFreelancer2026(input: GermanFreelancerInput): GermanFreelancerResult {
  const base = evaluateGermanFreelancerAtRate(input, input.hourlyRateNet);

  // Binary search required hourly rate to achieve desiredMonthlyNet
  let low = 15;
  let high = 600;
  for (let i = 0; i < 28; i++) {
    const mid = (low + high) / 2;
    const res = evaluateGermanFreelancerAtRate(input, mid);
    if (res.monthlyNetTakeHome < input.desiredMonthlyNet) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const requiredHourlyRateForTargetNet = Math.ceil(high);

  return {
    ...base,
    requiredHourlyRateForTargetNet,
    requiredDailyRateForTargetNet: requiredHourlyRateForTargetNet * 8,
  };
}

export interface GermanAbfindungInput {
  regularAnnualTaxableIncome: number; // zvE without severance
  grossSeverance: number; // Abfindung brutto
  married: boolean;
  churchTaxRatePct: 0 | 8 | 9;
}

export interface GermanAbfindungResult {
  grossSeverance: number;
  taxWithoutFuenftel: number;
  taxWithFuenftel: number;
  soliWithFuenftel: number;
  churchTaxWithFuenftel: number;
  totalTaxOnSeverance: number;
  netSeverancePayout: number;
  fuenftelSavings: number;
  effectiveSeveranceTaxPct: number;
}

export function calcAbfindung2026(input: GermanAbfindungInput): GermanAbfindungResult {
  const baseZve = Math.max(0, input.regularAnnualTaxableIncome);
  const sev = Math.max(0, input.grossSeverance);

  const estBase = calcEinkommensteuer2026(baseZve, input.married);
  const estNormalTotal = calcEinkommensteuer2026(baseZve + sev, input.married);
  const taxWithoutFuenftel = estNormalTotal - estBase;

  // § 34 Abs. 1 EStG Fünftelregelung
  const estPlusOneFifth = calcEinkommensteuer2026(baseZve + sev / 5, input.married);
  const taxWithFuenftel = Math.max(0, Math.min(taxWithoutFuenftel, 5 * (estPlusOneFifth - estBase)));

  const soliBase = calcSolidaritaetszuschlag2026(estBase, input.married);
  const soliWithSev = calcSolidaritaetszuschlag2026(estBase + taxWithFuenftel, input.married);
  const soliWithFuenftel = Math.max(0, Math.round(soliWithSev - soliBase));

  const churchTaxWithFuenftel = Math.round(taxWithFuenftel * (input.churchTaxRatePct / 100));
  const totalTaxOnSeverance = Math.round(taxWithFuenftel + soliWithFuenftel + churchTaxWithFuenftel);
  const netSeverancePayout = Math.max(0, Math.round(sev - totalTaxOnSeverance));

  // Total savings including Soli & church tax reduction from Fünftelregelung
  const soliNormal = Math.max(0, Math.round(calcSolidaritaetszuschlag2026(estNormalTotal, input.married) - soliBase));
  const churchNormal = Math.round(taxWithoutFuenftel * (input.churchTaxRatePct / 100));
  const totalNormal = taxWithoutFuenftel + soliNormal + churchNormal;
  const fuenftelSavings = Math.max(0, Math.round(totalNormal - totalTaxOnSeverance));

  return {
    grossSeverance: Math.round(sev),
    taxWithoutFuenftel: Math.round(taxWithoutFuenftel),
    taxWithFuenftel: Math.round(taxWithFuenftel),
    soliWithFuenftel,
    churchTaxWithFuenftel,
    totalTaxOnSeverance,
    netSeverancePayout,
    fuenftelSavings,
    effectiveSeveranceTaxPct: sev > 0 ? Math.round((totalTaxOnSeverance / sev) * 1000) / 10 : 0,
  };
}
