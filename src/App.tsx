import { useEffect, useState } from 'react';
import { FranceCalc } from './components/FranceCalc';
import { GermanyCalc } from './components/GermanyCalc';
import { JapanCalc } from './components/JapanCalc';
import { PARTNER_CARDS, type Locale } from './config/monetization';

const LOCALE_META: Record<
  Locale,
  {
    title: string;
    description: string;
    skipText: string;
    privacyPill: string;
    printBtn: string;
    partnerHeading: string;
    partnerSub: string;
    disclaimer: string;
  }
> = {
  de: {
    title: 'Freelancer Stundensatz- & Abfindungsrechner 2026 (DE) | EuroCompliance Studio',
    description:
      'Kostenloser deutscher Freelancer Stundensatzrechner 2026 (§ 32a EStG, GKV/KSK/PKV, BBG 2026) & Abfindungsrechner mit Fünftelregelung (§ 34 EStG). 100 % lokal im Browser.',
    skipText: 'Zum Rechner springen',
    privacyPill: '100 % Lokal · Keine Datenübertragung',
    printBtn: 'Drucken / PDF',
    partnerHeading: 'Passende Compliance- & Automatisierungs-Tools (DE / EU)',
    partnerSub: 'Direkt einsetzbare Werkzeuge von EuroCompliance Studio für Freelancer, Steuerberater und Finanzteams:',
    disclaimer:
      'Hinweis: Alle Berechnungen basieren auf den veröffentlichten gesetzlichen Parametern für 2026 (§ 32a / § 34 EStG, BBG 2026) und dienen der unverbindlichen Orientierung. Sie ersetzen keine individuelle Steuer- oder Rechtsberatung.',
  },
  fr: {
    title: 'Simulateur Micro-Entrepreneur URSSAF 2026 vs Portage Salarial (FR) | EuroCompliance Studio',
    description:
      'Calculez votre revenu net 2026 en micro-entreprise (URSSAF BNC 25,6 %, CIPAV 23,2 %, plafond 83 600 €) face au portage salarial. 100 % local dans votre navigateur.',
    skipText: 'Aller au simulateur',
    privacyPill: '100 % Local · Zéro collecte',
    printBtn: 'Imprimer / PDF',
    partnerHeading: 'Outils de conformité & d’automatisation recommandés (FR / UE)',
    partnerSub: 'Solutions opérationnelles EuroCompliance Studio pour indépendants, cabinets et équipes finance :',
    disclaimer:
      'Avertissement : Ce simulateur utilise les taux URSSAF et barèmes fiscaux 2026 publiés à titre indicatif et ne constitue pas un conseil fiscal, social ou comptable personnalisé.',
  },
  ja: {
    title: 'インボイス 2割特例終了→新3割特例・簡易課税 ＆ Amazon FBA 計算ツール (2026–2027) | EuroCompliance Studio',
    description:
      '2026年分2割特例終了後の新・3割特例（2027〜28年個人限定）、簡易課税、免税仕入7割控除を比較計算。Amazon FBA 日本の手数料・ROIシミュレーターも搭載。',
    skipText: 'シミュレーターへスキップ',
    privacyPill: '100%ブラウザ完結・送信ゼロ',
    printBtn: '印刷 / PDF保存',
    partnerHeading: '経理・越境EC・自動化向けツール（EuroCompliance Studio）',
    partnerSub: 'スプレッドシート監査・欧州取引インボイス・API自動化にすぐ使えるツール：',
    disclaimer:
      '免責事項：本シミュレーターは2026〜2027年時点の税制改正情報に基づく概算試算ツールです。最終的な申告・税務判断は管轄税務署または税理士へご確認ください。',
  },
};

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'de';
  const pathMatch = window.location.pathname.match(/\/(de|fr|ja)(?:\/|$)/i);
  if (pathMatch) {
    const seg = pathMatch[1].toLowerCase();
    if (seg === 'de' || seg === 'fr' || seg === 'ja') return seg;
  }
  const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
  if (param === 'de' || param === 'fr' || param === 'ja') return param;
  const navLang = navigator.language.toLowerCase();
  if (navLang.startsWith('fr')) return 'fr';
  if (navLang.startsWith('ja')) return 'ja';
  return 'de';
}

