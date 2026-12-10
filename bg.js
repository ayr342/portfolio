/* Studio light. The cursor is the lamp in a product photo studio:
   - a warm pool of light follows it and the rest of the room falls a little darker (.lamp, --lx/--ly)
   - the books and the headings cast shadows that swing away from it (--shx/--shy on the wall, --tsx/--tsy per heading)
   - headline letters near it get heavier, as if the light pulls them forward (variable weight 500 to 700)
   Mouse and trackpad only; touch and reduced motion keep the resting light and shadows. */
(() => {
  const lamp = document.createElement("div");
  lamp.className = "lamp"; lamp.setAttribute("aria-hidden", "true");
  document.body.prepend(lamp);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const root = document.documentElement, wall = document.querySelector(".wall");
  const heads = [...document.querySelectorAll(".hero .hl, main .heading-2")];

  // wrap every letter in a span, and every word in a no-wrap span so words never break mid-letter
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

  // cache centres in page coordinates; letters move a little as they thicken, close enough
  let chars = [], boxes = [], wallC = null;
  function measure() {
    const sx = scrollX, sy = scrollY;
    chars = [...document.querySelectorAll(".ch")].map((el) => {
      const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2 + sx, y: r.top + r.height / 2 + sy, w: 500 };
    });
    boxes = heads.map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2 + sx, y: r.top + r.height / 2 + sy }; });
    if (wall) { const r = wall.getBoundingClientRect(); wallC = { x: r.left + r.width / 2 + sx, y: r.top + r.height / 2 + sy }; }
  }

  // shadow offset for something at (x, y) lit from (lx, ly): points away from the light, longer when the light is further
  const cast = (x, y, lx, ly, k, max) => {
    const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy) || 1, len = Math.min(max, d * k);
    return [(dx / d) * len, (dy / d) * len + 2];
  };

  let mx = innerWidth * 0.72, my = innerHeight * 0.28, lx = mx, ly = my, raf = 0;
  function frame() {
    lx += (mx - lx) * 0.14; ly += (my - ly) * 0.14;
    const px = lx + scrollX, py = ly + scrollY;
    root.style.setProperty("--lx", `${lx}px`); root.style.setProperty("--ly", `${ly}px`);
    if (wallC) { const [x, y] = cast(wallC.x, wallC.y, px, py, 0.03, 16); root.style.setProperty("--shx", `${x}px`); root.style.setProperty("--shy", `${y}px`); }
    for (const b of boxes) {
      const [x, y] = cast(b.x, b.y, px, py, 0.025, 14);
      b.el.style.setProperty("--tsx", `${x}px`); b.el.style.setProperty("--tsy", `${y}px`);
    }
    let moving = Math.abs(mx - lx) > 0.5 || Math.abs(my - ly) > 0.5;
    for (const c of chars) {
      if (c.y < scrollY - 200 || c.y > scrollY + innerHeight + 200) continue;   // only letters on screen
      const d = Math.hypot(c.x - px, c.y - py), k = Math.max(0, 1 - d / 240);
      const t = 500 + 200 * k * k, w = c.w + (t - c.w) * 0.2;
      if (Math.abs(w - c.w) > 0.5) { c.w = w; c.el.style.fontWeight = Math.round(w); moving = true; }
    }
    raf = moving ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; kick(); } }, { passive: true });
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => { measure(); kick(); });
  // measure once the fonts and the hero entrance have settled
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { measure(); kick(); }, 1400));
})();
