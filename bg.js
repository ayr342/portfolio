/* Rub to reveal: Aryan's real sketch sheets sit hidden under the paper. Moving the cursor works like
   rubbing a pencil over paper laid on top of them (frottage): graphite hatching builds up where you rub,
   the drawings underneath show through, and it all settles back under the paper after a few seconds.
   Rubbing the same spot again makes it darker. Mouse and trackpad only, off with reduced motion. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const SHEETS = ["anchor-sketches", "fs-sketches", "es-sketch2", "watch-sketch3", "pk-sketch1", "sk-device", "es-sketch1", "watch-sketch1"];
  const out = document.createElement("canvas");             // what you see
  out.className = "bg-sketch"; out.setAttribute("aria-hidden", "true");
  document.body.prepend(out);
  const o = out.getContext("2d");
  const sheet = document.createElement("canvas"), s = sheet.getContext("2d");   // the hidden drawings, hatched
  const mask = document.createElement("canvas"), m = mask.getContext("2d");     // how much has been rubbed, where
  const MS = 0.5;                                           // the mask is half resolution, it is soft anyway
  let W = 0, H = 0, imgs = [], ready = false, life = 0, raf = 0, lx = null, ly = null;

  // a pencil-hatching tile: short diagonal strokes of uneven weight
  const tile = document.createElement("canvas"); tile.width = tile.height = 96;
  const t = tile.getContext("2d");
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 96, y = Math.random() * 96, len = 10 + Math.random() * 26;
    t.strokeStyle = `rgba(40,36,30,${0.08 + Math.random() * 0.16})`; t.lineWidth = 0.6 + Math.random() * 0.9;
    for (const dx of [-96, 0, 96]) for (const dy of [-96, 0, 96]) {    // wrap so the tile repeats without seams
      t.beginPath(); t.moveTo(x + dx, y + dy); t.lineTo(x + dx + len * 0.8, y + dy - len * 0.6); t.stroke();
    }
  }

  // lay the sheets across the wall like pages pinned side by side, each a little crooked
  function buildSheet() {
    sheet.width = W; sheet.height = H;
    s.fillStyle = "#fff"; s.fillRect(0, 0, W, H);
    const cw = Math.max(380, Math.min(560, W / 2.6)), ch = cw * 0.68;
    let n = 0;
    for (let y = -ch * 0.2, row = 0; y < H; y += ch * 0.92, row++) {
      for (let x = (row % 2) * -cw * 0.45; x < W; x += cw * 0.95) {
        const im = imgs[n++ % imgs.length];
        const k = Math.min(cw / im.width, ch / im.height) * 0.98;
        s.save();
        s.translate(x + cw / 2, y + ch / 2); s.rotate(((n * 37) % 7 - 3) * 0.012);
        s.globalCompositeOperation = "multiply"; s.filter = "grayscale(1) contrast(1.6)";
        s.drawImage(im, (-im.width * k) / 2, (-im.height * k) / 2, im.width * k, im.height * k);
        s.restore();
      }
    }
    s.globalCompositeOperation = "multiply"; s.filter = "none";
    s.fillStyle = s.createPattern(tile, "repeat"); s.fillRect(0, 0, W, H);
    s.globalCompositeOperation = "source-over";
  }

  function size() {
    W = innerWidth; H = innerHeight;
    out.width = W; out.height = H;
    mask.width = Math.ceil(W * MS); mask.height = Math.ceil(H * MS);
    if (ready) buildSheet();
  }

  // one dab of the pencil: soft at the edge, so repeated passes build up
  function dab(x, y, r, a) {
    const g = m.createRadialGradient(x * MS, y * MS, 0, x * MS, y * MS, r * MS);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = g; m.beginPath(); m.arc(x * MS, y * MS, r * MS, 0, Math.PI * 2); m.fill();
  }
  function rub(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(d / 8));
    const a = Math.min(0.2, 0.05 + d / 900);                // quick strokes lay down a little more
    for (let i = 1; i <= steps; i++) {
      const f = i / steps, j = (Math.random() - 0.5) * 18;  // a hand is never perfectly steady
      dab(x0 + (x1 - x0) * f + j, y0 + (y1 - y0) * f - j, 64 + Math.random() * 18, a);
    }
    life = 360; kick();
  }

  function frame() {
    m.globalCompositeOperation = "destination-out";          // the paper slowly settles back
    m.fillStyle = "rgba(0,0,0,0.018)"; m.fillRect(0, 0, mask.width, mask.height);
    m.globalCompositeOperation = "source-over";
    o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, W, H);
    o.drawImage(sheet, 0, 0);
    o.globalCompositeOperation = "destination-in";
    o.drawImage(mask, 0, 0, W, H);
    raf = --life > 0 ? requestAnimationFrame(frame) : (o.clearRect(0, 0, W, H), m.clearRect(0, 0, mask.width, mask.height), 0);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // a short scribble on load, so people find out the paper can be rubbed
  function hint() {
    const x0 = W * 0.06, x1 = W * 0.42, y = H * 0.88, pts = [];
    for (let i = 0; i <= 14; i++) pts.push([x0 + ((x1 - x0) * i) / 14, y + (i % 2 ? -34 : 34)]);
    let i = 0;
    const step = () => { if (++i >= pts.length) return; rub(...pts[i - 1], ...pts[i]); setTimeout(step, 40); };
    step();
  }

  addEventListener("resize", size);
  size();

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !ready) return;
    if (document.body.classList.contains("locked") || e.target.closest("a, button, input, textarea, .book, .fly, .postcard, .nav-pill")) { lx = null; return; }
    if (lx !== null) rub(lx, ly, e.clientX, e.clientY);
    lx = e.clientX; ly = e.clientY;
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) lx = null; });

  // fetch the sheets only after the page itself has loaded
  addEventListener("load", () => {
    Promise.all(SHEETS.map((n) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `assets/img/${n}.jpg`; })))
      .then((list) => {
        imgs = list.filter(Boolean); if (!imgs.length) return;
        ready = true; buildSheet(); setTimeout(hint, 900);
      });
  });
})();
