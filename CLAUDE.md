# Layihə qaydaları

Masterklass Azerbaijan: uşaq master-klass studiyasının saytı, müştəri bazası və sahibin paneli. Əvvəl `README.md` faylını oxu. Köhnə "Plastilin şəhəri" saytı `kohne-sayt` budağındadır, onun dizayn qaydaları artıq keçərli deyil.

- **Dil:** sayt üç dildədir (az, ru, en), panel və kod Azərbaycan dilindədir. Yeni mətn yazanda rusca və ingiliscəsini də əlavə et. Qiymət AZN, saat qurşağı `Asia/Baku`.
- **Texnologiya:** Express + PostgreSQL (`studiya` sxemi), səhifələr sadə HTML/CSS/JS. Yeni kitabxana əlavə etməzdən əvvəl soruş.
- **Dizayn mənbəyi ana səhifədir:** Quicksand, pastel keçidlər, sarı fırça xətti, əl cizgisi bəzəklər, yumru kartlar.
- **Panel:** yalnız bir sahib. Saytda, kodda və loqda panelin ünvanı göstərilmir. `/admin` 404 qalmalıdır.
- **Uşaq şəkilləri:** yalnız valideynin yazılı icazəsi olan real uşaq şəkli sayta qoyulur.
- **Sağlamlıq məlumatı** (allergiya və s.) toplanmır.
- **Uydurma məlumat yoxdur:** real olmayan qiymət, rəy, tarix saytda görünməməlidir.
- **Cədvəl dəyişikliyi:** `server/sxem.js` faylında köhnə addımı dəyişmə, sonuna yenisini əlavə et.
- Hər dəyişiklikdən sonra `npm test`. Parol, açar və `.env` heç vaxt commit edilmir.
