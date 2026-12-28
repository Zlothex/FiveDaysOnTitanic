'use strict';
// ---------- Arayüz, ses ve mini oyunlar ----------
const $ = i => document.getElementById(i);
const cv = $('cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, T = 0, busy = 0;
const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (touch) document.body.classList.add('touch');
function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; }
addEventListener('resize', resize); resize();
const show = (id, v = true) => $(id).classList.toggle('hide', !v);
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
let toastT = 0;
function toast(s) { $('toast').textContent = s; $('toast').style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => $('toast').style.opacity = 0, 2300); }
async function fade(title, sub, ms = 1500) {
  const f = $('fade'), d = f.firstChild; d.textContent = '';
  if (title) { const h = document.createElement('h2'); h.textContent = title; d.append(h); } if (sub) { const p = document.createElement('p'); p.textContent = sub; d.append(p); }
  f.style.opacity = 1; busy++; await wait(title ? ms + 450 : 480); busy--;
}
const unfade = () => { $('fade').style.opacity = 0; };

// ---------- Ses ----------
let AC = null, master, sfxG, musG, toMusic = 0, seaG, muted = false, musicMode = '', nextBeat = 0, beat = 0;
function audioOn() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = muted ? 0 : .5; master.connect(AC.destination); sfxG = AC.createGain(); sfxG.gain.value = CFG.sfx / 100; sfxG.connect(master); musG = AC.createGain(); musG.gain.value = CFG.mus / 100; musG.connect(master);
    const b = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), a = b.getChannelData(0); let l = 0; for (let i = 0; i < a.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; a[i] = l * 6; }
    const s = AC.createBufferSource(); s.buffer = b; s.loop = true; seaG = AC.createGain(); seaG.gain.value = .05; s.connect(seaG); seaG.connect(sfxG); s.start();
  } catch (e) { AC = null; }
}
addEventListener('pointerdown', audioOn); addEventListener('keydown', audioOn);
function note(f, d, type = 'triangle', v = .12, at = 0, slide) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(toMusic ? musG : sfxG); o.start(t); o.stop(t + d + .02); }
const SFX = {
  step: () => note(95 + Math.random() * 30, .05, 'sine', .07), coin: () => { note(990, .09, 'square', .05); note(1320, .16, 'square', .05, .08); }, good: () => [523, 659, 784].forEach((f, i) => note(f, .25, 'triangle', .12, i * .09)), bad: () => { note(196, .22, 'sawtooth', .06); note(147, .35, 'sawtooth', .06, .15); },
  horn: () => { for (const f of [87, 110, 131]) note(f, 2.2, 'sawtooth', .07); }, bell: () => { for (let i = 0; i < 3; i++) { note(880, .7, 'sine', .15, i * .32); note(1760, .4, 'sine', .05, i * .32); } }, hit: () => note(130, .16, 'square', .12, 0, 50), jump: () => note(260, .16, 'sine', .1, 0, 480), crash: () => { for (let i = 0; i < 9; i++) note(40 + Math.random() * 90, 1.4, 'sawtooth', .1, i * .07, 28); }, splash: () => { for (let i = 0; i < 6; i++) note(300 + Math.random() * 700, .16, 'sine', .04, i * .03, 120); }, talk: () => note(300 + Math.random() * 90, .05, 'triangle', .05)
};
const sfx = n => { if (!muted) SFX[n] && SFX[n](); };
const CH = { day: [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], dance: [[294, 370, 440], [294, 370, 440], [196, 247, 294], [220, 277, 330]], tense: [[147, 175, 220], [139, 175, 208], [131, 156, 196], [147, 175, 220]] };
function music() {
  if (!AC || !musicMode || muted) return; const m = CH[musicMode], bt = { day: .5, dance: .19, tense: .3 }[musicMode];
  toMusic = 1;
  if (nextBeat < AC.currentTime) nextBeat = AC.currentTime + .05;
  while (nextBeat < AC.currentTime + .3) {
    const at = nextBeat - AC.currentTime, ch = m[Math.floor(beat / 6) % 4], b = beat % 6, v = musicMode === 'day' ? .035 : .055;
    if (b === 0) note(ch[0] / 2, bt * 3, 'triangle', v * 1.6, at); else if (b % 3 === 0 || musicMode !== 'tense') note(ch[b % 3], bt * 1.6, 'triangle', v * .7, at);
    if (rnd(beat % 48 + (musicMode === 'dance' ? 7 : 3)) > (musicMode === 'dance' ? .25 : .55)) note(ch[Math.floor(rnd(beat % 48 + 60) * 3)] * 2, bt * 1.8, musicMode === 'dance' ? 'sawtooth' : 'sine', v * .6, at);
    beat++; nextBeat += bt;
  }
  toMusic = 0;
}
setInterval(music, 120);

