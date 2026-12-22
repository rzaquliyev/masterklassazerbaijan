/* RAZILIQ MƏTNİ. "Fərdi məlumatlar haqqında" Qanunun 8-ci və 11-ci maddələrinin saydığı bəndlər.
   Formada, "Məxfilik" səhifəsində, imza vərəqində və bazada eyni mətn işlənir. */
export function raziliqMetni({ huquqi: h, elaqe }) {
  const kim = h.ad ? `${h.ad}${h.voen ? ` (VÖEN ${h.voen})` : ''}, ${h.unvan}` : `"Masterklass Azerbaijan" studiyası, ${h.unvan}`, n = '+' + elaqe.whatsapp.replace(/^(994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5');
  const ay = h.saxlama_ay, muddet = ay % 12 ? `${ay} ay` : `${ay / 12} il`;
  return [
    'Mən uşağın valideyni və ya qanuni nümayəndəsiyəm və bu razılığı onun adından da verirəm.',
    `Razılığı alan və məlumata cavabdeh olan: ${kim}.`,
    'Məqsəd: yer ayırmaq, tədbir barədə əlaqə saxlamaq, gəlişi və bonusu qeyd etmək.',
    'Məlumatlar: valideynin adı və telefon nömrəsi, uşağın adı, yaşı və doğum ayı, uşaq sayı, seçilən tədbirlər və gəliş. Sağlamlıq barədə məlumat yığılmır.',
    'Əməliyyatlar: yazmaq, saxlamaq, düzəltmək, əlaqə üçün istifadə etmək və silmək. Əlaqə telefon və WhatsApp ilə olur. Məlumatı yalnız studiyanın rəhbəri görür, satılmır və başqasına verilmir.',
    ...(h.xaric ? [`Sayt və baza hosting şirkətinin Azərbaycandan kənardakı serverində (${h.xaric}) saxlanır. Məlumatın ora ötürülməsinə razıyam.`] : []),
    `Müddət: razılıq son yazılışdan və ya son gəlişdən ${muddet} sonra bitir. Onda ad, nömrə və uşaq məlumatı silinir. Subyekt vəfat etdikdə də məlumat silinir, arxivə verilmir.`,
    `Razılığı istənilən vaxt geri götürmək, məlumata baxmaq, onu düzəltmək və ya sildirmək olar. Bunun üçün ${n} nömrəsinə yazmaq kifayətdir. Cavab 7 iş günü ərzində pulsuz verilir.`,
  ];
}
