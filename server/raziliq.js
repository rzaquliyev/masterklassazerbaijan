/* RAZILIQ MƏTNİ. "Fərdi məlumatlar haqqında" Qanunun 8-ci və 11-ci maddələrinin saydığı bəndlər.
   Formada, "Məxfilik" səhifəsində, imza vərəqində və bazada eyni mətn işlənir. Rusca və ingiliscəsi eyni bəndlərin tərcüməsidir.
   sorgu: qiymət soruşan üçün qısa mətn. Orada uşaq barədə heç nə yazılmır. */
const M = {
  az: ({ kim, ay, xaric, n, sorgu }) => { const muddet = ay % 12 ? `${ay} ay` : `${ay / 12} il`; return [
    !sorgu && 'Mən uşağın valideyni və ya qanuni nümayəndəsiyəm və bu razılığı onun adından da verirəm.',
    `Razılığı alan və məlumata cavabdeh olan: ${kim}.`,
    sorgu ? 'Məqsəd: qiymət sorğunuza cavab vermək və razılaşsaq, tədbiri təşkil etmək.' : 'Məqsəd: yer ayırmaq, tədbir barədə əlaqə saxlamaq, gəlişi və bonusu qeyd etmək. Ad gününü yazmısınızsa, uşağı həmin gün WhatsApp-da təbrik etmək.',
    sorgu ? 'Məlumatlar: adınız, telefon nömrəniz, seçdiyiniz master-klasslar, uşaq sayı və keçiriləcək yer.' : 'Məlumatlar: valideynin adı və telefon nömrəsi, uşağın adı, yaşı və ad günü, uşaq sayı, seçilən tədbirlər və gəliş. Sağlamlıq barədə məlumat yığılmır.',
    'Əməliyyatlar: yazmaq, saxlamaq, düzəltmək, əlaqə üçün istifadə etmək və silmək. Əlaqə telefon və WhatsApp ilə olur. Məlumatı yalnız studiyanın rəhbəri görür, satılmır və başqasına verilmir.',
    xaric && `Sayt və baza hosting şirkətinin Azərbaycandan kənardakı serverində (${xaric}) saxlanır. Məlumatın ora ötürülməsinə razıyam.`,
    `Müddət: razılıq ${sorgu ? 'son sorğudan' : 'son yazılışdan'} və ya son gəlişdən ${muddet} sonra bitir. Onda ad, nömrə və ${sorgu ? 'sorğu' : 'uşaq məlumatı'} silinir. Subyekt vəfat etdikdə də məlumat silinir, arxivə verilmir.`,
    `Razılığı istənilən vaxt geri götürmək, məlumata baxmaq, onu düzəltmək və ya sildirmək olar. Bunun üçün ${n} nömrəsinə yazmaq kifayətdir. Cavab 7 iş günü ərzində pulsuz verilir.`]; },
  ru: ({ kim, ay, xaric, n, sorgu }) => { const s = (x, a, b, c) => { const i = x % 10, j = x % 100; return `${x} ${i === 1 && j !== 11 ? a : i >= 2 && i <= 4 && (j < 12 || j > 14) ? b : c}`; }, muddet = ay % 12 ? s(ay, 'месяц', 'месяца', 'месяцев') : s(ay / 12, 'год', 'года', 'лет'); return [
    !sorgu && 'Я родитель или законный представитель ребёнка и даю это согласие также от его имени.',
    `Согласие получает и за данные отвечает: ${kim}.`,
    sorgu ? 'Цель: ответить на ваш запрос о цене и, если мы договоримся, организовать мероприятие.' : 'Цель: забронировать место, связываться по поводу мероприятия, отмечать посещения и бонусы. Если вы указали день рождения, поздравить ребёнка в этот день в WhatsApp.',
    sorgu ? 'Данные: ваше имя, номер телефона, выбранные мастер-классы, количество детей и место проведения.' : 'Данные: имя и номер телефона родителя, имя, возраст и день рождения ребёнка, количество детей, выбранные мероприятия и посещения. Данные о здоровье не собираются.',
    'Действия с данными: запись, хранение, исправление, использование для связи и удаление. Связь ведётся по телефону и в WhatsApp. Данные видит только руководитель студии, они не продаются и не передаются другим.',
    xaric && `Сайт и база данных хранятся на сервере хостинговой компании за пределами Азербайджана (${xaric}). Я согласен(на) на передачу данных туда.`,
    `Срок: согласие действует ${muddet} после ${sorgu ? 'последнего запроса' : 'последней записи'} или последнего посещения. Затем имя, номер и ${sorgu ? 'запрос' : 'данные ребёнка'} удаляются. В случае смерти субъекта данные также удаляются и в архив не передаются.`,
    `Согласие можно отозвать в любое время, а также ознакомиться с данными, исправить или удалить их. Для этого достаточно написать на номер ${n}. Ответ предоставляется бесплатно в течение 7 рабочих дней.`]; },
  en: ({ kim, ay, xaric, n, sorgu }) => { const x = ay % 12 ? ay : ay / 12, muddet = `${x} ${ay % 12 ? 'month' : 'year'}${x === 1 ? '' : 's'}`; return [
    !sorgu && 'I am the child’s parent or legal representative, and I also give this consent on the child’s behalf.',
    `Consent is given to, and the data is the responsibility of: ${kim}.`,
    sorgu ? 'Purpose: to answer your price request and, if we agree, to organise the event.' : 'Purpose: to reserve a place, contact you about the event, and record visits and rewards. If you have given a birthday, to send the child a greeting on WhatsApp that day.',
    sorgu ? 'Data: your name, phone number, the workshops you chose, the number of children and the venue.' : 'Data: the parent’s name and phone number; the child’s name, age and birthday; the number of children; chosen events and visits. No health information is collected.',
    'Processing: recording, storing, correcting, using for contact and deleting. Contact is by phone and WhatsApp. Only the head of the studio sees the data. It is not sold or passed to anyone else.',
    xaric && `The website and database are stored on a hosting company’s server outside Azerbaijan (${xaric}). I agree to the data being transferred there.`,
    `Period: consent ends ${muddet} after the last ${sorgu ? 'request' : 'booking'} or the last visit. The name, number and ${sorgu ? 'request' : 'child’s data'} are then deleted. If the data subject dies, the data is also deleted and is not archived.`,
    `You can withdraw consent, see your data, or have it corrected or deleted at any time. Just write to ${n}. We reply free of charge within 7 working days.`]; },
};
const STUDIYA = { az: '"Masterklass Azerbaijan" studiyası', ru: 'студия Masterklass Azerbaijan', en: 'Masterklass Azerbaijan studio' }, VOEN = { az: 'VÖEN', ru: 'ИНН (VÖEN)', en: 'Tax ID (VÖEN)' };
export function raziliqMetni({ huquqi: h, elaqe, tercume }, sorgu = false, dil = 'az') {
  const c = (s) => (dil !== 'az' && tercume?.[s]?.[dil]) || s, kim = `${h.ad ? `${h.ad}${h.voen ? ` (${VOEN[dil]} ${h.voen})` : ''}` : STUDIYA[dil]}, ${c(h.unvan)}`;
  return M[dil]({ kim, ay: h.saxlama_ay, xaric: h.xaric && c(h.xaric), sorgu, n: '+' + elaqe.whatsapp.replace(/^(994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5') }).filter(Boolean);
}
