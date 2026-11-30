/* audio.js — düşük seviyeli müzik + prosedürel ortam sesleri.
   Ses yalnızca kullanıcı etkileşiminden sonra (mührü kırınca) başlatılır. */
window.Atmos = (function () {
  let ctx, master, wind, rain, on = false, noiseBuf;
  let music;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const loop = (type, freq, q) => {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      s.connect(f);
      f.connect(g);
      g.connect(master);
      s.start();
      return { g, f };
    };

    wind = loop("bandpass", 420, .6);
    rain = loop("highpass", 2400, .3);

    music = new Audio("assets/audio/music/background.mp3");
    music.loop = true;
    music.preload = "auto";
    music.volume = 0.16; // Müziği ambiyansın gerisinde tut.
  }

  function set(enabled) {
    init();
    if (!ctx) return false;
    on = enabled;

    if (ctx.state === "suspended") ctx.resume();

    master.gain.setTargetAtTime(on ? .28 : 0, ctx.currentTime, .4);

    if (music) {
      if (on) {
        const playAttempt = music.play();
        if (playAttempt && playAttempt.catch) playAttempt.catch(() => {});
      } else {
        music.pause();
      }
    }
    return on;
  }

  function update(s, t) {
    if (!ctx) return;
    wind.g.gain.setTargetAtTime(.12 + s.rain * .16 + Math.sin(t * .3) * .025, ctx.currentTime, .5);
    wind.f.frequency.setTargetAtTime(380 + Math.sin(t * .2) * 120 + s.rain * 200, ctx.currentTime, .5);
    rain.g.gain.setTargetAtTime(s.rain * .14, ctx.currentTime, .8);
  }

  function thunder() {
    if (!ctx || !on) return;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 220;
    const g = ctx.createGain(), n = ctx.currentTime;
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(.65, n + .15);
    g.gain.exponentialRampToValueAtTime(.001, n + 3.2);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(n, Math.random());
    s.stop(n + 3.3);
  }

  return { set, update, thunder, get on() { return on; } };
})();
