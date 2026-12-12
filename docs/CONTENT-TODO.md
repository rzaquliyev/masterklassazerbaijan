# Məzmun boşluqları (CONTENT-TODO)

> BRIEF.md §4-ə görə: maketlərdəki/koddakı bütün `[...]` yer tutucuları (placeholder) real məlumatla əvəz olunmalıdır. Heç nə uydurulmayıb — aşağıdakı siyahı kodda indi görünən bütün belə yerləri və onların harada olduğunu göstərir. Studiya sahibi bunları cavablandırana qədər sayt bu vəziyyətdə **istehsala (production) buraxıla bilməz**.

## 0. Narıncı dizayn (2026-12-12) — sahibdən gözlənilən məlumat

Yeni Ana səhifə və Masterklasslar səhifəsində hələ real olmayan yerlər:

| Nə | Harada görünür | Hazırkı vəziyyət |
|---|---|---|
| Masterklassın müddəti | Ana səhifə fakt zolağı, seans pəncərəsinin çipləri | `[90 dəqiqə]` (maketdən; DB-də müddət sahəsi yoxdur) |
| Qrup ölçüsü | "Niyə valideynlər bizi seçir" | `Qrupda ən çox [N] uşaq` |
| Sertifikat | "Təhlükəsiz məkan" | `[Sertifikat məlumatı]` |
| Ləğv qaydası | "Rahat qeydiyyat" | `[Ləğv qaydası]` |
| İş saatları | Footer, Əlaqə | `[Şənbə–Bazar, 10:00–19:00]` |
| Fotolar | Hər yerdə | Maketdən kəsilmiş AI nümunələr, "Nümunə foto" etiketli (bax `docs/ASSETS.md`) |
| Seanslar (tarix, qiymət, yer sayı) | Karusel, kartlar | Canlı saytda 4 SAMPLE masterklassın açıq seansı yoxdur — kartlar "Tarix tezliklə" göstərir; real seanslar admin paneldən əlavə olunmalıdır |
| Şrift | Bütün səhifələr | Maketdəki Montserrat əvəzinə Nunito (Montserrat paketi üçün razılıq gözlənilir) |

## 1. Brend adı ✅ TƏSDİQLƏNDİ (2026-10-09)

- **Qərar:** rəsmi ad **"Masterklass Azerbaijan"** (yazılışda "k" ilə — "masterklass", "masterclass" yox) — Instagram hesabı `@masterklassazerbaijan` ilə eyni, BRIEF.md §0/§2-dəki ad/domen qarışıqlığı riski bununla aradan qalxır, çünki mövcud əlaqəsiz biznes "masterclass" (ingilis yazılışı, "c" ilə) adını və domenini istifadə edir.
- **Tətbiq olundu:** `siteName` açarı `src/i18n/az.json`, `ru.json`, `en.json`-da `"Masterklass Azerbaijan"` olaraq dəyişdirildi (bütün səhifə başlıqlarında, naviqasiyada, footer-də avtomatik görünür).
- ✅ Domen alınıb: **`masterklas.az`** (2026-11) — hələ hostinqə bağlanmayıb, bax `docs/DEPLOY.md` §7.

## 2. Əlaqə məlumatları

| Sahə | Vəziyyət |
|---|---|
| Ünvan | ✅ **TƏSDİQLƏNDİ** (2026-10-09): "Nərimanov rayonu, Təbriz küç., Metropark ƏTM, 7-ci mərtəbə, Bakı" — 3 dildə `elaqe.address` açarına yazıldı, Google Xəritə düyməsi (`elaqe.njk`) indi bu ünvanla axtarış linkinə gedir (`maps/search/?query=...`) |
| Telefon / WhatsApp | ✅ **TƏSDİQLƏNDİ** (2026-10-09): `+994 55 819 99 01` — görünən telefon (`elaqe.njk`) və bütün 5 WhatsApp linki (`layouts/base.njk`, `elaqe.njk`, `suallar.njk`, `kampaniyalar.njk`, `kassa-tesdiq.njk`) bu nömrəyə yeniləndi. **Qeyd:** WhatsApp üçün ayrı nömrə verilməyib, görünən telefon nömrəsi WhatsApp üçün də istifadə olundu — fərqlidirsə, xəbər verin. |
| İş saatları | ❌ Hələ gözlənilir — `az.json`/`ru.json`/`en.json` → `elaqe.hours`, hazırkı: `"[Şənbə–Bazar, 10:00–19:00]"` |

> Qalan təkmilləşdirmə (opsional): WhatsApp nömrəsi bir dəfə ağlabatan yerdən (`.env` və ya `site_settings` cədvəli) oxunsa, 5 fayldakı hardcode təkrarından qurtulardıq.

## 3. Qiymətlər

