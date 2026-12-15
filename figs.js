(function () {
  const root = document.documentElement;
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------- Figure 2: prediction-model sizes
  const SIZE_BARS = [
    { name: "NCPL", date: "Feb 2026", n: 1.7e9, top: "Qwen3-1.7B, fine-tuned", sub: "1.7B weights", color: "#6a51a3" },
    { name: "Meta Models", date: "Oct 2026", n: 5.83e7, top: "TabPFN v3, frozen", sub: "58M weights", color: "#3f3f3f" },
    { name: "next", date: "", n: null, top: "smallest model that", sub: "still predicts well", color: "none" },
  ];
  function drawSize(animate) {
    const el = $("fig-size");
    const W = 700, H = 330, x0 = 70, y0 = 270, yTop = 30, lo = 2, hi = 10; // log10 weights from 100 to 1e10
    const y = (n) => y0 - (Math.log10(n) - lo) / (hi - lo) * (y0 - yTop);
    const fg = css("--fg"), muted = css("--muted"), rule = css("--rule");
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Prediction-model size: NCPL 1.7 billion weights, Meta Models 58 million weights, next unknown">`;
    for (let k = lo; k <= hi; k += 2) {
      const yy = y(10 ** k), lab = ["100", "10k", "1M", "100M", "10B"][(k - lo) / 2];
      s += `<line x1="${x0}" x2="${W - 10}" y1="${yy}" y2="${yy}" stroke="${rule}" stroke-width="1"/><text x="${x0 - 8}" y="${yy + 4}" text-anchor="end" font-size="12" fill="${muted}">${lab}</text>`;
    }
    s += `<text x="16" y="${(y0 + yTop) / 2}" transform="rotate(-90 16 ${(y0 + yTop) / 2})" text-anchor="middle" font-size="12" fill="${muted}">weights in the prediction model</text>`;
    const bw = 130, gap = (W - x0 - 3 * bw) / 3;
    SIZE_BARS.forEach((b, i) => {
      const cx = x0 + gap / 2 + i * (bw + gap), target = b.n ? y(b.n) : y(3000);
      const lab = b.n ? target - 30 : target - 30;
      if (b.n) {
        s += `<rect class="sb" data-target="${target}" x="${cx}" y="${animate ? y0 : target}" width="${bw}" height="${animate ? 0 : y0 - target}" fill="${b.color}"/>`;
      } else {
        s += `<rect class="sq" x="${cx}" y="${target}" width="${bw}" height="${y0 - target}" fill="none" stroke="${muted}" stroke-dasharray="6 4" stroke-width="1.5" opacity="${animate ? 0 : 1}"/>`;
        s += `<text class="sq" x="${cx + bw / 2}" y="${target + (y0 - target) / 2 + 12}" text-anchor="middle" font-size="34" font-weight="700" fill="${fg}" opacity="${animate ? 0 : 1}">?</text>`;
      }
      s += `<text class="sl" x="${cx + bw / 2}" y="${lab}" text-anchor="middle" font-size="12" fill="${fg}" opacity="${animate ? 0 : 1}">${b.top}</text>`;
      s += `<text class="sl" x="${cx + bw / 2}" y="${lab + 15}" text-anchor="middle" font-size="12" fill="${fg}" opacity="${animate ? 0 : 1}">${b.sub}</text>`;
      s += `<text x="${cx + bw / 2}" y="${y0 + 20}" text-anchor="middle" font-size="12" fill="${fg}">${b.name}</text>`;
      s += `<text x="${cx + bw / 2}" y="${y0 + 36}" text-anchor="middle" font-size="11" fill="${muted}">${b.date}</text>`;
    });
    s += `<line x1="${x0}" x2="${W - 10}" y1="${y0}" y2="${y0}" stroke="${fg}" stroke-width="1"/></svg>`;
    el.innerHTML = s;
    if (!animate) return;
    const bars = el.querySelectorAll("rect.sb"), labs = el.querySelectorAll(".sl"), qs = el.querySelectorAll(".sq");
    const t0 = performance.now(), dur = 900, stagger = 700;
    function frame(t) {
      let done = true;
      bars.forEach((r, i) => {
        const p = Math.min(1, Math.max(0, (t - t0 - i * stagger) / dur)), e = 1 - Math.pow(1 - p, 3);
        const tg = +r.dataset.target, h = (y0 - tg) * e;
        r.setAttribute("y", y0 - h); r.setAttribute("height", h);
        if (p < 1) done = false;
      });
      const pl = Math.min(1, Math.max(0, (t - t0 - 2 * stagger) / 500));
      labs.forEach((l) => l.setAttribute("opacity", Math.min(1, (t - t0) / 600)));
      qs.forEach((q) => q.setAttribute("opacity", pl));
      if (!done || pl < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function renderAll(animateSize) { drawSize(!!animateSize); }
  renderAll(false);
  $("replay-size").onclick = () => drawSize(true);
  // animate Figure 2 when it first scrolls into view
  try {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { drawSize(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe($("fig-size"));
  } catch (e) { /* no observer: the static bars stay */ }
  // theme toggle
  const btn = $("theme-toggle");
  const current = () => root.getAttribute("data-theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const setLabel = () => { btn.textContent = current() === "dark" ? "Light mode" : "Dark mode"; };
  btn.onclick = () => {
    const n = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", n);
    try { localStorage.setItem("blog-theme", n); } catch (e) { /* storage blocked */ }
    setLabel(); renderAll(false);
  };
  setLabel();
  try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { setLabel(); renderAll(false); }); } catch (e) { /* older browsers */ }
})();