// ---------- Portre ve konuşma ----------
function portrait(el, key) {
  const old = c, k = key === 'me' ? me() : (typeof key === 'object' ? key : LOOK[key]); c = el.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height);
  const s = el.width / 62; c.scale(s, s); O(31, 34, 30, 'rgba(255,255,255,.1)'); person(29, k.kid ? 84 : 118, k, { nosh: 1, t: 1, s: k.kid ? 1.2 : 1.05 }); c = old;
}
let dkeys = null;
function ask(who, text, opts = ['Devam']) {
  busy++; sfx('talk'); keyClear();
  const box = $('dlg'), top = $('dtop'), can = top.firstElementChild, nm = who === 'me' ? G.name : who && (NPC[who]?.n || who.n) || '';
  top.classList.toggle('solo', !who); can.classList.toggle('hide', !who); if (who) portrait(can, who.look || who);
  $('dname').textContent = nm; $('drole').textContent = who && (NPC[who]?.r || who.r) || ''; $('dtxt').textContent = text;
  const w = $('dopt'); w.textContent = '';
  return new Promise(res => {
    const t0 = performance.now(), pick = i => { if (performance.now() - t0 < 220) return; const o = opts[i]; if (o && o.off) return; dkeys = null; box.classList.add('hide'); busy--; res(i); };
    opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o.t || o; b.disabled = !!o.off; b.onclick = () => pick(i); w.append(b); });
    dkeys = k => { if (/^[1-9]$/.test(k) && opts[k - 1]) pick(k - 1); else if ((k === 'Enter' || k === ' ' || k === 'e') && opts.length === 1) pick(0); };
    box.classList.remove('hide'); box.scrollTop = 0;
  });
}
function say(w, t) { return ask(w, t); }

// ---------- Açılır pencere ----------
function modal(build) { busy++; keyClear(); const m = $('modal'), b = $('box'); b.textContent = ''; m.classList.remove('hide'); return new Promise(res => { let fin = false; build(b, v => { if (fin) return; fin = true; mkeys = null; m.classList.add('hide'); busy--; res(v); }); }); }
let mkeys = null;
const html = (b, s) => { b.innerHTML = s; return b; };
const raf = f => { let on = true, l = performance.now(); const k = n => { if (!on) return; const d = Math.min((n - l) / 1000, .05); l = n; f(d); requestAnimationFrame(k); }; requestAnimationFrame(k); return () => { on = false; }; };

