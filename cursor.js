/* Liquid lens cursor, shared by the portfolio and every product showcase.
   A dot that tracks the pointer 1:1, and a lens ring that follows on a spring, stretches with speed,
   fills and pulls toward buttons, and turns into a label over books. Inverted (difference blend),
   so it stays visible on light, dark and coloured pages. Mouse and trackpad only. */
(() => {
  if (!matchMedia("(pointer: fine)").matches || window.__cx) return;
  window.__cx = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
html.cx-on, html.cx-on * { cursor: none !important; }
.cx-dot, .cx-ring, .cx-tag { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; will-change: transform; transition: opacity .3s cubic-bezier(.22,1,.36,1); }
.cx-dot { width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 9999px; background: #fff; mix-blend-mode: difference; }
.cx-ring { width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 9999px; border: 2px solid #fff; mix-blend-mode: difference;
  transition: opacity .3s cubic-bezier(.22,1,.36,1), background-color .3s cubic-bezier(.22,1,.36,1); }
.cx-ring.is-fill { background: #fff; }
.cx-tag { width: 88px; height: 88px; margin: -44px 0 0 -44px; border-radius: 9999px; display: grid; place-items: center;
  background: var(--cx-accent, #d9531e); color: #fff; font: 700 12px/16px Archivo, system-ui, sans-serif; font-variation-settings: "wdth" 112; text-transform: uppercase; letter-spacing: .02em;
  box-shadow: 0 12px 32px -12px rgba(0,0,0,.45); }
.cx-gone { opacity: 0 !important; }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const mk = (c) => { const d = document.createElement("div"); d.className = c + " cx-gone"; d.setAttribute("aria-hidden", "true"); document.body.appendChild(d); return d; };
  const dot = mk("cx-dot"), ring = mk("cx-ring"), tag = mk("cx-tag");
  document.documentElement.classList.add("cx-on");

  // critically damped springs (Apple's response/damping model)
  const spring = (resp, damp = 1) => ({ x: 0, v: 0, t: 0, k: (2 * Math.PI / resp) ** 2, d: damp });
  const stepS = (s, dt) => { const c = 2 * s.d * Math.sqrt(s.k); s.v += (-s.k * (s.x - s.t) - c * s.v) * dt; s.x += s.v * dt; };
  const rx = spring(0.2), ry = spring(0.2);            // lens position
  const rs = spring(0.35, 0.72);                       // lens size, a little bounce when it grows
  const ts = spring(0.35, 0.75);                       // label size
  const dsx = spring(0.2), dsy = spring(0.2);          // dot shape (round or text beam)
  rs.x = rs.t = 0.64; dsx.x = dsx.t = dsy.x = dsy.t = 1;

  let mx = -100, my = -100, seen = false, target = null, pressed = false, raf = 0, last = 0;
  const INTERACTIVE = "a[href], button, [role=button], label, summary, select, .glass-item, .pc-line, input[type=submit], input[type=radio], input[type=checkbox], input[type=range]";
  const TEXT = "input:not([type=submit]):not([type=radio]):not([type=checkbox]):not([type=range]), textarea, [contenteditable=true]";

  function labelFor(el) {
    if (!el || !el.closest) return "";
    const custom = el.closest("[data-cursor]"); if (custom) return custom.dataset.cursor;
    if (el.closest(".fly.is-waiting")) return "Read";
    if (el.closest(".books.is-grabbing")) return "Drag";
    if (el.closest(".book")) return "Open";
    if (el.closest(".c-fig img")) return "View";
    return "";
  }

  function setGone(g) { [dot, ring, tag].forEach((n) => n.classList.toggle("cx-gone", g)); }

  function frame(now) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
    const label = labelFor(target);
    const hit = !label && target && target.closest ? target.closest(INTERACTIVE) : null;
    const text = !label && target && target.closest ? target.closest(TEXT) : null;

    // where the lens wants to be: on the pointer, or pulled toward a small control's centre
    let tx = mx, ty = my;
    if (hit) {
      const r = hit.getBoundingClientRect();
      if (r.width < 240 && r.height < 120) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2; tx = cx + (mx - cx) * 0.35; ty = cy + (my - cy) * 0.35; }
    }
    rx.t = tx; ry.t = ty;
    rs.t = label ? 0.4 : text ? 0.4 : hit ? 1 : 0.64;
    if (pressed) rs.t *= 0.82;
    ts.t = label ? 1 : 0;
    dsx.t = text ? 0.3 : hit || label ? 0 : pressed ? 0.7 : 1;
    dsy.t = text ? 2.6 : hit || label ? 0 : pressed ? 0.7 : 1;
    if (tag.textContent !== label && label) tag.textContent = label;
    ring.classList.toggle("is-fill", !!hit);

    if (reduce) { [rx, ry, rs, ts, dsx, dsy].forEach((s) => { s.x = s.t; s.v = 0; }); }
    else for (let n = 0; n < 2; n++) [rx, ry, rs, ts, dsx, dsy].forEach((s) => stepS(s, dt / 2));

    // stretch the lens along its direction of travel
    const speed = Math.hypot(rx.v, ry.v), ang = Math.atan2(ry.v, rx.v);
    const str = reduce ? 0 : Math.min(speed / 2600, 0.35);
    ring.style.transform = `translate3d(${rx.x}px,${ry.x}px,0) rotate(${ang}rad) scale(${rs.x * (1 + str)},${rs.x * (1 - str * 0.6)}) rotate(${-ang}rad)`;
    dot.style.transform = `translate3d(${mx}px,${my}px,0) scale(${Math.max(0, dsx.x)},${Math.max(0, dsy.x)})`;
    tag.style.transform = `translate3d(${rx.x}px,${ry.x}px,0) scale(${Math.max(0, ts.x)})`;
    tag.style.opacity = ts.x > 0.05 ? 1 : 0;

    const busy = [rx, ry, rs, ts, dsx, dsy].some((s) => Math.abs(s.x - s.t) > 0.05 || Math.abs(s.v) > 0.5);
    raf = busy || label ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY; target = e.target;
    if (target && target.tagName === "IFRAME") { setGone(true); return; }  // the page inside draws its own
    if (!seen) { seen = true; rx.x = rx.t = mx; ry.x = ry.t = my; }
    setGone(false); kick();
  }, { passive: true });
  addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { pressed = true; kick(); } else setGone(true); });
  addEventListener("pointerup", () => { pressed = false; kick(); });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) setGone(true); });
  addEventListener("blur", () => setGone(true));
})();