| Sahə | Harada | Hazırkı dəyər |
|---|---|---|
| Ad günü paketləri (Mini/Usta/Super) | `src/views/ad-gunu.njk:39` | `[QİYMƏT] ₼` (hər paket üçün ayrı, dinamik yer tutucu) |
| Masterklass seansları | `scripts/seed-data.js` (DB seed) | Artıq ədəd dəyərlərlə doldurulub, lakin `SAMPLE` bayrağı ilə işarələnib — **real istehsal qiymətləri** studiya sahibindən alınmalı, seed sıfırlanmalıdır |

## 4. Qrup ölçüsü / say həddi

| Sahə | Harada | Hazırkı dəyər |
|---|---|---|
| Ümumi "kiçik qruplar" vədi | `az.json` → `home.trust[1].text` | `"Ən çox [N] uşaq"` |
| Ad günü — hər paketin tutumu | `az.json` → `adGunu.packages[0..2].desc` | `"[N] uşağa qədər"` ×3 |
| Ad günü — qonaq sayı seçicisi | `az.json` → `adGunu.guestsMax` | `"uşaq (maks. [N])"` |

## 5. Qaydalar / siyasət mətnləri

| Sahə | Harada | Hazırkı dəyər |
|---|---|---|
| Masterklassa nə gətirmək | `az.json` → `detail.bringNothingText` | "...Sadəcə ləkələnməsindən qorxmadığınız paltar. **[Dəqiqləşdirin]**" |
| Təhlükəsizlik sertifikatı | `az.json` → `home.trust[0].text` | `"[Sertifikat məlumatı]"` |
| Ləğv qaydası | `az.json` → `home.trust[2].text` | `"[Ləğv qaydası]"` |
| Məlumatların saxlanma müddəti | `az.json` → `mexfilik.sections[3].p` | `"[Saxlama müddəti]"` — məxfilik siyasəti artıq "SAMPLE, hüquqşünasla yoxlanmalı" qeydi ilə işarələnib |

## 6. Fotolar — ✅ YÜKLƏMƏ HAZIRDIR (2026-10-09), özü hələ əlavə edilməyib

- **Yükləmə indi mümkündür:** `/admin/qalereya` → "Yeni foto yüklə". İstənilən adi format (JPEG, PNG, WebP, HEIC/iPhone, GIF) qəbul olunur, avtomatik WebP-ə çevrilir, 1600px-ə qədər kiçildilir, EXIF/GPS **tam silinir**. Yükləndikdən sonra GİZLİ qalır — nəzərdən keçirib "Dərc et" düyməsinə basmaq lazımdır ki, ictimai saytda (ana səhifə "Şəhər muzeyi" + Qalereya) görünsün.
- **Məcburi:** hər yükləmədə "valideyn razılığı" qutusu işarələnməlidir — işarələnməyibsə, server heç nə saxlamır (BRIEF-in "razılıq bayrağı məcburi sahə" tələbi).
- **Qadağan (BRIEF):** stok uşaq fotoları və ya tanınan uşaqların (tam adı ilə) şəkilləri. Yalnız studiyanın öz, valideyn razılığı olan fotoları — "etiket" sahəsinə tam ad YOX, məs. "6 yaşlı rəssam" kimi ümumi təsvir yazılmalıdır.
- **Diqqət (hosting):** fotolar hazırda yerli diskdə saxlanılır (`src/public/uploads/gallery/`) — ephemeral-disk hostingdə (məs. Render pulsuz planı) server yenidən başlayanda itə bilər. Bax `docs/ARCHITECTURE.md` §8.
- Hələ real foto yüklənməyib (test zamanı yüklənən nümunə foto silindi) — studiya sahibi öz fotolarını yükləməlidir.

## 6a. Həftənin tapşırığı — SAMPLE data (2026-10-10)

- `/admin/tapsiriqlar`-da hazırda 3 SAMPLE tapşırıq var (robot, yarpaq şəkli, qapaq mozaikası) — başlıq, material siyahısı, qaliblər hamısı uydurma, "SAMPLE:" prefiksi ilə işarələnib.
- Cari (aktiv) tapşırığın **nümunə şəkli yoxdur** — ictimai səhifədə `[FOTO] (SAMPLE)` yer tutucusu görünür. Admin paneldən real şəkil yüklənməlidir.
- Real tapşırıqlar (həftəlik) və qaliblər admin tərəfindən əlavə olunmalıdır — bax `docs/ARCHITECTURE.md` §4.

## 7. Hələ tətbiq olunmayan (əlaqəli, amma ayrı mövzu)

- ~~Admin panel hələ qurulmayıb~~ ✅ Admin panel hazırdır (Mərhələ 5 + 8): qiymətlər `/admin/masterclasses`, fotolar `/admin/qalereya`, sabit mətnlər `/admin/sayt`-dan doldurulur. İş saatları və ad günü paket mətnləri hələ `src/i18n/*.json`-dadır.

---

**Növbəti addım:** bu siyahı studiya sahibi ilə gözdən keçirilməli, cavablar alındıqdan sonra müvafiq fayllar (ilk növbədə `src/i18n/*.json` və `src/views/elaqe.njk`) yenilənməli və bu fayldan həmin bəndlər silinməlidir.
