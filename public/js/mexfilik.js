/* MƏXFİLİK: razılıq mətni formadakının eynisidir */
MK.$('mx-m').innerHTML = RAZILIQ.bendler.map((b) => `<li>${MK.esc(b)}</li>`).join('');
MK.$('mx-s').innerHTML = RAZILIQ.sorgu.bendler.map((b) => `<li>${MK.esc(b)}</li>`).join('');
