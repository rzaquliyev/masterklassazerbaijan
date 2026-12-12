// "Sayt mətnləri" admin bölməsində hansı lüğət açarlarının (dictionaries/*.json) override
// edilə biləcəyini təsvir edir (ana səhifə + FAQ başlıqları + footer — BRIEF-dən kənar,
// ownerin kodsuz mətn dəyişikliyi tələbi üçün Mərhələ 8-də əlavə edildi).
export const LANGS = ['az', 'ru', 'en'];

export const EDITABLE_TEXT_KEYS = [
  'home.title',
  'home.titleAccent',
  'home.lead',
  'home.tourTitle',
  'home.tourLead',
  'home.roadmapTitle',
  'home.roadmapLead',
  'home.stepsTitle',
  'home.trustTitle',
  'home.birthdayTitle',
  'home.birthdayText',
  'suallar.title',
  'suallar.lead',
];

export const TEXT_FIELD_LABELS = {
  'home.title': 'Ana səhifə başlığı (qara hissə)',
  'home.titleAccent': 'Ana səhifə başlığı (narıncı hissə)',
  'home.lead': 'Ana səhifə alt mətni',
  'home.tourTitle': '"Bu ay nə düzəldirik" bölməsinin başlığı',
  'home.tourLead': '"Bu ay nə düzəldirik" bölməsinin alt mətni',
  'home.roadmapTitle': '"Dörd yaradıcı istiqamət" bölməsinin başlığı',
  'home.roadmapLead': '"Dörd yaradıcı istiqamət" bölməsinin alt mətni',
  'home.stepsTitle': '"Qeydiyyat bir dəqiqə çəkir" bölməsinin başlığı',
  'home.trustTitle': '"Niyə valideynlər bizi seçir" bölməsinin başlığı (Haqqımızda)',
  'home.birthdayTitle': 'Ad günü bannerinin başlığı',
  'home.birthdayText': 'Ad günü bannerinin mətni',
  'suallar.title': 'Suallar səhifəsinin başlığı',
  'suallar.lead': 'Suallar səhifəsinin alt mətni',
};

export const TEXT_FIELD_MAX_LEN = {
  'home.title': 120,
  'home.titleAccent': 120,
  'home.lead': 400,
  'home.tourTitle': 120,
  'home.tourLead': 200,
  'home.roadmapTitle': 120,
  'home.roadmapLead': 200,
  'home.stepsTitle': 120,
  'home.trustTitle': 200,
  'home.birthdayTitle': 120,
  'home.birthdayText': 300,
  'suallar.title': 200,
  'suallar.lead': 300,
};

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// "home.roadmapTitle" + "az" -> "homeRoadmapTitleAz" (form sahə adı; nested obyekt sintaksisi
// express.urlencoded({ extended: false }) ilə dəstəklənmədiyi üçün düz saxlanılır).
export function textFieldName(key, lang) {
  const [top, ...rest] = key.split('.');
  return `${top}${rest.map(capitalize).join('')}${capitalize(lang)}`;
}

export function getPath(obj, dottedKey) {
  return dottedKey.split('.').reduce((acc, part) => (acc == null ? acc : acc[part]), obj);
}

export function setPath(obj, dottedKey, value) {
  const parts = dottedKey.split('.');
  const top = parts[0];
  obj[top] = Array.isArray(obj[top]) ? [...obj[top]] : { ...obj[top] };
  let cur = obj[top];
  for (let i = 1; i < parts.length - 1; i += 1) {
    cur[parts[i]] = { ...cur[parts[i]] };
    cur = cur[parts[i]];
  }
  if (parts.length > 1) cur[parts[parts.length - 1]] = value;
  else obj[top] = value;
}
