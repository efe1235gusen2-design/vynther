/* main.js — giriş sekansı (mühür kırma → davetiye açılır → balkon), ana döngü, ses düğmesi */
(function () {
  const { R, S, C } = Scene3D, gate = document.getElementById("gate"), wax = document.getElementById("wax"), snd = document.getElementById("snd"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let started = false, last = performance.now(), raf, k = reduce ? .35 : 1;
  function enter() {
    if (started) return; started = true; wax.disabled = true; Atmos.set(true); snd.setAttribute("aria-pressed", "true"); snd.setAttribute("aria-label", "Sesi kapat");
    gate.classList.add("broken"); setTimeout(() => gate.classList.add("opened"), 800 * k); setTimeout(() => { gate.classList.add("gone"); Interact.setReady(); document.body.classList.add("ready"); }, 3300 * k); setTimeout(() => { gate.hidden = true; }, 4500 * k);
  }
  wax.addEventListener("click", enter);
  snd.addEventListener("click", () => { const on = Atmos.set(!Atmos.on); snd.setAttribute("aria-pressed", on); snd.setAttribute("aria-label", on ? "Sesi kapat" : "Sesi aç"); snd.classList.toggle("off", !on); });
  Scene3D.onThunder(Atmos.thunder);
  addEventListener("resize", Scene3D.resize);
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; const s = Scene3D.update(dt, started); Atmos.update(s, now / 1000); Interact.update(); R.render(S, C); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(loop); } });
  addEventListener("pagehide", () => { cancelAnimationFrame(raf); Scene3D.dispose(); });
  raf = requestAnimationFrame(loop); wax.focus({ preventScroll: true });
})();
