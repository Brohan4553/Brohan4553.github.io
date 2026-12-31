/* Halfsun sketch engine: short generated loops in WebAudio, so the demo has sound without any recordings.
   SKETCH.play(sk) starts a loop, SKETCH.stop() ends it, SKETCH.pos() returns 0..1 through the loop. */
const SKETCH = (() => {
  let ctx = null, master = null, timer = null, cur = null, startAt = 0, nextBar = 0, bar = 0;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const PROG = { major: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], minor: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] };
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0;
    const verbIn = ctx.createGain(); verbIn.gain.value = .25;
    const conv = ctx.createConvolver(); conv.buffer = impulse(2.2);
    master.connect(comp); master.connect(verbIn); verbIn.connect(conv); conv.connect(comp); comp.connect(ctx.destination);
  }
  function impulse(sec) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) }
    return b;
  }
  function tone(f, t, dur, { type = 'triangle', vol = .12, att = .005, cut = 2400, q = .7 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cut; fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function kick(t, vol = .5) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g); g.connect(master); o.start(t); o.stop(t + .4) }
  function hat(t, vol = .06) { const len = ctx.sampleRate * .05, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f); f.connect(g); g.connect(master); s.start(t) }
  function scheduleBar(t, sk, n) {
    const beat = 60 / sk.bpm, ch = PROG[sk.mode][Math.floor(n / 2) % 4], root = sk.key;
    if (sk.style === 'strum') {
      [0, 1, 2, 3].forEach(b => { const dn = b % 2 === 0; ch.concat([12]).forEach((iv, k) => tone(mtof(root + 12 + iv), t + b * beat + (dn ? k : 3 - k) * .018, beat * 1.6, { vol: b === 0 ? .07 : .05, cut: 3200 })) });
      tone(mtof(root - 12 + ch[0]), t, beat * 3.5, { type: 'sine', vol: .16, cut: 600 });
    } else if (sk.style === 'pulse') {
      for (let i = 0; i < 8; i++) tone(mtof(root + 12 + ch[i % 3] + (i > 3 ? 12 : 0)), t + i * beat / 2, beat * .9, { type: 'square', vol: .035, cut: 1400 + i * 80 });
      [0, 1, 2, 3].forEach(b => kick(t + b * beat, .28));
      tone(mtof(root - 12 + ch[0]), t, beat * 4, { type: 'sine', vol: .14, cut: 400 });
    } else if (sk.style === 'pad') {
      ch.forEach(iv => tone(mtof(root + 12 + iv), t, beat * 4.6, { type: 'sawtooth', vol: .03, att: beat * 1.2, cut: 900 }));
      tone(mtof(root + 24 + ch[2]), t + beat * 2, beat * 2, { type: 'sine', vol: .05, att: .2 });
      tone(mtof(root - 12 + ch[0]), t, beat * 4, { type: 'sine', vol: .12, att: .3, cut: 300 });
    } else {
      [0, 1, 2, 3].forEach(b => { kick(t + b * beat, .55); hat(t + b * beat + beat / 2); tone(mtof(root + ch[0]), t + b * beat + beat / 2, beat * .4, { type: 'sawtooth', vol: .06, cut: 500 }) });
      if (n % 2 === 0) ch.forEach(iv => tone(mtof(root + 24 + iv), t + beat * 1.5, beat * 1.2, { type: 'sawtooth', vol: .02, cut: 1600 }));
    }
  }
  function loop() {
    while (nextBar < ctx.currentTime + .25) { scheduleBar(nextBar, cur, bar); nextBar += 4 * 60 / cur.bpm; bar = (bar + 1) % 8 }
  }
  return {
    play(sk) {
      init(); ctx.resume(); this.stop(true);
      cur = sk; bar = 0; startAt = nextBar = ctx.currentTime + .08;
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(.55, ctx.currentTime + .4);
      loop(); timer = setInterval(loop, 40);
    },
    stop(quick) {
      if (!ctx || !timer) return; clearInterval(timer); timer = null;
      const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + (quick ? .05 : .3));
    },
    pos() { if (!ctx || !cur || !timer) return 0; const len = 8 * 4 * 60 / cur.bpm; return ((ctx.currentTime - startAt) % len) / len },
    get on() { return !!timer }
  };
})();
