import { useMemo, useState } from 'react';
import {
  calcAmazonFbaJapan,
  calcJapanInvoice2026,
  JP_FBA_TIERS,
  JP_SIMPLIFIED_CLASSES,
  type FbaSizeTier,
  type JapanSimplifiedClass,
} from '../engines/japan2026';

const jpy = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
  maximumFractionDigits: 0,
});

const REGIME_LABELS: Record<'two_wari' | 'three_wari' | 'simplified' | 'standard', string> = {
  two_wari: '2割特例（2026年分・最終年）',
  three_wari: '新・3割特例（2027〜2028年分・個人限定）',
  simplified: '簡易課税',
  standard: '本則課税（2026年10月〜免税仕入7割控除）',
};

export function JapanCalc() {
  const [subTab, setSubTab] = useState<'invoice' | 'fba'>('invoice');

  // Japan Invoice 2026-2027 state
  const [annualSalesInclTax, setAnnualSalesInclTax] = useState(8_800_000);
  const [taxableExpensesInclTax, setTaxableExpensesInclTax] = useState(1_100_000);
  const [exemptSupplierExpensesInclTax, setExemptSupplierExpensesInclTax] = useState(660_000);
  const [nonTaxableExpenses, setNonTaxableExpenses] = useState(600_000);
  const [simplifiedClass, setSimplifiedClass] = useState<JapanSimplifiedClass>(5);
  const [blueReturnDeduction, setBlueReturnDeduction] = useState<650_000 | 550_000 | 100_000 | 0>(650_000);
  const [socialInsuranceAnnual, setSocialInsuranceAnnual] = useState(720_000);

  // Amazon FBA Japan state
  const [sellingPriceJpy, setSellingPriceJpy] = useState(3_480);
  const [cogsJpy, setCogsJpy] = useState(950);
  const [inboundShippingJpy, setInboundShippingJpy] = useState(120);
  const [referralFeePct, setReferralFeePct] = useState(10);
  const [sizeTier, setSizeTier] = useState<FbaSizeTier>('std1');
  const [adTacosPct, setAdTacosPct] = useState(12);
  const [monthlyUnits, setMonthlyUnits] = useState(250);

  const invResult = useMemo(
    () =>
      calcJapanInvoice2026({
        annualSalesInclTax,
        taxableExpensesInclTax,
        exemptSupplierExpensesInclTax,
        nonTaxableExpenses,
        simplifiedClass,
        blueReturnDeduction,
        socialInsuranceAnnual,
      }),
    [
      annualSalesInclTax,
      taxableExpensesInclTax,
      exemptSupplierExpensesInclTax,
      nonTaxableExpenses,
      simplifiedClass,
      blueReturnDeduction,
      socialInsuranceAnnual,
    ],
  );

  const fbaResult = useMemo(
    () =>
      calcAmazonFbaJapan({
        sellingPriceJpy,
        cogsJpy,
        inboundShippingJpy,
        referralFeePct,
        sizeTier,
        adTacosPct,
        monthlyUnits,
      }),
    [sellingPriceJpy, cogsJpy, inboundShippingJpy, referralFeePct, sizeTier, adTacosPct, monthlyUnits],
  );

  return (
    <section aria-labelledby="ja-heading">
      <div className="hero-head">
        <span className="pill">日本 · 2026〜2027年税制改正対応</span>
        <h1 id="ja-heading">インボイス 2割特例終了→新3割特例・簡易課税 ＆ Amazon FBA 利益シミュレーター</h1>
        <p className="hero-sub">
          個人事業主の<strong>2割特例（2026年分終了）</strong>と<strong>新・3割特例（2027〜2028年分・個人限定）</strong>、
          簡易課税、および<strong>2026年10月〜の免税事業者仕入 7割控除</strong>を自動比較。すべてブラウザ内完結・サーバー送信ゼロです。
        </p>
      </div>

      <div className="sub-tabs" role="tablist" aria-label="日本向け計算ツール">
        <button
          type="button"
          role="tab"
          id="tab-ja-invoice"
          aria-selected={subTab === 'invoice'}
          aria-controls="panel-ja-invoice"
          className="tab-btn"
          onClick={() => setSubTab('invoice')}
        >
          インボイス 2割→新3割・簡易課税比較
        </button>
        <button
          type="button"
          role="tab"
          id="tab-ja-fba"
          aria-selected={subTab === 'fba'}
          aria-controls="panel-ja-fba"
          className="tab-btn"
          onClick={() => setSubTab('fba')}
        >
          Amazon FBA 日本 手数料・ROI計算
        </button>
      </div>

      {subTab === 'invoice' ? (
        <div
          id="panel-ja-invoice"
          role="tabpanel"
          aria-labelledby="tab-ja-invoice"
          className="calc-grid"
        >
          <div className="panel">
            <h2>売上・経費・控除の入力（年額）</h2>
            <div className="field-list">
              <div className="field">
                <label htmlFor="ja-sales">年間売上高（税込・10%対象 円）</label>
                <input
                  id="ja-sales"
                  type="number"
                  min={0}
                  max={100_000_000}
                  step={100_000}
                  value={annualSalesInclTax}
                  onChange={(e) => setAnnualSalesInclTax(Number(e.target.value) || 0)}
                />
                <span className="field-hint">
                  税抜売上: {jpy.format(invResult.salesExclTax)} ／ 預り消費税: {jpy.format(invResult.outputVat)}
                </span>
              </div>

              <div className="field">
                <label htmlFor="ja-tax-exp">インボイスあり課税経費（税込 円）</label>
                <input
                  id="ja-tax-exp"
                  type="number"
                  min={0}
                  max={80_000_000}
                  step={100_000}
                  value={taxableExpensesInclTax}
                  onChange={(e) => setTaxableExpensesInclTax(Number(e.target.value) || 0)}
                />
                <span className="field-hint">通信費・クラウド・PC・適格請求書あり外注費など</span>
              </div>

              <div className="field">
                <label htmlFor="ja-exempt-exp">免税事業者への外注費・仕入（税込 円）</label>
                <input
                  id="ja-exempt-exp"
                  type="number"
                  min={0}
                  max={50_000_000}
                  step={50_000}
                  value={exemptSupplierExpensesInclTax}
                  onChange={(e) => setExemptSupplierExpensesInclTax(Number(e.target.value) || 0)}
                />
                <span className="field-hint">2026年10月〜経過措置は 70%（7割控除）として計算</span>
              </div>

              <div className="field">
                <label htmlFor="ja-nontax-exp">非課税・不課税経費（年額 円）</label>
                <input
                  id="ja-nontax-exp"
                  type="number"
                  min={0}
                  max={50_000_000}
                  step={50_000}
                  value={nonTaxableExpenses}
                  onChange={(e) => setNonTaxableExpenses(Number(e.target.value) || 0)}
                />
                <span className="field-hint">居住用家賃の按分・損害保険料・租税公課など</span>
              </div>

              <div className="field">
                <label htmlFor="ja-class">簡易課税の事業区分</label>
                <select
                  id="ja-class"
                  value={simplifiedClass}
                  onChange={(e) => setSimplifiedClass(Number(e.target.value) as JapanSimplifiedClass)}
                >
                  {([1, 2, 3, 4, 5, 6] as JapanSimplifiedClass[]).map((cls) => (
                    <option key={cls} value={cls}>
                      {JP_SIMPLIFIED_CLASSES[cls].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="ja-blue">青色申告特別控除</label>
                  <select
                    id="ja-blue"
                    value={blueReturnDeduction}
                    onChange={(e) =>
                      setBlueReturnDeduction(Number(e.target.value) as 650_000 | 550_000 | 100_000 | 0)
                    }
                  >
                    <option value={650_000}>65万円（e-Tax / 電子帳簿）</option>
                    <option value={550_000}>55万円（複式簿記・紙提出）</option>
                    <option value={100_000}>10万円（簡易簿記）</option>
                    <option value={0}>0円（白色申告）</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="ja-social">国保＋国民年金（年額 円）</label>
                  <input
                    id="ja-social"
                    type="number"
                    min={0}
                    max={3_000_000}
                    step={50_000}
                    value={socialInsuranceAnnual}
                    onChange={(e) => setSocialInsuranceAnnual(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="panel" aria-live="polite">
            <h2>2026年分 ＆ 2027〜2028年分 消費税・手取り比較</h2>

            <div className="alert alert-ok">
              <strong>最適ルート判定：</strong>
              2026年分は <strong>{REGIME_LABELS[invResult.best2026Regime]}</strong>（納税額{' '}
              <strong>{jpy.format(invResult.best2026Vat)}</strong>）、2割特例終了後の2027〜2028年分は{' '}
              <strong>{REGIME_LABELS[invResult.best2027Regime]}</strong>（納税額{' '}
              <strong>{jpy.format(invResult.best2027Vat)}</strong>）が最も有利です。本則課税と比べ年間{' '}
              <strong>{jpy.format(invResult.savings2027BestVsStandard)}</strong> 節税できます。
            </div>

            <div className="kpi-grid">
              <div className="kpi">
                <span className="kpi-label">2026年 最小消費税</span>
                <div className="kpi-value">{jpy.format(invResult.best2026Vat)}</div>
              </div>
              <div className="kpi kpi-highlight">
                <span className="kpi-label">2027年 最小消費税</span>
                <div className="kpi-value">{jpy.format(invResult.best2027Vat)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">2027年 節税額（対本則）</span>
                <div className="kpi-value">{jpy.format(invResult.savings2027BestVsStandard)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">2027年 手取り見込（年）</span>
                <div className="kpi-value">{jpy.format(invResult.netTakeHome2027)}</div>
              </div>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table>
                <caption>消費税 4方式シミュレーション（預り消費税 {jpy.format(invResult.outputVat)}）</caption>
                <thead>
                  <tr>
                    <th scope="col">計算方式</th>
                    <th scope="col">適用時期</th>
                    <th scope="col" className="num">消費税 納税額</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={invResult.best2026Regime === 'two_wari' ? 'row-best' : ''}>
                    <th scope="row">2割特例（売上税額 × 20%）</th>
                    <td>2026年分まで（終了）</td>
                    <td className="num">{jpy.format(invResult.vatTwoWari2026)}</td>
                  </tr>
                  <tr className={invResult.best2027Regime === 'three_wari' ? 'row-best' : ''}>
                    <th scope="row">新・3割特例（売上税額 × 30%）</th>
                    <td>2027〜2028年分（個人）</td>
                    <td className="num">{jpy.format(invResult.vatThreeWari2027)}</td>
                  </tr>
                  <tr className={invResult.best2027Regime === 'simplified' ? 'row-best' : ''}>
                    <th scope="row">
                      簡易課税（第{simplifiedClass}種・みなし{' '}
                      {Math.round(JP_SIMPLIFIED_CLASSES[simplifiedClass].deemedRate * 100)}%）
                    </th>
                    <td>基準期間5,000万円以下</td>
                    <td className="num">{jpy.format(invResult.vatSimplified)}</td>
                  </tr>
                  <tr className={invResult.best2027Regime === 'standard' ? 'row-best' : ''}>
                    <th scope="row">本則課税（免税仕入 7割控除適用）</th>
                    <td>2026年10月〜経過措置</td>
                    <td className="num">{jpy.format(invResult.vatStandard70PctTransition)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table>
                <caption>所得税・住民税・年間手取り試算（最適消費税適用時）</caption>
                <thead>
                  <tr>
                    <th scope="col">項目</th>
                    <th scope="col" className="num">金額（年額）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">所得税＋復興特別所得税（2026年基準・概算）</th>
                    <td className="num">−{jpy.format(invResult.estimatedIncomeTax)}</td>
                  </tr>
                  <tr>
                    <th scope="row">住民税（10% + 均等割5,000円・概算）</th>
                    <td className="num">−{jpy.format(invResult.estimatedResidentTax)}</td>
                  </tr>
                  <tr>
                    <th scope="row">2026年分 手取り見込（年額 ／ 月額目安）</th>
                    <td className="num">
                      {jpy.format(invResult.netTakeHome2026)}（月 {jpy.format(Math.round(invResult.netTakeHome2026 / 12))}）
                    </td>
                  </tr>
                  <tr className="row-best">
                    <th scope="row">2027年分 手取り見込（新3割/最適適用・年額 ／ 月額）</th>
                    <td className="num">
                      {jpy.format(invResult.netTakeHome2027)}（月 {jpy.format(Math.round(invResult.netTakeHome2027 / 12))}）
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div
          id="panel-ja-fba"
          role="tabpanel"
          aria-labelledby="tab-ja-fba"
          className="calc-grid"
        >
          <div className="panel">
            <h2>Amazon.co.jp 商品・FBA パラメータ</h2>
            <div className="field-list">
              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="fba-price">販売価格（税込 円）</label>
                  <input
                    id="fba-price"
                    type="number"
                    min={100}
                    max={500_000}
                    step={100}
                    value={sellingPriceJpy}
                    onChange={(e) => setSellingPriceJpy(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="fba-cogs">仕入原価（円 / 個）</label>
                  <input
                    id="fba-cogs"
                    type="number"
                    min={0}
                    max={300_000}
                    step={50}
                    value={cogsJpy}
                    onChange={(e) => setCogsJpy(Number(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="fba-ship">納品送料・関税（円 / 個）</label>
                  <input
                    id="fba-ship"
                    type="number"
                    min={0}
                    max={50_000}
                    step={10}
                    value={inboundShippingJpy}
                    onChange={(e) => setInboundShippingJpy(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="fba-ref">Amazon 販売手数料率（%）</label>
                  <input
                    id="fba-ref"
                    type="number"
                    min={5}
                    max={20}
                    step={1}
                    value={referralFeePct}
                    onChange={(e) => setReferralFeePct(Number(e.target.value) || 0)}
                  />
                  <span className="field-hint">標準カテゴリ 8%〜15%</span>
                </div>
              </div>

              <div className="field">
                <label htmlFor="fba-size">FBA 配送代行サイズ区分（日本標準）</label>
                <select
                  id="fba-size"
                  value={sizeTier}
                  onChange={(e) => setSizeTier(e.target.value as FbaSizeTier)}
                >
                  {(Object.keys(JP_FBA_TIERS) as FbaSizeTier[]).map((tier) => (
                    <option key={tier} value={tier}>
                      {JP_FBA_TIERS[tier].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="fba-tacos">広告費率 TACoS（%）</label>
                  <input
                    id="fba-tacos"
                    type="number"
                    min={0}
                    max={50}
                    step={1}
                    value={adTacosPct}
                    onChange={(e) => setAdTacosPct(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="fba-units">月間販売個数（個）</label>
                  <input
                    id="fba-units"
                    type="number"
                    min={1}
                    max={50_000}
                    step={10}
                    value={monthlyUnits}
                    onChange={(e) => setMonthlyUnits(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="panel" aria-live="polite">
            <h2>Amazon FBA 利益・ROI 試算結果</h2>

            <div
              className={`alert ${
                fbaResult.marginPct >= 20 ? 'alert-ok' : fbaResult.marginPct >= 10 ? 'alert-warn' : 'alert-err'
              }`}
            >
              {fbaResult.marginPct >= 20 && (
                <>
                  <strong>健全な利益水準（利益率 {fbaResult.marginPct.toFixed(1)}%）：</strong>
                  広告投資余力と在庫回転のバランスが良好です。
                </>
              )}
              {fbaResult.marginPct >= 10 && fbaResult.marginPct < 20 && (
                <>
                  <strong>注意水準（利益率 {fbaResult.marginPct.toFixed(1)}%）：</strong>
                  FBAサイズ区分の最適化またはTACoS削減で20%以上を目指すと安全です。
                </>
              )}
              {fbaResult.marginPct < 10 && (
                <>
                  <strong>赤字・薄利リスク（利益率 {fbaResult.marginPct.toFixed(1)}%）：</strong>
                  販売価格の見直し、仕入原価交渉、または広告費（TACoS）の抑制が必要です。
                </>
              )}
            </div>

            <div className="kpi-grid">
              <div className="kpi kpi-highlight">
                <span className="kpi-label">1個あたり純利益</span>
                <div className="kpi-value">{jpy.format(fbaResult.profitPerUnitJpy)}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">純利益率</span>
                <div className="kpi-value">{fbaResult.marginPct.toFixed(1)}%</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">ROI（対仕入投資）</span>
                <div className="kpi-value">{fbaResult.roiPct.toFixed(1)}%</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">月間純利益</span>
                <div className="kpi-value">{jpy.format(fbaResult.monthlyNetProfitJpy)}</div>
              </div>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table>
                <caption>FBA 1個あたり ＆ 月間収支内訳（{monthlyUnits}個 / 月）</caption>
                <thead>
                  <tr>
                    <th scope="col">項目</th>
                    <th scope="col" className="num">1個あたり</th>
                    <th scope="col" className="num">月間合計</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">販売売上（税込）</th>
                    <td className="num">{jpy.format(sellingPriceJpy)}</td>
                    <td className="num">{jpy.format(fbaResult.monthlyRevenueJpy)}</td>
                  </tr>
                  <tr>
                    <th scope="row">− 仕入原価＋納品送料</th>
                    <td className="num">−{jpy.format(cogsJpy + inboundShippingJpy)}</td>
                    <td className="num">−{jpy.format((cogsJpy + inboundShippingJpy) * monthlyUnits)}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Amazon 販売手数料（{referralFeePct}%）</th>
                    <td className="num">−{jpy.format(fbaResult.referralFeeJpy)}</td>
                    <td className="num">−{jpy.format(fbaResult.referralFeeJpy * monthlyUnits)}</td>
                  </tr>
                  <tr>
                    <th scope="row">− FBA 配送代行手数料</th>
                    <td className="num">−{jpy.format(fbaResult.fbaFeeJpy)}</td>
                    <td className="num">−{jpy.format(fbaResult.fbaFeeJpy * monthlyUnits)}</td>
                  </tr>
                  <tr>
                    <th scope="row">− Amazon 広告費（TACoS {adTacosPct}%）</th>
                    <td className="num">−{jpy.format(fbaResult.adCostPerUnitJpy)}</td>
                    <td className="num">−{jpy.format(fbaResult.adCostPerUnitJpy * monthlyUnits)}</td>
                  </tr>
                  <tr className={fbaResult.profitPerUnitJpy > 0 ? 'row-best' : ''}>
                    <th scope="row">手残り純利益（在庫保管料除く）</th>
                    <td className="num">{jpy.format(fbaResult.profitPerUnitJpy)}</td>
                    <td className="num">{jpy.format(fbaResult.monthlyNetProfitJpy)}</td>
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
