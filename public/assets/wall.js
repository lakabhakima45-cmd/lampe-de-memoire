// La lampe de mémoire · le mur dans le noir et la lampe (canvas)
// makeWall(canvas, messages, options) → contrôle du mur : changer de casemate, indice, comparaison avant / aujourd'hui.
window.makeWall = function (canvas, messages, { auto = false, seed: seed0 = 7, onFound = () => {}, onOpen = () => {} } = {}) {
  const W = 1280, H = 720, g = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  let seed = seed0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const base = document.createElement('canvas'); base.width = W; base.height = H;   // la pierre seule
  const ink = document.createElement('canvas'); ink.width = W; ink.height = H;      // les écritures seules
  const tex = document.createElement('canvas'); tex.width = W; tex.height = H;      // les deux ensemble
  let msgs = messages, wallSeed = seed0;

  function drawStone(t, s) {
    seed = s; t.fillStyle = '#5b5146'; t.fillRect(0, 0, W, H);
    let y = 0, row = 0;
    while (y < H) { const bh = 80 + rnd() * 30; let x = -(row % 2) * 70; while (x < W) { const bw = 120 + rnd() * 80; t.fillStyle = `hsl(32,${10 + rnd() * 8}%,${38 + rnd() * 12}%)`; t.fillRect(x + 2, y + 2, bw - 4, bh - 4); x += bw; } y += bh; row++; }
    const id = t.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 40; d[i] += n; d[i + 1] += n; d[i + 2] += n * .9; }
    t.putImageData(id, 0, 0);
    for (let i = 0; i < 300; i++) { t.strokeStyle = `rgba(30,24,18,${.1 + rnd() * .25})`; t.lineWidth = .5 + rnd(); t.beginPath(); const x = rnd() * W, yy = rnd() * H; t.moveTo(x, yy); t.lineTo(x + (rnd() - .5) * 60, yy + (rnd() - .5) * 30); t.stroke(); }
  }
  // une écriture ; « damaged » remplace les lettres perdues par une tache
  function drawMessage(t, m, color, clean = false) {
    t.save(); t.translate(m.x, m.y); t.fillStyle = t.strokeStyle = color; t.textAlign = 'center'; t.lineCap = 'round'; t.direction = 'ltr';
    if (m.special) {
      t.font = 'italic 500 64px Lora, Georgia, serif'; t.fillText('17', 0, 40); t.lineWidth = 4; t.beginPath(); t.moveTo(-46, 22); t.lineTo(48, 8); t.stroke();
      t.font = 'italic 600 60px Lora, Georgia, serif'; t.fillText('18', 4, -40);
    } else if (m.kind === 'tally') {
      t.lineWidth = 4; let x = -150; [5, 5, 3].forEach(n => { for (let i = 0; i < n; i++) { t.beginPath(); t.moveTo(x, -26 + (i % 2) * 3); t.lineTo(x + 2, 26); t.stroke(); x += 16; } x += 26; });
    } else {
      t.rotate(m.r); t.font = `italic ${m.size}px Lora, Georgia, serif`;
      const s = (m.damaged && !clean) ? m.damaged : m.graffiti;
      if (m.damaged && !clean) {
        const w = t.measureText(s).width; let x = -w / 2; t.textAlign = 'left';
        for (const ch of s) { const cw = t.measureText(ch).width; if (ch === '?') { t.save(); t.globalAlpha = .35; t.fillRect(x + 1, -m.size * .55, cw - 2, m.size * .6); t.restore(); } else t.fillText(ch, x, 0); x += cw; }
      } else t.fillText(s, 0, 0);
    }
    t.restore();
  }
  function build() {
    drawStone(base.getContext('2d', { willReadFrequently: true }), wallSeed);
    const ic = ink.getContext('2d'); ic.clearRect(0, 0, W, H);
    for (const m of msgs) drawMessage(ic, m, 'rgba(232,222,200,.82)');
    const tc = tex.getContext('2d'); tc.drawImage(base, 0, 0); tc.drawImage(ink, 0, 0);
  }
  const dark = document.createElement('canvas'); dark.width = W; dark.height = H; const dg = dark.getContext('2d');
  const lamp = { x: 200, y: 600, tx: 200, ty: 600 }, R = 130, found = new Set();
  let allOn = false, newDots = new Set(), stop = false, hint = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(ts) {
    if (stop) return;
    if (auto) { const s = ts / 1000; lamp.tx = 640 + Math.sin(s * .5) * 420; lamp.ty = 360 + Math.sin(s * .37 + 1) * 210; if (reduce) { lamp.tx = 640; lamp.ty = 370; } }
    lamp.x += (lamp.tx - lamp.x) * .14; lamp.y += (lamp.ty - lamp.y) * .14;
    g.drawImage(tex, 0, 0);
    if (!allOn) {
      dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H); dg.fillStyle = 'rgba(10,8,6,.965)'; dg.fillRect(0, 0, W, H);
      dg.globalCompositeOperation = 'destination-out'; const gr = dg.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, R);
      gr.addColorStop(0, '#000'); gr.addColorStop(.55, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = gr; dg.beginPath(); dg.arc(lamp.x, lamp.y, R, 0, 7); dg.fill();
      g.drawImage(dark, 0, 0);
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, R); gl.addColorStop(0, 'rgba(224,151,43,.16)'); gl.addColorStop(1, 'rgba(224,151,43,0)'); g.fillStyle = gl; g.fillRect(lamp.x - R, lamp.y - R, 2 * R, 2 * R); g.restore();
    }
    for (const m of msgs) {
      if (!found.has(m.id) && Math.hypot(lamp.x - m.x, lamp.y - m.y) < R * .6) { found.add(m.id); onFound(m); }
      if (newDots.has(m.id)) { g.beginPath(); g.arc(m.x + (m.special ? 60 : 50), m.y - (m.special ? 60 : 30), 6, 0, 7); g.fillStyle = '#E0972B'; g.fill(); }
    }
    if (hint && ts < hint.until) { // un cercle qui pulse autour de la zone à éclairer
      const p = ((ts - hint.start) % 1200) / 1200; g.beginPath(); g.arc(hint.x, hint.y, 60 + p * 90, 0, 7); g.strokeStyle = `rgba(224,151,43,${.75 * (1 - p)})`; g.lineWidth = 4; g.stroke();
    } else hint = null;
    if (!auto) { g.beginPath(); g.arc(lamp.x, lamp.y, 7, 0, 7); g.fillStyle = 'rgba(255,246,230,.9)'; g.fill(); }
    requestAnimationFrame(frame);
  }
  const toWall = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const nearest = (x, y, max = 100) => { let best = null, bd = max; for (const m of msgs) { const d = Math.hypot(x - m.x, y - (m.y - (m.special ? 10 : 8))); if (d < bd) { bd = d; best = m; } } return best; };
  const open = m => { if (!found.has(m.id)) { found.add(m.id); onFound(m); } onOpen(m); };
  if (!auto) {
    canvas.addEventListener('pointermove', e => { [lamp.tx, lamp.ty] = toWall(e); });
    canvas.addEventListener('pointerdown', e => { [lamp.tx, lamp.ty] = toWall(e); });
    canvas.addEventListener('click', e => { const [x, y] = toWall(e); const m = nearest(x, y); if (m && (allOn || Math.hypot(lamp.x - m.x, lamp.y - m.y) < R)) open(m); });
    canvas.addEventListener('keydown', e => {
      const s = 40, k = e.key;
      if (k === 'ArrowLeft') lamp.tx -= s; else if (k === 'ArrowRight') lamp.tx += s; else if (k === 'ArrowUp') lamp.ty -= s; else if (k === 'ArrowDown') lamp.ty += s;
      else if (k === 'Enter' || k === ' ') { const m = nearest(lamp.x, lamp.y, R); if (m) open(m); e.preventDefault(); return; }
      else return;
      e.preventDefault(); lamp.tx = Math.max(0, Math.min(W, lamp.tx)); lamp.ty = Math.max(0, Math.min(H, lamp.ty));
    });
  }
  // « Avant / Aujourd'hui » : deux vues du même morceau de mur
  function snapshot(m, w = 560, h = 300) {
    const cx = Math.max(w / 2, Math.min(W - w / 2, m.x)), cy = Math.max(h / 2, Math.min(H - h / 2, m.y - 10)), sx = cx - w / 2, sy = cy - h / 2;
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const then = mk(), now = mk(), a = then.getContext('2d'), b = now.getContext('2d');
    // 1944 : pierre plus claire, écriture nette au crayon
    a.filter = 'sepia(.7) brightness(1.25) contrast(.9)'; a.drawImage(base, sx, sy, w, h, 0, 0, w, h); a.filter = 'none';
    a.translate(-sx, -sy); drawMessage(a, m, 'rgba(40,30,20,.9)', true);
    // aujourd'hui : pierre sombre, écriture effacée, fissures, taches
    b.drawImage(base, sx, sy, w, h, 0, 0, w, h); b.fillStyle = 'rgba(15,12,9,.35)'; b.fillRect(0, 0, w, h);
    b.save(); b.globalAlpha = .38; b.translate(-sx, -sy); drawMessage(b, m, 'rgba(232,222,200,.9)'); b.restore();
    seed = (m.x * 31 + m.y) | 0 || 3;
    for (let i = 0; i < 9; i++) { b.strokeStyle = 'rgba(12,9,6,.55)'; b.lineWidth = 1.2; b.beginPath(); let x = rnd() * w, y = rnd() * h; b.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (rnd() - .5) * 40; y += rnd() * 22; b.lineTo(x, y); } b.stroke(); }
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h, r = 6 + rnd() * 26; const gr = b.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(20,15,10,.5)'); gr.addColorStop(1, 'rgba(20,15,10,0)'); b.fillStyle = gr; b.fillRect(x - r, y - r, 2 * r, 2 * r); }
    return { then, now };
  }
  build();
  if (document.fonts) document.fonts.ready.then(build);
  requestAnimationFrame(frame);
  return {
    found,
    setAll(on) { allOn = on; if (on) msgs.forEach(m => { if (!found.has(m.id)) { found.add(m.id); onFound(m); } }); },
    setWall(list, s) { msgs = list; wallSeed = s; build(); lamp.tx = lamp.x = 200; lamp.ty = lamp.y = 600; if (allOn) this.setAll(true); },
    hint(id) { const m = msgs.find(x => x.id === id); if (m) { const now = performance.now(); hint = { x: m.x, y: m.y - 10, start: now, until: now + 4800 }; } },
    snapshot, markNew(ids) { newDots = new Set(ids); }, destroy() { stop = true; }
  };
};
