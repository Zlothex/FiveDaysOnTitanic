'use strict';
// ---------- Otomatik güncelleme ----------
// Oyun her açıldığında bir kez bakar: açılan dosyalar eskiyse (ör. GitHub'a yeni sürüm geldiyse) kendini yeniler
if (/^https?:$/.test(location.protocol)) (async () => {
  const files = [...new Set(['index.html', ...[...document.scripts].map(s => s.getAttribute('src')).filter(s => s && !s.includes('://'))])];
  const read = async (f, cache) => { const r = await fetch(f, { cache }); if (!r.ok) throw f; return r.text(); };
  try {
    const changed = await Promise.all(files.map(async f => { const old = await read(f, 'force-cache'); return old !== await read(f, 'no-cache'); }));
    if (changed.some(Boolean) && onTitle() && !sessionStorage.getItem('fd-updated')) { sessionStorage.setItem('fd-updated', '1'); updateScreen(); setTimeout(() => location.reload(), 2600); }
    else if (!changed.some(Boolean)) sessionStorage.removeItem('fd-updated');
  } catch (e) { /* çevrimdışı: bir sonraki açılışta bakılır */ }
})();

// güncelleme ekranı
function updateScreen() {
  const d = document.createElement('div'); d.id = 'upd';
  d.innerHTML = `<div class="hw">⎈</div><h2>${L('Güncelleme yükleniyor', 'Installing update')}</h2><div class="bar2"><b></b></div><p>${L('Yeni sürüm hazırlanıyor, lütfen bekle…', 'Getting the new version ready, please wait…')}</p>`;
  document.body.appendChild(d);
}

// ---------- 15 Nisan anması ----------
const isMemorialDay = (d = new Date()) => d.getMonth() === 3 && d.getDate() === 15;
function mourning(on) {
  $('mourn')?.remove(); if (!on) return;
  const b = document.createElement('button'); b.id = 'mourn';
  b.innerHTML = `<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M8 4v64" stroke="#d7a04a" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="4" r="3" fill="#d7a04a"/><path class="fl" d="M10 28q11-6 22 0t22 0v22q-11 6-22 0t-22 0z" fill="#0b0b0d" stroke="#f6eedb" stroke-width="1.2"/></svg><span><b>${L('15 Nisan · Anma Günü', '15 April · Day of Remembrance')}</b><small>${L('Titanic bugün, 1912\'de battı. Kaybettiklerimizi anıyoruz.', 'Titanic sank on this day in 1912. We remember those who were lost.')}</small></span>`;
  b.onclick = async () => { if (!onTitle()) return; await memorial(); show('title'); };
  $('title').appendChild(b);
}
mourning(isMemorialDay());
