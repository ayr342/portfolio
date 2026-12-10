/* Drafting grid behind the landing page.
   Dots near the cursor push outward, grow and turn cobalt; dashed guide lines and a coordinate
   readout follow the cursor like a CAD view; a click on empty space sends a ripple through the grid.
   Static on touch screens and with reduced motion. Only redraws while something is moving. */
(() => {
  const c = document.createElement("canvas");
  c.className = "bg-grid"; c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const ctx = c.getContext("2d");
  const live = !matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover: hover) and (pointer: fine)").matches;

  const S = 26, R = 170;                       // dot spacing, cursor reach
  const INK = "21,19,15", COBALT = "36,64,176";
  let W = 0, H = 0, mx = -1e4, my = -1e4, sx = -1e4, sy = -1e4, on = 0, onT = 0, ripples = [], raf = 0;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const ox = (W % S) / 2, oy = (H % S) / 2;
    for (let y = oy; y < H; y += S) {
      for (let x = ox; x < W; x += S) {
        const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy);
        let k = 0;
        if (on > 0.01 && d < R) { k = 1 - d / R; k = k * k * (3 - 2 * k) * on; }   // smoothstep falloff
        let rk = 0;
        for (const r of ripples) {
          const t = (now - r.t) / 1000, gap = Math.abs(Math.hypot(x - r.x, y - r.y) - t * 560);
          if (gap < 44) rk = Math.max(rk, (1 - gap / 44) * Math.max(0, 1 - t / 1.3));
        }
        const px = d ? x + (dx / d) * k * 14 : x, py = d ? y + (dy / d) * k * 14 : y;
        const s = 1.4 + k * 2.6 + rk * 2.4, a = Math.min(0.9, 0.14 + k * 0.6 + rk * 0.55);
        ctx.fillStyle = `rgba(${k + rk > 0.06 ? COBALT : INK},${a})`;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
    }
    if (on > 0.01) {
      // guide lines through the cursor, and its position like a CAD readout
      ctx.save();
      ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${COBALT},${0.22 * on})`;
      ctx.beginPath(); ctx.moveTo(Math.round(sx) + 0.5, 0); ctx.lineTo(Math.round(sx) + 0.5, H);
      ctx.moveTo(0, Math.round(sy) + 0.5); ctx.lineTo(W, Math.round(sy) + 0.5); ctx.stroke();
      ctx.font = "500 11px 'Space Grotesk', system-ui, sans-serif"; ctx.fillStyle = `rgba(${COBALT},${0.75 * on})`;
      ctx.fillText(`${Math.round(sx + scrollX)} × ${Math.round(sy + scrollY)}`, sx + 36, sy - 30);
      ctx.restore();
    }
  }

  function frame(now) {
    sx += (mx - sx) * 0.16; sy += (my - sy) * 0.16; on += (onT - on) * 0.12;
    ripples = ripples.filter((r) => now - r.t < 1300);
    draw(now);
    const busy = Math.abs(mx - sx) > 0.3 || Math.abs(my - sy) > 0.3 || Math.abs(onT - on) > 0.004 || ripples.length;
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener("resize", size);
  size();
  if (!live) return;

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (sx < -1e3) { sx = mx; sy = my; }
    onT = document.body.classList.contains("locked") ? 0 : 1;   // quiet while a project is open
    kick();
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) { onT = 0; kick(); } });
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || document.body.classList.contains("locked")) return;
    if (e.target.closest("a, button, input, textarea, select, label, .book, .fly, .postcard, .nav-pill")) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    kick();
  });
})();
