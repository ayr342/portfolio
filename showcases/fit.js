/* Shared responsive layer for every showcase.
   1. Lists laid out with inline grid styles stack on narrow screens.
   2. Display headings shrink just enough that their longest word fits the column,
      on any screen from a small phone to a wide monitor. Nothing changes when it already fits. */
(() => {
  const st = document.createElement("style");
  st.textContent = `
@media (max-width:860px){ ul.facts[style]{grid-template-columns:1fr!important} }.display{overflow-wrap:normal;hyphens:none}
@media (max-height:520px) and (min-width:600px){
  .d-xxl{font-size:min(15.5vw,24svh)}
  .tumble__obj:not(.is-photo){width:min(var(--objw,58vw),78svh)}
}`;
  document.head.appendChild(st);

  const words = (el) => {
    // split-letter titles wrap each word in .w; plain headings are measured word by word with a Range
    const ws = el.querySelectorAll(".w");
    if (ws.length) return [...ws].map((w) => w.scrollWidth);
    const out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n; (n = walk.nextNode());) {
      const re = /\S+/g; let m;
      while ((m = re.exec(n.data))) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); out.push(rg.getBoundingClientRect().width); }
    }
    return out;
  };
  const room = (el) => {
    // the column the heading lives in: a right aligned or centred heading can grow wider than its own box
    let box = el.parentElement;
    while (box && getComputedStyle(box).display === "inline") box = box.parentElement;
    const cs = getComputedStyle(box);
    return Math.min(box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), document.documentElement.clientWidth);
  };
  function fit() {
    document.querySelectorAll(".display").forEach((el) => {
      el.style.fontSize = "";
      const w = Math.max(0, ...words(el)), r = room(el);
      if (w > r && r > 0) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * (r / w) * 0.97).toFixed(2) + "px";
    });
  }
  let raf = 0;
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener("load", fit);
  addEventListener("resize", queue);
})();
