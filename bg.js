/* Modelling clay. The page is a soft clay surface, the material industrial designers shape form in.
   - moving the cursor presses a groove into it like a sculpting tool; the displaced clay rises into a ridge
   - a click leaves a deep thumbprint, ridges and all
   - the clay slowly smooths itself flat again
   The surface is a low resolution height map, lit from the top left and scaled up, so it reads as soft relief.
   Headline letters near the cursor drift away a little, tilt, swell and spring back.
   Touch and reduced motion: plain paper, letters stay put. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* ---------- the clay ---------- */
  const S = 4;                                             // one height cell per 4 css px
  const cv = document.createElement("canvas");
  cv.className = "bg-clay"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  let gw = 0, gh = 0, h = null, tmp = null, img = null;

  function size() {
    gw = Math.ceil(innerWidth / S) + 2; gh = Math.ceil(innerHeight / S) + 2;
    cv.width = gw; cv.height = gh;
    h = new Float32Array(gw * gh); tmp = new Float32Array(gw * gh);
    img = g.createImageData(gw, gh);
  }

  // press a rounded tool in at (x, y) css px: carve down to a sphere, push the clay up around the edge
  function press(x, y, r, depth, thumb) {
    const cx = x / S, cy = y / S, R = r + 5;
    for (let j = Math.max(1, Math.floor(cy - R)); j < Math.min(gh - 1, cy + R); j++) {
      for (let i = Math.max(1, Math.floor(cx - R)); i < Math.min(gw - 1, cx + R); i++) {
        const d = Math.hypot(i - cx, j - cy), k = j * gw + i;
        if (d < r) {
          let t = -depth * Math.sqrt(1 - (d / r) ** 2);
          if (thumb) t += Math.sin(d * 1.6) * 0.7 * (1 - d / r);    // the whorls of a thumbprint
          if (h[k] > t) h[k] = t;
        } else if (d < R) {
          h[k] = Math.min(depth * 0.6, h[k] + depth * 0.09 * (1 - (d - r) / 5));   // the ridge
        }
      }
    }
  }

  // smooth the surface a little each frame and let it settle back to flat; returns how much is still raised or dented
  function relax() {
    let peak = 0;
    for (let j = 1; j < gh - 1; j++) {
      for (let i = 1; i < gw - 1; i++) {
        const k = j * gw + i, v = h[k];
        const lap = h[k - 1] + h[k + 1] + h[k - gw] + h[k + gw] - 4 * v;
        const nv = (v + lap * 0.08) * 0.993;
        tmp[k] = nv; if (Math.abs(nv) > peak) peak = Math.abs(nv);
      }
    }
    [h, tmp] = [tmp, h];
    return peak;
  }

  // light from the top left: faces turned toward it go warm white, faces turned away and hollows go brown
  function shade() {
    const px = img.data; px.fill(0);
    for (let j = 1; j < gh - 1; j++) {
      for (let i = 1; i < gw - 1; i++) {
        const k = j * gw + i, v = h[k];
        const sx = h[k - 1] - h[k + 1], sy = h[k - gw] - h[k + gw];
        const lit = (sx + sy) * 0.5, hollow = Math.max(0, -v) * 0.03;
        if (Math.abs(lit) < 0.02 && hollow < 0.01) continue;
        const o = k * 4;
        if (lit > 0) { px[o] = 255; px[o + 1] = 251; px[o + 2] = 238; px[o + 3] = Math.min(200, lit * 120) * (1 - hollow); }
        else { px[o] = 74; px[o + 1] = 54; px[o + 2] = 30; px[o + 3] = Math.min(150, -lit * 110 + hollow * 255); }
      }
    }
    g.putImageData(img, 0, 0);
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
  let mx = -1e4, my = -1e4, pmx = null, pmy = null, raf = 0, last = 0, life = 0;
  function frame(now) {
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    let busy = false;

    if (life > 0) {
      const peak = relax(); shade();
      life = peak > 0.05 ? life - 1 : 0;
      if (!life) g.clearRect(0, 0, gw, gh); else busy = true;
    }

    const px = mx + scrollX, py = my + scrollY;
    for (const c of chars) {
      if (c.y < scrollY - 200 || c.y > scrollY + innerHeight + 200) continue;   // only letters on screen
      const dx = c.x + c.ox - px, dy = c.y + c.oy - py, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, 1 - d / 130), k2 = k * k;
      // a small nudge away, a slight tilt and swell, pulled home by a fairly firm spring
      c.vx += (dx / d * 3.5 * k2 - c.ox * 0.12) * dt; c.vy += (dy / d * 3.5 * k2 - c.oy * 0.12) * dt;
      c.vr += (c.spin * 18 * k2 - c.rot) * 0.14 * dt;
      c.vs += (1 + k2 * 0.22 - c.s) * 0.18 * dt;
      c.vx *= Math.pow(0.72, dt); c.vy *= Math.pow(0.72, dt); c.vr *= Math.pow(0.7, dt); c.vs *= Math.pow(0.7, dt);
      c.ox += c.vx * dt; c.oy += c.vy * dt; c.rot += c.vr * dt; c.s += c.vs * dt;
      const still = Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.rot) * 0.2 + Math.abs(c.s - 1) * 40 < 0.08 && Math.abs(c.vx) + Math.abs(c.vy) < 0.02 && k === 0;
      if (still) { if (!c.idle) { c.el.style.transform = ""; c.el.style.fontWeight = ""; c.idle = true; } continue; }
      c.idle = false; busy = true;
      c.el.style.transform = `translate(${c.ox.toFixed(1)}px,${c.oy.toFixed(1)}px) rotate(${c.rot.toFixed(1)}deg) scale(${c.s.toFixed(3)})`;
      c.el.style.fontWeight = Math.round(500 + 150 * k);
      const hot = k > 0.6;
      if (hot !== c.hot) { c.hot = hot; c.el.classList.toggle("is-hot", hot); }
    }

    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const blocked = (t) => document.body.classList.contains("locked") || (t.closest && t.closest("a, button, input, textarea, select, label, .book, .fly, .postcard, .nav-pill"));

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (blocked(e.target)) pmx = null;
    else {
      if (pmx !== null) {                                  // draw the tool along the path, not just at each event
        const d = Math.hypot(mx - pmx, my - pmy), n = Math.max(1, Math.ceil(d / (S * 2)));
        for (let i = 1; i <= n; i++) press(pmx + ((mx - pmx) * i) / n, pmy + ((my - pmy) * i) / n, 7, 3.2, false);
        life = 600;
      }
      pmx = mx; pmy = my;
    }
    kick();
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || blocked(e.target)) return;
    press(e.clientX, e.clientY, 13, 7, true); life = 600; kick();
  });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { mx = my = -1e4; pmx = null; kick(); } });
  addEventListener("resize", () => { size(); measure(); kick(); });

  size();
  // measure once the fonts and the hero entrance have settled
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => {
    document.querySelectorAll(".hl").forEach((el) => el.classList.add("is-settled")); measure();
  }, 1700));
})();
