# DE / FR / JP Native Tax, Freelance & E-Commerce Calculator Hub (2026–2027)

Zero-backend, 100% browser-local native high-CPC calculator suite for **Germany (`?lang=de`)**, **France (`?lang=fr`)**, and **Japan (`?lang=ja`)**, hosted free on GitHub Pages under **EuroCompliance Studio**.

- **Live URL**: https://y26s4824k264.github.io/eu-jp-calculators/
  - Germany: https://y26s4824k264.github.io/eu-jp-calculators/?lang=de
  - France: https://y26s4824k264.github.io/eu-jp-calculators/?lang=fr
  - Japan: https://y26s4824k264.github.io/eu-jp-calculators/?lang=ja

## Included Statutory Calculators (2026–2027)

1. **Germany (`src/engines/germany2026.ts`)**
   - **Freelancer Stundensatz- & Nettorechner 2026**: § 32a EStG 2026 (`Grundfreibetrag 12,348 €`), 2026 BBG GKV/PV (`69,750 €`) & RV (`101,400 €`), GKV / KSK / PKV selector, Soli, church tax, and reverse solver for required hourly/daily rate.
   - **Abfindungsrechner 2026**: § 34 EStG Fünftelregelung severance net payout and exact progression tax savings.
2. **France (`src/engines/france2026.ts`)**
   - **Micro-Entrepreneur (URSSAF 2026) vs Portage Salarial**: 2026 URSSAF rates (`BNC 25.6%`, `CIPAV 23.2%`, `BIC services 21.2%`, `BIC ventes 12.3%`), 2026 CA ceilings (`83,600 €` / `203,100 €`), ACRE, Versement Libératoire vs barème IR 2026, side-by-side Portage Salarial net take-home.
3. **Japan (`src/engines/japan2026.ts`)**
   - **インボイス 2割特例終了→新3割特例・簡易課税・本則（7割控除）比較**: Compares 2026 final-year `2割特例`, new FY2027–2028 sole-proprietor `3割特例` (30%), `簡易課税` (第1〜6種), and `本則課税` with the Oct 2026 `7割控除` (70%) exempt-supplier transition, plus income/resident tax take-home.
   - **Amazon FBA 日本 手数料・利益・ROI シミュレーター**: Referral fee, Japan FBA size tiers, TACoS ad spend, margin, ROI, and monthly net profit.

## Monetization Architecture

- Configured centrally in `src/config/monetization.ts` with zero dead links (currently cross-promoting EuroInvoiceCheck, Apify Pay-Per-Event APIs, and Excel X-Ray for Jira; drop-in ready for Impact, CJ Affiliate, A8.net, and ValueCommerce tracking links with WorldFirst payout).

## Local Development & Verification

```bash
npm install
npm test
npm run build
```
