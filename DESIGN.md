# DESIGN.md — "Narıncı maket"

> Dizayn istiqaməti 2026-12-12-də dəyişdi. Mənbə: Rza-nın öz maketləri — `design/Ana-narinci.dc.html` (Ana səhifə, "Kiçik əllər, böyük ideyalar!") və `design/Masterklasslar-narinci.dc.html`. Əvvəlki "Plastilin şəhəri" sistemi tarixçədədir (git), yeni səhifələr ona görə qurulmur. Qalan səhifələr (Təqvim, Kassa, Oyun parkı və s.) hələ köhnə komponentlərlə işləyir, amma köhnə token adları yeni rənglərə yönləndirildiyi üçün eyni palitranı alır.

## 0. Design read

Valideyn üçün təmiz, isti, "studiya" görünüşü: krem fon, bir güclü narıncı vurğu, ağ kartlar, yumru künclər, real fotolar (hələlik maketdən kəsilmiş nümunə şəkillər). Uşaq oyuncağı üslubu yox (Rza "Plastilin şəhəri"ni çox uşaqsayağı hesab edib). Qərar verdirən məlumat (tarix, qiymət, yaş, boş yer) hər kartda dərhal görünür.

**Maket şəkilləri (2026-12-12):** ikonlar, loqolar, ağac və kol şəffaf fonlu (RGBA WebP) faylardır; arxalarında kvadrat fon qalmamalıdır, `mix-blend-mode` ilə gizlətmə yoxdur. Foto faylların kənarındakı maket qalıqları (ağ yumru künclər, hero-dakı krem fon və mavi cızma) faylın özündən kəsilib. Yeni şəkil əlavə edəndə də fon faylda təmizlənir, CSS ilə örtülmür.

## 1. Rəng tokenləri (`src/public/css/tokens.css`)

| Token | Dəyər | İstifadə |
|---|---|---|
| `--brand` | #FF6E20 | Əsas düymə, aktiv menyu, vurğu, tarix bloku |
| `--brand-hover` | #E85A0C | Düymə hover |
| `--brand-deep` | #C2410C | Açıq fonda narıncı **mətn** (qiymət, link, kicker) |
| `--brand-soft` | #FF8A47 | Hero "blob", banner dairəsi, tünd fonda düymə |
| `--yellow` | #FED069 | Hero günəş dairəsi (opacity .55) |
| `--ink` / `--ink-2..4` | #1F1E2E / #3A3948 / #5A596A / #6A6878 | Mətn, tünd bölmə (addımlar), ikinci dərəcəli mətn |
| `--page` / `--peach` | #FEFCFB / #FDF5EE | Səhifə fonu / hero, başlıq zolağı |
| `--line`, `--line-2`, `--line-3` | #F0DCC6, #F1E6DA, #F3E6D8 | Haşiyələr |
| `--tile-orange/yellow/blue/green` | #FFE3CF / #FFF1C9 / #E3F0FF / #E6F3D6 | İstiqamət kafelləri (bento) |
| `--ticket`, `--ticket-line` | #FEEDD7, #F2C38F | Modal "bilet" bloku, kəsik xətt |
| `--seat-ok/low/full` (+ `-bg`) | #2F6B24/#E8F4E2, #B33A0B/#FFE7D6, #5A596A/#F3EFEA | Boş yer nişanı |
| `--leaf` | #C8DE83 | Footer (dalğalı üst kənar) |
| `--focus` | #FFB23F | Fokus halqası |

**Kontrast qərarı (2026-12-12):** maketdə narıncı #FF6E20 üzərində ağ mətn 2,8:1 idi və WCAG AA-dan keçmirdi. Narıncı fon olduğu kimi saxlanıldı, onun üstündəki mətn isə tünd mürəkkəb oldu (`--on-brand` #1F1E2E, 5,9:1). Hero-dakı iri narıncı söz `--brand-text` #E8590C-dir (iri mətn üçün 3,5:1). Narıncı adi **mətn** həmişə `--brand-deep`-dir (5,2:1).

## 2. Şriftlər

Maketdə **Montserrat** işlədilir. Montserrat paketi (`@fontsource/montserrat`) hələ quraşdırılmayıb (sahibin razılığı lazımdır), ona görə başlıq və mətn hələlik artıq self-host olunan, AZ hərfləri yoxlanılmış **Nunito**-dadır (`--font-display` = `--font-body` = Nunito, 500/700/800). Montserrat əlavə olunanda: Fontsource-dan latin + latin-ext, ə ı ğ ş ç ö ü İ qlifləri `fonttools` ilə yoxlanılmalı (bax `docs/ASSETS.md`), sonra yalnız `tokens.css`-də iki dəyişən dəyişir.

