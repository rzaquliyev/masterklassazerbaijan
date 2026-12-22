/* ÇATDIRILMA XƏRİTƏSİ: QAYDALAR. Ekranla əlaqəsi yoxdur, ona görə ayrıca yoxlanıla bilir.
   Xana nömrə ilə saxlanır: sıra * n + sütun. */
(function (root) {
  const SEVIYYE = [
    { n: 4, qar: 3, konfet: 0, mavi: false, yeni: 'Kiçik xəritə, isinmə səviyyəsi.' },
    { n: 5, qar: 4, konfet: 1, mavi: false, yeni: 'Yeni: konfet. Yol konfetdən keçsə, bonus ulduz verir.' },
    { n: 5, qar: 4, konfet: 0, mavi: true, yeni: 'Yeni: mavi hədiyyə. Əvvəl onu götür, sonra yolkaya apar.' },
    { n: 6, qar: 5, konfet: 1, mavi: true, yeni: 'Böyük xəritə: həm konfet, həm mavi hədiyyə.' },
    { n: 6, qar: 6, konfet: 2, mavi: true, yeni: 'Ustad səviyyəsi: iki konfet və mavi hədiyyə.' },
  ];
  const seviyye = (i) => SEVIYYE[Math.min(i, SEVIYYE.length - 1)];
  const uzaq = (n, a, b) => Math.abs((a / n | 0) - (b / n | 0)) + Math.abs(a % n - b % n);
  const yan = (n, a) => { const r = a / n | 0, c = a % n, o = []; if (r) o.push(a - n); if (r < n - 1) o.push(a + n); if (c) o.push(a - 1); if (c < n - 1) o.push(a + 1); return o; };

  function sade(n, a, b, bagli) {
    const evvel = new Map([[a, -1]]), nov = [a];
    for (const x of nov) {
      if (x === b) { const yol = []; for (let k = b; k !== -1; k = evvel.get(k)) yol.unshift(k); return yol; }
      for (const y of yan(n, x)) if (!bagli.has(y) && !evvel.has(y)) { evvel.set(y, x); nov.push(y); }
    }
    return null;
  }

  /* Mavi hədiyyədən keçən ən qısa yol. Xana təkrarlanmamalıdır, ona görə hədiyyədən həm başlanğıca,
     həm yolkaya bir-birinə toxunmayan iki yol axtarılır (minimum qiymətli axın, 2 vahid). Cavab həmişə dəqiqdir. */
  function maviden(n, a, m, b, bagli) {
    const T = 2 * n * n, E = [], G = Array.from({ length: T + 1 }, () => []);
    const elave = (u, v, q) => { G[u].push(E.length); E.push({ v, c: 1, q }); G[v].push(E.length); E.push({ v: u, c: 0, q: -q }); };
    for (let x = 0; x < n * n; x++) {
      if (bagli.has(x)) continue;
      if (x !== m) elave(2 * x, 2 * x + 1, 0);
      if (x === a || x === b) elave(2 * x + 1, T, 0); else for (const y of yan(n, x)) if (!bagli.has(y) && y !== m) elave(2 * x + 1, 2 * y, 1);
    }
    for (let k = 0; k < 2; k++) {
      const d = Array(T + 1).fill(Infinity), via = Array(T + 1).fill(-1); d[2 * m + 1] = 0;
      for (let deyis = true; deyis;) { deyis = false; for (let u = 0; u <= T; u++) if (d[u] < Infinity) for (const i of G[u]) { const e = E[i]; if (e.c && d[u] + e.q < d[e.v]) { d[e.v] = d[u] + e.q; via[e.v] = i; deyis = true; } } }
      if (d[T] === Infinity) return null;
      for (let v = T; v !== 2 * m + 1;) { const i = via[v]; E[i].c--; E[i ^ 1].c++; v = E[i ^ 1].v; }
    }
    const izle = (ilk) => { const yol = [m]; let x = ilk; for (;;) { yol.push(x); if (x === a || x === b) return yol; x = G[2 * x + 1].map((i) => [i, E[i]]).find(([i, e]) => !(i & 1) && !e.c && e.v < T)[1].v >> 1; } };
    const iki = G[2 * m + 1].filter((i) => !(i & 1) && !E[i].c).map((i) => izle(E[i].v >> 1));
    const eve = iki.find((y) => y.at(-1) === a), yolkaya = iki.find((y) => y.at(-1) === b);
    return [...eve.reverse(), ...yolkaya.slice(1)];
  }

  /* Bir xəritə: ev (anbar), yolka, mavi, konfet, qar */
  class Xerite {
    constructor(i, rnd = Math.random) {
      const s = this.s = seviyye(i), n = this.n = s.n, sec = (a) => a[rnd() * a.length | 0], hamisi = [...Array(n * n).keys()];
      this.qar = new Set();
      this.ev = sec([0, n - 1, n * n - n, n * n - 1]);
      this.yolka = sec(hamisi.filter((x) => uzaq(n, x, this.ev) >= n));
      this.mavi = s.mavi ? sec(hamisi.filter((x) => uzaq(n, x, this.ev) >= 2 && uzaq(n, x, this.yolka) >= 2)) : -1;
      this.konfet = [];
      for (let k = 0; k < s.konfet; k++) this.konfet.push(sec(hamisi.filter((x) => !this.dolu(x))));
      this.rnd = rnd;
    }
    dolu(x) { return x === this.ev || x === this.yolka || x === this.mavi || this.konfet.includes(x); }
    /* Verilən yoldan sonra qalan ən qısa yol (xanalar təkrarlanmadan) və ya null */
    qalan(yol = [this.ev]) {
      const son = yol.at(-1), bagli = new Set([...this.qar, ...yol.slice(0, -1)]);
      return this.mavi >= 0 && !yol.includes(this.mavi) ? maviden(this.n, son, this.mavi, this.yolka, bagli) : sade(this.n, son, this.yolka, bagli);
    }
    enQisa() { const y = this.qalan(); return y ? y.length - 1 : null; }
    /* Tək oyunçu üçün: qar ən qısa yolu uzadan yerlərə düşür, amma yol həmişə qalır */
    qarYagsin() {
      this.qar.clear();
      for (let k = 0; k < this.s.qar; k++) {
        const yol = this.qalan(), yer = yol.filter((x) => !this.dolu(x)).sort(() => this.rnd() - .5);
        const bos = [...Array(this.n * this.n).keys()].filter((x) => !this.dolu(x) && !this.qar.has(x)).sort(() => this.rnd() - .5);
        for (const x of [...yer, ...bos]) { if (this.qar.has(x)) continue; this.qar.add(x); if (this.qalan()) break; this.qar.delete(x); }
      }
    }
    /* Uşaq növbəti xanaya keçə bilərmi? 'ok', 'geri' və ya səbəb */
    addim(yol, x) {
      const son = yol.at(-1);
      if (x === son) return 'eyni';
      if (x === yol.at(-2)) return 'geri';
      if (son === this.yolka) return 'bitib';
      if (uzaq(this.n, son, x) !== 1) return 'uzaq';
      if (this.qar.has(x)) return 'qar';
      if (yol.includes(x)) return 'tekrar';
      if (x === this.yolka && this.mavi >= 0 && !yol.includes(this.mavi)) return 'mavi';
      return 'ok';
    }
    ulduz(yol) { const f = yol.length - 1 - this.enQisa(); return { esas: f <= 0 ? 3 : f <= 2 ? 2 : 1, bonus: this.konfet.filter((k) => yol.includes(k)).length }; }
  }
  const api = { Xerite, SEVIYYE, seviyye, yan, uzaq };
  if (typeof module !== 'undefined') module.exports = api; else root.XQ = api;
})(globalThis);
