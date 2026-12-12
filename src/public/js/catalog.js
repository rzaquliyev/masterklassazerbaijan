// Masterklasslar: yaş / tarix / istiqamət filtrləri (yenidən yükləmədən), Kartlar/Təqvim görünüşü
// və seans modalı. Serverdəki matchesCatalog() ilə eyni qaydalar (src/routes/public.js).
(function () {
  'use strict';
  var form = document.querySelector('[data-filter-form]');
  if (!form) return;
  var AGE = { '4-6': [4, 6], '7-9': [7, 9], '10-12': [10, 12] };
  var cards = [].slice.call(document.querySelectorAll('[data-card]'));
  var calItems = [].slice.call(document.querySelectorAll('[data-cal-item]'));
  var tabs = [].slice.call(document.querySelectorAll('[data-house-tab]'));
  var countEl = document.querySelector('[data-count]');
  var emptyEl = document.querySelector('[data-empty]');
  var ageSel = form.querySelector('[data-filter="age"]');
  var dateSel = form.querySelector('[data-filter="date"]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var houseInput = form.querySelector('input[name="ev"]');
  var state = {
    age: ageSel.value || '',
    date: dateSel.value || '',
    house: houseInput ? houseInput.value : '',
  };

  var dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku', year: 'numeric', month: '2-digit', day: '2-digit' });
  function utc(key) { return Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10)); }
  var todayKey = dayFmt.format(new Date());
  var today = utc(todayKey);

  function matches(el) {
    if (state.house && el.getAttribute('data-house') !== state.house) return false;
    if (state.age) {
      var r = AGE[state.age];
      if (+el.getAttribute('data-agemax') < r[0] || +el.getAttribute('data-agemin') > r[1]) return false;
    }
    if (state.date) {
      var key = el.getAttribute('data-day');
      if (!key) return false;
      var diff = Math.round((utc(key) - today) / 86400000);
      if (state.date === 'week' && (diff < 0 || diff > 6)) return false;
      if (state.date === 'month' && key.slice(0, 7) !== todayKey.slice(0, 7)) return false;
      if (state.date === 'weekend') {
        var wd = new Date(today).getUTCDay();
        var toSat = wd === 0 ? -1 : 6 - wd;
        if (diff < toSat || diff > toSat + 1) return false;
      }
    }
    return true;
  }

  function apply(push) {
    var shown = 0;
    cards.forEach(function (el) {
      var ok = matches(el);
      var wasHidden = el.hidden;
      el.hidden = !ok;
      if (ok) {
        // Filtr dəyişəndə yenicə görünən kart ardıcıl "açılır" (reduced-motion-da yox)
        if (push && wasHidden && !reduce) {
          el.style.setProperty('--i', Math.min(shown, 8));
          el.classList.remove('pop-in'); void el.offsetWidth; el.classList.add('pop-in');
        }
        shown += 1;
      }
    });
    calItems.forEach(function (el) { el.hidden = !matches(el); });
    if (countEl) {
      countEl.textContent = shown ? countEl.getAttribute('data-tpl').replace('{n}', shown) : countEl.getAttribute('data-none');
      if (push && !reduce) { countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); }
    }
    if (emptyEl) emptyEl.hidden = shown > 0;
    tabs.forEach(function (tab) {
      if (tab.getAttribute('data-house-tab') === state.house) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    if (push && window.history && history.replaceState) {
      var p = new URLSearchParams();
      if (state.age) p.set('yas', state.age);
      if (state.date) p.set('tarix', state.date);
      if (state.house) p.set('ev', state.house);
      var qs = p.toString();
      try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (err) { /* sandbox */ }
    }
  }

  ageSel.addEventListener('change', function () { state.age = ageSel.value; apply(true); });
  dateSel.addEventListener('change', function () { state.date = dateSel.value; apply(true); });
  form.addEventListener('submit', function (e) { e.preventDefault(); apply(true); });
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function (e) {
      e.preventDefault();
      state.house = tab.getAttribute('data-house-tab');
      apply(true);
    });
  });
  var reset = document.querySelector('[data-reset]');
  if (reset) reset.addEventListener('click', function (e) {
    e.preventDefault();
    state = { age: '', date: '', house: '' };
    ageSel.value = ''; dateSel.value = '';
    apply(true);
  });

  // ---------- Kartlar / Təqvim ----------
  var toggle = document.querySelector('[data-js-only]');
  if (toggle) toggle.hidden = false;
  var viewBtns = [].slice.call(document.querySelectorAll('[data-view]'));
  var panels = [].slice.call(document.querySelectorAll('[data-view-panel]'));
  viewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-view');
      viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-view-panel') !== v; });
    });
  });

  // ---------- Modal ----------
  var modal = document.querySelector('[data-modal]');
  var content = modal && modal.querySelector('[data-modal-content]');
  var lastFocus = null;
  if (modal && typeof modal.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-open]');
      if (!link) return;
      var tpl = document.getElementById(link.getAttribute('data-open'));
      if (!tpl) return;
      e.preventDefault();
      lastFocus = link;
      content.innerHTML = '';
      content.appendChild(tpl.content.cloneNode(true));
      modal.showModal();
      var cta = content.querySelector('.md-foot a');
      if (cta) cta.focus();
    });
    modal.querySelector('[data-modal-close]').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', function () { content.innerHTML = ''; if (lastFocus) lastFocus.focus(); });
  }

  apply(false);
})();
