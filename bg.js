/* Workbench. Loose parts (gears, hex nuts, washers, screws, springs) lie on the page in ink.
   - the cursor shoves them: they slide, spin and bounce off the screen edges; a fast swipe flings them
   - hold the mouse down on empty space and the cursor becomes a magnet that pulls every part in;
     let go and they burst outward
   - headline letters near the cursor get shoved away, spin, swell, turn bold and wobble back on springs
   Touch and reduced motion: the parts lie still and the letters stay put. */
(() => {
  const cv = document.createElement("canvas");
  cv.className = "bg-parts"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  const live = !matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const INK = "rgba(21,19,15,.5)", COBALT = "rgba(36,64,176,.75)";
  const TAU = Math.PI * 2;

  /* ---------- the parts, drawn around (0,0) at size r ---------- */
  const DRAW = {
    gear(r) {
      const n = 9, ro = r, ri = r * 0.78;
      g.beginPath();
      for (let i = 0; i < n * 4; i++) {
        const a = (i / (n * 4)) * TAU, rr = i % 4 < 2 ? ro : ri;
        i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath(); g.stroke();
      g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.stroke();
    },
    nut(r) {
      g.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.stroke();
      g.beginPath(); g.arc(0, 0, r * 0.45, 0, TAU); g.stroke();
    },
    washer(r) {
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, 0, r * 0.42, 0, TAU); g.stroke();
    },
    screw(r) {
      g.beginPath(); g.moveTo(-r * 0.45, -r); g.lineTo(r * 0.45, -r); g.lineTo(r * 0.45, -r * 0.7); g.lineTo(-r * 0.45, -r * 0.7); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.2, -r * 0.7);
      for (let i = 0; i < 6; i++) g.lineTo(i % 2 ? -r * 0.2 : r * 0.2, -r * 0.7 + (i + 1) * r * 0.26);
      g.lineTo(0, r); g.stroke();
    },
    spring(r) {
      g.beginPath(); g.moveTo(-r, 0);
      for (let i = 0; i < 8; i++) g.lineTo(-r + (i + 0.5) * (r / 4), i % 2 ? r * 0.4 : -r * 0.4);
      g.lineTo(r, 0); g.stroke();
    },
  };
  const TYPES = Object.keys(DRAW);

  let W = 0, H = 0, parts = [];
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const first = !W;
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (first) {
      const n = Math.round(Math.min(46, Math.max(18, (W * H) / 36000)));
      parts = Array.from({ length: n }, (_, i) => ({
        type: TYPES[i % TYPES.length], r: 9 + Math.random() * 13,
        x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0,
        a: Math.random() * TAU, va: 0, hot: i % 7 === 0,
      }));
    } else parts.forEach((p) => { p.x = Math.min(W, p.x); p.y = Math.min(H, p.y); });
    draw();
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    g.lineWidth = 1.4; g.lineJoin = "round"; g.lineCap = "round";
    for (const p of parts) {
      g.save(); g.translate(p.x, p.y); g.rotate(p.a);
      g.strokeStyle = p.hot ? COBALT : INK;
      DRAW[p.type](p.r);
      g.restore();
    }
  }

  addEventListener("resize", size);
  size();
  if (!live) return;

  /* ---------- headline letters ---------- */
  const heads = [...document.querySelectorAll(".hero .hl, main .heading-2")];
  heads.forEach((h) => {
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [];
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
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());   // read as words, not letters
  });

  let chars = [];
  function measure() {   // rest centres in page coordinates; every letter gets its own spin direction
    chars = [...document.querySelectorAll(".ch")].map((el) => {
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY,
        ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, vr: 0, s: 1, vs: 0, spin: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random()), hot: false, idle: true };
    });
  }

  /* ---------- one loop for parts and letters ---------- */
  let mx = -1e4, my = -1e4, pmx = mx, pmy = my, cvx = 0, cvy = 0, magnet = false, raf = 0, last = 0;
  function frame(now) {
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    cvx = (mx - pmx) / dt; cvy = (my - pmy) / dt; pmx = mx; pmy = my;
    let busy = magnet;

    for (const p of parts) {
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1;
      if (magnet) {                                   // pull in, and swirl a little so they orbit before landing
        const f = Math.min(1.6, 900 / (d + 60));
        p.vx += (-dx / d * f - dy / d * f * 0.35) * dt; p.vy += (-dy / d * f + dx / d * f * 0.35) * dt;
      } else if (d < 90 + p.r) {                      // shoved by the cursor, plus some of its speed
        const k = 1 - d / (90 + p.r);
        p.vx += (dx / d * 2.2 * k + cvx * 0.14 * k) * dt; p.vy += (dy / d * 2.2 * k + cvy * 0.14 * k) * dt;
        p.va += ((cvx * dy - cvy * dx) / d) * 0.0025 * k * dt;
      }
      p.vx *= Math.pow(0.93, dt); p.vy *= Math.pow(0.93, dt); p.va *= Math.pow(0.94, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va + p.vx * 0.004) * dt;
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * 0.7; } else if (p.x > W - p.r) { p.x = W - p.r; p.vx = -Math.abs(p.vx) * 0.7; }
      if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) * 0.7; } else if (p.y > H - p.r) { p.y = H - p.r; p.vy = -Math.abs(p.vy) * 0.7; }
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) * 20 > 0.05) busy = true;
    }
    draw();

    const px = mx + scrollX, py = my + scrollY;
    for (const c of chars) {
      if (c.y < scrollY - 200 || c.y > scrollY + innerHeight + 200) continue;   // only letters on screen
      const dx = c.x + c.ox - px, dy = c.y + c.oy - py, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, 1 - d / 170), k2 = k * k;
      // pushed away from the cursor, pulled home by a loose spring: they overshoot and wobble
      c.vx += (dx / d * 9 * k2 - c.ox * 0.09) * dt; c.vy += (dy / d * 9 * k2 - c.oy * 0.09) * dt;
      c.vr += (c.spin * 70 * k2 - c.rot) * 0.12 * dt;
      c.vs += (1 + k2 * 0.7 - c.s) * 0.16 * dt;
      c.vx *= Math.pow(0.8, dt); c.vy *= Math.pow(0.8, dt); c.vr *= Math.pow(0.78, dt); c.vs *= Math.pow(0.75, dt);
      c.ox += c.vx * dt; c.oy += c.vy * dt; c.rot += c.vr * dt; c.s += c.vs * dt;
      const still = Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.rot) * 0.2 + Math.abs(c.s - 1) * 40 < 0.08 && Math.abs(c.vx) + Math.abs(c.vy) < 0.02 && k === 0;
      if (still) { if (!c.idle) { c.el.style.transform = ""; c.el.style.fontWeight = ""; c.idle = true; } continue; }
      c.idle = false; busy = true;
      c.el.style.transform = `translate(${c.ox.toFixed(1)}px,${c.oy.toFixed(1)}px) rotate(${c.rot.toFixed(1)}deg) scale(${c.s.toFixed(3)})`;
      c.el.style.fontWeight = Math.round(500 + 200 * k);
      const hot = k > 0.55;
      if (hot !== c.hot) { c.hot = hot; c.el.classList.toggle("is-hot", hot); }
    }

    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (mx < -1e3) { pmx = e.clientX; pmy = e.clientY; }
    mx = e.clientX; my = e.clientY; kick();
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || document.body.classList.contains("locked")) return;
    if (e.target.closest("a, button, input, textarea, select, label, .book, .fly, .postcard, .nav-pill, .ch")) return;
    magnet = true; kick();
  });
  addEventListener("pointerup", () => {
    if (!magnet) return;
    magnet = false;
    for (const p of parts) {                           // burst: everything near the magnet flies outward
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 420) * 26;
      p.vx += (dx / d) * f + (Math.random() - 0.5) * 4; p.vy += (dy / d) * f + (Math.random() - 0.5) * 4; p.va += (Math.random() - 0.5) * 0.5;
    }
    kick();
  });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { mx = my = -1e4; magnet = false; kick(); } });
  addEventListener("resize", () => { measure(); kick(); });
  // measure once the fonts and the hero entrance have settled
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { document.querySelectorAll(".hl").forEach((h) => h.classList.add("is-settled")); measure(); }, 1700));
})();