Ölçülər: hero h1 `clamp(42px, 5vw, 64px)` 800 -0.03em; bölmə h2 `clamp(26px, 3vw, 36px)`; mətn 16–18px; etiketlər 12–14px.

## 3. Forma dili

- Düymələr: həb (pill, `--radius-pill`), hündürlük 54px (nav-da 44px), narıncı kölgə `0 8px 20px rgba(255,110,32,.28)`, basanda `scale(.98)`.
- Kartlar: 18–28px radius, ağ və ya pastel fon, kölgə `0 10–16px 30–40px rgba(120,70,20,.10–.18)`.
- Hero şəkli: üzvi (organic) radius + 8px ağ çərçivə, arxada `--brand-soft` "blob" (-6° fırlanmış).
- Hər nümunə fotonun üstündə görünən **"Nümunə foto"** etiketi (`.photo-tag`) — real fotolar gələnə qədər (CLAUDE.md SAMPLE qaydası).

## 4. Spacing, konteyner

Konteyner `--container-max` 1180px, yan boşluq 24px (telefonda 18px). Bölmələr arası 72px (telefonda 56px). Grid aralıqları 18–28px.

## 5. Komponentlər

- **Başlıq:** loqo şəkli, 6 menyu linki (aktiv = narıncı həb, `aria-current`), dil menyusu (`<details>`, qlobus + "AZ"), "Qeydiyyat" düyməsi → `/masterclasses`, telefonda hamburger → menyu paneli (+ digər səhifələr). Ana səhifədə başlıq hero-nun üstündə şəffafdır.
- **Footer:** yaşıl (`--leaf`) dalğalı zolaq, ağac/kol şəkilləri, sürətli keçidlər (2 sütun), əlaqə, Instagram, WhatsApp düyməsi, hüquqi zolaq + SAMPLE qeydi.
- **Ana səhifə:** hero (rozet, başlıq, 2 düymə, "Növbəti seans" bileti DB-dən) → fakt zolağı → "Bu ay nə düzəldirik" karuseli (DB seansları; seans yoxdursa masterklasslar "Tarix tezliklə" ilə) → 4 istiqamət bento → tünd "Qeydiyyat bir dəqiqə çəkir" 3 addım → kollaj + "Niyə valideynlər bizi seçir" (`#haqqimizda`, menyudakı "Haqqımızda" bura gəlir) → narıncı ad günü banneri.
- **Masterklasslar:** başlıq zolağı (breadcrumb, h1), həb axtarış zolağı (Yaş, Tarix seçimləri + narıncı axtarış düyməsi), istiqamət tabları (dairəvi şəkil + say), nəticə sayı (`aria-live`) + Kartlar/Təqvim keçidi, kartlar (şəkil, yer nişanı, ad, yaş, gün/tarix/saat, qiymət / uşaq), təqvim görünüşü (həftələr × həftəiçi/şənbə/bazar), boş nəticə vəziyyəti, 2 kömək kartı, seans modalı (`<dialog>`: foto, çiplər, bilet bloku, yer nöqtələri, "Cəmi" + "Yer tut" → Kassa; dolu seansda WhatsApp gözləmə).
- Filtrlər server tərəfdə də işləyir (`?yas=4-6&tarix=weekend&ev=gil`), JS yalnız yenidən yükləməni aradan qaldırır.

## 6. Hərəkət qaydaları (BRIEF §6 ilə uzlaşdırma — mühüm qərar)

Maketlərdə bir neçə dekorativ animasiya (`float`, `sway`, `spin`, `swing`, `flag`, `wiggle`, `swingS`, `blink`) **sonsuz dövr** edir — bu, BRIEF §6-nın "hər elementdə sonsuz dövr edən mikroanimasiya" qadağasına toxunur (bax `docs/PAGES.md` Ortaq qeydlər). Qərar:

