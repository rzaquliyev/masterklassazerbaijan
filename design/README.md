# design/ — maketlər

**Hazırkı istiqamət (2026-12-12): "Narıncı maket"** — Rza-nın öz maketləri:
- `Ana-narinci.dc.html` — Ana səhifə ("Kiçik əllər, böyük ideyalar!")
- `Masterklasslar-narinci.dc.html` — Masterklasslar (filtr, kartlar, təqvim, seans modalı)

Qalan `*.dc.html` faylları köhnə "Plastilin şəhəri" istiqamətidir və yalnız hələ yenilənməmiş səhifələr üçün referansdır.

Format: HTML + şablon sintaksisi (`{{...}}`, `<sc-for>`, `<sc-if>`, `class Component extends DCLogic`).
Brauzerdə birbaşa açılmır; **vizual və davranış referansıdır**.

Necə istifadə et:
- Rəng, ölçü, kölgə, künc, şrift dəyərlərini inline `style` atributlarından götür (tokenlər: `DESIGN.md` §1).
- İnteraktiv davranış `<script type="text/x-dc">` içindəki `renderVals()` funksiyasındadır.
- Nümunə data (seanslar, qiymətlər, qalan yerlər, "90 dəqiqə") real backend datası və ya `[...]` yer tutucusu ilə əvəz olunur. Heç nə uydurulmur.
