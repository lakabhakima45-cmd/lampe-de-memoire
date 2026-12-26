// La lampe de mémoire · en-tête, pied de page, langues et outils communs à toutes les pages
(() => {
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const LANGS = Object.keys(I18N);
  let lang = LANGS.includes(get('lampe_lang')) ? get('lampe_lang') : 'fr';
  window.T = k => (I18N[lang][k] ?? I18N.fr[k] ?? k);
  window.LANG = () => lang;
  window.esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const NAV = [['/', 'nav_home'], ['/mur', 'nav_wall'], ['/histoire', 'nav_history'], ['/fonctionnement', 'nav_how'], ['/verification', 'nav_verif'], ['/sources', 'nav_sources'], ['/projet', 'nav_project'], ['/historien/', 'nav_hist']];
  const here = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  const head = document.createElement('div');
  head.innerHTML = `<a class="skip" href="#contenu" data-i18n="skip"></a>
  <div class="topbar" role="region" data-i18n-aria="a11y_bar"><div class="in">
    <a href="/accessibilite" class="a11ylink"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2" fill="currentColor"/><path d="M4 8h16M12 8v6m0 0-4 7m4-7 4 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg><span data-i18n="a11y_bar"></span></a>
    <label class="langsel"><span class="sr" data-i18n="lang"></span><select id="langSel">${LANGS.map(l => `<option value="${l}" lang="${l}">${I18N[l]._name}</option>`).join('')}</select></label>
    <button class="btn sm" data-z="-1" data-i18n-aria="zoom_minus">A−</button><button class="btn sm" data-z="1" data-i18n-aria="zoom_plus">A+</button><button class="btn sm" id="hcBtn" aria-pressed="false" data-i18n="hc"></button><button class="btn sm snd" id="sndBtn" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="w" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path class="x" d="M16 9l5 6m0-6-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span id="sndTxt"></span></button>
  </div></div>
  <header class="site"><div class="in"><a class="brand" href="/"><span data-i18n="brand_a"></span> <i data-i18n="brand_b"></i></a>
  <button class="menu" aria-expanded="false" aria-controls="nav" data-i18n="menu"></button>
  <nav id="nav">${NAV.map(([h, k]) => `<a href="${h}" data-i18n="${k}"${(here === h || (h !== '/' && here.startsWith(h.replace(/\/$/, '')))) ? ' aria-current="page"' : ''}${h === '/mur' ? ' class="cta"' : ''}></a>`).join('')}</nav></div></header>`;
  document.body.prepend(...head.childNodes);
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  menu.onclick = () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); };

  const foot = document.createElement('footer');
  foot.className = 'foot';
  foot.innerHTML = `<div class="wrap"><p class="note"><span data-i18n="brand_a"></span> <span data-i18n="brand_b"></span> · <span data-i18n="foot_about"></span></p>
  <p class="note"><a href="/verification" data-i18n="nav_verif"></a> · <a href="/sources" data-i18n="nav_sources"></a> · <a href="/accessibilite" data-i18n="foot_a11y"></a> · <a href="/mentions" data-i18n="foot_legal"></a></p></div>`;
  document.body.append(foot);

  // apply the language to every marked element of the page
  window.applyI18n = (root = document) => {
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', T(el.dataset.i18nAria)));
    root.querySelectorAll('[data-i18n-ph]').forEach(el => el.setAttribute('placeholder', T(el.dataset.i18nPh)));
    root.querySelectorAll('[data-i18n-list]').forEach(el => { el.innerHTML = T(el.dataset.i18nList).map(x => `<li>${esc(x)}</li>`).join(''); });
  };
  function setLang(l) {
    lang = l; set('lampe_lang', l);
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('langSel').value = l;
    applyI18n();
    document.title = (document.querySelector('h1')?.textContent || '') + ' · ' + T('brand_a') + ' ' + T('brand_b');
    window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  document.getElementById('langSel').onchange = e => setLang(e.target.value);

  // display preferences, remembered in this browser only
  let z = +(get('lampe_zoom') || 1);
  const applyZoom = () => { document.querySelector('main').style.zoom = z; };
  document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { z = Math.max(1, Math.min(2, z + (+b.dataset.z) * 0.25)); set('lampe_zoom', z); applyZoom(); });
  const hc = document.getElementById('hcBtn');
  const applyHc = on => { document.body.classList.toggle('hc', on); hc.setAttribute('aria-pressed', on); };
  hc.onclick = () => { const on = !document.body.classList.contains('hc'); set('lampe_hc', on ? '1' : ''); applyHc(on); };
  applyZoom(); applyHc(get('lampe_hc') === '1');

  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t);
  let tt;
  window.toast = s => { t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3500); };
  window.api = async (url, opts = {}) => {
    const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || 'Erreur ' + r.status), { status: r.status, code: data.code });
    return data;
  };
  new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, { childList: true, subtree: true });
  setLang(lang);

  // ---------- ambiance sonore : fabriquée dans le navigateur (aucun fichier son)
  window.SND = (() => {
    let ctx = null, master = null, on = get('lampe_sound') === '1', dropT = null;
    const btn = document.getElementById('sndBtn');
    const label = () => { btn.setAttribute('aria-pressed', on); btn.classList.toggle('off', !on); document.getElementById('sndTxt').textContent = T(on ? 'snd_on' : 'snd_off'); };
    function init() {
      if (ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      // air de la casemate : bruit brun très filtré
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
      const ng = ctx.createGain(); ng.gain.value = .5; src.connect(lp).connect(ng).connect(master); src.start();
      // grondement grave
      const hum = ctx.createOscillator(); hum.frequency.value = 52; const hg = ctx.createGain(); hg.gain.value = .03; hum.connect(hg).connect(master); hum.start();
      // écho de pierre pour les gouttes
      const dl = ctx.createDelay(); dl.delayTime.value = .27; const fb = ctx.createGain(); fb.gain.value = .38; const wet = ctx.createGain(); wet.gain.value = .5;
      dl.connect(fb).connect(dl); dl.connect(wet).connect(master); window.__sndEcho = dl;
    }
    function drop() {
      if (!ctx || !on) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = 1300 + Math.random() * 1100;
      o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .35, t + .14);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07 + Math.random() * .05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .25);
      o.connect(g); g.connect(master); g.connect(window.__sndEcho); o.start(t); o.stop(t + .3);
      dropT = setTimeout(drop, 1400 + Math.random() * 4200);
    }
    function fade(v) { if (!ctx) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(v, t + .8); }
    function start() { init(); if (!ctx) return; ctx.resume(); fade(.55); clearTimeout(dropT); dropT = setTimeout(drop, 600); }
    function stop() { fade(0); clearTimeout(dropT); }
    btn.onclick = () => { on = !on; set('lampe_sound', on ? '1' : ''); label(); on ? start() : stop(); };
    // le navigateur demande un geste avant de jouer un son
    if (on) addEventListener('pointerdown', () => on && start(), { once: true });
    addEventListener('langchange', label); label();
    return {
      chime() { if (!ctx || !on) return; const t = ctx.currentTime; [523.25, 783.99, 1046.5].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(.06, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + 1.4); o.connect(g); g.connect(master); g.connect(window.__sndEcho); o.start(t + i * .09); o.stop(t + i * .09 + 1.5); }); },
      get on() { return on; }
    };
  })();
})();
