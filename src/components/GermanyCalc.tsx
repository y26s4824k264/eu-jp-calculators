import { useMemo, useState } from 'react';
import {
  calcAbfindung2026,
  calcGermanFreelancer2026,
  DE_2026,
  type GermanHealthInsuranceType,
} from '../engines/germany2026';

const eur = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const pct = (v: number) => `${v.toFixed(1).replace('.', ',')} %`;

export function GermanyCalc() {
  const [subTab, setSubTab] = useState<'freelancer' | 'abfindung'>('freelancer');

  // Freelancer 2026 state
  const [hourlyRateNet, setHourlyRateNet] = useState(95);
  const [desiredMonthlyNet, setDesiredMonthlyNet] = useState(5000);
  const [vacationDays, setVacationDays] = useState(25);
  const [sickAndAdminDays, setSickAndAdminDays] = useState(15);
  const [billableRatioPct, setBillableRatioPct] = useState(75);
  const [annualBusinessExpenses, setAnnualBusinessExpenses] = useState(9000);
  const [insuranceType, setInsuranceType] = useState<GermanHealthInsuranceType>('gkv');
  const [pkvMonthlyPremium, setPkvMonthlyPremium] = useState(650);
  const [hasChildren, setHasChildren] = useState(false);
  const [married, setMarried] = useState(false);
  const [churchTaxRatePct, setChurchTaxRatePct] = useState<0 | 8 | 9>(0);
  const [annualVoluntaryPension, setAnnualVoluntaryPension] = useState(6000);

  // Abfindung 2026 state
  const [regularZve, setRegularZve] = useState(58000);
  const [grossSeverance, setGrossSeverance] = useState(45000);
  const [abfMarried, setAbfMarried] = useState(false);
  const [abfChurch, setAbfChurch] = useState<0 | 8 | 9>(0);

  const freelancerResult = useMemo(
    () =>
      calcGermanFreelancer2026({
        hourlyRateNet,
        vacationDays,
        sickAndAdminDays,
        billableRatioPct,
        annualBusinessExpenses,
        insuranceType,
        pkvMonthlyPremium,
        hasChildren,
        married,
        churchTaxRatePct,
        annualVoluntaryPension,
        desiredMonthlyNet,
      }),
    [
      hourlyRateNet,
      vacationDays,
      sickAndAdminDays,
      billableRatioPct,
      annualBusinessExpenses,
      insuranceType,
      pkvMonthlyPremium,
      hasChildren,
      married,
      churchTaxRatePct,
      annualVoluntaryPension,
      desiredMonthlyNet,
    ],
  );

  const abfindungResult = useMemo(
    () =>
      calcAbfindung2026({
        regularAnnualTaxableIncome: regularZve,
        grossSeverance,
        married: abfMarried,
        churchTaxRatePct: abfChurch,
      }),
    [regularZve, grossSeverance, abfMarried, abfChurch],
  );

  const meetsTarget = freelancerResult.monthlyNetTakeHome >= desiredMonthlyNet;

  return (
    <section aria-labelledby="de-heading">
      <div className="hero-head">
        <span className="pill">Deutschland · Stand 2026 (§ 32a &amp; § 34 EStG)</span>
        <h1 id="de-heading">Freelancer Stundensatz-, Netto- &amp; Abfindungsrechner 2026</h1>
        <p className="hero-sub">
          Berechnet mit den gesetzlichen Werten 2026: Grundfreibetrag {eur.format(DE_2026.grundfreibetrag)},
          BBG Kranken-/Pflegeversicherung {eur.format(DE_2026.bbgGkvAnnual)} und BBG Rentenversicherung{' '}
          {eur.format(DE_2026.bbgRvAnnual)}. Alle Eingaben bleiben zu 100 % in Ihrem Browser.
        </p>
      </div>

      <div className="sub-tabs" role="tablist" aria-label="Deutsche Rechner">
        <button
          type="button"
          role="tab"
          id="tab-de-freelancer"
          aria-selected={subTab === 'freelancer'}
          aria-controls="panel-de-freelancer"
          className="tab-btn"
          onClick={() => setSubTab('freelancer')}
        >
          Freelancer Stundensatz &amp; Netto 2026
        </button>
        <button
          type="button"
          role="tab"
          id="tab-de-abfindung"
          aria-selected={subTab === 'abfindung'}
          aria-controls="panel-de-abfindung"
          className="tab-btn"
          onClick={() => setSubTab('abfindung')}
        >
          Abfindungsrechner 2026 (Fünftelregelung)
        </button>
      </div>

      {subTab === 'freelancer' ? (
        <div
          id="panel-de-freelancer"
          role="tabpanel"
          aria-labelledby="tab-de-freelancer"
          className="calc-grid"
        >
          <div className="panel">
            <h2>Ihre Parameter 2026</h2>
            <div className="field-list">
              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="de-hourly">Stundensatz netto (€)</label>
                  <input
                    id="de-hourly"
                    type="number"
                    min={15}
                    max={600}
                    step={5}
                    value={hourlyRateNet}
                    onChange={(e) => setHourlyRateNet(Number(e.target.value) || 0)}
                  />
                  <span className="field-hint">Tagessatz (8 Std.): {eur.format(hourlyRateNet * 8)}</span>
                </div>
                <div className="field">
                  <label htmlFor="de-target">Wunsch-Netto / Monat (€)</label>
                  <input
                    id="de-target"
                    type="number"
                    min={500}
                    max={30000}
                    step={100}
                    value={desiredMonthlyNet}
                    onChange={(e) => setDesiredMonthlyNet(Number(e.target.value) || 0)}
                  />
                  <span className="field-hint">Für Rückwärts-Berechnung</span>
                </div>
              </div>

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="de-vac">Urlaubstage / Jahr</label>
                  <input
                    id="de-vac"
                    type="number"
                    min={0}
                    max={80}
                    value={vacationDays}
                    onChange={(e) => setVacationDays(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="de-sick">Krankheit, Akquise &amp; Admin (Tage)</label>
                  <input
                    id="de-sick"
                    type="number"
                    min={0}
                    max={80}
                    value={sickAndAdminDays}
                    onChange={(e) => setSickAndAdminDays(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="de-util">Auslastung fakturierbar (%)</label>
                  <input
                    id="de-util"
                    type="number"
                    min={20}
                    max={100}
                    value={billableRatioPct}
                    onChange={(e) => setBillableRatioPct(Number(e.target.value) || 0)}
                  />
                  <span className="field-hint">
                    = {freelancerResult.billableDaysPerYear} Tage ({freelancerResult.billableHoursPerYear} Std./Jahr)
                  </span>
                </div>
                <div className="field">
                  <label htmlFor="de-exp">Betriebsausgaben / Jahr (€)</label>
                  <input
                    id="de-exp"
                    type="number"
                    min={0}
                    max={250000}
                    step={500}
                    value={annualBusinessExpenses}
                    onChange={(e) => setAnnualBusinessExpenses(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="de-ins">Kranken- &amp; Pflegeversicherung</label>
                <select
                  id="de-ins"
                  value={insuranceType}
                  onChange={(e) => setInsuranceType(e.target.value as GermanHealthInsuranceType)}
                >
                  <option value="gkv">Freiwillig GKV (ca. 17,1 % + PV, gedeckelt bei 69.750 €)</option>
                  <option value="ksk">Künstlersozialkasse / KSK (50 % Zuschuss GKV, PV &amp; RV)</option>
                  <option value="pkv">Private Krankenversicherung (PKV)</option>
                </select>
              </div>

              {insuranceType === 'pkv' && (
                <div className="field">
                  <label htmlFor="de-pkv">PKV-Monatsbeitrag inkl. PV (€)</label>
                  <input
                    id="de-pkv"
                    type="number"
                    min={150}
                    max={3000}
                    step={25}
                    value={pkvMonthlyPremium}
                    onChange={(e) => setPkvMonthlyPremium(Number(e.target.value) || 0)}
                  />
                </div>
              )}

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="de-pension">Altersvorsorge / Rürup (€/Jahr)</label>
                  <input
                    id="de-pension"
                    type="number"
                    min={0}
                    max={35000}
                    step={500}
                    value={annualVoluntaryPension}
                    onChange={(e) => setAnnualVoluntaryPension(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="de-church">Kirchensteuer</label>
                  <select
                    id="de-church"
                    value={churchTaxRatePct}
                    onChange={(e) => setChurchTaxRatePct(Number(e.target.value) as 0 | 8 | 9)}
                  >
                    <option value={0}>Keine (0 %)</option>
                    <option value={8}>8 % (Bayern / Baden-Württemberg)</option>
                    <option value={9}>9 % (übrige Bundesländer)</option>
                  </select>
                </div>
              </div>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={married}
                  onChange={(e) => setMarried(e.target.checked)}
                />
                Verheiratet / Zusammenveranlagung (Splittingtarif 2026)
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={hasChildren}
                  onChange={(e) => setHasChildren(e.target.checked)}
                />
                Kind vorhanden (reduzierter Pflegeversicherungs-Beitragssatz)
              </label>
            </div>
          </div>

          <div className="panel" aria-live="polite">
            <h2>Ergebnis 2026 &amp; Ziel-Stundensatz</h2>

            <div className={`alert ${meetsTarget ? 'alert-ok' : 'alert-warn'}`}>
              {meetsTarget ? (
                <>
                  <strong>Ziel erreicht:</strong> Bei {eur.format(hourlyRateNet)}/Std. erzielen Sie voraussichtlich{' '}
                  <strong>{eur.format(freelancerResult.monthlyNetTakeHome)} netto/Monat</strong> (Ziel:{' '}
                  {eur.format(desiredMonthlyNet)}).
                </>
              ) : (
                <>
                  <strong>Empfohlener Mindest-Stundensatz:</strong> Für{' '}
                  <strong>{eur.format(desiredMonthlyNet)} netto/Monat</strong> benötigen Sie mindestens{' '}
                  <strong>{eur.format(freelancerResult.requiredHourlyRateForTargetNet)}/Std.</strong> (Tagessatz:{' '}
                  <strong>{eur.format(freelancerResult.requiredDailyRateForTargetNet)}</strong>).
                </>
              )}
            </div>

            <div className="kpi-grid">
              <div className="kpi kpi-highlight">
                <span className="kpi-label">Netto pro Monat</span>
                <div className="kpi-value">{eur.format(freelancerResult.monthlyNetTakeHome)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Ziel-Stundensatz</span>
                <div className="kpi-value">{eur.format(freelancerResult.requiredHourlyRateForTargetNet)} / h</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Ziel-Tagessatz (8h)</span>
                <div className="kpi-value">{eur.format(freelancerResult.requiredDailyRateForTargetNet)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Steuern + KV/PV Quote</span>
                <div className="kpi-value">{pct(freelancerResult.effectiveBurdenPct)}</div>
              </div>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table>
                <caption>Jahres- und Monatsübersicht Freelancer 2026</caption>
                <thead>
                  <tr>
                    <th scope="col">Position</th>
                    <th scope="col" className="num">Jahr (€)</th>
                    <th scope="col" className="num">Monat (€)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Jahresumsatz netto ({freelancerResult.billableHoursPerYear} Std.)</th>
                    <td className="num">{eur.format(freelancerResult.annualRevenueNet)}</td>
                    <td className="num">{eur.format(Math.round(freelancerResult.annualRevenueNet / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Betriebsausgaben</th>
                    <td className="num">−{eur.format(annualBusinessExpenses)}</td>
                    <td className="num">−{eur.format(Math.round(annualBusinessExpenses / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">Gewinn vor Steuern &amp; Vorsorge</th>
                    <td className="num">{eur.format(freelancerResult.annualProfitBeforeSocial)}</td>
                    <td className="num">{eur.format(Math.round(freelancerResult.annualProfitBeforeSocial / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Kranken- &amp; Pflegeversicherung ({insuranceType.toUpperCase()})</th>
                    <td className="num">−{eur.format(freelancerResult.annualHealthAndCare)}</td>
                    <td className="num">−{eur.format(Math.round(freelancerResult.annualHealthAndCare / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Freiwillige Altersvorsorge / Rürup</th>
                    <td className="num">−{eur.format(annualVoluntaryPension)}</td>
                    <td className="num">−{eur.format(Math.round(annualVoluntaryPension / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">Zu versteuerndes Einkommen (zvE, geschätzt)</th>
                    <td className="num">{eur.format(freelancerResult.taxableIncomeZve)}</td>
                    <td className="num">{eur.format(Math.round(freelancerResult.taxableIncomeZve / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Einkommensteuer (§ 32a EStG 2026)</th>
                    <td className="num">−{eur.format(freelancerResult.incomeTax)}</td>
                    <td className="num">−{eur.format(Math.round(freelancerResult.incomeTax / 12))}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Solidaritätszuschlag &amp; Kirchensteuer</th>
                    <td className="num">
                      −{eur.format(freelancerResult.solidaritySurcharge + freelancerResult.churchTax)}
                    </td>
                    <td className="num">
                      −{eur.format(Math.round((freelancerResult.solidaritySurcharge + freelancerResult.churchTax) / 12))}
                    </td>
                  </tr>
                  <tr className="row-best">
                    <th scope="row">Verfügbares Netto-Einkommen</th>
                    <td className="num">{eur.format(freelancerResult.annualNetTakeHome)}</td>
                    <td className="num">{eur.format(freelancerResult.monthlyNetTakeHome)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div
          id="panel-de-abfindung"
          role="tabpanel"
          aria-labelledby="tab-de-abfindung"
          className="calc-grid"
        >
          <div className="panel">
            <h2>Abfindungsdaten 2026</h2>
            <div className="field-list">
              <div className="field">
                <label htmlFor="de-abf-zve">Reguläres zu versteuerndes Jahreseinkommen ohne Abfindung (€)</label>
                <input
                  id="de-abf-zve"
                  type="number"
                  min={0}
                  max={500000}
                  step={1000}
                  value={regularZve}
                  onChange={(e) => setRegularZve(Number(e.target.value) || 0)}
                />
                <span className="field-hint">
                  Tipp: Eine Auszahlung im Folgejahr mit niedrigerem Resteinkommen erhöht oft die Ersparnis.
                </span>
              </div>

              <div className="field">
                <label htmlFor="de-abf-gross">Abfindung brutto (€)</label>
                <input
                  id="de-abf-gross"
                  type="number"
                  min={0}
                  max={1000000}
                  step={1000}
                  value={grossSeverance}
                  onChange={(e) => setGrossSeverance(Number(e.target.value) || 0)}
                />
                <span className="field-hint">Abfindungen sind sozialversicherungsfrei (keine GKV/RV/AV).</span>
              </div>

              <div className="field">
                <label htmlFor="de-abf-church">Kirchensteuer</label>
                <select
                  id="de-abf-church"
                  value={abfChurch}
                  onChange={(e) => setAbfChurch(Number(e.target.value) as 0 | 8 | 9)}
                >
                  <option value={0}>Keine (0 %)</option>
                  <option value={8}>8 % (Bayern / Baden-Württemberg)</option>
                  <option value={9}>9 % (übrige Bundesländer)</option>
                </select>
              </div>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={abfMarried}
                  onChange={(e) => setAbfMarried(e.target.checked)}
                />
                Verheiratet / Splittingtarif 2026
              </label>
            </div>
          </div>

          <div className="panel" aria-live="polite">
            <h2>Ergebnis § 34 EStG Fünftelregelung</h2>

            <div className={`alert ${abfindungResult.fuenftelSavings > 0 ? 'alert-ok' : 'alert-warn'}`}>
              {abfindungResult.fuenftelSavings > 0 ? (
                <>
                  <strong>Steuervorteil gesichert:</strong> Die Fünftelregelung spart Ihnen voraussichtlich{' '}
                  <strong>{eur.format(abfindungResult.fuenftelSavings)}</strong> (Hinweis: seit 2025 nicht mehr
                  direkt im Lohnsteuerabzug, sondern über die Einkommensteuererklärung geltend zu machen).
                </>
              ) : (
                <>
                  <strong>Hinweis zum Spitzensteuersatz:</strong> Ihr reguläres Einkommen liegt bereits im Bereich des
                  Grenzsteuersatzes (42 % / 45 %), daher entsteht bei unverändertem Auszahlungsjahr kaum
                  Progressionseffekt.
                </>
              )}
            </div>

            <div className="kpi-grid">
              <div className="kpi kpi-highlight">
                <span className="kpi-label">Netto-Abfindung</span>
                <div className="kpi-value">{eur.format(abfindungResult.netSeverancePayout)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Fünftel-Ersparnis</span>
                <div className="kpi-value">{eur.format(abfindungResult.fuenftelSavings)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Steuer auf Abfindung</span>
                <div className="kpi-value">{eur.format(abfindungResult.totalTaxOnSeverance)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Effektiver Steuersatz</span>
                <div className="kpi-value">{pct(abfindungResult.effectiveSeveranceTaxPct)}</div>
              </div>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table>
                <caption>Steuervergleich Abfindung 2026 (EStG)</caption>
                <thead>
                  <tr>
                    <th scope="col">Position</th>
                    <th scope="col" className="num">Betrag (€)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Abfindung brutto (sozialversicherungsfrei)</th>
                    <td className="num">{eur.format(abfindungResult.grossSeverance)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Einkommensteuer ohne Fünftelregelung</th>
                    <td className="num">{eur.format(abfindungResult.taxWithoutFuenftel)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Einkommensteuer mit § 34 EStG Fünftelregelung</th>
                    <td className="num">−{eur.format(abfindungResult.taxWithFuenftel)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Solidaritätszuschlag auf Abfindung</th>
                    <td className="num">−{eur.format(abfindungResult.soliWithFuenftel)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Kirchensteuer auf Abfindung</th>
                    <td className="num">−{eur.format(abfindungResult.churchTaxWithFuenftel)}</td>
                  </tr>
                  <tr className="row-best">
                    <th scope="row">Netto-Auszahlung nach Steuererklärung</th>
                    <td className="num">{eur.format(abfindungResult.netSeverancePayout)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