export function App() {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);

  useEffect(() => {
    const meta = LOCALE_META[locale];
    document.documentElement.lang = locale;
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
    const canonEl = document.querySelector('link[rel="canonical"]');
    if (canonEl) {
      const hasLocalizedPath = /\/(de|fr|ja)(?:\/|$)/i.test(window.location.pathname);
      const hasLangParam = new URLSearchParams(window.location.search).has('lang');
      const targetHref =
        hasLocalizedPath || hasLangParam
          ? `https://y26s4824k264.github.io/eu-jp-calculators/${locale}/`
          : 'https://y26s4824k264.github.io/eu-jp-calculators/';
      canonEl.setAttribute('href', targetHref);
    }
  }, [locale]);

  useEffect(() => {
    const onPopState = () => setLocale(readInitialLocale());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const switchLocale = (next: Locale) => {
    setLocale(next);
    const url = new URL(window.location.href);
    if (url.pathname.startsWith('/eu-jp-calculators')) {
      url.pathname = `/eu-jp-calculators/${next}/`;
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', next);
    }
    window.history.replaceState({}, '', url.toString());
  };

  const meta = LOCALE_META[locale];
  const cards = PARTNER_CARDS[locale];

  return (
    <>
      <a className="skip-link" href="#main-calculator">
        {meta.skipText}
      </a>

      <header className="site-header">
        <div className="container header-bar">
          <div className="brand">
            <a href="https://y26s4824k264.github.io/" style={{ color: 'inherit' }}>
              EuroCompliance Studio
            </a>
            <span className="pill">{meta.privacyPill}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <nav className="lang-switch" aria-label="Language / Market">
              <button
                type="button"
                className="lang-btn"
                aria-pressed={locale === 'de'}
                onClick={() => switchLocale('de')}
              >
                DE · Deutsch
              </button>
              <button
                type="button"
                className="lang-btn"
                aria-pressed={locale === 'fr'}
                onClick={() => switchLocale('fr')}
              >
                FR · Français
              </button>
              <button
                type="button"
                className="lang-btn"
                aria-pressed={locale === 'ja'}
                onClick={() => switchLocale('ja')}
              >
                JP · 日本語
              </button>
            </nav>

            <button
              type="button"
              className="action-btn no-print"
              onClick={() => window.print()}
            >
              {meta.printBtn}
            </button>
          </div>
        </div>
      </header>

      <main id="main-calculator" className="container main-wrap">
        {locale === 'de' && <GermanyCalc />}
        {locale === 'fr' && <FranceCalc />}
        {locale === 'ja' && <JapanCalc />}

        <section className="partner-section" aria-labelledby="partner-heading">
          <h2 id="partner-heading">{meta.partnerHeading}</h2>
          <p className="hero-sub" style={{ marginBlockEnd: '1rem' }}>
            {meta.partnerSub}
          </p>
          <div className="partner-grid">
            {cards.map((card) => (
              <article key={card.id} className="partner-card">
                <div>
                  <span className="pill">{card.badge}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <a
                  className="partner-cta"
                  href={card.url}
                  target="_blank"
                  rel={card.sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
                >
                  {card.cta}
                </a>
              </article>
            ))}
          </div>
        </section>

        <footer className="disclaimer">
          <p>{meta.disclaimer}</p>
          <p>
            <a href="https://y26s4824k264.github.io/">EuroCompliance Studio Hub</a> ·{' '}
            <a href="https://y26s4824k264.github.io/euro-invoice-check/">EuroInvoiceCheck</a> ·{' '}
            <a href="https://y26s4824k264.github.io/excel-xray-jira/">Excel X-Ray for Jira</a>
          </p>
        </footer>
      </main>
    </>
  );
}
