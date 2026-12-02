export type Locale = 'de' | 'fr' | 'ja';

export interface PartnerCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
}

/**
 * Affiliate & Cross-Product Monetization Config
 * Zero dead links today: links directly to our live EuroInvoiceCheck, Apify Pay-Per-Event APIs,
 * and Atlassian Marketplace Jira app — ready to drop in Impact / CJ / A8.net / ValueCommerce links
 * (payout via WorldFirst) as soon as affiliate approvals arrive.
 */
export const PARTNER_CARDS: Record<Locale, PartnerCard[]> = {
  de: [
    {
      id: 'de-einvoice',
      badge: 'Pflicht ab 01.01.2027',
      title: 'XRechnung & ZUGFeRD kostenlos prüfen',
      description:
        'Ab 2027 gelten strenge E-Rechnungspflichten für B2B-Umsätze. Prüfen & erstellen Sie EN-16931-konforme Rechnungen 100 % lokal im Browser.',
      cta: 'EuroInvoiceCheck öffnen →',
      url: 'https://y26s4824k264.github.io/euro-invoice-check/?lang=de',
    },
    {
      id: 'de-api',
      badge: 'API & n8n Automation',
      title: 'E-Rechnung Batch-API (Apify Store)',
      description:
        'Für Steuerberater & Buchhaltungs-Workflows: ZUGFeRD PDF/A-3 auslesen und XRechnung-XML automatisiert validieren ab $5 / 1.000 Belege.',
      cta: 'Apify API ansehen →',
      url: 'https://apify.com/eurocompliance_dev/eu-einvoice-validator-generator',
    },
    {
      id: 'de-jira',
      badge: 'Jira Cloud · Zero Egress',
      title: 'Excel X-Ray & Formula Auditor für Jira',
      description:
        'Prüft Excel-Kalkulationen direkt in Jira-Tickets auf #DIV/0!, Zirkelbezüge, versteckte Blätter und IBANs — ohne Datenexport.',
      cta: 'Mehr erfahren →',
      url: 'https://y26s4824k264.github.io/excel-xray-jira/',
    },
  ],
  fr: [
    {
      id: 'fr-facturx',
      badge: 'Réforme 2026–2027',
      title: 'Vérificateur Factur-X (EN 16931) gratuit',
      description:
        'Anticipez la facturation électronique obligatoire : validez et générez vos factures Factur-X / CII 100 % localement sans envoyer vos fichiers.',
      cta: 'Ouvrir EuroInvoiceCheck →',
      url: 'https://y26s4824k264.github.io/euro-invoice-check/?lang=fr',
    },
    {
      id: 'fr-sirene',
      badge: 'Données B2B · Apify API',
      title: 'API Entreprises France (SIRENE) & Appels d’offres UE',
      description:
        'Prospectez en B2B ou enrichissez votre CRM avec les données officielles SIRENE et les marchés publics européens TED ($4 / 1 000 fiches).',
      cta: 'Voir l’API sur Apify →',
      url: 'https://apify.com/eurocompliance_dev/eu-tenders-fr-companies',
    },
    {
      id: 'fr-jira',
      badge: 'Jira Cloud · Runs on Atlassian',
      title: 'Excel X-Ray & Formula Auditor pour Jira',
      description:
        'Auditez automatiquement vos budgets Excel (.xlsx/.xlsm) joints aux tickets Jira : erreurs de formules, onglets masqués et IBAN.',
      cta: 'Découvrir l’application →',
      url: 'https://y26s4824k264.github.io/excel-xray-jira/',
    },
  ],
  ja: [
    {
      id: 'ja-jira',
      badge: 'Jira Cloud・データ外部送信ゼロ',
      title: 'Excel X-Ray & Formula Auditor（Jira 向け）',
      description:
        '経理・監査チケットに添付された Excel の数式エラー・循環参照・非表示シート・手入力上書きを Jira 内で即座に自動検査。',
      cta: '詳細を見る →',
      url: 'https://y26s4824k264.github.io/excel-xray-jira/',
    },
    {
      id: 'ja-eu-invoice',
      badge: '欧州取引・越境EC向け',
      title: '欧州電子インボイス（XRechnung / Factur-X）検証ツール',
      description:
        'ドイツ・フランス・ポーランドのB2B取引先へ発行する欧州規格 EN 16931 インボイス XML をブラウザ完結で検証・作成。',
      cta: 'EuroInvoiceCheck を開く →',
      url: 'https://y26s4824k264.github.io/euro-invoice-check/?lang=en',
    },
    {
      id: 'ja-apify',
      badge: 'API・自動化（MCP対応）',
      title: 'EU電子インボイス自動検証・生成 API（Apify）',
      description:
        'n8n・Make・AIエージェントから直接呼び出せる従量課金 API。越境請求書のチェック・PDF/A-3抽出を完全自動化。',
      cta: 'Apify Store で見る →',
      url: 'https://apify.com/eurocompliance_dev/eu-einvoice-validator-generator',
    },
  ],
};
