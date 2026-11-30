/* main.js — giriş sekansı (mühür kırma → davetiye açılır → balkon), ana döngü, ses düğmesi */
(function () {
  const { R, S, C } = Scene3D, gate = document.getElementById("gate"), wax = document.getElementById("wax"), snd = document.getElementById("snd"),
    soundSettings = document.getElementById("sound-settings"), soundClose = document.getElementById("sound-close"),
    musicSlider = document.getElementById("music-volume"), ambienceSlider = document.getElementById("ambience-volume"),
    musicValue = document.getElementById("music-value"), ambienceValue = document.getElementById("ambience-value"),
    soundToggle = document.getElementById("sound-toggle"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let started = false, last = performance.now(), raf, k = reduce ? .35 : 1;
  function enter(event) {
    if (started) return;
    started = true;
    if (event) { event.preventDefault(); event.stopPropagation(); }
    wax.disabled = true;
    // The invitation animation must never depend on audio support or autoplay permission.
    gate.classList.add("broken");
    try {
      const audioStarted = Atmos.set(true);
      snd.classList.toggle("off", !audioStarted);
    } catch (err) {
      console.warn("Ses başlatılamadı; davetiye açılmaya devam ediyor.", err);
      snd.classList.add("off");
    }
    setTimeout(() => gate.classList.add("opened"), 800 * k);
    setTimeout(() => {
      gate.classList.add("gone");
      try { Interact.setReady(); } catch (err) { console.error("Sahne etkileşimleri başlatılamadı.", err); }
      document.body.classList.add("ready");
    }, 3300 * k);
    setTimeout(() => { gate.hidden = true; }, 4500 * k);
  }
  // Click + touch + keyboard: tüm giriş yolları aynı tek seferlik açılışı tetikler.
  wax.addEventListener("click", enter);
  wax.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") enter(event);
  });
  wax.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") enter(event);
  });
  function showSoundSettings(show) {
    const visible = Boolean(show);
    soundSettings.hidden = false;
    soundSettings.classList.toggle("visible", visible);
    soundSettings.setAttribute("aria-hidden", String(!visible));
    snd.setAttribute("aria-expanded", String(visible));
    if (visible) soundClose.focus({ preventScroll: true });
    else snd.focus({ preventScroll: true });
  }
  // Capture the control click before the 3D scene's general click handler.
  snd.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    showSoundSettings(!soundSettings.classList.contains("visible"));
  }, true);
  soundClose.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    showSoundSettings(false);
  });
  musicSlider.addEventListener("input", () => {
    const value = Number(musicSlider.value);
    Atmos.setMusicVolume(value / 100);
    musicValue.value = value + "%";
    musicValue.textContent = value + "%";
    if (value > 0 && !Atmos.on) Atmos.set(true);
    snd.classList.toggle("off", !Atmos.on);
    soundToggle.textContent = Atmos.on ? "Sesi kapat" : "Sesi aç";
  });
  ambienceSlider.addEventListener("input", () => {
    const value = Number(ambienceSlider.value);
    Atmos.setAmbienceVolume(value / 100);
    ambienceValue.value = value + "%";
    ambienceValue.textContent = value + "%";
    if (value > 0 && !Atmos.on) Atmos.set(true);
    snd.classList.toggle("off", !Atmos.on);
    soundToggle.textContent = Atmos.on ? "Sesi kapat" : "Sesi aç";
  });
  soundToggle.addEventListener("click", () => {
    const on = Atmos.set(!Atmos.on);
    snd.classList.toggle("off", !on);
    soundToggle.textContent = on ? "Sesi kapat" : "Sesi aç";
  });
  document.addEventListener("pointerdown", e => {
    if (soundSettings.classList.contains("visible") &&
        !soundSettings.contains(e.target) && e.target !== snd) showSoundSettings(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && soundSettings.classList.contains("visible")) showSoundSettings(false);
  });
  Scene3D.onThunder(Atmos.thunder);
  addEventListener("resize", Scene3D.resize);
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; const s = Scene3D.update(dt, started); Atmos.update(s, now / 1000); Interact.update(); R.render(S, C); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(loop); } });
  addEventListener("pagehide", () => { cancelAnimationFrame(raf); Scene3D.dispose(); });
  raf = requestAnimationFrame(loop); wax.focus({ preventScroll: true });
})();
