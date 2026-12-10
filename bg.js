/* Zebra analysis. Car and product designers check that a surface flows smoothly by reflecting zebra
   stripes on it in CAD. The page carries very faint vertical stripes; where the cursor sits, a smooth bump
   rises under the paper and the stripes bend around it: spread over the top, bunched at the edge.
   The bump trails the cursor a little and sinks away when the cursor leaves the page.
   Headline letters near the cursor drift away a little, tilt, swell and spring back.
   Touch and reduced motion: plain paper, letters stay put. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  /* ---------- the stripes ---------- */
  const GAP = 22, STEP = 8, SIG = 120, PUSH = 0.55;       // stripe spacing, sample step, bump radius, bulge strength
  const cv = document.createElement("canvas");
  cv.className = "bg-zebra"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  let W = 0, H = 0;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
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
    bx += (mx - bx) * 0.1 * dt; by += (my - by) * 0.1 * dt; amp += (ampT - amp) * 0.06 * dt;
    if (Math.abs(mx - bx) > 0.3 || Math.abs(my - by) > 0.3 || Math.abs(ampT - amp) > 0.004) busy = true;
    draw(bx, by, amp);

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

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    if (bx < -1e3) { bx = e.clientX; by = e.clientY; }    // first move: the bump starts under the cursor
    mx = e.clientX; my = e.clientY;
    ampT = document.body.classList.contains("locked") ? 0 : 1;
    kick();
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { ampT = 0; kick(); } });
  addEventListener("resize", () => { size(); measure(); kick(); });

  size(); draw(0, 0, 0);
  // measure once the fonts and the hero entrance have settled
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => {
    document.querySelectorAll(".hl").forEach((el) => el.classList.add("is-settled")); measure();
  }, 1700));
})();