1. **Ambient dekorativ hərəkət** (bulud/günəş `float`, ağac `sway`, bazar bayraqcıqları `flag`, çadır `wiggle`, qalereya çərçivəsi `swingS`, təlimçi maskotu `wave`) — görünən sahəyə girəndə başlayır, **3 dövrdən sonra** rahat vəziyyətdə dayanır (CSS `animation-iteration-count:3` + sonuncu kadrda qalma, və ya JS ilə `animationiteration` sayılıb class silinir). Hər bölmədə **ən çoxu 1-2** belə element eyni anda.
2. **Fırlanan/dönən dekorlar** (fırlanan çarx `spin`, yellənən yelləncək `swing` — Oyun parkı səhnəsi) eyni qaydaya tabedir: 3 dövr, sonra dayanır. İstisna: istifadəçi "Oyun parkı" bölməsindəykən, bu hiss-oyun (play-area) özü fokusda olduğu üçün parkı canlı göstərmək üçün yelləncək/çarx `hover`/`scroll-görünmə`-də yenidən 1 dövr təkrarlana bilər (funksional deyil, estetik qərar — Mərhələ 4-də yoxlanılacaq).
3. **Marşrut/vasitə yolu** (`drive` — avtomobil yol boyu) — artıq məntiqən **bir-dəfəlik** olmalıdır: scroll-la bölmə görünəndə bir dəfə başdan sona sürür, sonra dayanır (`IntersectionObserver` və ya Motion `inView()`). Dövr etmir.
4. **Funksional status göstəricisi** (Təqvimdəki "● CANLI" `blink`) — istisnadır: bu dekorativ deyil, canlı-data statusunu bildirir. **Kiçik nöqtə ilə məhdudlaşdırılıb saxlanılır** (tam elementə yox, yalnız 8-10px nöqtəyə), çünki mənalı status siqnalıdır, "mikroanimasiya zinət" deyil. Alternativ kimi sonda `web-design-guidelines` auditində statik "yenilənir" mətninə keçirilə bilər.
5. **Funksional/hadisə-bağlı hərəkət** (möhür, konfeti, bilet çapı, flip-kart, plastilin yoğurma, balon/şam) dəyişmir — bunlar artıq bir hadisəyə bağlıdır (klik, state dəyişikliyi), BRIEF-ə tam uyğundur.
6. Bütün yuxarıdakılar `prefers-reduced-motion:reduce`-da **ya tam söndürülür (dekorativ), ya animasiyasız dərhal son vəziyyətə keçir (funksional)**.
7. Yalnız `transform` və `opacity` animasiya olunur (performans), rənglərin/kölgələrin dəyişməsi `transition` ilə qısa (≤300ms) saxlanılır.

**Tətbiq (2026-11-24 — "canlı animasiyalar" mərhələsi):** hamısı bir ortaq sistemdədir — `src/public/css/motion.css` + `src/public/js/motion.js` (hər səhifədə yüklənir, kitabxana yoxdur):
- `data-anim` + `m-*` sinfi: element görünəndə (IntersectionObserver) bir dəfə `.is-in` alır → ambient animasiya **3 dövr** edib dayanır (`m-float`, `m-sway`, `m-spin`, `m-swing`, `m-flag`, `m-rise`, `m-flicker` və s.), bir dəfəliklər (`m-print`, `m-pop`, `m-drop`, bus `m-bus-in`) bir dəfə oynayır. `data-replay` olan səhnəyə toxunanda 1 tur yenidən.
- `data-stagger` / `data-reveal`: scroll ilə ardıcıl, yaylı giriş; `data-reveal="flap"` Təqvim lövhəsində split-flap çevrilməsi.
- Basılan bütün düymələrdə plastilin "squish" (`scale`), siçanlı ekranlarda kartlarda 3D əyilmə (`data-tilt`, perspective + rotateX/Y), menyu/panel 3D açılma, yaddaş kartlarında 3D çevrilmə.
- Hadisə animasiyaları: bilet çapı → möhür → konfeti (Kassa təsdiqi), şam üfürmə → tüstü → konfeti (Ad günü), yaddaş oyununda qələbə konfetisi.
- Animasiyalar ayrıca `translate`/`rotate`/`scale` xüsusiyyətləri ilə yazılıb ki, elementlərin mövcud `transform`-ları ilə toqquşmasın.
- `prefers-reduced-motion: reduce`: motion.js heç nə etmir (`.js-motion` sinfi qoyulmur, reveal gizlətməsi yoxdur), bütün keyframe-lər `no-preference` media daxilindədir.

Bu qaydalar Mərhələ 4 tətbiqində `design-motion-principles` (Jhey Tompkins — oynaq — əsas yanaşma) ilə qurulacaq, Mərhələ 6-da Audit rejimi ilə yenidən yoxlanılacaq.

