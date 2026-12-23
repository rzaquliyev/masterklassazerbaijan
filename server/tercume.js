/* TƏRCÜMƏ: paneldə yazılan mətnlərin rusca və ingiliscəsi. Bazada "tercume" adı ilə saxlanır: { "Bento tort": { ru: "…", en: "…" } }.
   Tərcüməsi olmayan mətn Azərbaycan dilində qalır. Demo səhifəsi də bu faylı işlədir. */
export const DILLER = ['az', 'ru', 'en'];
const EVLER = { metbex: 'Mətbəx', gil: 'Gil', resm: 'Rəsm', elm: 'Elm' };
/* Saytda görünən, sahibin yazdığı bütün mətnlər, bölmə-bölmə */
export function metnler(p, tedbirler = [], qovluqlar = []) {
  const L = [['Tədbirlər', tedbirler.flatMap((t) => [t.ad, t.metn])], ['Təkliflər', [...(p.teklifler?.siyahi || []).flatMap((t) => [t.ad, t.elave, t.metn]), ...(p.teklifler?.daxil || [])]], ['Suallar', (p.suallar || []).filter((s) => s[1]).flat()],
    ['Bonus', [p.bonus?.kart.hediyye, ...(p.bonus?.digerleri || []).flatMap((b) => [b.ad, b.izah])]], ['Yarışma', [p.yarisma?.movzu, p.yarisma?.mukafat]], ['Rəylər', (p.reyler || []).filter((r) => r.gorun).map((r) => r.rey)], ['Qalereya', qovluqlar.map((q) => q.ad)], ['Digər', [p.elaqe?.is_saati, p.huquqi?.unvan, p.huquqi?.xaric, p.tebrik?.metn]]], G = new Set();
  return L.map(([ad, m]) => [ad, m.filter((s) => s && /\p{L}/u.test(s) && !G.has(s) && G.add(s))]).filter((x) => x[1].length);
}
export const cevir = (M, dil) => (s) => (dil !== 'az' && M?.[s]?.[dil]) || s;
/* Saytın məlumatı seçilən dildə. Təklifin əsl adı "az" sahəsində qalır: sorğu bazaya həmişə Azərbaycan dilində düşür */
export function saytTercume(d, M, dil) {
  if (dil === 'az') return d; const c = cevir(M, dil), sekil = (o) => JSON.parse(JSON.stringify(o).replace(/"(img|media)\//g, '"../$1/')), t = (o, ...k) => ({ ...o, ...Object.fromEntries(k.map((x) => [x, c(o[x])])) });
  return { ...d, IS_SAATI: c(d.IS_SAATI), EVLER: Object.fromEntries(Object.entries(EVLER).map(([k, v]) => [k, c(v)])), TEDBIRLER: sekil(d.TEDBIRLER.map((x) => t(x, 'ad', 'metn'))), REYLER: d.REYLER.map((x) => t(x, 'rey')), SUALLAR: d.SUALLAR.map((s) => s.map(c)), YARISMA: t(d.YARISMA, 'movzu', 'mukafat'),
    BONUS: { ...d.BONUS, kart: t(d.BONUS.kart, 'hediyye', 'izah'), digerleri: d.BONUS.digerleri.map((x) => t(x, 'ad', 'izah')) }, TEKLIFLER: { daxil: d.TEKLIFLER.daxil.map(c), siyahi: sekil(d.TEKLIFLER.siyahi.map((x) => ({ ...t(x, 'ad', 'elave', 'metn'), az: x.ad }))) } };
}
export const qalereyaTercume = (Q, M, dil) => (dil === 'az' ? Q : JSON.parse(JSON.stringify(Q.map((q) => ({ ...q, ad: cevir(M, dil)(q.ad) }))).replace(/"(img|media)\//g, '"../$1/')));
