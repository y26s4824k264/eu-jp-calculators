import { useMemo, useState } from 'react';
import {
  calcFranceMicroVsPortage2026,
  FR_2026_ACTIVITY,
  type FranceActivityType,
} from '../engines/france2026';

const eurFr = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const pctFr = (v: number) => `${v.toFixed(1).replace('.', ',')} %`;

export function FranceCalc() {
  const [tjmEur, setTjmEur] = useState(550);
  const [billableDaysPerYear, setBillableDaysPerYear] = useState(140);
  const [activityType, setActivityType] = useState<FranceActivityType>('bnc_general');
  const [annualProExpenses, setAnnualProExpenses] = useState(4500);
  const [hasAcre, setHasAcre] = useState(false);
  const [useVersementLiberatoire, setUseVersementLiberatoire] = useState(false);
  const [fiscalParts, setFiscalParts] = useState(1);
  const [portageManagementFeePct, setPortageManagementFeePct] = useState(7);

  const result = useMemo(
    () =>
      calcFranceMicroVsPortage2026({
        tjmEur,
        billableDaysPerYear,
        activityType,
        annualProExpenses,
        hasAcre,
        useVersementLiberatoire,
        fiscalParts,
        portageManagementFeePct,
      }),
    [
      tjmEur,
      billableDaysPerYear,
      activityType,
      annualProExpenses,
      hasAcre,
      useVersementLiberatoire,
      fiscalParts,
      portageManagementFeePct,
    ],
  );

  const microBetter = !result.micro.exceedsCeiling && result.deltaAnnualEur >= 0;

  return (
    <section aria-labelledby="fr-heading">
      <div className="hero-head">
        <span className="pill">France · Barèmes URSSAF &amp; IR 2026</span>
        <h1 id="fr-heading">Simulateur Micro-Entrepreneur (URSSAF 2026) vs Portage Salarial</h1>
        <p className="hero-sub">
          Compare votre revenu net après cotisations sociales 2026 (BNC 25,6 %, CIPAV 23,2 %, BIC 21,2 % / 12,3 %),
          plafonds de chiffre d&apos;affaires 2026 (83 600 € / 203 100 €) et impôt sur le revenu face au portage
          salarial (cadre, frais professionnels remboursés hors charges).
        </p>
      </div>

      <div className="calc-grid">
        <div className="panel">
          <h2>Votre activité 2026</h2>
          <div className="field-list">
            <div className="field-row-2">
              <div className="field">
                <label htmlFor="fr-tjm">TJM HT (€ / jour)</label>
                <input
                  id="fr-tjm"
                  type="number"
                  min={100}
                  max={3000}
                  step={25}
                  value={tjmEur}
                  onChange={(e) => setTjmEur(Number(e.target.value) || 0)}
                />
              </div>
              <div className="field">
                <label htmlFor="fr-days">Jours facturés / an</label>
                <input
                  id="fr-days"
                  type="number"
                  min={10}
                  max={250}
                  step={5}
                  value={billableDaysPerYear}
                  onChange={(e) => setBillableDaysPerYear(Number(e.target.value) || 0)}
                />
                <span className="field-hint">CA annuel HT : {eurFr.format(result.annualRevenueHt)}</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="fr-activity">Catégorie URSSAF 2026</label>
              <select
                id="fr-activity"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as FranceActivityType)}
              >
                {(Object.keys(FR_2026_ACTIVITY) as FranceActivityType[]).map((key) => (
                  <option key={key} value={key}>
                    {FR_2026_ACTIVITY[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-row-2">
              <div className="field">
                <label htmlFor="fr-expenses">Frais pro annuels (€)</label>
                <input
                  id="fr-expenses"
                  type="number"
                  min={0}
                  max={100000}
                  step={500}
                  value={annualProExpenses}
                  onChange={(e) => setAnnualProExpenses(Number(e.target.value) || 0)}
                />
                <span className="field-hint">Non déductibles en micro, remboursés HT en portage</span>
              </div>
              <div className="field">
                <label htmlFor="fr-fee">Frais de gestion portage (%)</label>
                <input
                  id="fr-fee"
                  type="number"
                  min={2}
                  max={15}
                  step={0.5}
                  value={portageManagementFeePct}
                  onChange={(e) => setPortageManagementFeePct(Number(e.target.value) || 0)}
                />
                <span className="field-hint">Moyenne marché : 5 % à 8 %</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="fr-parts">Quotient familial (parts fiscales)</label>
              <select
                id="fr-parts"
                value={fiscalParts}
                onChange={(e) => setFiscalParts(Number(e.target.value))}
              >
                <option value={1}>1 part (célibataire)</option>
                <option value={1.5}>1,5 part (1 enfant)</option>
                <option value={2}>2 parts (couple marié / pacsé)</option>
                <option value={2.5}>2,5 parts (couple + 1 enfant)</option>
                <option value={3}>3 parts (couple + 2 enfants)</option>
              </select>
            </div>

            <label className="check-row">
              <input
                type="checkbox"
                checked={hasAcre}
                onChange={(e) => setHasAcre(e.target.checked)}
              />
              Bénéficiaire ACRE (−50 % cotisations URSSAF 1re année)
            </label>

            <label className="check-row">
              <input
                type="checkbox"
                checked={useVersementLiberatoire}
                onChange={(e) => setUseVersementLiberatoire(e.target.checked)}
              />
              Option Versement Libératoire de l&apos;impôt sur le revenu (VFL)
            </label>
          </div>
        </div>

        <div className="panel" aria-live="polite">
          <h2>Comparatif net 2026</h2>

          {result.micro.exceedsCeiling && (
            <div className="alert alert-err">
              <strong>Plafond micro-entreprise 2026 dépassé :</strong> Votre CA ({eurFr.format(result.annualRevenueHt)})
              dépasse le seuil de <strong>{eurFr.format(result.micro.caCeiling)}</strong>. Un passage en portage
              salarial, EURL ou SASU devient nécessaire au-delà de deux années consécutives.
            </div>
          )}

          {!result.micro.exceedsCeiling && result.micro.exceedsTvaThreshold && (
            <div className="alert alert-warn">
              <strong>Seuil de franchise en base de TVA dépassé ({eurFr.format(result.micro.tvaThreshold)}) :</strong>{' '}
              Vous devez facturer et reverser la TVA (neutre en B2B), mais vous pouvez déduire la TVA sur vos achats
              professionnels.
            </div>
          )}

          <div className={`alert ${result.recommendationKey === 'micro_advantage' ? 'alert-ok' : 'alert-warn'}`}>
            {result.recommendationKey === 'ceiling_exceeded_portage' && (
              <>
                <strong>Recommandation :</strong> Au-dessus du plafond micro-entreprise, le{' '}
                <strong>Portage Salarial</strong> sécurise immédiatement {eurFr.format(result.portage.monthlyCashTotalAfterTax)}
                /mois nets avec chômage, retraite cadre et mutuelle (sans création de société).
              </>
            )}
            {result.recommendationKey === 'micro_advantage' && (
              <>
                <strong>Avantage Micro-Entreprise :</strong> Vous conservez environ{' '}
                <strong>+{eurFr.format(result.deltaAnnualEur)} / an</strong> de revenu net disponible par rapport au
                portage salarial (en contrepartie d&apos;une protection sociale et retraite plus faible).
              </>
            )}
            {result.recommendationKey === 'portage_competitive' && (
              <>
                <strong>Portage Salarial très compétitif :</strong> Compte tenu de vos frais professionnels (
                {eurFr.format(annualProExpenses)}) et de votre tranche d&apos;IR, l&apos;écart net n&apos;est que de{' '}
                <strong>{eurFr.format(Math.abs(result.deltaAnnualEur))} / an</strong> pour bénéficier du statut salarié
                cadre + assurance chômage.
              </>
            )}
          </div>

          <div className="kpi-grid">
            <div className={`kpi ${microBetter ? 'kpi-highlight' : ''}`}>
              <span className="kpi-label">Net mensuel Micro</span>
              <div className="kpi-value">{eurFr.format(result.micro.monthlyNetAfterTax)}</div>
            </div>
            <div className={`kpi ${!microBetter ? 'kpi-highlight' : ''}`}>
              <span className="kpi-label">Net mensuel Portage</span>
              <div className="kpi-value">{eurFr.format(result.portage.monthlyCashTotalAfterTax)}</div>
            </div>
            <div className="kpi">
              <span className="kpi-label">Taux net Micro / CA</span>
              <div className="kpi-value">{pctFr(result.micro.retentionPct)}</div>
            </div>
            <div className="kpi">
              <span className="kpi-label">Taux net Portage / CA</span>
              <div className="kpi-value">{pctFr(result.portage.retentionPct)}</div>
            </div>
          </div>

          <div className="table-wrapper" tabIndex={0}>
            <table>
              <caption>Détail annuel comparé : Micro-Entreprise vs Portage Salarial (2026)</caption>
              <thead>
                <tr>
                  <th scope="col">Ligne de calcul</th>
                  <th scope="col" className="num">Micro-Entreprise</th>
                  <th scope="col" className="num">Portage Salarial</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Chiffre d&apos;affaires annuel HT</th>
                  <td className="num">{eurFr.format(result.annualRevenueHt)}</td>
                  <td className="num">{eurFr.format(result.annualRevenueHt)}</td>
                </tr>
                <tr>
                  <th scope="row">Frais de gestion société de portage</th>
                  <td className="num">0 €</td>
                  <td className="num">−{eurFr.format(result.portage.managementFees)}</td>
                </tr>
                <tr>
                  <th scope="row">Frais professionnels (matériel, logiciels, déplacements)</th>
                  <td className="num">−{eurFr.format(result.micro.realExpensesOutOfPocket)} (non déductibles)</td>
                  <td className="num">−{eurFr.format(result.portage.expensesReimbursedTaxFree)} (hors charges)</td>
                </tr>
                <tr>
                  <th scope="row">Cotisations sociales (URSSAF / patronales + salariales)</th>
                  <td className="num">−{eurFr.format(result.micro.urssafCotisations)}</td>
                  <td className="num">
                    −{eurFr.format(result.portage.employerCharges + result.portage.employeeCharges)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Salaire brut cadre (Portage uniquement)</th>
                  <td className="num">—</td>
                  <td className="num">{eurFr.format(result.portage.grossSalary)}</td>
                </tr>
                <tr>
                  <th scope="row">Impôt sur le revenu estimé (barème 2026 / VFL)</th>
                  <td className="num">−{eurFr.format(result.micro.incomeTax)}</td>
                  <td className="num">−{eurFr.format(result.portage.incomeTax)}</td>
                </tr>
                <tr className="row-best">
                  <th scope="row">Revenu net disponible annuel (après impôt et frais)</th>
                  <td className="num">{eurFr.format(result.micro.annualNetAfterTax)}</td>
                  <td className="num">{eurFr.format(result.portage.annualCashTotalAfterTax)}</td>
                </tr>
                <tr>
                  <th scope="row">Revenu net disponible mensuel (÷ 12)</th>
                  <td className="num">{eurFr.format(result.micro.monthlyNetAfterTax)}</td>
                  <td className="num">{eurFr.format(result.portage.monthlyCashTotalAfterTax)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
