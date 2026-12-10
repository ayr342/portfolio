/* Zebra analysis. Car and product designers check that a surface flows smoothly by reflecting zebra
   stripes on it in CAD. The page carries very faint vertical stripes; where the cursor sits, a smooth bump
   rises under the paper and the stripes bend around it: spread over the top, bunched at the edge.
   The bump trails the cursor a little and sinks away when the cursor leaves the page.
   Headline letters near the cursor drift away a little, tilt, swell and spring back.
   By default the background is CAD rulers with a drafting grid (see drawRuler); ?bg=zebra shows the stripes.
   Touch and reduced motion: plain paper, letters stay put. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* ---------- the stripes ---------- */
  const GAP = 22, STEP = 8, SIG = 120, PUSH = 0.55;       // stripe spacing, sample step, bump radius, bulge strength
  const RULER = new URLSearchParams(location.search).get("bg") !== "zebra";   // rulers by default, zebra stripes at ?bg=zebra
  const cv = document.createElement("canvas");
  cv.className = "bg-fx"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  let W = 0, H = 0;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth; H = document.documentElement.clientHeight;   // the page area, without the scrollbar, so canvas px match cursor px
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // each stripe is a vertical line; near the bump every point is pushed sideways away from its centre
  function draw(bx, by, amp) {
    g.clearRect(0, 0, W, H);
    g.lineWidth = 1; g.strokeStyle = "rgba(21,19,15,.075)";
    g.beginPath();
    for (let x = (W % GAP) / 2; x < W; x += GAP) {
      const dx = x - bx, near = Math.abs(dx) < SIG * 3 && amp > 0.01;
      g.moveTo(x, 0);
      if (!near) { g.lineTo(x, H); continue; }            // far stripes stay straight, one segment
      for (let y = STEP; y <= H + STEP; y += STEP) {
        const dy = y - by, f = Math.exp(-(dx * dx + dy * dy) / (2 * SIG * SIG));
        g.lineTo(x + dx * PUSH * f * amp, y);
      }
    }
    g.stroke();
  }

  /* ---------- CAD rulers ----------
     Rulers along the top and left edges with ticks every 10px. A cobalt marker rides each ruler with a live
     readout, and faint guide lines cross the page at the cursor, like the guides in Figma or a CAD program. */
  const RW = 18;
  function drawRuler(x, y, amp) {
    g.clearRect(0, 0, W, H);
    // subtle dot grid that lines up with the ruler, one dot every 50px;
    // dots near the cursor drift outward like under a lens, grow a little and tint cobalt
    const R = 160;
    for (let i = 50; i < W; i += 50) for (let j = 50; j < H; j += 50) {
      const dx = i - x, dy = j - y, d = Math.hypot(dx, dy) || 1;
      const k = amp * Math.max(0, 1 - d / R), k2 = k * k * (3 - 2 * k);   // smoothstep falloff
      if (k2 < 0.01) { g.fillStyle = "rgba(21,19,15,.3)"; g.fillRect(i - 0.75, j - 0.75, 1.6, 1.6); continue; }
      const px = i + dx / d * 14 * k2, py = j + dy / d * 14 * k2, r = 0.8 + 1.4 * k2;
      g.fillStyle = `rgba(${Math.round(21 + 15 * k2)},${Math.round(19 + 45 * k2)},${Math.round(15 + 161 * k2)},${0.3 + 0.45 * k2})`;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "rgba(236,231,222,.85)"; g.fillRect(0, 0, W, RW); g.fillRect(0, 0, RW, H);
    g.lineWidth = 1; g.strokeStyle = "rgba(21,19,15,.22)";
    g.beginPath();
    g.moveTo(0, RW + 0.5); g.lineTo(W, RW + 0.5); g.moveTo(RW + 0.5, 0); g.lineTo(RW + 0.5, H);
    for (let i = 0; i < W; i += 10) { const t = i % 100 ? (i % 50 ? 4 : 7) : 11; g.moveTo(i + 0.5, RW); g.lineTo(i + 0.5, RW - t); }
    for (let j = 0; j < H; j += 10) { const t = j % 100 ? (j % 50 ? 4 : 7) : 11; g.moveTo(RW, j + 0.5); g.lineTo(RW - t, j + 0.5); }
    g.stroke();
    g.fillStyle = "rgba(21,19,15,.4)"; g.font = "500 8px 'Space Grotesk', sans-serif"; g.textBaseline = "top";
    for (let i = 100; i < W; i += 100) g.fillText(i, i + 2, 2);
    g.save(); g.rotate(-Math.PI / 2);
    for (let j = 100; j < H; j += 100) g.fillText(j, -j + 2, 2);
    g.restore();
    if (amp < 0.02) return;
    g.strokeStyle = `rgba(36,64,176,${0.22 * amp})`;           // guides across the page
    g.setLineDash([3, 5]); g.beginPath();
    g.moveTo(Math.round(x) + 0.5, RW); g.lineTo(Math.round(x) + 0.5, H);
    g.moveTo(RW, Math.round(y) + 0.5); g.lineTo(W, Math.round(y) + 0.5);
    g.stroke(); g.setLineDash([]);
    g.fillStyle = `rgba(36,64,176,${0.9 * amp})`;             // markers on the rulers
    g.beginPath(); g.moveTo(x, RW); g.lineTo(x - 4, RW - 6); g.lineTo(x + 4, RW - 6); g.fill();
    g.beginPath(); g.moveTo(RW, y); g.lineTo(RW - 6, y - 4); g.lineTo(RW - 6, y + 4); g.fill();
    g.font = "500 10px 'Space Grotesk', sans-serif"; g.textBaseline = "alphabetic";
    g.fillText(Math.round(x), x + 7, RW - 5);
    g.save(); g.translate(RW - 5, y - 7); g.rotate(-Math.PI / 2); g.fillText(Math.round(y), 0, 0); g.restore();
  }

  /* ---------- headline letters ---------- */
  const heads = [...document.querySelectorAll(".hero .hl, main .heading-2")];
  heads.forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const wd = document.createElement("span"); wd.className = "wd";
        for (const c of part) { const ch = document.createElement("span"); ch.className = "ch"; ch.textContent = c; wd.append(ch); }
        frag.append(wd);
      });
      n.replaceWith(frag);
    });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());   // read as words, not letters
  });

  let chars = [];
  function measure() {   // rest centres in page coordinates; every letter gets its own tilt direction
    chars = [...document.querySelectorAll(".ch")].map((el) => {
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY,
        ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, vr: 0, s: 1, vs: 0, spin: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.6), hot: false, idle: true };
    });
  }

  /* ---------- one loop ---------- */
  let mx = -1e4, my = -1e4, bx = -1e4, by = -1e4, amp = 0, ampT = 0, raf = 0, last = 0;
  function frame(now) {
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    let busy = false;

    // the bump follows the cursor on a soft lag and grows or sinks smoothly
    const lag = RULER ? 1 / dt : 0.1;   // rulers: no lag, so the guides cross exactly under the cursor dot
    bx += (mx - bx) * lag * dt; by += (my - by) * lag * dt; amp += (ampT - amp) * 0.06 * dt;
    if (Math.abs(mx - bx) > 0.3 || Math.abs(my - by) > 0.3 || Math.abs(ampT - amp) > 0.004) busy = true;
    if (RULER) drawRuler(bx, by, amp); else draw(bx, by, amp);

    const px = mx + scrollX, py = my + scrollY;
    for (const c of chars) {
      if (c.y < scrollY - 200 || c.y > scrollY + innerHeight + 200) continue;   // only letters on screen
      const dx = c.x + c.ox - px, dy = c.y + c.oy - py, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, 1 - d / 130), k2 = k * k;
      // a small nudge away, a slight tilt and swell, pulled home by a fairly firm spring
      c.vx += (dx / d * 2 * k2 - c.ox * 0.12) * dt; c.vy += (dy / d * 2 * k2 - c.oy * 0.12) * dt;
      c.vr += (c.spin * 9 * k2 - c.rot) * 0.14 * dt;
      c.vs += (1 + k2 * 0.12 - c.s) * 0.18 * dt;
      c.vx *= Math.pow(0.72, dt); c.vy *= Math.pow(0.72, dt); c.vr *= Math.pow(0.7, dt); c.vs *= Math.pow(0.7, dt);
      c.ox += c.vx * dt; c.oy += c.vy * dt; c.rot += c.vr * dt; c.s += c.vs * dt;
      const still = Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.rot) * 0.2 + Math.abs(c.s - 1) * 40 < 0.08 && Math.abs(c.vx) + Math.abs(c.vy) < 0.02 && k === 0;
      if (still) { if (!c.idle) { c.el.style.transform = ""; c.el.style.fontWeight = ""; c.idle = true; } continue; }
      c.idle = false; busy = true;
      c.el.style.transform = `translate(${c.ox.toFixed(1)}px,${c.oy.toFixed(1)}px) rotate(${c.rot.toFixed(1)}deg) scale(${c.s.toFixed(3)})`;
      c.el.style.fontWeight = Math.round(500 + 100 * k);
      const hot = k > 0.6;
      if (hot !== c.hot) { c.hot = hot; c.el.classList.toggle("is-hot", hot); }
    }

    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (bx < -1e3) { bx = e.clientX; by = e.clientY; }    // first move: the bump starts under the cursor
    mx = e.clientX; my = e.clientY;
    ampT = document.body.classList.contains("locked") ? 0 : 1;
    kick();
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { ampT = 0; kick(); } });
  addEventListener("resize", () => { size(); measure(); if (RULER) drawRuler(bx, by, amp); kick(); });

  size(); if (RULER) drawRuler(0, 0, 0); else draw(0, 0, 0);
  // measure once the fonts and the hero entrance have settled
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => {
    document.querySelectorAll(".hl").forEach((el) => el.classList.add("is-settled")); measure();
  }, 1700));
})();