// zamanlama çubuğu: rounds tur, need isabet
function mgTiming(title, text, { rounds = 5, need = 3, zone = .2, speed = .9, btn = 'Şimdi!' } = {}) {
  zone *= [1.4, 1, .75][CFG.dif]; speed *= [.8, 1, 1.18][CFG.dif];
  return modal((b, done) => {
    html(b, `<h2>${title}</h2><p>${text}</p><div class="pips">${'<i></i>'.repeat(rounds)}</div><div class="track"><div class="z"></div><div class="m"></div></div><button class="big">${btn}</button>`);
    const z = b.querySelector('.z'), m = b.querySelector('.m'), pp = b.querySelectorAll('.pips i'); let n = 0, hit = 0, p = 0, dir = 1, zx = .4, lock = 0;
    const nz = () => { zx = .08 + Math.random() * (.84 - zone); z.style.left = zx * 100 + '%'; z.style.width = zone * 100 + '%'; }; nz();
    const stop = raf(d => { if (lock > 0) { lock -= d; return; } p += dir * d * (speed + n * .08); if (p > 1) { p = 1; dir = -1; } if (p < 0) { p = 0; dir = 1; } m.style.left = p * 100 + '%'; });
    const go = () => { if (lock > 0 || n >= rounds) return; const ok = p >= zx - .012 && p <= zx + zone + .012; pp[n].className = ok ? 'y' : 'n'; sfx(ok ? 'coin' : 'hit'); hit += ok; n++; lock = .3; if (n >= rounds) setTimeout(() => { stop(); done({ win: hit >= need, hit }); }, 600); else nz(); };
    b.querySelector('.big').onpointerdown = e => { e.preventDefault(); go(); }; mkeys = k => { if (k === ' ' || k === 'e' || k === 'Enter') go(); };
  });
}
// hızlı basma
function mgMash(title, text, { secs = 9, decay = .16, add = .055, btn = 'Yüz!' } = {}) {
  return modal((b, done) => {
    html(b, `<h2>${title}</h2><p>${text}</p><div class="track"><div class="z" style="left:0;background:#7cc28b"></div></div><p class="s"></p><button class="big">${btn}</button>`);
    const z = b.querySelector('.z'), s = b.querySelector('.s'); let v = .2, t = secs;
    add *= [1.3, 1, .85][CFG.dif]; const stop = raf(d => { t -= d; v = clamp(v - decay * d, 0, 1); z.style.width = v * 100 + '%'; s.textContent = Math.ceil(t) + ' saniye'; if (v >= 1 || t <= 0) { stop(); done({ win: v >= 1 }); } });
    const go = () => { v += add; sfx('step'); }; b.querySelector('.big').onpointerdown = e => { e.preventDefault(); go(); }; mkeys = k => { if (k === ' ' || k === 'e') go(); };
  });
}
// yangın söndürme
function mgFire() {
  const need = [14, 18, 24][CFG.dif];
  return modal((b, done) => {
    const fl = '<svg viewBox="0 0 24 24"><path fill="#ff7a2a" d="M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-4 3-5 3-9 2 1 3 3 3 5 1-3 2-6 1-10z"/><path fill="#ffd56a" d="M12 12c1 2 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z"/></svg>';
    html(b, `<h2>Kömürlük yanıyor!</h2><p>Alevlere dokun ve söndür. ${need} alev söndür, altısından fazlası aynı anda yanmasın.</p><p><b class="s"></b></p><div class="fires">${'<button aria-label="Kömür yığını"></button>'.repeat(12)}</div>`);
    const f = [...b.querySelectorAll('.fires button')], on = Array(12).fill(0), s = b.querySelector('.s'); let n = 0, nx = .3, sp = .85, end = 0;
    const put = i => { if (on[i]) { on[i] = 0; f[i].innerHTML = ''; n++; sfx('splash'); } }; f.forEach((e, i) => e.onpointerdown = ev => { ev.preventDefault(); put(i); });
    const stop = raf(d => { nx -= d; if (nx <= 0) { const q = [...on.keys()].filter(i => !on[i]); if (q.length) { const i = q[Math.floor(Math.random() * q.length)]; on[i] = 1; f[i].innerHTML = fl; } sp = Math.max(.42, sp * .965); nx = sp; } const a = on.filter(Boolean).length; s.textContent = `Söndürülen ${n}/${need}, yanan ${a}`; if (!end && (n >= need || a > 6)) { end = 1; stop(); setTimeout(() => done({ win: n >= need }), 350); } });
  });
}
// ritim: üç şerit
function mgDance(title = 'Dans gecesi', text = 'Nota altın çizgiye gelince o şeride bas.') {
  return modal((b, done) => {
    html(b, `<h2>${title}</h2><p>${text}</p><div class="lanes"><div></div><div></div><div></div></div><div class="lb"><button aria-label="Sol">◀</button><button aria-label="Orta">●</button><button aria-label="Sağ">▶</button></div><p class="s"></p>`);
    const ln = [...b.querySelectorAll('.lanes div')], bt = [...b.querySelectorAll('.lb button')], s = b.querySelector('.s'), notes = []; let t = 0, made = 0, sc = 0, over = 0; const N = 26, old = musicMode; musicMode = 'dance';
    const stop = raf(d => { t += d; const h = ln[0].clientHeight; while (made < N && t > made * .56) { const e = document.createElement('b'), l = Math.floor(Math.random() * 3); ln[l].append(e); notes.push({ e, l, y: -30 }); made++; } for (const q of notes) { if (q.x) continue; q.y += d * h / 1.5; q.e.style.top = q.y + 'px'; if (q.y > h) { q.x = 1; q.e.remove(); over++; } } s.textContent = `Doğru adım: ${sc}/${N}`; if (over >= N) { stop(); musicMode = old; done({ win: sc >= N * [.35, .5, .65][CFG.dif], hit: sc }); } });
    const go = l => { const h = ln[0].clientHeight, q = notes.find(q => !q.x && q.l === l && Math.abs(q.y - (h - 57)) < 38); if (q) { q.x = 1; q.e.remove(); over++; sc++; note([392, 494, 587][l], .2, 'triangle', .14); } else sfx('step'); };
    bt.forEach((e, i) => e.onpointerdown = ev => { ev.preventDefault(); go(i); }); mkeys = k => { const i = ['ArrowLeft', 'ArrowDown', 'ArrowRight'].indexOf(k); if (i >= 0) go(i); if (k === ' ' || k === 'ArrowUp') go(1); if (k === 'a') go(0); if (k === 'd') go(2); };
  });
}
// 21
function mgCards(bet) {
  return modal((b, done) => {
    const dk = []; for (let s = 0; s < 4; s++) for (let v = 1; v < 14; v++) dk.push([v, s]); dk.sort(() => Math.random() - .5);
    const val = h => { let t = 0, a = 0; for (const [v] of h) { t += Math.min(v, 10); a += v === 1; } return a && t + 10 <= 21 ? t + 10 : t; }, me = [dk.pop(), dk.pop()], th = [dk.pop(), dk.pop()]; let end = 0;
    const cd = (h, hid) => h.map(([v, s], i) => hid && i ? '<span>?</span>' : `<span class="${s > 1 ? 'r' : ''}">${['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][v]}</span>`).join('');
    const draw = msg => { html(b, `<h2>21 masası</h2><p>Bahis ${bet} şilin. 21'i geçmeden masayı geç.</p><p><b>Masa ${end ? val(th) : ''}</b></p><div class="cards">${cd(th, !end)}</div><p><b>Sen ${val(me)}</b></p><div class="cards">${cd(me)}</div><p>${msg || ''}</p><div class="row">${end ? '<button class="go">Tamam</button>' : '<button class="go">Kart çek</button><button class="alt">Dur</button>'}</div>`); const q = b.querySelectorAll('.row button'); if (end) q[0].onclick = () => done(end); else { q[0].onclick = hit; q[1].onclick = stay; } };
    const fin = (r, m) => { end = r; draw(m); sfx(r === 'win' ? 'good' : r === 'lose' ? 'bad' : 'step'); };
    const hit = () => { me.push(dk.pop()); if (val(me) > 21) fin('lose', '21\'i geçtin. Masa kazandı.'); else draw(); };
    const stay = () => { while (val(th) < 17) th.push(dk.pop()); const a = val(me), t = val(th); if (t > 21 || a > t) fin('win', 'Kazandın!'); else if (a === t) fin('draw', 'Berabere.'); else fin('lose', 'Masa kazandı.'); }; draw();
  });
}

