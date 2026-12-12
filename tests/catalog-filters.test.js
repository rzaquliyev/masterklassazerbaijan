import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { parseCatalogFilters, matchesCatalog, groupByWeek, bakuDayKey } from '../src/routes/public.js';

const houses = [{ slug: 'gil' }, { slug: 'resm' }];
// 2026-12-12 şənbə, Bakı vaxtı 12:00
const now = new Date('2026-12-12T08:00:00Z');

describe('Masterklasslar filtrləri', () => {
  test('naməlum dəyərlər atılır, köhnə ?age= yaş qrupuna çevrilir', () => {
    assert.deepEqual(parseCatalogFilters({ yas: 'x', tarix: 'il', ev: 'yox' }, houses), { age: null, date: null, house: null });
    assert.equal(parseCatalogFilters({ age: '8' }, houses).age, '7-9');
    assert.equal(parseCatalogFilters({ ev: 'gil' }, houses).house, 'gil');
  });

  test('yaş aralığı kəsişməsi', () => {
    const f = { age: '4-6', date: null, house: null };
    assert.equal(matchesCatalog(f, { ageMin: 6, ageMax: 9 }, now), true);
    assert.equal(matchesCatalog(f, { ageMin: 7, ageMax: 12 }, now), false);
  });

  test('həftəsonu: şənbə günü bu gün və sabah', () => {
    const f = { age: null, date: 'weekend', house: null };
    assert.equal(matchesCatalog(f, { ageMin: 4, ageMax: 12, dayKey: '2026-12-12' }, now), true);
    assert.equal(matchesCatalog(f, { ageMin: 4, ageMax: 12, dayKey: '2026-12-13' }, now), true);
    assert.equal(matchesCatalog(f, { ageMin: 4, ageMax: 12, dayKey: '2026-12-19' }, now), false);
    assert.equal(matchesCatalog(f, { ageMin: 4, ageMax: 12 }, now), false);
  });

  test('bu ay və bu həftə', () => {
    assert.equal(matchesCatalog({ date: 'month' }, { dayKey: '2026-12-31' }, now), true);
    assert.equal(matchesCatalog({ date: 'month' }, { dayKey: '2027-01-02' }, now), false);
    assert.equal(matchesCatalog({ date: 'week' }, { dayKey: '2026-12-18' }, now), true);
    assert.equal(matchesCatalog({ date: 'week' }, { dayKey: '2026-12-19' }, now), false);
  });

  test('Bakı günü və həftələrə bölmə', () => {
    assert.equal(bakuDayKey('2026-12-19T21:30:00Z'), '2026-12-20');
    const weeks = groupByWeek([
      { starts_at: '2026-12-19T07:00:00Z' }, { starts_at: '2026-12-20T07:00:00Z' }, { starts_at: '2026-12-16T07:00:00Z' },
    ]);
    assert.equal(weeks.length, 1);
    assert.equal(weeks[0].label, '14.12–20.12');
    assert.equal(weeks[0].sat.length, 1);
    assert.equal(weeks[0].sun.length, 1);
    assert.equal(weeks[0].weekday.length, 1);
  });
});
