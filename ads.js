'use strict';
// ---------- CrazyGames reklamı: yalnızca kaybedilen sonda ----------
// SDK yalnızca CrazyGames üzerinde yüklenir; başka yerde oyun hiçbir şey istemez
let cgReady = null;
if (/crazygames/i.test(location.hostname + location.search + document.referrer)) cgReady = new Promise(done => {
  const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
  s.onload = async () => { try { await window.CrazyGames.SDK.init(); done(window.CrazyGames.SDK); } catch (e) { done(null); } };
  s.onerror = () => done(null); document.head.appendChild(s);
});
async function lostAd() {
  const sdk = await Promise.race([cgReady, wait(3000).then(() => null)]);
  if (!sdk) return;
  const wasMuted = muted, block = document.createElement('div'), stop = e => { e.stopImmediatePropagation(); e.preventDefault(); };
  block.id = 'adwait'; block.style.cssText = 'position:fixed;inset:0;z-index:2147481000';
  const quiet = q => { muted = q; if (master) master.gain.value = q ? 0 : .5; SONG.muted = q || !CFG.mus; };
  await new Promise(done => {
    let over = false, timer = 0;
    const end = () => { if (over) return; over = true; clearTimeout(timer); quiet(wasMuted); block.remove(); removeEventListener('keydown', stop, true); done(); };
    document.body.appendChild(block); addEventListener('keydown', stop, true);
    timer = setTimeout(end, 8000); // reklam hiç başlamazsa oyun takılmasın
    try { sdk.ad.requestAd('midgame', { adStarted: () => { clearTimeout(timer); quiet(true); }, adFinished: end, adError: end }); } catch (e) { end(); }
  });
}
