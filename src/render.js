/* Sopiva video renderer: draws one 1080 x 1920 frame of the scan story at time t (seconds).
   Screens follow claude/design-reference.md and the result boards in gen_results_v4.py (C-16, C-18). */
const SopivaRender = (() => {
  const W = 1080, H = 1920, S = 1.8, SW = 390, SH = 844;
  const PX = (W - SW * S) / 2, PY = 336;   // phone sits below TikTok's top tabs
  // timeline; with the guess pause on, everything from the result onward moves 1.8 s later
  const GUESS = 1.8;
  function makeT(guess, short) {
    // the 7-second cut: quick scan, grade, portion tap, logo; no lookup pause, no guess, no Why sheet
    if (short) return { detect: 0.8, sheet: 1.05, rows: [1.15, 1.3, 1.45], guess: null, result: 1.9, badge: 2.2, scroll: 2.8, gauge: 3.3, tap: 4.3,
      back: 99, whyTap: 99, why: 99, end: 5.0, total: 7.5, short: true };
    const g = guess ? GUESS : 0;
    return { detect: 1.5, sheet: 2.3, rows: [2.65, 3.0, 3.35], guess: guess ? 3.85 : null, result: 3.9 + g, badge: 4.3 + g, scroll: 5.6 + g, gauge: 6.2 + g, tap: 7.5 + g,
      back: 8.6 + g, whyTap: 9.15 + g, why: 9.3 + g, end: 11.9 + g, total: 14.0 + g }; }
  let T = makeT(true, false);
  const CT_FULL = { guess: 2.0, revA: 3.9, revB: 4.5, win: 6.6, end: 11.2, total: 13.7 }, CT_SHORT = { guess: null, revA: 1.1, revB: 1.5, win: 3.0, end: 5.0, total: 7.3 };
  let CT = CT_FULL;
  function setMode(m) { T = makeT(!!m.guess, !!m.short); CT = m.short ? CT_SHORT : CT_FULL; }
  function setGuess(on) { setMode({ guess: on, short: !!T.short }); }

  const C = { forest: "#14482E", forestDeep: "#0F3A24", forestMid: "#1E7A3C", tint: "#E3EFE6", sun: "#F2A33A", sunTint: "#FCEBD3", cream: "#FBF6EC",
    line: "#EFE7D8", ink: "#1B2420", ink2: "#4D5650", ink3: "#6B7069", green: "#1E7A3C", amber: "#8A4B00", red: "#A3241C" };
  const VERDICT = {
    GOOD: { h1: "#123F29", h2: "#14482E", badge: "#8FD96B", icon: "check", iconColor: "#14482E", iconW: 3, t1: "Good", t2: "for you", acc: "#1E7A3C", gauge: "#1E7A3C", fitC: "#14482E", fitBg: "#E7F3E4", sound: "good_choice" },
    SMALL: { h1: "#6F3F0E", h2: "#8B5316", badge: "#FFC24A", icon: "bowl", iconColor: "#5A3200", iconW: 2.2, t1: "Fair", t2: "for you", acc: "#8A4B00", gauge: "#E0931F", fitC: "#6B3A00", fitBg: "#FFF1D6", sound: "small_portion" },
    NOT_BEST: { h1: "#4E1A1D", h2: "#622324", badge: "#F0564A", icon: "warn", iconColor: "#FFFFFF", iconW: 3.2, t1: "Poor fit", t2: "for you", acc: "#8E1F18", gauge: "#1E7A3C", fitC: "#14482E", fitBg: "#E7F3E4", sound: "not_best_choice" },
  };
  const OVER = { gauge: "#B3261E", fitC: "#8E1F18", fitBg: "#FDE7E4" };

  const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const ICON = {
    back: "M15 5l-7 7 7 7", save: "M7 4h10v16l-5-4-5 4z", share: "M12 15V4M8 8l4-4 4 4M5 13v6h14v-6", down: "M6 9l6 6 6-6",
    check: "M5 12l5 5 9-10", x: "M7 7l10 10M17 7L7 17", bowl: "M4 11h16a8 8 0 0 1-16 0zM9 7c0-1 1-1 1-2M13 7c0-1 1-1 1-2",
    drop: "M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z", leaf: "M5 19c0-8 5-13 14-14 0 9-5 14-13 14zM5 19l7-7",
    fork: "M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 2-2 6 0 8v10", scan: "M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 9v6M12 9v6M16 9v6",
    warn: "M12 5v9M12 19h.01", bottle: "M10 3h4v3c0 1 2 2 2 4v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9c0-2 2-3 2-4zM8 13h8",
    info: circ(12, 12, 9) + "M12 11v6M12 7.5h.01", target: circ(12, 12, 9) + circ(12, 12, 5) + "M12 12h.01",
    fruit: "M12 7c-4-2-8 1-8 6 0 4 3 8 6 8 1 0 1.5-.5 2-.5s1 .5 2 .5c3 0 6-4 6-8 0-5-4-8-8-6zM12 7c0-2 1-3 3-4",
    meal: circ(12, 12, 8) + circ(12, 12, 3.5), right: "M9 5l7 7-7 7",
  };
  const P2 = {}; const path = (d) => P2[d] || (P2[d] = new Path2D(d));

  // ---------- helpers
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const out = (k) => 1 - Math.pow(1 - k, 3);
  const back = (k) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const SF = 'system-ui, -apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
  const font = (w, s, o) => `${w} ${s}px ${o ? "Outfit, " + SF : SF}`;

  function icon(ctx, name, x, y, size, color, sw = 2) {
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color; ctx.lineWidth = sw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(path(ICON[name])); ctx.restore();
  }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 1) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function text(ctx, s, x, y, f, color, align = "left") { ctx.font = f; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); }
  function wrap(ctx, s, maxW, maxLines, f) {
    ctx.font = f; const words = String(s || "").split(/\s+/).filter(Boolean); const lines = []; let cur = "";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = words[i]; if (lines.length === maxLines) { cur = null; break; } }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) lines.length = maxLines;
    const used = lines.join(" ").split(/\s+/).length;
    if (used < words.length && lines.length) {
      let last = lines[lines.length - 1] + "…";
      while (ctx.measureText(last).width > maxW && last.length > 2) last = last.slice(0, -2) + "…";
      lines[lines.length - 1] = last;
    }
    return lines;
  }
  function fitFont(ctx, s, maxW, w, size, o, min) {
    let z = size; ctx.font = font(w, z, o);
    while (ctx.measureText(s).width > maxW && z > min) { z -= 1; ctx.font = font(w, z, o); }
    return font(w, z, o);
  }

  // ---------- outside the phone
  function background(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.forest); g.addColorStop(1, C.forestDeep);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r1 = ctx.createRadialGradient(930, 160, 0, 930, 160, 760); r1.addColorStop(0, "rgba(242,163,58,0.13)"); r1.addColorStop(1, "rgba(242,163,58,0)");
    ctx.fillStyle = r1; ctx.fillRect(0, 0, W, H);
    const r2 = ctx.createRadialGradient(80, 1800, 0, 80, 1800, 900); r2.addColorStop(0, "rgba(143,217,107,0.08)"); r2.addColorStop(1, "rgba(143,217,107,0)");
    ctx.fillStyle = r2; ctx.fillRect(0, 0, W, H);
  }
  const steps = (st) => [[0, st.scanMode === "label" ? "Snap the Nutrition Facts" : "Scan the barcode"], [T.sheet, "Sopiva reads the label"]].concat(T.guess ? [[T.guess, "Your guess?"]] : [], [[T.result, "A grade for your carb target"], [T.why - 0.1, "And why, in plain words"]]);
  function credit(ctx, st, t) {
    if (!st.credit) return; const end = t >= T.end;
    text(ctx, st.credit, W / 2, H - 22, font(400, 17), end ? "rgba(107,112,105,0.75)" : "rgba(251,246,236,0.5)", "center");
  }
  function caption(ctx, st, t) {
    const STEPS = st.steps || steps(st);
    const a = prog(t, 0.05, 0.45);
    ctx.save(); ctx.globalAlpha = a;
    let f = font(700, 60, true); let lines = wrap(ctx, st.hook, 960, 2, f);
    if (lines.length > 1 && lines.some((l) => ctx.measureText(l).width > 940)) { f = font(700, 54, true); lines = wrap(ctx, st.hook, 960, 2, f); }
    if (lines.length === 2 && !/…$/.test(lines[1])) {   // balance the two lines so no word is left alone
      const words = String(st.hook).split(/\s+/).filter(Boolean); let best = null; ctx.font = f;
      for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(" "), b = words.slice(i).join(" "); const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
        if (m <= 960 && (!best || m < best[0])) best = [m, a, b]; }
      if (best) lines = [best[1], best[2]];
    }
    const lh = 68, top = lines.length === 1 ? 206 : 168;   // below TikTok's top tabs
    lines.forEach((l, i) => text(ctx, l, W / 2, top + i * lh, f, C.cream, "center"));
    const sy = top + (lines.length - 1) * lh + 66;
    let idx = 0; STEPS.forEach((s, i) => { if (t >= s[0]) idx = i; });
    const fadeIn = prog(t, STEPS[idx][0], STEPS[idx][0] + 0.3);
    ctx.globalAlpha = a * fadeIn;
    const label = STEPS[idx][1], lf = fitFont(ctx, label, 900, 600, 34, true, 24); ctx.font = lf; const tw = ctx.measureText(label).width;
    const bx = W / 2 - (tw + 64) / 2;
    ctx.beginPath(); ctx.arc(bx + 18, sy - 12, 18, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill();
    text(ctx, String(idx + 1), bx + 18, sy - 1, font(700, 24, true), C.forestDeep, "center");
    text(ctx, label, bx + 50, sy, lf, C.sunTint, "left");
    ctx.restore();
  }
  function phoneBody(ctx) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 70; ctx.shadowOffsetY = 30;
    rr(ctx, PX - 18, PY - 18, SW * S + 36, SH * S + 36, 118, "#0A0E0C"); ctx.restore();
    rr(ctx, PX - 18, PY - 18, SW * S + 36, SH * S + 36, 118, null, "rgba(255,255,255,0.10)", 3);
    rr(ctx, PX - 22, PY + 290, 5, 120, 2, "#1C2420"); rr(ctx, PX + SW * S + 17, PY + 340, 5, 180, 2, "#1C2420");
  }

  // ---------- inside the phone (logical 390 x 844)
  function statusBar(ctx, dark) {
    const c = dark ? C.ink : "#FFFFFF";
    text(ctx, "9:41", 46, 35, font(600, 17), c, "center");
    rr(ctx, 130, 11, 130, 37, 19, "#000");
    ctx.fillStyle = c;
    [0, 1, 2, 3].forEach((i) => rr(ctx, 290 + i * 5.5, 30 - (i + 1) * 2.6, 3.5, (i + 1) * 2.6 + 1, 1, c));
    ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineCap = "round";
    [10, 6.5, 3].forEach((r, i) => { ctx.beginPath(); ctx.arc(321, 32, r, -Math.PI * 0.75, -Math.PI * 0.25); if (i < 2) ctx.stroke(); else { ctx.lineTo(321, 32); ctx.fill(); } });
    ctx.restore();
    rr(ctx, 336, 22, 25, 12, 3.5, null, c, 1.2); rr(ctx, 338, 24, 19, 8, 2, c); rr(ctx, 362.5, 26, 1.8, 4, 1, c);
  }
  function homeBar(ctx, dark) { rr(ctx, 128, 830, 134, 5, 3, dark ? C.ink : "rgba(255,255,255,0.9)"); }

  function coverRect(img, w, h) {
    const s = Math.max(w / img.width, h / img.height); return { s, dx: (w - img.width * s) / 2, dy: (h - img.height * s) / 2 };
  }
  function fmtCode(c) {
    c = String(c || ""); if (c.length === 12) return `${c[0]} ${c.slice(1, 6)} ${c.slice(6, 11)} ${c[11]}`;
    if (c.length === 13) return `${c[0]} ${c.slice(1, 7)} ${c.slice(7)}`; if (c.length === 8) return `${c.slice(0, 4)} ${c.slice(4)}`; return c;
  }

  function camera(ctx, st, t, img) {
    ctx.fillStyle = "#111"; ctx.fillRect(0, 0, SW, SH);
    const label = st.scanMode === "label";
    let target = label ? { x: 45, y: 210, w: 300, h: 420 } : { x: 55, y: 330, w: 280, h: 170 };
    if (img) {
      const z = 1 + 0.04 * prog(t, 0, T.sheet); const cr = coverRect(img, SW, SH);
      ctx.save(); ctx.translate(SW / 2, SH / 2); ctx.scale(z, z); ctx.translate(-SW / 2, -SH / 2);
      ctx.drawImage(img, cr.dx, cr.dy, img.width * cr.s, img.height * cr.s); ctx.restore();
      if (st.bbox) {
        const b = st.bbox; let x = cr.dx + b.x * img.width * cr.s, y = cr.dy + b.y * img.height * cr.s, w = b.w * img.width * cr.s, h = b.h * img.height * cr.s;
        const pad = 0.18; x -= w * pad; y -= h * pad; w *= 1 + 2 * pad; h *= 1 + 2 * pad;
        w = clamp(w, 180, 350); h = clamp(h, 110, 260);
        const cx = clamp(x + (b.w * img.width * cr.s * (1 + 2 * pad)) / 2, 20 + w / 2, SW - 20 - w / 2);
        const cy = clamp(y + (b.h * img.height * cr.s * (1 + 2 * pad)) / 2, 160 + h / 2, 680 - h / 2);
        target = { x: cx - w / 2, y: cy - h / 2, w, h };
      }
    }
    ctx.fillStyle = "rgba(0,0,0,0.32)"; ctx.fillRect(0, 0, SW, SH);
    const k = ease(prog(t, 0.25, T.detect - 0.1)); const start = label ? { x: 65, y: 250, w: 260, h: 360 } : { x: 55, y: 330, w: 280, h: 170 };
    const f = { x: lerp(start.x, target.x, k), y: lerp(start.y, target.y, k), w: lerp(start.w, target.w, k), h: lerp(start.h, target.h, k) };
    // clear window inside the frame
    if (img) { ctx.save(); ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 18); ctx.clip(); const cr = coverRect(img, SW, SH); const z = 1 + 0.04 * prog(t, 0, T.sheet);
      ctx.translate(SW / 2, SH / 2); ctx.scale(z, z); ctx.translate(-SW / 2, -SH / 2); ctx.drawImage(img, cr.dx, cr.dy, img.width * cr.s, img.height * cr.s); ctx.restore(); }
    const found = t >= T.detect; const pop = found ? 1 + 0.06 * Math.sin(Math.PI * prog(t, T.detect, T.detect + 0.3)) : 1;
    ctx.save(); ctx.translate(f.x + f.w / 2, f.y + f.h / 2); ctx.scale(pop, pop); ctx.translate(-(f.x + f.w / 2), -(f.y + f.h / 2));
    ctx.strokeStyle = found ? "#8FD96B" : "#FFFFFF"; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const L = 30, R = 18;
    [[f.x, f.y, 1, 1], [f.x + f.w, f.y, -1, 1], [f.x, f.y + f.h, 1, -1], [f.x + f.w, f.y + f.h, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y + sy * R); ctx.arcTo(x, y, x + sx * R, y, R); ctx.lineTo(x + sx * L, y); ctx.stroke();
    });
    ctx.restore();
    if (!found) {
      const ph = ((t * 1.25) % 1); const yy = f.y + 10 + (f.h - 20) * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
      const g = ctx.createLinearGradient(f.x, 0, f.x + f.w, 0); g.addColorStop(0, "rgba(143,217,107,0)"); g.addColorStop(0.5, "rgba(143,217,107,0.95)"); g.addColorStop(1, "rgba(143,217,107,0)");
      ctx.fillStyle = g; ctx.fillRect(f.x + 8, yy - 1.5, f.w - 16, 3);
      ctx.fillStyle = "rgba(143,217,107,0.12)"; ctx.fillRect(f.x + 8, yy - 14, f.w - 16, 12);
    }
    // top bar and hint
    icon(ctx, "x", 22, 64, 24, "#FFFFFF", 2.2);
    text(ctx, "Scan", SW / 2, 84, font(600, 17, true), "#FFFFFF", "center");
    text(ctx, found ? (label ? "Label found" : "Barcode found") : (label ? "Point at the Nutrition Facts" : "Point at the barcode"), SW / 2, 138, font(600, 15), "rgba(255,255,255,0.92)", "center");
    if (found) {
      const a = prog(t, T.detect + 0.05, T.detect + 0.3); const code = label ? "Nutrition Facts read" : fmtCode(st.barcode);
      ctx.save(); ctx.globalAlpha = a; ctx.font = font(600, 16); const tw = ctx.measureText(code).width + 34;
      const by = Math.min(f.y + f.h + 18, 690); const sc = 0.8 + 0.2 * back(a);
      ctx.translate(SW / 2, by + 18); ctx.scale(sc, sc); ctx.translate(-SW / 2, -(by + 18));
      rr(ctx, SW / 2 - tw / 2, by, tw, 36, 18, "rgba(15,22,18,0.78)");
      text(ctx, code, SW / 2, by + 24, font(600, 16), "#FFFFFF", "center"); ctx.restore();
    }
    // modes
    const modes = ["Barcode", "Label", "Meal"]; let x = 64;
    modes.forEach((m, i) => { ctx.font = font(600, 15); const w = ctx.measureText(m).width + 32;
      const on = i === (label ? 1 : 0); if (on) rr(ctx, x, 742, w, 38, 19, "#FFFFFF"); text(ctx, m, x + w / 2, 766, font(600, 15), on ? C.ink : "rgba(255,255,255,0.8)", "center"); x += w + 10; });
    const flash = t >= T.detect ? 1 - prog(t, T.detect, T.detect + 0.28) : 0;
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${0.55 * flash})`; ctx.fillRect(0, 0, SW, SH); }
  }

  function sunLoader(ctx, x, y, t) {
    const p = (t * 1.1) % 1; ctx.beginPath(); ctx.arc(x, y, 9 + 18 * p, 0, Math.PI * 2); ctx.strokeStyle = `rgba(242,163,58,${0.6 * (1 - p)})`; ctx.lineWidth = 2.5; ctx.stroke();
    const s = 1 + 0.12 * Math.sin(t * 7); ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill();
  }
  function lookup(ctx, st, t) {
    const y0 = 400 + (1 - out(prog(t, T.sheet, T.sheet + 0.38))) * 460;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 30; rr(ctx, 0, y0, SW, SH - y0 + 40, [28, 28, 0, 0], C.cream); ctx.restore();
    rr(ctx, SW / 2 - 20, y0 + 10, 40, 5, 3, "#D9D0BC");
    const done = t >= T.rows[2] + 0.35;
    if (!done) sunLoader(ctx, SW / 2, y0 + 62, t);
    else { const a = back(prog(t, T.rows[2] + 0.35, T.rows[2] + 0.7)); ctx.beginPath(); ctx.arc(SW / 2, y0 + 62, 20 * a, 0, Math.PI * 2); ctx.fillStyle = C.forestMid; ctx.fill(); if (a > 0.5) icon(ctx, "check", SW / 2 - 11, y0 + 51, 22, "#FFFFFF", 3); }
    text(ctx, done ? "Ready" : "Checking the label", SW / 2, y0 + 122, font(600, 22, true), C.ink, "center");
    const rows = [["Found", st.foundName || st.shortName], ["Label read", st.servingText], [`Your ${st.occName} target`, st.target + " g net carbs"]];
    rows.forEach(([k, v], i) => {
      const a = prog(t, T.rows[i], T.rows[i] + 0.25); if (a <= 0) return; const y = y0 + 168 + i * 62;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, 10 * (1 - out(a)));
      rr(ctx, 16, y, SW - 32, 52, 16, "#FFFFFF", C.line);
      const s = back(a); ctx.beginPath(); ctx.arc(42, y + 26, 12 * s, 0, Math.PI * 2); ctx.fillStyle = C.forestMid; ctx.fill(); icon(ctx, "check", 35, y + 19, 14, "#FFFFFF", 3);
      text(ctx, k, 66, y + 22, font(400, 13), C.ink2);
      const f = fitFont(ctx, v, SW - 32 - 66, 600, 16, false, 12); ctx.font = f; let vv = v;
      while (ctx.measureText(vv).width > SW - 100 && vv.length > 3) vv = vv.slice(0, -2) + "…";
      text(ctx, vv, 66, y + 41, f, C.ink);
      ctx.restore();
    });
  }

  // portion art (port of portion_art in gen_results_v4.py)
  function portionArt(ctx, st, V, t) {
    const a = st.art; const leaf = path("M0 10c0-6 4-10 10-10 0 6-4 10-10 10z");
    ctx.save();
    ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.beginPath(); ctx.arc(112, 104, 94, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.arc(112, 104, 70, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.setLineDash([2, 9]); ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(112, 104, 82, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    const W1 = "#FFFFFF"; ctx.lineJoin = "round"; ctx.lineCap = "round";
    const label = (x, y, size) => { ctx.font = `800 ${size}px Outfit, ${SF}`; ctx.fillStyle = V.h2; ctx.textAlign = "center"; ctx.fillText(a.label, x, y); };
    const glyph = (x, y) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = W1; ctx.lineWidth = 2; ctx.stroke(path(ICON[a.glyph])); ctx.restore(); };
    if (a.kind === "bag") {   // the no-photo pack from design-reference.md: a bag tilted 7 degrees with a white label and the category icon
      ctx.save(); ctx.translate(112, 104); ctx.rotate(7 * Math.PI / 180); ctx.translate(-112, -104);
      rr(ctx, 74, 36, 76, 14, 4, "rgba(255,255,255,0.4)");
      ctx.beginPath(); ctx.moveTo(76, 52); ctx.lineTo(148, 52); ctx.quadraticCurveTo(156, 110, 150, 160); ctx.quadraticCurveTo(149, 172, 137, 172); ctx.lineTo(87, 172); ctx.quadraticCurveTo(75, 172, 74, 160); ctx.quadraticCurveTo(68, 110, 76, 52); ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill(); ctx.strokeStyle = W1; ctx.lineWidth = 2.5; ctx.stroke();
      rr(ctx, 88, 88, 48, 48, 12, "#FFFFFF");
      ctx.save(); ctx.translate(98, 98); ctx.scale(28 / 24, 28 / 24); ctx.strokeStyle = V.h2; ctx.lineWidth = 2; ctx.stroke(path(ICON[a.glyph])); ctx.restore();
      ctx.restore();
    } else if (a.kind === "bottle") {
      const y = +(157 - a.frac * 98).toFixed(1);
      ctx.save(); ctx.translate(112, 104); ctx.rotate(6 * Math.PI / 180); ctx.translate(-112, -104);
      rr(ctx, 101, 34, 22, 13, 4, "rgba(255,255,255,0.4)");
      const body = path("M103 47h18v12c0 9 13 12 13 27v60a11 11 0 0 1-11 11h-22a11 11 0 0 1-11-11v-60c0-15 13-18 13-27z");
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill(body); ctx.strokeStyle = W1; ctx.lineWidth = 2.5; ctx.stroke(body);
      ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.fill(new Path2D(`M90 ${y}h44v${(146 - y).toFixed(1)}a11 11 0 0 1-11 11h-22a11 11 0 0 1-11-11z`));
      ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = W1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(82, y); ctx.lineTo(142, y); ctx.stroke(); ctx.restore();
      if (a.frac <= 0.3) glyph(100, 92);
      if (a.label) label(112, y + (157 - y) / 2 + 6, 17);
      ctx.restore();
    } else {
      const y = +(157 - a.frac * 80).toFixed(1), k = 7 / 77; const xl = 70 + (y - 70) * k, xr = 154 - (y - 70) * k;
      ctx.save(); ctx.translate(112, 106); ctx.rotate(-5 * Math.PI / 180); ctx.translate(-112, -106);
      ctx.strokeStyle = W1; ctx.lineWidth = 2.5; ctx.stroke(path("M154 88h9a12 12 0 0 1 12 12v8a12 12 0 0 1-12 12h-12"));
      const body = path("M70 70H154L147 147a10 10 0 0 1-10 10H87a10 10 0 0 1-10-10z");
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill(body); ctx.stroke(body);
      ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.fill(new Path2D(`M${xl} ${y}H${xr}L147 147a10 10 0 0 1-10 10H87a10 10 0 0 1-10-10z`));
      [0.25, 0.5, 0.75, 1].forEach((f) => { const ty = 157 - f * 80; if (ty >= y) return; const tx = 70 + (ty - 70) * k + 7;
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + (f === 0.5 || f === 1 ? 12 : 8), ty); ctx.stroke(); });
      if (a.frac <= 0.55) glyph(101, 74 + (y - 74 - 24) / 2);
      if (a.label) label(116, y + (157 - y) / 2 + 6, a.frac >= 0.5 ? 17 : 14);
      ctx.restore();
    }
    [[40, 62, 1.5, 0.55, 0, -20], [166, 36, 1, 0.4, 1.2, 30], [172, 146, 1.2, 0.45, 2.1, 70]].forEach(([x, y, s, op, d, rot]) => {
      const fy = -6 * (1 - Math.cos(2 * Math.PI * (t - d) / 4)) / 2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot * Math.PI / 180); ctx.scale(s, s); ctx.translate(0, fy / s); ctx.fillStyle = `rgba(255,255,255,${op})`; ctx.fill(leaf); ctx.restore();
    });
    ctx.fillStyle = V.badge; ctx.beginPath(); ctx.arc(50, 136, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(160, 70, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function photoArt(ctx, img, V) {
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.arc(112, 104, 94, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(112, 104, 76, 0, Math.PI * 2); ctx.clip();
    const cr = coverRect(img, 152, 152); ctx.drawImage(img, 36 + cr.dx, 28 + cr.dy, img.width * cr.s, img.height * cr.s); ctx.restore();
    ctx.beginPath(); ctx.arc(112, 104, 76, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = V.badge; ctx.beginPath(); ctx.arc(46, 150, 5, 0, Math.PI * 2); ctx.fill();
  }

  function meter(ctx, x, y, n, color) { for (let i = 0; i < 3; i++) rr(ctx, x + i * 17, y, 14, 6, 3, i < n ? color : "#E3DCCB"); }

  function layout(ctx, st) {
    // vertical positions inside the sheet (page coordinates, before scrolling)
    const L = {}; let y = 342 + 20;
    const chipW = st.chip ? (ctx.font = font(700, 12), ctx.measureText("Contains added sugar").width + 20) : 0;
    L.nameLines = wrap(ctx, st.name, 358 - (chipW ? chipW + 10 : 0), 2, font(700, 22, true));
    L.chipW = chipW; L.name = y; y += L.nameLines.length * 26 + 4;
    L.metaLines = wrap(ctx, st.meta, 358, 2, font(400, 13)); L.meta = y; y += L.metaLines.length * 18 + 12;
    L.scores = y; y += 96 + 12; L.tiles = y; y += 66 + 12; L.portion = y; y += 268 + 12; L.banner = y;
    L.bannerH = 92; y += L.bannerH + 12; L.inside = y; y += 64;
    L.scroll = Math.max(0, L.banner + L.bannerH - (SH - 112));
    return L;
  }

  function stateAt(st, t) {
    const p = st.portions, d = st.defIdx, k0 = ease(prog(t, T.gauge, T.gauge + 0.8));
    let idx = d, net = p[d].net * k0, banner = d, bannerMix = 0;
    if (st.tapIdx != null && t >= T.tap) { const k = ease(prog(t, T.tap, T.tap + 0.6)); idx = st.tapIdx; net = lerp(p[d].net, p[st.tapIdx].net, k); banner = st.tapIdx; bannerMix = prog(t, T.tap + 0.25, T.tap + 0.6); }
    return { idx, net, banner, bannerMix };
  }
  function bannerInfo(st, i) {
    const p = st.portions[i], total = p.net, over = total > st.target, left = st.target - total;
    const fit = st.portions.filter((q) => q.net <= st.target).pop();
    const title = over ? `Over your target by ${total - st.target} g` : left === 0 ? `Uses all of your ${st.occName} target` : st.occName === "snack" ? `Leaves ${left} g of your snack target` : `Leaves ${left} g for the rest of your ${st.occName}`;
    return { over, title, note: p.note + (over && fit ? ` ${fit.label} fits.` : over ? " Even the smallest portion is over." : "") };
  }

  function result(ctx, st, t, opts, L) {
    const V = VERDICT[st.verdict];
    const sc = L.scroll * (ease(prog(t, T.scroll, T.scroll + 0.6)) - ease(prog(t, T.back, T.back + 0.45)));
    ctx.save(); ctx.translate(0, -sc);
    const g = ctx.createLinearGradient(0, 0, 0, 370); g.addColorStop(0, V.h1); g.addColorStop(1, V.h2); ctx.fillStyle = g; ctx.fillRect(0, -200, SW, 570);
    // art
    const ay = 18 * (1 - out(prog(t, T.result, T.result + 0.6)));
    ctx.save(); ctx.translate(190, 142 + ay);
    if (opts.headerArt === "photo" && (opts.front || opts.photo)) photoArt(ctx, opts.front || opts.photo, V); else portionArt(ctx, st, V, t);
    ctx.restore();
    // nav
    icon(ctx, "back", 26, 68, 22, "#FFFFFF"); text(ctx, "Scan result", SW / 2, 86, font(600, 17, true), "#FFFFFF", "center");
    icon(ctx, "save", 298, 68, 22, "#FFFFFF"); icon(ctx, "share", 342, 68, 22, "#FFFFFF");
    ctx.font = font(600, 14); const cw = ctx.measureText(opts.profileLabel).width + 46;
    rr(ctx, 16, 112, cw, 40, 20, "rgba(255,255,255,0.18)"); text(ctx, opts.profileLabel, 30, 137, font(600, 14), "#FFFFFF"); icon(ctx, "down", cw - 8, 125, 14, "#FFFFFF", 2.5);
    // badge and title
    const bp = prog(t, T.badge, T.badge + 0.5); const bs = 0.55 + 0.45 * back(bp);
    ctx.save(); ctx.globalAlpha = clamp(bp * 3); ctx.translate(48, 196); ctx.scale(bs, bs);
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fillStyle = V.badge; ctx.fill(); icon(ctx, V.icon, -15, -15, 30, V.iconColor, V.iconW); ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 10 * S; const ta = prog(t, T.badge - 0.1, T.badge + 0.25); ctx.globalAlpha = ta;
    text(ctx, V.t1, 88, 191, font(800, 30, true), "#FFFFFF"); text(ctx, V.t2, 88, 222, font(800, 30, true), "#FFFFFF");
    ctx.shadowBlur = 8 * S; const sl = wrap(ctx, st.sentence, 196, 2, font(600, 15)); sl.forEach((l, i) => text(ctx, l, 20, 254 + i * 21, font(600, 15), "#FFFFFF"));
    ctx.restore();
    const wy = 254 + (sl.length - 1) * 21 + 14;
    ctx.save(); ctx.globalAlpha = ta; rr(ctx, 20, wy, 142, 32, 16, null, "rgba(255,255,255,0.75)", 1.5); icon(ctx, "info", 29, wy + 7, 18, "#FFFFFF", 2); text(ctx, "Why this grade", 52, wy + 21, font(600, 14), "#FFFFFF"); ctx.restore();
    st._whyPill = { x: 91, y: wy + 16 };
    // sheet
    const rise = 18 * (1 - out(prog(t, T.result + 0.2, T.result + 0.8)));
    ctx.save(); ctx.translate(0, rise);
    rr(ctx, 0, 342, SW, 1400, [28, 28, 0, 0], C.cream);
    L.nameLines.forEach((l, i) => text(ctx, l, 16, L.name + 21 + i * 26, font(700, 22, true), C.ink));
    if (st.chip) { rr(ctx, 374 - L.chipW, L.name + 2, L.chipW, 24, 12, "#FFE3D1"); text(ctx, "Contains added sugar", 374 - L.chipW / 2, L.name + 18, font(700, 12), "#7A2E12", "center"); }
    L.metaLines.forEach((l, i) => text(ctx, l, 16, L.meta + 13 + i * 18, font(400, 13), C.ink2));
    st.scores.forEach((s, i) => { const x = 16 + i * 184; rr(ctx, x, L.scores, 174, 96, 18, "#FFFFFF", C.line);
      text(ctx, s.label, x + 12, L.scores + 24, font(400, 12), C.ink2); text(ctx, s.value, x + 12, L.scores + 50, fitFont(ctx, s.value, 100, 700, 18, true, 13), s.color);
      meter(ctx, x + 174 - 12 - 48, L.scores + 41, s.n, s.color);
      ctx.font = font(600, 12); const bw = ctx.measureText(s.basis).width + 16; rr(ctx, x + 12, L.scores + 62, bw, 20, 10, "#F3ECDD"); text(ctx, s.basis, x + 20, L.scores + 76, font(600, 12), "#4D4633"); });
    const tk = out(prog(t, T.result + 0.9, T.result + 1.6));
    st.tiles.forEach((s, i) => { const w = (358 - 24) / 4, x = 16 + i * (w + 8); rr(ctx, x, L.tiles, w, 66, 16, "#FFFFFF", C.line);
      const v = s.num == null ? s.v : Math.round(s.num * tk) + s.unit;
      text(ctx, v, x + w / 2, L.tiles + 32, font(700, 20, true), C.ink, "center"); text(ctx, s.label, x + w / 2, L.tiles + 52, font(400, 12), C.ink2, "center"); });
    // portion guide
    const S0 = stateAt(st, t), py = L.portion; rr(ctx, 16, py, 358, 268, 22, "#FFFFFF", C.line);
    text(ctx, "How much can I have?", 32, py + 30, font(700, 18, true), C.ink);
    text(ctx, `Your ${st.occName} target: ${st.target} g net carbs`, 32, py + 50, font(400, 13), C.ink2);
    const net = Math.round(S0.net), pct = Math.round(S0.net / st.target * 100), over = S0.net > st.target + 0.001;
    const gy = py + 64, gx = SW / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(gx - 100, gy, 200, 100); ctx.clip();
    ctx.lineWidth = 24; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.arc(gx, gy + 100, 88, Math.PI, 2 * Math.PI); ctx.stroke();
    if (pct > 0) { ctx.strokeStyle = over ? OVER.gauge : V.gauge; ctx.beginPath(); ctx.arc(gx, gy + 100, 88, Math.PI, Math.PI + Math.PI * Math.min(1, pct / 100)); ctx.stroke(); }
    ctx.restore();
    text(ctx, net + " g", gx, gy + 72, font(700, 30, true), C.ink, "center"); text(ctx, pct + "% of target", gx, gy + 92, font(400, 13), C.ink2, "center");
    const bw2 = (326 - 16) / 3;
    st.portions.forEach((p, i) => { const x = 32 + i * (bw2 + 8), y = gy + 112, on = i === S0.idx;
      rr(ctx, x, y, bw2, 56, 16, on ? V.acc : "#FFFFFF", on ? V.acc : "#E3DCCB");
      text(ctx, p.label, x + bw2 / 2, y + 25, fitFont(ctx, p.label, bw2 - 10, 700, 16, false, 11), on ? "#FFFFFF" : C.ink, "center");
      text(ctx, p.net + " g", x + bw2 / 2, y + 44, font(400, 13), on ? "#FFFFFF" : C.ink2, "center");
      p._c = { x: x + bw2 / 2, y: y + 28 }; });
    // banner (one message, C-05 revised)
    const drawBanner = (i, alpha) => { const b = bannerInfo(st, i), col = b.over ? OVER : V; ctx.save(); ctx.globalAlpha = alpha * prog(t, T.gauge + 0.4, T.gauge + 0.8);
      rr(ctx, 16, L.banner, 358, L.bannerH, 18, b.over ? OVER.fitBg : V.fitBg);
      ctx.beginPath(); ctx.arc(50, L.banner + L.bannerH / 2, 20, 0, Math.PI * 2); ctx.fillStyle = "#FFFFFF"; ctx.fill();
      icon(ctx, b.over ? "warn" : "leaf", 39, L.banner + L.bannerH / 2 - 11, 22, b.over ? OVER.fitC : V.fitC, 2);
      const tl = wrap(ctx, b.title, 280, 2, font(700, 17, true)); const nl = wrap(ctx, b.note, 280, tl.length > 1 ? 1 : 2, font(400, 14));
      const hh = tl.length * 21 + nl.length * 19 + 2; let yy = L.banner + (L.bannerH - hh) / 2 + 16;
      tl.forEach((l) => { text(ctx, l, 82, yy, font(700, 17, true), b.over ? OVER.fitC : V.fitC); yy += 21; }); yy += 1;
      nl.forEach((l) => { text(ctx, l, 82, yy, font(400, 14), "#2E3A32"); yy += 19; }); ctx.restore(); };
    if (S0.bannerMix > 0 && S0.bannerMix < 1) { drawBanner(st.defIdx, 1 - S0.bannerMix); drawBanner(S0.banner, S0.bannerMix); } else drawBanner(S0.banner, 1);
    rr(ctx, 16, L.inside, 358, 64, 18, "#FFFFFF", C.line); icon(ctx, "fork", 28, L.inside + 20, 24, C.ink2);
    text(ctx, "What's inside", 64, L.inside + 27, font(700, 15), C.ink); const il = wrap(ctx, st.inside, 270, 1, font(400, 13)); text(ctx, il[0] || "", 64, L.inside + 46, font(400, 13), C.ink2);
    icon(ctx, "right", 344, L.inside + 22, 20, C.ink2);
    ctx.restore(); ctx.restore();
    // bottom bar
    const gb = ctx.createLinearGradient(0, SH - 120, 0, SH - 92); gb.addColorStop(0, "rgba(251,246,236,0)"); gb.addColorStop(1, C.cream);
    ctx.fillStyle = gb; ctx.fillRect(0, SH - 120, SW, 28); ctx.fillStyle = C.cream; ctx.fillRect(0, SH - 92, SW, 92);
    rr(ctx, 16, SH - 84, 56, 56, 28, "#FFFFFF", "#E3DCCB"); icon(ctx, "scan", 31, SH - 69, 26, C.ink);
    const cur = st.portions[S0.idx];
    const lab = st.verdict === "NOT_BEST" ? "See alternatives" : st.occName === "snack" ? `Add ${cur.label} as a snack` : `Add ${cur.label} to ${st.occName}`;
    rr(ctx, 84, SH - 84, 290, 56, 28, st.verdict === "NOT_BEST" ? C.forestMid : V.acc);
    text(ctx, lab, 229, SH - 50, fitFont(ctx, lab, 260, 700, 16, false, 12), "#FFFFFF", "center");
    if (sc > 1) {   // compact nav bar once the page scrolls, as iOS does
      ctx.save(); ctx.globalAlpha = clamp(sc / 60); ctx.fillStyle = V.h1; ctx.fillRect(0, 0, SW, 100);
      icon(ctx, "back", 26, 66, 22, "#FFFFFF"); text(ctx, st.shortName, SW / 2, 84, fitFont(ctx, st.shortName, 230, 600, 17, true, 13), "#FFFFFF", "center");
      ctx.beginPath(); ctx.arc(342, 77, 13, 0, Math.PI * 2); ctx.fillStyle = V.badge; ctx.fill(); icon(ctx, V.icon, 333, 68, 18, V.iconColor, V.iconW);
      ctx.restore();
    }
  }

  function finger(ctx, x, y, t, tp) {
    const a = prog(t, tp - 0.35, tp - 0.2) * (1 - prog(t, tp + 0.35, tp + 0.5)); if (a <= 0) return;
    const press = t >= tp ? 1 - 0.15 * Math.sin(Math.PI * prog(t, tp, tp + 0.2)) : 1;
    ctx.save(); ctx.globalAlpha = a;
    if (t >= tp) { const r = prog(t, tp, tp + 0.45); ctx.beginPath(); ctx.arc(x, y, 22 + 26 * r, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - r)})`; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(x, y, 21 * press, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.62)"; ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }

  function whySheet(ctx, st, t) {
    const V = VERDICT[st.verdict]; const k = out(prog(t, T.why, T.why + 0.45));
    ctx.fillStyle = `rgba(10,14,12,${0.42 * k})`; ctx.fillRect(0, 0, SW, SH);
    const y0 = 118 + (1 - k) * 740;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.3)"; ctx.shadowBlur = 30; rr(ctx, 0, y0, SW, SH - y0 + 40, [28, 28, 0, 0], C.cream); ctx.restore();
    rr(ctx, SW / 2 - 20, y0 + 10, 40, 5, 3, "#D9D0BC");
    ctx.beginPath(); ctx.arc(36, y0 + 52, 20, 0, Math.PI * 2); ctx.fillStyle = V.badge; ctx.fill(); icon(ctx, V.icon, 25, y0 + 41, 22, V.iconColor, V.iconW);
    text(ctx, `Why “${V.t1} ${V.t2}”`, 66, y0 + 50, fitFont(ctx, `Why “${V.t1} ${V.t2}”`, 250, 700, 23, true, 17), C.ink);
    text(ctx, st.why.sub, 66, y0 + 71, fitFont(ctx, st.why.sub, 250, 400, 14, false, 11), C.ink2);
    rr(ctx, 330, y0 + 30, 44, 44, 22, "#FFFFFF", "#E3DCCB"); icon(ctx, "x", 342, y0 + 42, 20, C.ink);
    let y = y0 + 96;
    st.why.cards.forEach((c, i) => {
      const lines = wrap(ctx, c.b, 288, 4, font(400, 14)); const h = 14 + 20 + lines.length * 20 + 14;
      const a = prog(t, T.why + 0.3 + i * 0.18, T.why + 0.6 + i * 0.18);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, 12 * (1 - out(a)));
      rr(ctx, 16, y, 358, h, 18, "#FFFFFF", C.line);
      ctx.beginPath(); ctx.arc(44, y + 28, 14, 0, Math.PI * 2); ctx.fillStyle = c.tone || "#FFF1D6"; ctx.fill();
      text(ctx, String(i + 1), 44, y + 33, font(700, 15, true), C.ink, "center");
      text(ctx, c.t, 70, y + 32, fitFont(ctx, c.t, 290, 700, 15, false, 12), C.ink);
      lines.forEach((l, j) => text(ctx, l, 70, y + 54 + j * 20, font(400, 14), "#2E3A32"));
      ctx.restore(); y += h + 10;
    });
    const a = prog(t, T.why + 0.95, T.why + 1.3);
    ctx.save(); ctx.globalAlpha = a; rr(ctx, 16, y, 358, 70, 18, "#E7F3E4", "#CFE5CB"); icon(ctx, "target", 30, y + 14, 24, C.forestMid);
    wrap(ctx, "This grade is for your targets. The same product can suit someone else.", 290, 2, font(600, 15)).forEach((l, j) => text(ctx, l, 66, y + 30 + j * 21, font(600, 15), C.forest));
    text(ctx, "General nutrition information, not medical advice.", 16, y + 98, font(400, 13), C.ink2);
    ctx.restore();
  }

  // ---------- end card
  function endCard(ctx, t, t0 = T.end) {
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
    const ip = back(prog(t, t0 + 0.05, t0 + 0.5)); const cx = W / 2, cy = 600;
    ctx.save(); ctx.globalAlpha = clamp(prog(t, t0, t0 + 0.25)); ctx.translate(cx, cy); ctx.scale(0.6 + 0.4 * ip, 0.6 + 0.4 * ip);
    ctx.shadowColor = "rgba(15,58,36,0.3)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    const g = ctx.createLinearGradient(0, -120, 0, 120); g.addColorStop(0, "#1F6B43"); g.addColorStop(1, "#0F3A24"); rr(ctx, -120, -120, 240, 240, 54, g);
    ctx.shadowColor = "transparent"; text(ctx, "S", -6, 58, font(600, 170, true), C.cream, "center");
    ctx.beginPath(); ctx.arc(52, -62, 15, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill(); ctx.restore();
    // wordmark: letters rise 70 ms apart, the dot drops onto the i
    const letters = ["S", "o", "p", "ı", "v", "a"]; ctx.font = font(600, 150, true);
    const widths = letters.map((l) => ctx.measureText(l).width); const total = widths.reduce((a, b) => a + b, 0) - 6 * 5;
    let x = cx - total / 2; const by = 960;
    letters.forEach((l, i) => { const a = prog(t, t0 + 0.3 + i * 0.07, t0 + 0.6 + i * 0.07); ctx.save(); ctx.globalAlpha = a;
      text(ctx, l, x, by + 40 * (1 - out(a)), font(600, 150, true), C.forest, "left"); ctx.restore();
      if (i === 3) { const dk = prog(t, t0 + 0.85, t0 + 1.15); if (dk > 0) { const yy = lerp(by - 260, by - 132, out(dk)) + (dk >= 1 ? 0 : 0);
        const sq = dk >= 1 ? 1 + 0.18 * Math.sin(Math.PI * prog(t, t0 + 1.15, t0 + 1.3)) : 1;
        ctx.font = font(600, 150, true); const mi = ctx.measureText(l); ctx.save(); ctx.translate(x + (mi.actualBoundingBoxRight - mi.actualBoundingBoxLeft) / 2, yy); ctx.scale(sq, 1 / sq); ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill(); ctx.restore(); } }
      x += widths[i] - 5; });
    let a = prog(t, t0 + 1.05, t0 + 1.4); ctx.save(); ctx.globalAlpha = a;
    text(ctx, "Diabetes Food Scanner", cx, 1052, font(700, 48, true), C.forestMid, "center");
    text(ctx, "Just right, for you.", cx, 1122, font(600, 42, true), C.ink2, "center"); ctx.restore();
    a = prog(t, t0 + 1.3, t0 + 1.65); ctx.save(); ctx.globalAlpha = a;
    text(ctx, "Scan before you eat.", cx, 1300, font(700, 60, true), C.ink, "center");
    const cta = "Download free on the iOS App Store", cf = fitFont(ctx, cta, 860, 600, 40, false, 30); ctx.font = cf; const lw = ctx.measureText(cta).width + 110;
    rr(ctx, cx - lw / 2, 1360, lw, 104, 52, C.forestMid); text(ctx, cta, cx, 1426, cf, "#FFFFFF", "center");
    text(ctx, "For type 2 diabetes. General nutrition information, not medical advice.", cx, 1780, fitFont(ctx, "For type 2 diabetes. General nutrition information, not medical advice.", 960, 400, 28, false, 20), C.ink3, "center");
    ctx.restore();
  }

  // ---------- "Your guess?" pause: the three grades and a 3-2-1 count before the reveal
  function guessOverlay(ctx, t, g0, g1) {
    const k = prog(t, g0, g0 + 0.25) * (1 - prog(t, g1 - 0.15, g1 + 0.25)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = "rgba(10,14,12,0.74)"; ctx.fillRect(0, 0, SW, SH);
    text(ctx, "Your guess?", SW / 2, 250, font(800, 34, true), "#FFFFFF", "center");
    text(ctx, "Pick one before the grade shows", SW / 2, 280, font(600, 15), "rgba(255,255,255,0.85)", "center");
    ["GOOD", "SMALL", "NOT_BEST"].forEach((v, i) => { const V = VERDICT[v], y = 320 + i * 74; const pulse = 1 + 0.05 * Math.max(0, Math.sin((t - g0) * 6 - i * 1.3));
      ctx.save(); ctx.translate(SW / 2, y + 30); ctx.scale(pulse, pulse); ctx.translate(-SW / 2, -(y + 30));
      const gr = ctx.createLinearGradient(0, y, 0, y + 60); gr.addColorStop(0, V.h1); gr.addColorStop(1, V.h2); rr(ctx, 60, y, 270, 60, 30, gr);
      ctx.beginPath(); ctx.arc(92, y + 30, 19, 0, Math.PI * 2); ctx.fillStyle = V.badge; ctx.fill(); icon(ctx, V.icon, 81, y + 19, 22, V.iconColor, V.iconW);
      text(ctx, `${V.t1} ${V.t2}`, 124, y + 38, font(700, 20, true), "#FFFFFF"); ctx.restore(); });
    const n = 3 - Math.floor(clamp((t - g0 - 0.2) / 0.5, 0, 2.999)); const pk = ((t - g0 - 0.2) % 0.5) / 0.5;
    ctx.beginPath(); ctx.arc(SW / 2, 610, 44, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill();
    ctx.beginPath(); ctx.arc(SW / 2, 610, 44 + 16 * pk, 0, Math.PI * 2); ctx.strokeStyle = `rgba(242,163,58,${0.6 * (1 - pk)})`; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(n), SW / 2, 630, font(800, 54, true), C.forestDeep, "center");
    ctx.restore();
  }

  // ---------- comparison video: two products, one target, "which fits better for you?"
  function compareCues(cs) {
    return (CT.guess == null ? [] : [0, 1, 2].map((i) => ({ t: CT.guess + 0.2 + i * 0.5, s: "neutral_tick", g: 0.7 }))).concat([
      { t: CT.revA, s: VERDICT[cs.a.verdict].sound, g: 0.9 }, { t: CT.revB, s: VERDICT[cs.b.verdict].sound, g: 0.9 },
      { t: CT.win, s: "good_choice", g: 0.8 }, { t: CT.end + 1.15, s: "good_choice", g: 0.6 }]);
  }
  function compareCard(ctx, st, img, letter, x0, y0, w, h, t, tRev, win, lose) {
    const ent = out(prog(t, letter === "A" ? 0.05 : 0.2, letter === "A" ? 0.6 : 0.75));
    const wk = win ? back(prog(t, CT.win, CT.win + 0.5)) : 0;
    ctx.save(); ctx.globalAlpha = ent; ctx.translate(0, 60 * (1 - ent));
    const sc = 1 + 0.03 * wk; ctx.translate(x0 + w / 2, y0 + h / 2); ctx.scale(sc, sc); ctx.translate(-(x0 + w / 2), -(y0 + h / 2));
    if (wk > 0) { ctx.save(); ctx.shadowColor = "rgba(242,163,58,0.75)"; ctx.shadowBlur = 50 * wk; rr(ctx, x0 - 6, y0 - 6, w + 12, h + 12, 42, null, C.sun, 8 * Math.min(1, wk)); ctx.restore(); }
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; rr(ctx, x0, y0, w, h, 36, "#FFFFFF"); ctx.restore();
    // photo
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 18, y0 + 18, w - 36, 470, 26); ctx.clip(); ctx.fillStyle = "#F3ECDD"; ctx.fillRect(x0 + 18, y0 + 18, w - 36, 470);
    if (img) { const cr = coverRect(img, w - 36, 470); ctx.drawImage(img, x0 + 18 + cr.dx, y0 + 18 + cr.dy, img.width * cr.s, img.height * cr.s); } ctx.restore();
    ctx.beginPath(); ctx.arc(x0 + 62, y0 + 62, 32, 0, Math.PI * 2); ctx.fillStyle = C.forest; ctx.fill(); text(ctx, letter, x0 + 62, y0 + 76, font(800, 36, true), "#FFFFFF", "center");
    const nl = wrap(ctx, st.name, w - 48, 2, font(700, 32, true)); nl.forEach((l, i) => text(ctx, l, x0 + 24, y0 + 534 + i * 36, font(700, 32, true), C.ink));
    text(ctx, st.brandLine || "", x0 + 24, y0 + 534 + nl.length * 36 + 4, fitFont(ctx, st.brandLine || "", w - 48, 400, 24, false, 18), C.ink2);
    const vy = y0 + 640, V = VERDICT[st.verdict], r = prog(t, tRev, tRev + 0.45);
    if (r < 1) { ctx.save(); ctx.globalAlpha = 1 - r; rr(ctx, x0 + 18, vy, w - 36, 104, 24, "#F3ECDD"); text(ctx, "?", x0 + w / 2, vy + 80, font(800, 76, true), "#C9BEA6", "center"); ctx.restore(); }
    if (r > 0) {
      ctx.save(); ctx.globalAlpha = r; const gr = ctx.createLinearGradient(0, vy, 0, vy + 104); gr.addColorStop(0, V.h1); gr.addColorStop(1, V.h2); rr(ctx, x0 + 18, vy, w - 36, 104, 24, gr);
      const bs = 0.55 + 0.45 * back(r); ctx.save(); ctx.translate(x0 + 70, vy + 52); ctx.scale(bs, bs); ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fillStyle = V.badge; ctx.fill(); icon(ctx, V.icon, -16, -16, 32, V.iconColor, V.iconW); ctx.restore();
      text(ctx, `${V.t1} ${V.t2}`, x0 + 116, vy + 66, fitFont(ctx, `${V.t1} ${V.t2}`, w - 150, 800, 36, true, 24), "#FFFFFF");
      // facts
      const k = out(prog(t, tRev + 0.3, tRev + 1.2)), d = st.portions[st.defIdx], fit = st.fitIdx >= 0 ? st.portions[st.fitIdx] : null; let y = vy + 150;
      const row = (label, value, color, sub) => { text(ctx, label, x0 + 26, y, font(400, 24), C.ink2); text(ctx, value, x0 + w - 26, y, fitFont(ctx, value, w * 0.55, 700, 28, true, 18), color, "right");
        if (sub) text(ctx, sub, x0 + 26, y + 30, fitFont(ctx, sub, w - 52, 400, 21, false, 16), C.ink3); y += sub ? 74 : 54; };
      row("Net carbs", `${Math.round(d.net * k)} g`, C.ink, `per ${d.label}`);
      const pct = d.net / st.target, bw = w - 52; rr(ctx, x0 + 26, y - 26, bw, 14, 7, C.line);
      rr(ctx, x0 + 26, y - 26, Math.max(14, bw * Math.min(1, pct) * k), 14, 7, pct > 1 ? OVER.gauge : V.gauge);
      text(ctx, `${Math.round(pct * 100 * k)}% of your ${st.target} g ${st.occName} target`, x0 + 26, y + 12, fitFont(ctx, `${Math.round(pct * 100)}% of your ${st.target} g ${st.occName} target`, bw, 400, 21, false, 15), pct > 1 ? OVER.fitC : C.ink2); y += 62;
      row("Glycemic load", st.scores[0].value, st.scores[0].color); row("Label check", st.scores[1].value, st.scores[1].color);
      row("Fits your target", fit ? fit.label : "No portion", fit ? C.forestMid : OVER.fitC);
      ctx.restore();
    }
    ctx.restore();
    if (wk > 0) { const lab = "Better fit for you"; ctx.font = font(700, 30, true); const lw = ctx.measureText(lab).width + 60;
      ctx.save(); ctx.globalAlpha = clamp(wk); rr(ctx, x0 + w / 2 - lw / 2, y0 - 34, lw, 62, 31, C.sun); text(ctx, lab, x0 + w / 2, y0 + 7, font(700, 30, true), C.forestDeep, "center"); ctx.restore(); }
  }
  function drawCompare(ctx, cs, t, opts = {}) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textBaseline = "alphabetic"; ctx.globalAlpha = 1;
    if (t < CT.end + 0.35) {
      background(ctx);
      const st = { hook: cs.hook, steps: [[0, "Two products, one carb target"]].concat(CT.guess == null ? [] : [[CT.guess, "Your guess: A or B?"]], [[CT.revA, "Graded for your target"], [CT.win, cs.winShort]]) };
      caption(ctx, st, t);
      const w = 440, y0 = 352, h = 1120;   // both cards inside the area TikTok and Reels leave clear
      compareCard(ctx, cs.a, cs.imgA, "A", 30, y0, w, h, t, CT.revA, cs.winner === "a", cs.winner === "b");
      compareCard(ctx, cs.b, cs.imgB, "B", 490, y0, w, h, t, CT.revB, cs.winner === "b", cs.winner === "a");
      if (CT.guess != null && t >= CT.guess && t < CT.revA + 0.3) { const k = prog(t, CT.guess, CT.guess + 0.2) * (1 - prog(t, CT.revA - 0.1, CT.revA + 0.3));
        const n = 3 - Math.floor(clamp((t - CT.guess - 0.2) / 0.5, 0, 2.999)), pk = ((t - CT.guess - 0.2) % 0.5) / 0.5;
        ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(480, 1010, 86, 0, Math.PI * 2); ctx.fillStyle = C.sun; ctx.fill();
        ctx.beginPath(); ctx.arc(480, 1010, 86 + 30 * pk, 0, Math.PI * 2); ctx.strokeStyle = `rgba(242,163,58,${0.6 * (1 - pk)})`; ctx.lineWidth = 5; ctx.stroke();
        text(ctx, String(n), 480, 1048, font(800, 110, true), C.forestDeep, "center"); ctx.restore(); }
      const fk = prog(t, CT.win + 0.4, CT.win + 0.9);
      if (fk > 0) { ctx.save(); ctx.globalAlpha = fk;
        wrap(ctx, cs.winText, 980, 2, font(700, 36, true)).forEach((l, i) => text(ctx, l, W / 2, 1540 + i * 44, font(700, 36, true), C.cream, "center"));
        text(ctx, "Grades are for this carb target, not for the product.", W / 2, 1650, font(400, 24), "rgba(251,246,236,0.7)", "center"); ctx.restore(); }
    }
    if (t >= CT.end) { ctx.save(); ctx.globalAlpha = clamp(prog(t, CT.end, CT.end + 0.35)); endCard(ctx, t, CT.end); ctx.restore(); }
    credit(ctx, cs, t >= CT.end ? T.end + 1 : 0);
    ctx.restore();
  }

  // ---------- one frame
  function draw(ctx, st, t, opts = {}) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textBaseline = "alphabetic"; ctx.globalAlpha = 1;
    if (t < T.end + 0.35) {
      background(ctx); caption(ctx, st, t); phoneBody(ctx);
      ctx.save(); ctx.beginPath(); ctx.roundRect(PX, PY, SW * S, SH * S, 100); ctx.clip(); ctx.translate(PX, PY); ctx.scale(S, S);
      const L = layout(ctx, st);
      if (t < T.result + 0.5) { camera(ctx, st, t, opts.photo); if (t >= T.sheet) lookup(ctx, st, t); }
      if (t >= T.result) { const yo = (1 - out(prog(t, T.result, T.result + 0.45))) * SH; ctx.save(); ctx.translate(0, yo); result(ctx, st, t, opts, L); ctx.restore(); }
      if (st.tapIdx != null) { const p = st.portions[st.tapIdx]; if (p._c) { const sc = L.scroll * (ease(prog(t, T.scroll, T.scroll + 0.6)) - ease(prog(t, T.back, T.back + 0.45))); finger(ctx, p._c.x, p._c.y - sc + 10, t, T.tap); } }
      if (st._whyPill) finger(ctx, st._whyPill.x, st._whyPill.y, t, T.whyTap);
      if (T.guess && t >= T.guess && t < T.result + 0.5) guessOverlay(ctx, t, T.guess, T.result);
      if (t >= T.why) whySheet(ctx, st, t);
      statusBar(ctx, false); homeBar(ctx, t >= T.why ? true : t >= T.result ? true : false);
      ctx.restore();
    }
    if (t >= T.end) { ctx.save(); ctx.globalAlpha = clamp(prog(t, T.end, T.end + 0.35)); endCard(ctx, t); ctx.restore(); }
    credit(ctx, st, t);
    ctx.restore();
  }

  function soundCues(st) {
    const c = [{ t: T.detect, s: "neutral_tick", g: 1 }, ...T.rows.map((x) => ({ t: x, s: "neutral_tick", g: 0.4 })),
      { t: T.badge, s: VERDICT[st.verdict].sound, g: 1 }, { t: T.whyTap, s: "neutral_tick", g: 0.55 }, { t: T.end + 1.15, s: "good_choice", g: 0.6 }];
    if (st.tapIdx != null) c.push({ t: T.tap, s: "neutral_tick", g: 0.55 });
    if (T.guess) [0, 1, 2].forEach((i) => c.push({ t: T.guess + 0.2 + i * 0.5, s: "neutral_tick", g: 0.7 }));
    return c;
  }

  // ---------- preview-only overlay: where TikTok, Reels and Shorts draw their own buttons and captions (approximate)
  function safeZones(ctx) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const zones = [[0, 0, W, 150, "Top tabs and status bar"], [0, 1500, W, H - 1500, "Caption, account name and sound"], [930, 640, W - 930, 860, "Like, comment, share"]];
    ctx.fillStyle = "rgba(220,40,60,0.28)"; ctx.strokeStyle = "rgba(255,90,110,0.95)"; ctx.lineWidth = 4; ctx.setLineDash([16, 10]);
    for (const [x, y, w, h, lab] of zones) { ctx.fillRect(x, y, w, h); ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      ctx.save(); ctx.setLineDash([]); ctx.font = font(700, 28); ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center"; ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 8;
      if (w < 300) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(lab, 0, 10); } else ctx.fillText(lab, x + w / 2, y + h / 2 + 10); ctx.restore(); }
    ctx.restore();
  }
  return { draw, drawCompare, safeZones, W, H, VERDICT, soundCues, compareCues, setGuess, setMode,
    get CT() { return CT; }, get DURATION() { return T.total; }, get T() { return T; } };
})();
if (typeof module !== "undefined") module.exports = SopivaRender;
