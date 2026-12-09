export type Locale = 'de' | 'fr' | 'ja';

export interface PartnerCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
  sponsored?: boolean;
}

const SURFSHARK_CJ_URL = 'https://www.kqzyfj.com/click-101948434-15438547';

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
      id: 'de-surfshark',
      badge: 'Partnerlink · Remote-Schutz',
      title: 'Surfshark VPN für Remote-Arbeit & Reisen',
      description:
        'Schützen Sie Online-Banking, Buchhaltung und Kundenverbindungen im Hotel- oder Café-WLAN auf unbegrenzt vielen Geräten. (Anzeige / Affiliate-Link)',
      cta: 'Surfshark ansehen →',
      url: SURFSHARK_CJ_URL,
      sponsored: true,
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
      id: 'fr-surfshark',
      badge: 'Lien partenaire · Sécurité',
      title: 'Surfshark VPN pour freelances & déplacements',
      description:
        'Sécurisez vos accès URSSAF, banque pro et comptes clients sur les Wi-Fi publics, sur un nombre illimité d’appareils. (Lien affilié)',
      cta: 'Découvrir Surfshark →',
      url: SURFSHARK_CJ_URL,
      sponsored: true,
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
      id: 'ja-surfshark',
      badge: 'PR・提携パートナー',
      title: 'Surfshark VPN（リモートワーク・海外出張向け）',
      description:
        'カフェやホテルの公衆Wi-Fiでのネットバンキング・経理・越境EC管理画面へのアクセスを保護。台数無制限で利用可能。（広告・アフィリエイトリンク）',
      cta: 'Surfshark を見る →',
      url: SURFSHARK_CJ_URL,
      sponsored: true,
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
