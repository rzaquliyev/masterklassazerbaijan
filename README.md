# Masterklass Azerbaijan: sayt, admin paneli, müştəri bazası

## Kompüterdə açmaq
1. [Node.js 22](https://nodejs.org) və ya daha yenisini quraşdırın.
2. Bu qovluqda: `npm install`, sonra `npm start`.
3. Sayt `http://localhost:3000`, panel `http://localhost:3000/panel-sinaq/`. İlk giriş üçün quraşdırma kodu terminalda yazılır.

`DATABASE_URL` yazılmayıbsa, məlumat `baza/` qovluğunda qalır. Bu yalnız sınaq üçündür.

## Serverdə (Railway)
`master` budağına yüklənən kod özü yerləşir. Köhnə sayt `kohne-sayt` budağındadır.

- Dəyişənlər: `DATABASE_URL`, `NODE_ENV=production`, `SAYT` (icazəli domenlər vergüllə, birincisi əsas), `PORT`.
- `PANEL_YOLU`, `GIZLI_ACAR`, `QURASDIRMA_KODU` yazılmayıbsa, server onları ilk dəfə özü yaradıb **volume** diskində saxlayır. Diski silməyin: açar itsə, telefon kodunu yenidən qurmaq lazım olur. Volume yoxdursa, üçünü də dəyişən kimi yazın (`.env.example`).
- İlk hesab: Railway → servis → **Deployments → View logs**. Orada panelin ünvanı və quraşdırma kodu yazılır. Hesab yaranandan sonra yazı bir daha çıxmır, ünvan panelin `Təhlükəsizlik` bölməsində görünür.
- Yoxlama ünvanı: `/saglam`. Yalnız bir nüsxə (replica) işləsin: məhdudiyyətlər yaddaşda sayılır.

Cədvəllər bazada ayrıca `studiya` sxemində yaranır. Eyni bazadakı köhnə cədvəllərə toxunmur, köhnə müştəriləri də özü köçürmür.

## Fayllar
| Yer | Nədir |
|---|---|
| `public/` | Saytın səhifələri |
| `admin/` | Panelin ekranları (yalnız gizli ünvanda açılır) |
| `server/xidmet.js` | Qaydalar: yer sayı, qeydiyyat, müştəri |
| `server/yollar.js` | API və yoxlamalar |
| `server/giris.js`, `server/ikiaddim.js` | Parol, telefon kodu, ehtiyat kodlar |
| `server/qoruma.js` | Şifrələmə, forma bileti, parol yoxlaması |
| `server/sirler.js` | Gizli ünvan və açarların özü yaranması |
| `server/raziliq.js` | Razılıq mətni |
| `server/sxem.js` | Cədvəllər |
| `server/ilkin.json` | Boş bazaya bir dəfə yazılan nümunə məlumat |
| `tests/` | `npm test` |

Tədbir, təklif, bonus, yarışma, rəy, sual, nömrə, şəkil və video paneldən dəyişir.

**Müştəri bazası:** hər nömrə bir müştəridir (`musteri`). Saytdan qeydiyyatla və ya "Qiymət soruş" formasından düşür, WhatsApp, Instagram və zənglə yazanları paneldə `Müştəri əlavə et` ilə özünüz yazırsınız. "Yazmadan WhatsApp-a keç" basanın nömrəsi saxlanmır.

**Sorğular:** `sorgu` cədvəli, paneldə `Sorğular`. Mərhələlər: Yeni, Qiymət verildi, Razılaşdı, Gəldi, Alınmadı. 3 gündən çox cavabsız qalan qiymət `Bu gün` ekranına qayıdır.

**Ad günü təbriki:** uşağın adı, günü və ayı formada istəyə bağlıdır. `Bu gün` ekranı həmin günü göstərir, `Təbrik et` hazır mesajı WhatsApp-da açır, göndərməyi siz basırsınız. Mətn `Ad günləri` → `Təbrik mətni` ilə dəyişir. Kimin təbrik edildiyi `tebrik` cədvəlindədir.

**Ana səhifənin videosu:** paneldə `Saytın məzmunu` → `Video`. Telefon üçün şaquli, kompüter üçün üfüqi video ayrıca yüklənir (MP4, H.264, 25 MB-a qədər). Hər ikisi tam ekran oynayır. Yalnız biri yüklənibsə, hər ekranda o oynayır. `public/video/` qovluğundakı iki fayl müvəqqəti Yeni il videosudur. "Təsviri video" yazısı paneldən götürülür.

**Dillər:** sayt üç dildədir: `/` (azərbaycanca), `/ru/`, `/en/`. Panel azərbaycancadır. Səhifələrin rusca və ingiliscəsi `public/ru`, `public/en` qovluqlarındadır, skriptlərin mətni `public/js/luget-ru.js` və `luget-en.js` faylındadır. Paneldə yazdığınız mətnlər (tədbir, təklif, sual) `Saytın məzmunu` → `Tərcümələr` bölməsində çevrilir, tərcüməsi olmayan mətn azərbaycanca qalır. Razılıq mətninin tərcüməsi `server/raziliq.js` faylındadır, müştərinin verdiyi razılıq oxuduğu dildə saxlanır. Hazır WhatsApp mesajları müştərinin dilində açılır.

**Loqo:** `public/img/loqo.webp` (böyük), `loqo-k.webp` (menyu), `ikon.png` və `ikon-180.png` (brauzer və telefon nişanı), `paylas.jpg` (linki paylaşanda çıxan şəkil).

**Statistika:** paneldə `Statistika`. Saytın öz sayğacıdır, kənar xidmət yoxdur. `sayac` cədvəlində yalnız gün, hadisə və say var: ad, nömrə, IP yazılmır. Yeni düymə saymaq üçün adını `server/yollar.js` (`SAY`) və `public/js/core.js` (`YER`) siyahısına əlavə edin.

**Stiker albomu:** ulduzlar brauzerdədir, istəyən kod alanda `albom` cədvəlinə düşür. Orada kod, cihaz nişanı ilə ulduz sayı və tarix var, ad və nömrə yoxdur. Hər cihaz öz sayını yazır, cəmi onların toplamıdır. 365 gün açılmayan albom silinir.

**Qalereya:** paneldə `Qalereya` → qovluq (qrupu: Bayramlar və ya Məkanlar) → fotolar. Bir qovluqda 100, cəmi 1000 foto olur (`FOTO_HEDD`, `server/xidmet.js`). Foto yalnız valideyn icazəsi işarələnəndə qəbul olunur, silinəndə bazadan da silinir.

## Google axtarışı

- `server/axtaris.js` sitemap (`/sitemap.xml`), `/robots.txt`, hər səhifənin əsas ünvanını və Google üçün işarələri yaradır.
- Səhifələrin ünvanı `.html`-sizdir: `/ad-gunu`. Köhnə `/ad-gunu.html` ora yönlənir.
- Hər təklifin öz səhifəsi var: `/master-klass/t-shirt-rengleme`, `/ru/…`, `/en/…`. Ünvan təklifin adından düzəlir, ona görə ad dəyişəndə ünvan da dəyişir. Mətn paneldə "Saytın məzmunu → Təkliflər → Qısa təsvir" xanasındadır, tərcüməsi "Tərcümələr" bölməsində.
- **Sayt `….up.railway.app` ünvanında olanda axtarışa düşmür** (`noindex`), çünki bu ünvan müvəqqətidir. `SAYT` dəyişənində öz domeni birinci yazılanda (`SAYT=masterklas.az,….up.railway.app`) qadağa özü götürülür və Railway ünvanındakı səhifələr öz domeninə yönlənir. Domenin işlədiyini yoxlamadan onu birinci yazmayın.

## Məlumatın qorunması
- Müştəri məlumatı yalnız PostgreSQL-dədir. Yüklənən şəkil və video da oradadır, ona görə bir ehtiyat surəti hamısına çatır.
- Ehtiyat surəti: `pg_dump "$DATABASE_URL" --schema=studiya -Fc -f ehtiyat.dump`. Qaytarmaq: `pg_restore -d "$DATABASE_URL" --clean --if-exists ehtiyat.dump`.
- Panelin bir hesabı var, bunu bazanın özü də məcbur edir. Giriş: gizli ünvan + parol + telefondakı 30 saniyəlik kod.
- Gizli ünvanı heç kimə göndərməyin, saytda, sosial şəbəkədə və ekran şəklində göstərməyin. Bilinsə, `PANEL_YOLU` dəyişənini dəyişin.
- 5 səhv cəhddən sonra 15 dəqiqə bağlanır. Panel 2 saat toxunulmasa və ya 12 saatdan sonra özü bağlanır. Müştəri siyahısını yükləmək və silmək üçün telefon kodu yenidən soruşulur. Uğursuz cəhdlər `Təhlükəsizlik` bölməsində görünür.
- Telefon kodunun açarı bazada şifrələnib (`GIZLI_ACAR`), parol və ehtiyat kodlar geri açılmayan şəkildə saxlanır.
- Qeydiyyat forması: birdəfəlik bilet, robot tələsi, ünvan üzrə məhdudiyyət, saytdan ən çox 6 uşaq.
- GitHub repo-su **private** olmalıdır.
- Railway və GitHub hesablarınızda da iki addımlı giriş açın: oraya girən bazaya da çata bilər.
- "Məlumatını sil" ad, nömrə, uşaq, qeyd və razılığı silir, tədbirin sayı üçün adsız sətir saxlayır.
- Son yazılışdan və ya gəlişdən sonra razılıqdakı müddət (standart 12 ay) bitəndə müştəri məlumatı hər gün işləyən tapşırıqla özü silinir. Ehtiyat surətləri özünüz silməlisiniz.
- Razılıq mətni `server/raziliq.js` faylındadır. Dəyişəndə versiyası özü dəyişir, köhnə razılıqlar köhnə mətnlə bazada qalır.
- Telefon da, ehtiyat kodlar da itibsə: bazada `delete from studiya.admin;` yazın, `QURASDIRMA_KODU` verin və hesabı yenidən qurun. Müştərilərə təsir etmir.

## Hələ yoxdur
Onlayn ödəniş, avtomatik WhatsApp və ya e-poçt mesajı, CAPTCHA. Paneldəki WhatsApp düymələri hazır mesajı açır, göndərməyi siz basırsınız.
