/* AXTARIŞ: Google üçün ünvanlar, sitemap, robots.txt, işarələr və hər təklifin öz səhifəsi */
import { DILLER } from './tercume.js';

const HERF = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ğ: 'g', ş: 's', ç: 'c' };
/* "Şlyapa rəngləmə" → "slyapa-rengleme" */
export const slug = (s) => String(s).toLocaleLowerCase('az').replace(/[əıöüğşç]/g, (h) => HERF[h]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'teklif';
/* Hər təklifə ünvan verir. Eyni ünvan alınsa, sonuna nömrə düşür */
export const unvanlar = (L) => { const G = new Set(); return L.map((t) => { const s = slug(t.ad); let y = s; for (let n = 2; G.has(y); n++) y = `${s}-${n}`; G.add(y); return { ...t, yol: y }; }); };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const on = (d) => (d === 'az' ? '/' : `/${d}/`), ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

/* Hər səhifənin bir ünvanı var: /ad-gunu. Keçidlərdəki ".html" burada götürülür */
export const temiz = (h) => h.replace(/href="([^":?#]*?)([a-z0-9-]+)\.html([?#][^"]*)?"/g, (m, q, f, s = '') => `href="${f === 'index' ? (q || './') : q + f}${s}"`);

const MT = {
  az: { basliq: (a) => `${a}: uşaqlar üçün master-klass, Bakı`, son: 'Ad günü, məktəb və bağça üçün. Bakı, Metropark.', wa: (a) => `Salam! "${a}" master-klassının qiymətini öyrənmək istəyirəm.`, tk: 'Master-klasslar', ana: 'Əsas səhifə', kuce: 'Təbriz küçəsi, Metropark ƏTM, 7-ci mərtəbə', seher: 'Bakı' },
  ru: { basliq: (a) => `${a}: мастер-класс для детей в Баку`, son: 'Для дня рождения, школы и детского сада. Баку, Metropark.', wa: (a) => `Здравствуйте! Хочу узнать цену мастер-класса «${a}».`, tk: 'Мастер-классы', ana: 'Главная', kuce: 'ул. Табриз, ТЦ Metropark, 7-й этаж', seher: 'Баку' },
  en: { basliq: (a) => `${a}: kids’ workshop in Baku`, son: 'For birthdays, schools and kindergartens. Metropark, Baku.', wa: (a) => `Hello! I’d like to know the price of the “${a}” workshop.`, tk: 'Workshops', ana: 'Home', kuce: 'Tabriz Street, Metropark Mall, 7th floor', seher: 'Baku' },
};

/* Məxfilik və oyunların öz səhifələri də açıqdır, sadəcə sitemap-a yazılmır: axtarışdan tək gələn adama faydası azdır */
const XERITE = ['', 'master-klasslar', 'ad-gunu', 'oyunlar', 'yarismalar', 'qalereya', 'haqqimizda', 'elaqe'];

export function axtaris({ KOKU, x, sablon }) {
  /* Səhifənin əsas ünvanı və üç dildəki qarşılığı. yol: dilsiz ünvan, məsələn "ad-gunu" */
  const bas = (dil, yol) => `<link rel="canonical" href="${KOKU}${on(dil)}${yol}">\n<meta property="og:url" content="${KOKU}${on(dil)}${yol}">\n${DILLER.map((d) => `<link rel="alternate" hreflang="${d}" href="${KOKU}${on(d)}${yol}">`).join('\n')}\n<link rel="alternate" hreflang="x-default" href="${KOKU}/${yol}">\n`;
  /* Studiya haqqında yalnız saytda yazılan məlumat. Rəy və ulduz bura yazılmır: öz saytındakı rəyi Google qəbul etmir */
  const studiya = (dil, tel) => ({ '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${KOKU}/#studiya`, name: 'Masterklass Azerbaijan', url: `${KOKU}${on(dil)}`, image: `${KOKU}/img/paylas.jpg`, logo: `${KOKU}/img/loqo.webp`, telephone: `+${tel}`, address: { '@type': 'PostalAddress', streetAddress: MT[dil].kuce, addressLocality: MT[dil].seher, addressCountry: 'AZ' }, sameAs: ['https://www.instagram.com/masterklassazerbaijan/'] });
  const hazirla = (h, dil, yol, elave = '') => temiz(h).replace(/<link rel="alternate" hreflang="[^>]*>\n?/g, '').replace('</head>', () => `${bas(dil, yol)}${elave}</head>`);
  return {
    /* Dəyişməyən səhifələr server açılanda bir dəfə hazırlanır */
    sehife: (h, dil, yol) => (yol === '404' ? temiz(h) : hazirla(h, dil, yol)),
    /* Ana səhifə və Əlaqə: studiyanın ünvanı və telefonu */
    isare: (h, dil, yol, tel) => h.replace('</head>', () => `${ld(studiya(dil, tel))}\n${yol ? '' : `${ld({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Masterklass Azerbaijan', url: `${KOKU}/` })}\n`}</head>`),
    /* Təklifin səhifəsi. Tapılmasa, null */
    async teklif(dil, yol) {
      const d = await x.sayt(dil), L = d.TEKLIFLER.siyahi, i = L.findIndex((t) => t.yol === yol); if (i < 0) return null;
      const t = L[i], m = MT[dil], sek = (s) => '/' + s.replace(/^(\.\.\/)+/, ''), U = `master-klass/${yol}`, tes = `${t.metn || t.ad} ${m.son}`.trim();
      const basqa = [1, 2, 3, 4].map((n) => L[(i + n) % L.length]).filter((b, n, A) => b !== t && A.indexOf(b) === n);
      const D = {
        BASLIQ: esc(m.basliq(t.ad)), TESVIR: esc(tes), AD: esc(t.ad), METN: esc(t.metn || ''), HEDIYYE: t.elave ? `<span>+ ${esc(t.elave)}</span>` : '', SEKIL: esc(sek(t.sekil)), SEC: `${on(dil)}master-klasslar?sec=${yol}#teklifler`, WA: esc(`https://wa.me/${d.WHATSAPP}?text=${encodeURIComponent(m.wa(t.ad))}`),
        DAXIL: d.TEKLIFLER.daxil.map((s) => `<li>${esc(s)}</li>`).join(''), BASQA: basqa.map((b) => `<a href="${on(dil)}master-klass/${b.yol}"><img src="${esc(sek(b.sekil))}" width="840" height="750" loading="lazy" alt=""><b>${esc(b.ad)}</b></a>`).join(''),
      };
      const iz = ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[m.ana, on(dil)], [m.tk, `${on(dil)}master-klasslar`], [t.ad, `${on(dil)}${U}`]].map(([name, y], n) => ({ '@type': 'ListItem', position: n + 1, name, item: KOKU + y })) });
      return hazirla(sablon[dil], dil, U, iz + '\n').replace(/%%([A-Z]+)%%/g, (_, k) => D[k])
        /* <base> olan səhifədə "#mezmun" ana səhifəyə aparardı; dil düyməsi eyni təklifi açmalıdır */
        .replace(/href="#/g, `href="${on(dil)}${U}#`).replace(/href="(?:\.\.\/)?(ru\/|en\/)?teklif"/g, (_, q) => `href="/${q || ''}${U}"`);
    },
    robots: () => `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${KOKU}/sitemap.xml\n`,
    async sitemap() {
      const Y = [...XERITE, ...(await x.sayt('az')).TEKLIFLER.siyahi.map((t) => `master-klass/${t.yol}`)];
      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${Y.flatMap((y) => DILLER.map((d) => `<url><loc>${KOKU}${on(d)}${y}</loc>${DILLER.map((e) => `<xhtml:link rel="alternate" hreflang="${e}" href="${KOKU}${on(e)}${y}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`;
    },
  };
}