**Narıncı maket, hərəkət qatı (2026-12-12, Rzanın istəyi ilə maketin üstünə əlavələr):** çəki Jakub (cilalı, 200-500ms) + Jhey (oynaq, uşaq/valideyn saytı). Əyrilər tokenlərdədir: `--ease-out`, `--spring` (CSS `linear()`).
- Hero (səhifə açılanda bir dəfə): başlıq sətirləri maskadan qalxır, vurğu sözünün altında sarı xətt çəkilir, foto dairəvi `clip-path` ilə açılır, blob sıçrayışla gəlir və 3 dövr forma dəyişib dayanır, ulduz/stikerlər "pop", "Növbəti seans" bileti sıçrayışla düşür. Siçanlı ekranda stikerlər yüngül paralaksla hərəkət edir.
- Bölmələr: başlığın altında marker xətti soldan çəkilir; kartlar, bento, səbəblər ardıcıl açılır (`data-stagger`); kollaj fotoları polaroid kimi yerinə düşür; addımlarda qırıq xətt soldan çəkilir və nömrələr xətt çatdıqca açılır; ad günü banneri görünəndə bir dəfə konfeti.
- Bento: siçanla 3D əyilmə (4°), işıq ləkəsi kursoru izləyir, şəkil yaxınlaşır, ox 45° dönür. Karuseldə CSS scroll-driven irəliləmə zolağı.
- Düymələr: əsas düymədə hover-da bir dəfə parıltı keçir, ox sağa sıçrayır, basanda `scale(.98)`.
- Başlıq: bütün səhifələrdə yapışqan; sürüşdürəndə yarımşəffaf bulanıq fon + kölgə (IntersectionObserver, scroll dinləyicisi yox).
- Kataloq: filtr dəyişəndə yenicə görünən kartlar ardıcıl "pop-in", say mətni tərpənir, tab altı xətti açılır, modal sıçrayışla açılır, foto yavaşca yaxınlaşmadan çıxır, yer nöqtələri bir-bir dolur.
- Yalnız `transform/opacity/filter/clip-path` dəyişir; sonsuz animasiya yoxdur; `prefers-reduced-motion: reduce`-da hamısı sönür və məzmun tam görünür.

## 7. Qadağalar (BRIEF §6 yoxlama siyahısı — son auditdə `redesign-existing-projects` ilə təkrarlanacaq)

- [ ] Bənövşəyi/çəhrayı qradiyent fon yoxdur (krem + tünd-gecə tək-ton kontrastı)
- [ ] Eyni-ölçülü 3 "feature" kart yan-yana yoxdur (ev kartları fərqli ölçü/forma, trust-badge-lər siyahı şəklində)
- [ ] Emoji ikon kimi istifadə olunmayıb (hamısı əl-çəkilmiş CSS-"gil" forma/SVG)
- [ ] Hər yerdə glassmorphism yoxdur (plastilin inset-kölgə effekti, şüşə-effekt deyil)
- [ ] Inter + slate-900 cütlüyü yoxdur (Baloo 2 + Nunito)
- [ ] Stok foto yoxdur — bütün foto yerləri `[FOTO]`/SAMPLE etiketli
- [ ] Uydurma rəy/rəqəm yoxdur
- [ ] Generic mətn yoxdur — konkret ton ("Şənbə 11:00, gil boşqab düzəldirik")
- [ ] Hər bölmədə eyni "sol mətn/sağ şəkil" düzülüşü yoxdur (hər bölmənin öz unikal "səhnə" kompozisiyası var)
- [ ] §6-dakı "sonsuz mikroanimasiya" riski §6 (bu sənəddə) qaydaları ilə məhdudlaşdırılıb

## 8. Əlçatanlıq bazası

- Kontrast ≥ 4.5:1, fokus həmişə görünən (`outline:3px solid var(--orange); outline-offset:2-3px` — maketdə artıq var)
- Toxunma sahələri ≥ 44px
- Dekorativ elementlər `aria-hidden="true"`
- Flip-kartlar, akkordeonlar, menyu overlay — `aria-expanded`/`aria-pressed` (maketlərdə qismən var, Mərhələ 4-də hamısına tətbiq olunacaq)
- Lightbox (Qalereya) klaviatura ilə: Esc=bağla, ←/→=naviqasiya (maketdə yoxdur, əlavə ediləcək)
- Trust-qat (qiymət/tarix/yer/CTA) heç vaxt animasiyanın arxasında gizlənmir

## 9. Responsiv baza

Mobile-first 375px. Maketlər 390px fiksasiya ilə çəkilib — portlanarkən `clamp()`/nisbi vahidlərə keçiriləcək ki, 375px-də də sıxılma olmasın. 960px-dən sonrakı geniş-ekran tənzimləmələri (maketlərdə yoxdur) Mərhələ 4-də dizayn sisteminin öz qaydaları ilə (BRIEF-in əvvəlki fazasından miras: 2-sütun yalnız ≥960px) əlavə olunacaq.
