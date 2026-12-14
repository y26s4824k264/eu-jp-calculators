import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SITE_ORIGIN = 'https://y26s4824k264.github.io/eu-jp-calculators';

const LOCALE_STATIC_SEO = {
  de: {
    lang: 'de',
    title: 'Freelancer Stundensatz- & Abfindungsrechner 2026 (DE) | EuroCompliance Studio',
    description:
      'Kostenloser deutscher Freelancer Stundensatzrechner 2026 (§ 32a EStG, GKV/KSK/PKV, BBG 2026) & Abfindungsrechner mit Fünftelregelung (§ 34 EStG). 100 % lokal im Browser.',
    h1: 'Freelancer Stundensatz- & Abfindungsrechner 2026 (Deutschland)',
    lead: 'Berechnen Sie Stundensatz, Einkommensteuer nach § 32a EStG 2026, GKV/KSK/PKV-Beiträge sowie Abfindung nach der Fünftelregelung (§ 34 EStG) — 100 % lokal im Browser ohne Daten-Upload.',
  },
  fr: {
    lang: 'fr',
    title: 'Simulateur Micro-Entrepreneur URSSAF 2026 vs Portage Salarial (FR) | EuroCompliance Studio',
    description:
      'Calculez votre revenu net 2026 en micro-entreprise (URSSAF BNC 25,6 %, CIPAV 23,2 %, plafond 83 600 €) face au portage salarial. 100 % local dans votre navigateur.',
    h1: 'Simulateur Micro-Entrepreneur URSSAF 2026 vs Portage Salarial (France)',
    lead: 'Comparez votre revenu net 2026 entre micro-entreprise (URSSAF BNC 25,6 %, CIPAV 23,2 %, plafond 83 600 €) et portage salarial — 100 % local dans votre navigateur sans collecte de données.',
  },
  ja: {
    lang: 'ja',
    title: 'インボイス 2割特例終了→新3割特例・簡易課税 ＆ Amazon FBA 計算ツール (2026–2027) | EuroCompliance Studio',
    description:
      '2026年分2割特例終了後の新・3割特例（2027〜28年個人限定）、簡易課税、免税仕入7割控除を比較計算。Amazon FBA 日本の手数料・ROIシミュレーターも搭載。',
    h1: 'インボイス 2割特例終了→新3割特例・簡易課税 ＆ Amazon FBA 利益計算ツール (2026–2027)',
    lead: '2026年分2割特例終了後の新・3割特例（2027〜28年個人限定）、簡易課税、免税仕入7割控除の消費税比較と、Amazon FBA日本の手数料・ROI試算を100%ブラウザ完結で計算できます。',
  },
} as const;

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function localizedStaticPagesPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'localized-static-pages',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const baseHtml = fs.readFileSync(indexPath, 'utf8');

      for (const [locale, meta] of Object.entries(LOCALE_STATIC_SEO)) {
        const canonicalUrl = `${SITE_ORIGIN}/${locale}/`;
        let html = baseHtml;
        html = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${meta.lang}"`);
        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(meta.title)}</title>`);
        html = html.replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/>/i,
          `<meta name="description" content="${escapeAttr(meta.description)}" />`,
        );
        html = html.replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
          `<link rel="canonical" href="${canonicalUrl}" />`,
        );
        html = html.replace(
          /<div id="root">[\s\S]*?<\/div>/i,
          `<div id="root"><main style="max-width:860px;margin:2rem auto;padding:0 1.25rem;font-family:system-ui,sans-serif"><h1>${escapeAttr(meta.h1)}</h1><p>${escapeAttr(meta.lead)}</p><nav><a href="${SITE_ORIGIN}/de/">DE · Deutsch</a> · <a href="${SITE_ORIGIN}/fr/">FR · Français</a> · <a href="${SITE_ORIGIN}/ja/">JA · 日本語</a></nav></main></div>`,
        );

        const targetDir = path.join(outDir, locale);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/eu-jp-calculators/',
  plugins: [react(), localizedStaticPagesPlugin()],
});
