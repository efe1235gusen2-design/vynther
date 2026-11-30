/* Ses sistemi: müzik ve ortam sesleri ayrı ayrı ayarlanabilir. */
window.Atmos = (function () {
  let ctx, master, ambienceBus, wind, rain, on = false, noiseBuf, music;
  let musicVolume = 0.16, ambienceVolume = 0.55;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    ambienceBus = ctx.createGain();
    ambienceBus.gain.value = ambienceVolume;
    ambienceBus.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const loop = (type, freq, q) => {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(ambienceBus); s.start();
      return { g, f };
    };
    wind = loop("bandpass", 420, .6);
    rain = loop("highpass", 2400, .3);
    music = new Audio("assets/audio/music/background.mp3");
    music.loop = true; music.preload = "auto"; music.volume = musicVolume;
  }

  function set(enabled) {
    init();
    if (!ctx) return false;
    on = enabled;
    if (ctx.state === "suspended") ctx.resume();
    master.gain.setTargetAtTime(on ? .28 : 0, ctx.currentTime, .35);
    if (music) {
      if (on) { const p = music.play(); if (p && p.catch) p.catch(() => {}); }
      else music.pause();
    }
    return on;
  }
  function setMusicVolume(value) {
    musicVolume = Math.max(0, Math.min(1, Number(value)));
    if (music) music.volume = musicVolume;
    if (musicVolume > 0 && !on) set(true);
    return musicVolume;
  }
  function setAmbienceVolume(value) {
    ambienceVolume = Math.max(0, Math.min(1, Number(value)));
    if (ambienceBus && ctx) ambienceBus.gain.setTargetAtTime(ambienceVolume, ctx.currentTime, .15);
    if (ambienceVolume > 0 && !on) set(true);
    return ambienceVolume;
  }
  function update(s, t) {
    if (!ctx) return;
    wind.g.gain.setTargetAtTime((.12 + s.rain * .16 + Math.sin(t * .3) * .025), ctx.currentTime, .5);
    wind.f.frequency.setTargetAtTime(380 + Math.sin(t * .2) * 120 + s.rain * 200, ctx.currentTime, .5);
    rain.g.gain.setTargetAtTime(s.rain * .14, ctx.currentTime, .8);
  }
  function thunder() {
    if (!ctx || !on) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 220;
    const g = ctx.createGain(), n = ctx.currentTime;
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.65, n + .15);
    g.gain.exponentialRampToValueAtTime(.001, n + 3.2);
    s.connect(f); f.connect(g); g.connect(ambienceBus); s.start(n, Math.random()); s.stop(n + 3.3);
  }
  return {
    set, update, thunder,
    setMusicVolume, setAmbienceVolume,
    get on() { return on; },
    get musicVolume() { return musicVolume; },
    get ambienceVolume() { return ambienceVolume; }
  };
})();
