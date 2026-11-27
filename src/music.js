/* Sopiva background music: original loops made in code (no licence needed), in C major to match the result chimes.
   scheduleMusic(actx, dest, style, base, from, dur, vol) plays the track from second `from`, starting at audio time `base`. */
const SopivaMusic = (() => {
  const STYLES = [["none", "No music"], ["lofi", "Lo-fi kitchen"], ["pop", "Bright pop"], ["marimba", "Sunny marimba"], ["funk", "Funky groove"], ["ambient", "Calm ambient"], ["piano", "Soft piano"]];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // C - Am - F - G
  const PROG = [{ b: 36, c: [60, 64, 67, 71] }, { b: 45, c: [57, 60, 64, 67] }, { b: 41, c: [57, 60, 65, 69] }, { b: 43, c: [55, 59, 62, 67] }];
  let noise = null;
  function noiseBuf(a) { if (noise && noise.sampleRate === a.sampleRate) return noise; const n = a.sampleRate * 2; noise = a.createBuffer(1, n, a.sampleRate);
    const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } return noise; }

  function voices(a, out, nodes) {
    const env = (g, t, peak, att, dec, floor = 0.0001) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(floor, t + att + dec); };
    const osc = (type, f, t, stop) => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); nodes.push(o); return o; };
    const nz = (t, stop) => { const s = a.createBufferSource(); s.buffer = noiseBuf(a); s.loop = true; s.start(t, (t * 0.37) % 1.5); s.stop(stop); nodes.push(s); return s; };
    const filt = (type, f, q = 0.7) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    return {
      kick(t, v = 0.8) { const o = osc("sine", 150, t, t + 0.35); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); const g = a.createGain(); env(g, t, v, 0.003, 0.3); o.connect(g).connect(out); },
      clap(t, v = 0.35) { const s = nz(t, t + 0.25), f = filt("bandpass", 1600, 0.9), g = a.createGain(); env(g, t, v, 0.002, 0.17); s.connect(f).connect(g).connect(out); },
      hat(t, v = 0.12) { const s = nz(t, t + 0.08), f = filt("highpass", 7500), g = a.createGain(); env(g, t, v, 0.001, 0.045); s.connect(f).connect(g).connect(out); },
      shaker(t, v = 0.08) { const s = nz(t, t + 0.1), f = filt("bandpass", 6500, 1.2), g = a.createGain(); env(g, t, v, 0.012, 0.06); s.connect(f).connect(g).connect(out); },
      ep(t, ms, dur, v = 0.07) { for (const m of ms) { const g = a.createGain(), lp = filt("lowpass", 2200); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012);
          g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
          osc("sine", hz(m), t, t + dur + 0.7).connect(lp); osc("triangle", hz(m) * 1.003, t, t + dur + 0.7).connect(lp); lp.connect(g).connect(out); } },
      pad(t, ms, dur, v = 0.035) { for (const m of ms) { const g = a.createGain(), lp = filt("lowpass", 900); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.9);
          g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
          [-7, 7].forEach((c) => { const o = osc("sawtooth", hz(m), t, t + dur + 1.3); o.detune.value = c; o.connect(lp); }); lp.connect(g).connect(out); } },
      pluck(t, m, v = 0.06) { const g = a.createGain(), lp = filt("lowpass", 3200, 2); lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.2);
        env(g, t, v, 0.004, 0.26); osc("square", hz(m), t, t + 0.32).connect(lp); lp.connect(g).connect(out); },
      bell(t, m, v = 0.05) { const g = a.createGain(), g2 = a.createGain(); env(g, t, v, 0.005, 1.1); env(g2, t, v * 0.3, 0.003, 0.35);
        osc("sine", hz(m), t, t + 1.2).connect(g).connect(out); osc("sine", hz(m) * 2.76, t, t + 0.4).connect(g2).connect(out); },
      marimba(t, m, v = 0.11) { const g = a.createGain(), g2 = a.createGain(); env(g, t, v, 0.003, 0.42); env(g2, t, v * 0.35, 0.002, 0.07);
        osc("sine", hz(m), t, t + 0.5).connect(g).connect(out); osc("sine", hz(m) * 4, t, t + 0.1).connect(g2).connect(out); },
      piano(t, m, v = 0.07, dur = 1.4) { const g = a.createGain(), lp = filt("lowpass", 2600); env(g, t, v, 0.006, dur);
        osc("triangle", hz(m), t, t + dur + 0.1).connect(lp); osc("sine", hz(m) * 2, t, t + dur * 0.5).connect(lp); lp.connect(g).connect(out); },
      bass(t, m, dur, v = 0.16) { const g = a.createGain(), lp = filt("lowpass", 420); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01);
        g.gain.setValueAtTime(v, t + Math.max(0.02, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
        osc("triangle", hz(m), t, t + dur + 0.1).connect(lp); osc("sine", hz(m - 12), t, t + dur + 0.1).connect(lp); lp.connect(g).connect(out); },
      stab(t, ms, v = 0.03) { for (const m of ms) { const g = a.createGain(), lp = filt("lowpass", 1800); env(g, t, v, 0.004, 0.13); osc("sawtooth", hz(m), t, t + 0.2).connect(lp); lp.connect(g).connect(out); } },
      hiss(t, stop, v = 0.012) { const s = nz(t, stop), hp = filt("highpass", 900), lp = filt("lowpass", 4000), g = a.createGain(); g.gain.value = v; s.connect(hp).connect(lp).connect(g).connect(out); },
    };
  }

  // each pattern yields [seconds, fn(voices, when)] events for the whole clip
  function events(style, dur) {
    const E = [], add = (t, f) => { if (t < dur) E.push([t, f]); };
    const grid = (bpm, fn) => { const beat = 60 / bpm, bar = beat * 4; for (let b = 0; b * bar < dur; b++) { const ch = PROG[b % 4]; fn(b * bar, beat, ch, b); } };
    if (style === "lofi") grid(82, (s, q, ch) => { const sw = q * 0.56;
      add(s, (V, w) => V.ep(w, ch.c, q * 3.6)); [0, 2].forEach((i) => add(s + i * q, (V, w) => V.bass(w, ch.b, q * 1.6)));
      [0, 2.5].forEach((i) => add(s + i * q, (V, w) => V.kick(w, 0.55))); [1, 3].forEach((i) => add(s + i * q, (V, w) => V.clap(w, 0.22)));
      for (let i = 0; i < 4; i++) { add(s + i * q, (V, w) => V.hat(w, 0.07)); add(s + i * q + sw, (V, w) => V.hat(w, 0.045)); } });
    if (style === "pop") grid(112, (s, q, ch) => { const sx = q / 4;
      for (let i = 0; i < 4; i++) { add(s + i * q, (V, w) => V.kick(w, 0.6)); add(s + i * q + q / 2, (V, w) => V.hat(w, 0.09)); }
      [1, 3].forEach((i) => add(s + i * q, (V, w) => V.clap(w, 0.3)));
      const arp = [ch.c[0] + 12, ch.c[1] + 12, ch.c[2] + 12, ch.c[1] + 12]; for (let i = 0; i < 16; i++) add(s + i * sx, (V, w) => V.pluck(w, arp[i % 4], 0.045));
      for (let i = 0; i < 8; i++) add(s + i * q / 2, (V, w) => V.bass(w, ch.b + 12, q * 0.4, 0.12)); });
    if (style === "marimba") grid(100, (s, q, ch) => { const sx = q / 4; const notes = [ch.c[0] + 12, ch.c[2] + 12, ch.c[1] + 12, ch.c[3] + 12];
      [0, 3, 6, 8, 11, 14].forEach((k, i) => add(s + k * sx, (V, w) => V.marimba(w, notes[i % 4], 0.1)));
      for (let i = 0; i < 16; i++) add(s + i * sx, (V, w) => V.shaker(w, i % 2 ? 0.04 : 0.065));
      [0, 2].forEach((i) => { add(s + i * q, (V, w) => V.kick(w, 0.45)); add(s + i * q, (V, w) => V.bass(w, ch.b + 12, q * 1.2, 0.11)); }); });
    if (style === "funk") grid(104, (s, q, ch) => { const sx = q / 4;
      [0, 3, 6, 7, 10, 12, 14].forEach((k) => add(s + k * sx, (V, w) => V.bass(w, ch.b + (k === 7 || k === 14 ? 12 : 0) + 12, sx * 0.8, 0.15)));
      for (let i = 0; i < 16; i++) add(s + i * sx, (V, w) => V.hat(w, i % 4 === 2 ? 0.1 : 0.05));
      [0, 2.5].forEach((i) => add(s + i * q, (V, w) => V.kick(w, 0.6))); [1, 3].forEach((i) => add(s + i * q, (V, w) => V.clap(w, 0.3)));
      [1.5, 3.5].forEach((i) => add(s + i * q, (V, w) => V.stab(w, ch.c.slice(0, 3), 0.028))); });
    if (style === "ambient") grid(70, (s, q, ch, b) => { add(s, (V, w) => V.pad(w, ch.c.slice(0, 3), q * 3.7));
      [0, 1, 2, 3].forEach((i) => add(s + i * q + (i % 2) * q * 0.25, (V, w) => V.bell(w, ch.c[(i + b) % 4] + 12, 0.035)));
      add(s, (V, w) => V.bass(w, ch.b + 12, q * 3.5, 0.08)); });
    if (style === "piano") grid(76, (s, q, ch, b) => { add(s, (V, w) => V.piano(w, ch.b + 12, 0.07, 2.4));
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((k, i) => add(s + i * q / 2, (V, w) => V.piano(w, ch.c[k], i === 0 ? 0.06 : 0.04, 0.9)));
      if (b % 2 === 1) add(s + q * 3, (V, w) => V.piano(w, ch.c[3] + 12, 0.035, 1.2)); });
    if (style === "lofi" || style === "ambient") E.push([0, (V, w, stop) => V.hiss(w, stop, style === "lofi" ? 0.012 : 0.006)]);
    return E;
  }

  // ducking under the verdict chime and fades at both ends
  function level(t, dur, cues) {
    let g = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (dur - t) / 0.9));
    for (const c of cues) { const d = t - c; if (d > -0.08 && d < 0.9) g *= d < 0 ? 1 - 0.55 * (d + 0.08) / 0.08 : 0.45 + 0.55 * Math.min(1, d / 0.9); }
    return g;
  }

  function scheduleMusic(a, dest, style, base, from = 0, dur = 14, vol = 0.5, duckAt = []) {
    const nodes = []; if (!style || style === "none") return nodes;
    const out = a.createGain(); out.connect(dest);
    const n = Math.max(2, Math.ceil((dur - from) * 50)), curve = new Float32Array(n);
    for (let i = 0; i < n; i++) curve[i] = Math.max(0.0001, vol * level(from + (i / (n - 1)) * (dur - from), dur, duckAt));
    out.gain.setValueAtTime(curve[0], base); out.gain.setValueCurveAtTime(curve, base + 0.001, Math.max(0.01, dur - from));
    const V = voices(a, out, nodes), stop = base + (dur - from) + 0.2;
    for (const [t, fn] of events(style, dur)) {
      if (t === 0 && fn.length === 3) { fn(V, base, stop); continue; }
      if (t < from - 0.01) continue; fn(V, base + (t - from));
    }
    nodes.push({ stop: () => { try { out.disconnect(); } catch (e) {} } });
    return nodes;
  }
  return { STYLES, scheduleMusic };
})();
if (typeof module !== "undefined") module.exports = SopivaMusic;