// ---------- Girdi ----------
const K = { left: 0, right: 0 };
function keyClear() { K.left = K.right = 0; document.querySelectorAll('#pad .on').forEach(e => e.classList.remove('on')); }
const KM = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (/^Arrow| /.test(e.key)) e.preventDefault(); if (e.repeat && k !== ' ') return;
  if (e.repeat) return; if (mkeys) return mkeys(k); if (dkeys) { if (k === 'Enter' || k === ' ') e.preventDefault(); return dkeys(k); } if (cineNext) { if (k === ' ' || k === 'Enter' || k === 'ArrowRight') cineNext(); return; } if (busy) return;
  const m = KM[k]; if (m === 'left' || m === 'right') K[m] = 1; else if (m) press(m); if (k === ' ') press(MODE === 'street' ? 'up' : 'act'); if (k === 'e' || k === 'Enter') press('act'); if (k === 'm' && MODE === 'ship') openMap(); if (k === 'j' && MODE === 'ship') openJournal();
});
addEventListener('keyup', e => { const m = KM[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (m === 'left' || m === 'right') K[m] = 0; });
addEventListener('blur', keyClear);
document.querySelectorAll('#pad button').forEach(b => { const k = b.dataset.k, off = () => { b.classList.remove('on'); if (k in K) K[k] = 0; }; b.onpointerdown = e => { e.preventDefault(); if (busy) return; try { b.setPointerCapture(e.pointerId); } catch (_) { } b.classList.add('on'); if (k in K) K[k] = 1; else press(k); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; });
document.addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
$('act').onclick = () => { if (!busy) press('act'); };
$('bsnd').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : .5; $('bsnd').textContent = muted ? 'Sessiz' : 'Ses'; };
let cineNext = null;
