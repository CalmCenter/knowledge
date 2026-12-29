/* Celestial Motion & Interaction Engine — Faithful Being-grade physics, cursor lensing, Gravity Well & Blueprint X-Ray */
(() => {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const els = {
    header: $("siteHeader"),
    progress: $("readingProgress"),
    heroCanvas: $("heroCanvas"),
    heroSection: $("top"),
    journey: $("journey"),
    chartStageSvg: $("chartStageSvg"),
    chartSpacer: $("chartSpacer"),
    astroTelemetry: $("astroTelemetry"),
    chartShell: $("chartShell"),
    trackDial: $("trackDial"),
    dossierBezel: $("dossierBezel"),
    dossierAnchor: $("dossierAnchor"),
    dossierPanel: $("dossierPanel"),
    dossierFoot: $("dossierFoot"),
    dossierProgress: $("dossierProgress"),
    orbitDots: $("orbitDots"),
    dailyFlip: $("dailyFlipCard"),
    actRail: $("actRail"),
    bpToggle: $("bpToggleBtn"),
    eggModal: $("easterEggModal"),
    eggCanvas: $("easterEggCanvas"),
    eggClose: $("easterEggClose"),
    brandHome: $("brandHome")
  };

  /* ---------------- Shared State ---------------- */
  let trackData = [];
  let activeTrackIdx = 0;
  const exploredTracks = new Set();
  let isSyzygy = false;
  let currentActIdx = 0;
  let snapAnimating = false;
  let snapCooldown = 0;
  let bpActive = false;
  let bpHudEl = null;
  let bpRafId = 0;
  let bpFps = 60;
  let eggRafId = 0;
  let onOpenArticle = () => {};
  let onOpenCategory = () => {};
  let heroRedraw = () => {};

  const acts = () => [$("top"), $("journey"), $("tools")].filter(Boolean);
  const isHomeActive = () => document.body.classList.contains("home-view");
  const isBlueprint = () => document.documentElement.dataset.blueprint === "on";
  const isDarkHome = () => document.documentElement.getAttribute("data-paper-tone") === "dark";
  const isModalOpen = () =>
    document.documentElement.dataset.easterEgg === "open" ||
    ["searchModal", "themeModal", "libraryDrawer", "lightbox"].some((id) =>
      $(id)?.classList.contains("open")
    );
  const isFullpageEligible = () =>
    !reducedMotion && isHomeActive() && window.innerWidth > 900 && window.innerHeight >= 700;

  function esc(v) {
    return String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ---------------- 1. Faithful Being-Style Act 1 Orbital Field Canvas ---------------- */
  function initHeroCanvas() {
    const canvas = els.heroCanvas;
    const host = els.heroSection;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let W = 1280;
    let H = 800;
    let DPR = 1;
    let cx = 640;
    let cy = 376;
    let R1 = 340;
    let R2 = 520;
    let ERx = 620;
    let ERy = 220;
    const tiltRad = -14 * DEG;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0, lastMoveAt: 0, hintAlpha: 0 };
    const well = { pressing: false, engaged: false, downAt: 0, charge: 0, x: 0, y: 0, suppressClick: false };
    const dust = [];
    const ripples = [];
    const toasts = [];

    function seedDust() {
      dust.length = 0;
      const rand = seededRand(20260409);
      const count = W < 640 ? 36 : 74;
      for (let i = 0; i < count; i++) {
        const u = rand();
        const orbitIdx = u < 0.34 ? 0 : u < 0.72 ? 1 : 2;
        const isStar = i % 15 === 3;
        const isGold = isStar || orbitIdx === 2 || rand() < 0.28;
        const dir = orbitIdx === 1 ? -1 : 1;
        dust.push({
          orbitIdx,
          angle: (i / count) * TAU + (rand() - 0.5) * 0.22,
          speed: dir * (0.045 + rand() * 0.045) * (orbitIdx === 0 ? 1.15 : orbitIdx === 2 ? 0.85 : 0.7),
          chaos: (rand() - 0.5) * (orbitIdx === 2 ? 24 : 38),
          phase: rand() * TAU,
          size: isStar ? 4.4 : isGold ? 1.7 + rand() * 1.3 : 1.3 + rand() * 1.2,
          kind: isStar ? "star" : isGold ? "gold" : "dot",
          alpha: isStar ? 0.85 : isGold ? 0.42 + rand() * 0.34 : 0.24 + rand() * 0.26,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0
        });
      }
    }

    function resize() {
      const r = host.getBoundingClientRect();
      W = Math.max(320, r.width || window.innerWidth);
      H = Math.max(540, r.height || window.innerHeight);
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const narrow = W < 640;
      const m = Math.min(W, H);
      cx = W * 0.5;
      cy = narrow ? H * 0.45 : H * 0.47;
      R1 = m * (narrow ? 0.56 : 0.44);
      R2 = m * (narrow ? 0.82 : 0.68);
      ERx = Math.max(W * 0.44, m * 0.62);
      ERy = m * (narrow ? 0.26 : 0.29);
      if (dust.length === 0) seedDust();
    }

    // Smooth quiet zone so dust gently fades behind Hero typography
    function quietMask(x, y, bp) {
      const narrow = W < 640;
      const rx = narrow ? W * 0.44 : Math.min(430, W * 0.33);
      const ry = narrow ? H * 0.24 : Math.min(220, H * 0.26);
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d2 = dx * dx + dy * dy;
      const floor = bp ? 0.28 : 0.04;
      if (d2 <= 0.55) return floor;
      if (d2 >= 1.45) return 1;
      const t = (d2 - 0.55) / 0.9;
      return floor + (1 - floor) * t * t * (3 - 2 * t);
    }

    // Elastic cursor gravity lensing on orbital rings & dust
    function lens(x, y) {
      const s = Math.max(pointer.strength, well.charge);
      if (s < 0.01) return { x, y, pull: 0 };
      const px = well.charge > 0.04 ? well.x : pointer.x;
      const py = well.charge > 0.04 ? well.y : pointer.y;
      const dx = px - x;
      const dy = py - y;
      const dist = Math.hypot(dx, dy);
      const radius = 230 + well.charge * 290;
      if (dist > radius || dist < 0.001) return { x, y, pull: 0 };
      const pull = Math.pow(1 - dist / radius, 2) * s;
      const mag = 22 + well.charge * 116;
      const shift = Math.min(dist * 0.86, pull * mag);
      return { x: x + (dx / dist) * shift, y: y + (dy / dist) * shift, pull };
    }

    function orbitPt(orbitIdx, angle, dr = 0) {
      if (orbitIdx === 0) {
        const r = R1 + dr;
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
      }
      if (orbitIdx === 1) {
        const r = R2 + dr;
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
      }
      const lx = (ERx + dr) * Math.cos(angle);
      const ly = (ERy + dr * 0.6) * Math.sin(angle);
      return { x: cx + lx * cosT - ly * sinT, y: cy + lx * sinT + ly * cosT };
    }

    function drawStar(x, y, r, strokeCol, fillCol, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      const inner = r * 0.26;
      for (let i = 0; i < 8; i++) {
        const a = (i * 45 - 90) * DEG;
        const rad = i % 2 === 0 ? r : inner;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    function drawOrbit(orbitIdx, baseStroke, activeStroke, lineWidth, dashed) {
      const pts = [];
      for (let i = 0; i <= 128; i++) {
        const p = orbitPt(orbitIdx, (i / 128) * TAU, 0);
        pts.push(lens(p.x, p.y));
      }
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 128; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      if (dashed) ctx.setLineDash([2.5, 7.5]);
      ctx.strokeStyle = baseStroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      ctx.restore();

      if (pointer.strength > 0.02 || well.charge > 0.02) {
        ctx.save();
        ctx.lineCap = "round";
        for (let i = 0; i < 128; i++) {
          const pull = Math.max(pts[i].pull, pts[i + 1].pull);
          if (pull < 0.05) continue;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          ctx.strokeStyle = activeStroke;
          ctx.globalAlpha = Math.min(0.92, pull * (1.15 + well.charge * 0.45));
          ctx.lineWidth = lineWidth + pull * (1.1 + well.charge * 0.9);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function drawBottomHorizonArc(sec, bp, dark) {
      const narrow = W < 640;
      const rad = Math.max(W * 0.88, H * 1.28, 980);
      const ax = W * 0.5;
      const ay = H + rad - (narrow ? 66 : 92);
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, ay, rad, -Math.PI * 0.72, -Math.PI * 0.28);
      ctx.strokeStyle = bp
        ? "rgba(88, 180, 255, 0.56)"
        : dark
          ? "rgba(216, 178, 104, 0.42)"
          : "rgba(197, 158, 82, 0.52)";
      ctx.lineWidth = 1.05;
      ctx.stroke();

      ctx.beginPath();
      ctx.setLineDash([2, 8]);
      ctx.arc(ax, ay, rad + 12, -Math.PI * 0.68, -Math.PI * 0.32);
      ctx.strokeStyle = bp
        ? "rgba(223, 190, 122, 0.28)"
        : dark
          ? "rgba(226, 228, 240, 0.16)"
          : "rgba(91, 93, 107, 0.14)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.setLineDash([]);

      const starAngle = (narrow ? -81 : -78) + Math.sin(sec * 0.35) * 0.8;
      const sx = ax + Math.cos(starAngle * DEG) * rad;
      const sy = ay + Math.sin(starAngle * DEG) * rad;
      if (sx > 24 && sx < W - 24 && sy < H - 12) {
        drawStar(
          sx,
          sy,
          narrow ? 4.8 : 6,
          bp ? "#DFBE7A" : "#C59E52",
          bp ? "#0D1524" : dark ? "#11121A" : "#FAFAFC",
          0.94
        );
      }
      ctx.restore();
    }

    function drawGravityWell(sec, bp, dark) {
      if (well.charge < 0.02) return;
      const c = well.charge;
      const x = well.x;
      const y = well.y;
      ctx.save();
      const gradR = 38 + c * 96;
      const g = ctx.createRadialGradient(x, y, 4, x, y, gradR);
      if (bp) {
        g.addColorStop(0, `rgba(255,255,255,${(0.36 * c).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(88,180,255,${(0.24 * c).toFixed(3)})`);
        g.addColorStop(1, "rgba(13,21,36,0)");
      } else if (dark) {
        g.addColorStop(0, `rgba(236,201,132,${(0.28 * c).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(139,124,217,${(0.18 * c).toFixed(3)})`);
        g.addColorStop(1, "rgba(17,18,26,0)");
      } else {
        g.addColorStop(0, `rgba(18,19,26,${(0.18 * c).toFixed(3)})`);
        g.addColorStop(0.32, `rgba(197,158,82,${(0.2 * c).toFixed(3)})`);
        g.addColorStop(0.68, `rgba(59,46,110,${(0.08 * c).toFixed(3)})`);
        g.addColorStop(1, "rgba(244,244,247,0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, gradR, 0, TAU);
      ctx.fill();

      const innerR = 7 + (1 - c) * 9;
      ctx.beginPath();
      ctx.arc(x, y, innerR, 0, TAU);
      ctx.strokeStyle = bp || dark ? `rgba(255,255,255,${(0.9 * c).toFixed(3)})` : `rgba(18,19,26,${(0.76 * c).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const arcR = 20 + c * 18;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sec * (2.2 + c * 4.5));
      ctx.strokeStyle = `rgba(197,158,82,${(0.88 * c).toFixed(3)})`;
      ctx.lineWidth = 1.45;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, arcR, i * Math.PI, i * Math.PI + Math.PI * (0.42 + c * 0.25));
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-sec * 1.4);
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, arcR + 14 + c * 10, 0, TAU);
      ctx.strokeStyle = bp ? `rgba(88,180,255,${(0.56 * c).toFixed(3)})` : `rgba(59,46,110,${(0.42 * c).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      const pct = String(Math.min(100, Math.round(c * 100))).padStart(2, "0");
      ctx.font = '10px "Cascadia Mono", Consolas, monospace';
      ctx.fillStyle = bp || dark ? `rgba(228,236,255,${(0.86 * c).toFixed(3)})` : `rgba(18,19,26,${(0.78 * c).toFixed(3)})`;
      ctx.fillText(`GRAVITY WELL · ${pct}%`, x + arcR + 18, y - 4);
      ctx.fillStyle = bp || dark ? `rgba(223,190,122,${(0.76 * c).toFixed(3)})` : `rgba(142,107,40,${(0.78 * c).toFixed(3)})`;
      ctx.fillText("RELEASE TO STABILIZE", x + arcR + 18, y + 10);
      ctx.restore();
    }

    function drawBlueprintGuides() {
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(88, 180, 255, 0.24)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(W, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '10px "Cascadia Mono", Consolas, monospace';
      ctx.fillStyle = "rgba(144, 206, 255, 0.84)";
      ctx.fillText(`ORIGIN (${Math.round(cx)}, ${Math.round(cy)})`, cx + 10, cy - 8);
      ctx.fillText(`R1 · ${Math.round(R1)}px`, cx + R1 + 8, cy - 8);
      if (cx + R2 + 68 < W) ctx.fillText(`R2 · ${Math.round(R2)}px`, cx + R2 + 8, cy - 8);
      ctx.fillStyle = "rgba(223, 190, 122, 0.85)";
      ctx.fillText(`ELLIPSE · ${Math.round(ERx)}×${Math.round(ERy)} · -14°`, Math.max(24, cx - ERx * 0.72), Math.max(82, cy - ERy - 18));
      if (pointer.strength > 0.05) {
        const rad = 230 + well.charge * 290;
        ctx.beginPath();
        ctx.setLineDash([3, 6]);
        ctx.arc(pointer.x, pointer.y, rad, 0, TAU);
        ctx.strokeStyle = `rgba(223, 190, 122, ${(0.34 * pointer.strength).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    function drawFrame(now, dt) {
      const sec = now * 0.001;
      const bp = isBlueprint();
      const dark = isDarkHome() && !bp;
      ctx.clearRect(0, 0, W, H);

      // Update Gravity Well press physics
      if (well.pressing && !reducedMotion) {
        if (!well.engaged && now - well.downAt > 155) {
          well.engaged = true;
          well.suppressClick = true;
        }
        if (well.engaged) {
          well.charge = Math.min(1, well.charge + dt * 0.92);
          well.x += (pointer.tx - well.x) * Math.min(1, dt * 14);
          well.y += (pointer.ty - well.y) * Math.min(1, dt * 14);
        }
      } else if (well.charge > 0) {
        well.charge = Math.max(0, well.charge - dt * 3.8);
      }

      const tgtStrength = pointer.active ? 1 : 0;
      pointer.strength += (tgtStrength - pointer.strength) * Math.min(1, dt * 6.5);
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 11);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 11);

      const maskVal = quietMask(pointer.x, pointer.y, bp);
      const showHint = !reducedMotion && pointer.active && !well.pressing && W >= 760 && maskVal > 0.42 && now - pointer.lastMoveAt > 750;
      pointer.hintAlpha += ((showHint ? 1 : 0) - pointer.hintAlpha) * Math.min(1, dt * 4.5);

      if (bp) drawBlueprintGuides();

      // Draw the 3 signature Being orbits
      drawOrbit(
        0,
        bp ? "rgba(88,180,255,0.38)" : dark ? "rgba(164,152,230,0.22)" : "rgba(91,93,107,0.14)",
        bp ? "rgba(255,255,255,0.85)" : dark ? "rgba(164,152,230,0.72)" : "rgba(59,46,110,0.5)",
        bp ? 1.1 : 1,
        false
      );
      drawOrbit(
        1,
        bp ? "rgba(228,236,255,0.24)" : dark ? "rgba(226,228,240,0.14)" : "rgba(18,19,26,0.095)",
        bp ? "rgba(223,190,122,0.86)" : "rgba(197,158,82,0.64)",
        0.95,
        true
      );
      if (W >= 640) {
        drawOrbit(
          2,
          bp ? "rgba(223,190,122,0.42)" : dark ? "rgba(216,178,104,0.26)" : "rgba(197,158,82,0.25)",
          bp ? "rgba(255,255,255,0.92)" : "rgba(197,158,82,0.85)",
          1.05,
          false
        );
      }

      // 4 cardinal degree ticks on R2
      if (W >= 900) {
        ctx.save();
        ctx.strokeStyle = bp ? "rgba(88,180,255,0.55)" : dark ? "rgba(226,228,240,0.3)" : "rgba(91,93,107,0.26)";
        ctx.lineWidth = 0.9;
        for (let deg = 0; deg < 360; deg += 90) {
          const rad = deg * DEG;
          const p1 = lens(cx + Math.cos(rad) * (R2 - 5), cy + Math.sin(rad) * (R2 - 5));
          const p2 = lens(cx + Math.cos(rad) * (R2 + 5), cy + Math.sin(rad) * (R2 + 5));
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Click & release double ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += dt * (rp.strong ? 560 : 340);
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
        if (rp.alpha <= 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, TAU);
        ctx.strokeStyle = rp.strong
          ? bp ? `rgba(255,255,255,${(rp.alpha * 0.78).toFixed(3)})` : `rgba(197,158,82,${(rp.alpha * 0.75).toFixed(3)})`
          : bp ? `rgba(88,180,255,${(rp.alpha * 0.56).toFixed(3)})` : `rgba(197,158,82,${(rp.alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = (rp.strong ? 2.1 : 1.25) * rp.alpha + 0.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.87, 0, TAU);
        ctx.strokeStyle = bp ? `rgba(223,190,122,${(rp.alpha * 0.42).toFixed(3)})` : `rgba(59,46,110,${(rp.alpha * 0.25).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw dust particles with comet tails + Gravity Well spiral physics
      const near = [];
      for (let i = 0; i < dust.length; i++) {
        const p = dust[i];
        if (W < 640 && p.orbitIdx === 2) continue;
        if (!reducedMotion) {
          p.angle += p.speed * dt;
          p.chaos *= Math.pow(0.76, dt);
        }
        const wob = Math.sin(sec * 0.8 + p.phase) * 3.5;
        const base = orbitPt(p.orbitIdx, p.angle, p.chaos + wob);

        if (!reducedMotion) {
          if (well.charge > 0.04) {
            const dx = well.x - (base.x + p.ox);
            const dy = well.y - (base.y + p.oy);
            const d = Math.hypot(dx, dy);
            if (d > 14 && d < 640) {
              const f = (1 - d / 640) * well.charge * 1550;
              const nx = dx / d;
              const ny = dy / d;
              // Spiral inward force
              p.vx += (nx * f - ny * f * 0.48) * dt;
              p.vy += (ny * f + nx * f * 0.48) * dt;
            }
            p.vx *= Math.pow(0.08, dt);
            p.vy *= Math.pow(0.08, dt);
            p.ox += p.vx * dt;
            p.oy += p.vy * dt;
          } else {
            p.vx += -p.ox * 14 * dt;
            p.vy += -p.oy * 14 * dt;
            p.vx *= Math.pow(0.025, dt);
            p.vy *= Math.pow(0.025, dt);
            p.ox += p.vx * dt;
            p.oy += p.vy * dt;
          }
        }

        let x = base.x + p.ox;
        let y = base.y + p.oy;
        for (const rp of ripples) {
          const dx = x - rp.x;
          const dy = y - rp.y;
          const d = Math.hypot(dx, dy);
          const band = Math.abs(d - rp.r);
          if (band < 40 && d > 1) {
            const push = (1 - band / 40) * rp.alpha * (rp.strong ? 26 : 16);
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }

        const lensed = lens(x, y);
        x = lensed.x;
        y = lensed.y;
        const m = well.charge > 0.15 ? Math.max(0.32, quietMask(x, y, bp)) : quietMask(x, y, bp);
        if (m < 0.05) continue;

        const alpha = p.alpha * m * (1 + lensed.pull * 0.65 + well.charge * 0.25);
        const speed = Math.hypot(p.vx, p.vy);
        let tx;
        let ty;
        if (speed > 18) {
          const len = Math.min(36, speed * 0.09);
          tx = x - (p.vx / speed) * len;
          ty = y - (p.vy / speed) * len;
        } else {
          const prev = orbitPt(p.orbitIdx, p.angle - Math.sign(p.speed) * 0.055, p.chaos + wob);
          const pl = lens(prev.x + p.ox, prev.y + p.oy);
          tx = pl.x;
          ty = pl.y;
        }

        ctx.save();
        const rgb = bp
          ? p.kind === "dot" ? "88,180,255" : "223,190,122"
          : dark
            ? p.kind === "dot" ? "164,152,230" : "236,201,132"
            : p.kind === "dot" ? "59,46,110" : "197,158,82";
        const grad = ctx.createLinearGradient(x, y, tx, ty);
        grad.addColorStop(0, `rgba(${rgb},${Math.min(0.95, alpha * (speed > 18 ? 0.82 : 0.52)).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb},0)`);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.kind === "star" || speed > 30 ? 1.15 : 0.8;
        ctx.stroke();
        ctx.restore();

        if (p.kind === "star") {
          drawStar(
            x,
            y,
            p.size,
            bp ? "#DFBE7A" : "#C59E52",
            bp ? "#0D1524" : dark ? "#11121A" : "#FAFAFC",
            Math.min(0.96, alpha)
          );
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, p.size, 0, TAU);
          ctx.fillStyle = bp
            ? p.kind === "gold" ? `rgba(223,190,122,${Math.min(0.96, alpha).toFixed(3)})` : `rgba(144,206,255,${Math.min(0.85, alpha).toFixed(3)})`
            : dark
              ? p.kind === "gold" ? `rgba(236,201,132,${Math.min(0.9, alpha).toFixed(3)})` : `rgba(164,152,230,${Math.min(0.76, alpha).toFixed(3)})`
              : p.kind === "gold" ? `rgba(197,158,82,${Math.min(0.92, alpha).toFixed(3)})` : `rgba(91,93,107,${Math.min(0.76, alpha).toFixed(3)})`;
          ctx.fill();
          ctx.restore();
        }

        // Blueprint tangent velocity vectors & N00/N06 labels
        if (bp && i % 6 === 0 && W >= 760) {
          const next = orbitPt(p.orbitIdx, p.angle + Math.sign(p.speed) * 0.08, p.chaos + wob);
          const nl = lens(next.x + p.ox, next.y + p.oy);
          const vx = nl.x - x;
          const vy = nl.y - y;
          const vl = Math.hypot(vx, vy) || 1;
          ctx.save();
          ctx.strokeStyle = "rgba(88,180,255,0.56)";
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (vx / vl) * 18, y + (vy / vl) * 18);
          ctx.stroke();
          ctx.font = '8.5px "Cascadia Mono", Consolas, monospace';
          ctx.fillStyle = "rgba(144,206,255,0.68)";
          ctx.fillText(`N${String(i).padStart(2, "0")}`, x + 6, y - 5);
          ctx.restore();
        }

        if (pointer.strength > 0.05) {
          const dist = Math.hypot(x - pointer.x, y - pointer.y);
          if (dist < 185) near.push({ x, y, dist, isGold: p.kind !== "dot" });
        }
      }

      // Nearest-3 constellation lines + polar crosshair + HOLD · GRAVITY whisper
      if (pointer.strength > 0.04 && W >= 640 && well.charge < 0.1) {
        near.sort((a, b) => a.dist - b.dist);
        const top3 = near.slice(0, 3);
        ctx.save();
        for (const item of top3) {
          const a = (1 - item.dist / 185) * pointer.strength * 0.48 * Math.max(0.28, maskVal);
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(item.x, item.y);
          ctx.strokeStyle = bp
            ? `rgba(88,180,255,${(a * 1.2).toFixed(3)})`
            : item.isGold ? `rgba(197,158,82,${a.toFixed(3)})` : `rgba(59,46,110,${a.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(item.x, item.y, 6, 0, TAU);
          ctx.strokeStyle = bp ? `rgba(223,190,122,${(a * 0.85).toFixed(3)})` : `rgba(197,158,82,${(a * 0.7).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        if (maskVal > 0.35) {
          const a = pointer.strength * (maskVal - 0.35) * 0.68;
          const r = 7;
          ctx.strokeStyle = bp ? `rgba(223,190,122,${(a * 1.15).toFixed(3)})` : `rgba(197,158,82,${a.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(pointer.x - r, pointer.y);
          ctx.lineTo(pointer.x - 2.5, pointer.y);
          ctx.moveTo(pointer.x + 2.5, pointer.y);
          ctx.lineTo(pointer.x + r, pointer.y);
          ctx.moveTo(pointer.x, pointer.y - r);
          ctx.lineTo(pointer.x, pointer.y - 2.5);
          ctx.moveTo(pointer.x, pointer.y + 2.5);
          ctx.lineTo(pointer.x, pointer.y + r);
          ctx.stroke();

          const rv = (Math.hypot(pointer.x - cx, pointer.y - cy) / R2).toFixed(2);
          const deg = String(Math.round(((Math.atan2(pointer.y - cy, pointer.x - cx) / DEG) + 360) % 360)).padStart(3, "0");
          ctx.font = '10px "Cascadia Mono", Consolas, monospace';
          ctx.fillStyle = bp || dark ? `rgba(228,236,255,${(a * 0.92).toFixed(3)})` : `rgba(91,93,107,${(a * 0.88).toFixed(3)})`;
          ctx.fillText(`R ${rv} · ${deg}°`, pointer.x + 12, pointer.y - 8);

          if (pointer.hintAlpha > 0.03) {
            const ha = pointer.hintAlpha * a;
            const ringR = 13 + Math.sin(sec * 3.2) * 2.2;
            ctx.beginPath();
            ctx.arc(pointer.x, pointer.y, ringR, 0, TAU);
            ctx.strokeStyle = bp ? `rgba(88,180,255,${(ha * 0.52).toFixed(3)})` : `rgba(197,158,82,${(ha * 0.56).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.font = '9px "Cascadia Mono", Consolas, monospace';
            ctx.fillStyle = bp || dark ? `rgba(223,190,122,${(ha * 0.88).toFixed(3)})` : `rgba(142,107,40,${(ha * 0.86).toFixed(3)})`;
            ctx.fillText("HOLD · GRAVITY", pointer.x + 12, pointer.y + 6);
          }
        }
        ctx.restore();
      }

      drawGravityWell(sec, bp, dark);

      // Stabilize toast text after Gravity Well release
      for (let i = toasts.length - 1; i >= 0; i--) {
        const t = toasts[i];
        t.life += dt;
        if (t.life >= t.maxLife) {
          toasts.splice(i, 1);
          continue;
        }
        const u = t.life / t.maxLife;
        const alpha = u < 0.16 ? u / 0.16 : 1 - (u - 0.16) / 0.84;
        ctx.save();
        ctx.font = '10px "Cascadia Mono", Consolas, monospace';
        ctx.fillStyle = bp || dark ? `rgba(223,190,122,${(alpha * 0.88).toFixed(3)})` : `rgba(142,107,40,${(alpha * 0.82).toFixed(3)})`;
        ctx.fillText(t.text, t.x + 14, t.y - 8 - u * 12);
        ctx.restore();
      }

      drawBottomHorizonArc(sec, bp, dark);
    }

    function releaseWell() {
      if (!well.pressing) return;
      const charge = well.charge;
      const wx = well.x;
      const wy = well.y;
      well.pressing = false;
      well.engaged = false;
      if (charge > 0.14) {
        ripples.push({ x: wx, y: wy, r: 12, maxR: Math.min(720, Math.max(W, H) * 0.62), alpha: 1, strong: true });
        if (ripples.length > 5) ripples.shift();
        for (const p of dust) {
          const base = orbitPt(p.orbitIdx, p.angle, p.chaos);
          const dx = base.x + p.ox - wx;
          const dy = base.y + p.oy - wy;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 560) {
            const kick = (1 - d / 560) * charge * 420;
            p.vx += (dx / d) * kick;
            p.vy += (dy / d) * kick;
            p.chaos += (Math.random() - 0.5) * 42 * charge;
          }
        }
        toasts.push({ x: wx, y: wy, text: "STABILIZED · ΔG → 0", life: 0, maxLife: 1.4 });
      }
    }

    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (Math.hypot(x - pointer.tx, y - pointer.ty) > 4) pointer.lastMoveAt = performance.now();
      pointer.tx = x;
      pointer.ty = y;
      if (!pointer.active) {
        pointer.x = x;
        pointer.y = y;
        pointer.lastMoveAt = performance.now();
      }
      pointer.active = true;
    }, { passive: true });

    host.addEventListener("pointerleave", () => {
      pointer.active = false;
      releaseWell();
    }, { passive: true });

    host.addEventListener("pointerdown", (e) => {
      if (reducedMotion || e.button !== 0 || e.target?.closest("a, button")) return;
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer.tx = x;
      pointer.ty = y;
      pointer.active = true;
      well.pressing = true;
      well.engaged = false;
      well.suppressClick = false;
      well.downAt = performance.now();
      well.x = x;
      well.y = y;
    });

    window.addEventListener("pointerup", releaseWell, { passive: true });
    window.addEventListener("pointercancel", releaseWell, { passive: true });

    host.addEventListener("click", (e) => {
      if (reducedMotion) return;
      if (well.suppressClick) {
        well.suppressClick = false;
        return;
      }
      if (e.target?.closest("a, button")) return;
      const r = host.getBoundingClientRect();
      ripples.push({
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        r: 8,
        maxR: Math.min(460, Math.max(W, H) * 0.42),
        alpha: 1,
        strong: false
      });
      if (ripples.length > 4) ripples.shift();
    });

    let rafId = 0;
    let last = performance.now();
    let visible = true;
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (isHomeActive()) drawFrame(now, dt);
      if (visible && !document.hidden && !reducedMotion) rafId = requestAnimationFrame(tick);
      else rafId = 0;
    };

    const start = () => {
      if (reducedMotion) {
        drawFrame(12000, 0.016);
        return;
      }
      if (!rafId && visible && !document.hidden) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) start();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }, { threshold: 0.02 }).observe(host);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        start();
      }
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reducedMotion) drawFrame(12000, 0.016);
      }, 100);
    }, { passive: true });

    resize();
    drawFrame(12000, 0.016);
    start();
    heroRedraw = () => drawFrame(performance.now(), 0.016);
  }

  /* ---------------- 2. Full-Stage Being-Exact Animated 5-Track SVG Astrolabe ---------------- */
  const ORBIT_FACTORS = [0.46, 0.6, 0.74, 0.87, 1];
  const BASE_ANGLES = [-36, -12, 18, 46, 144];
  const ORBIT_SPEEDS = [4.6, -3.4, 2.5, -1.8, 1.3];
  const TRACK_COLORS = ["#3B2E6E", "#4F4085", "#655796", "#8B6F3E", "#B58D3D"];

  let astroAngles = [...BASE_ANGLES];
  let astroDialAngle = BASE_ANGLES[0];
  let astroHoverIdx = null;
  let astroDialHoverIdx = null;
  let astroEntryHover = false;
  let astroCoreHover = false;
  let astroPointerIn = false;
  let astroPX = 300;
  let astroPY = 360;
  let astroParX = 0;
  let astroParY = 0;
  let astroCoreSpin = 0;
  let astroReticleSpin = 0;
  let astroPingAt = -1;
  let astroPulseAt = -1;
  let astroSyzygyAt = -1;
  let astroBoost = [0, 0, 0, 0, 0];
  let astroSyzygyUnlocked = false;
  let astroRafId = 0;
  let astroRefs = {};
  const astroFocusIdx = () => astroHoverIdx ?? astroDialHoverIdx;

  function shortAngleDiff(from, to) {
    let d = ((to - from + 180) % 360 + 360) % 360 - 180;
    if (d < -180) d += 360;
    return d;
  }

  function svgArcPath(cx, cy, r, startDeg, endDeg) {
    const a1 = startDeg * DEG;
    const a2 = endDeg * DEG;
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * r;
    const y2 = cy + Math.sin(a2) * r;
    const sweep = endDeg >= startDeg ? 1 : 0;
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 ${large} ${sweep} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  function fourPtPath(cx, cy, r) {
    const ir = r * 0.24;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 - 90) * DEG;
      const rad = i % 2 === 0 ? r : ir;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < 8; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % 8];
      const mx = (p1[0] + p2[0]) * 0.5;
      const my = (p1[1] + p2[1]) * 0.5;
      const qx = cx + (mx - cx) * 0.84;
      const qy = cy + (my - cy) * 0.84;
      d += ` Q${qx.toFixed(1)},${qy.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + " Z";
  }

  function roundedElbowPath(x1, y1, x2, y2) {
    const dx = Math.max(24, x2 - x1);
    const dy = y2 - y1;
    if (Math.abs(dy) < 5) return `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
    const segX = Math.min(dx * 0.44, Math.max(24, Math.abs(dy) * 0.62));
    const mx = x1 + segX;
    const len = Math.hypot(segX, dy);
    const corner = Math.min(11, len * 0.35, Math.max(4, (x2 - mx) * 0.35));
    const p1x = mx - (segX / len) * corner;
    const p1y = y2 - (dy / len) * corner;
    const p2x = mx + corner;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} L${p1x.toFixed(1)},${p1y.toFixed(1)} Q${mx.toFixed(1)},${y2.toFixed(1)} ${p2x.toFixed(1)},${y2.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  function astroPalette() {
    const bp = isBlueprint();
    const dark = isDarkHome() && !bp;
    if (bp) {
      return {
        bp: true, dark: true, bright: "#101A2C", cardBg: "rgba(13,24,44,0.95)", fg: "#E8F0FF", muted: "#8EB6E4",
        lineMid: "rgba(88,180,255,0.28)", lineStrong: "rgba(144,206,255,0.54)", lineFaint: "rgba(88,180,255,0.14)",
        accent: "#78C2FF", gold: "#DFBE7A", goldDeep: "#E8CA8B"
      };
    }
    if (dark) {
      return {
        bp: false, dark: true, bright: "#141620", cardBg: "rgba(25,27,39,0.95)", fg: "#F0F1F7", muted: "#9296AB",
        lineMid: "rgba(164,152,230,0.22)", lineStrong: "rgba(226,228,240,0.28)", lineFaint: "rgba(226,228,240,0.09)",
        accent: "#A498E6", gold: "#D8B268", goldDeep: "#E2BE78"
      };
    }
    return {
      bp: false, dark: false, bright: "#FAFAFC", cardBg: "rgba(255,255,255,0.96)", fg: "#12131A", muted: "#5B5D6B",
      lineMid: "rgba(59,46,110,0.16)", lineStrong: "rgba(18,19,26,0.26)", lineFaint: "rgba(18,19,26,0.068)",
      accent: "#3B2E6E", gold: "#C59E52", goldDeep: "#8E6B28"
    };
  }

  function triggerSyzygy() {
    astroSyzygyAt = performance.now();
    astroSyzygyUnlocked = true;
    isSyzygy = true;
    els.dossierBezel?.classList.remove("is-syzygy-lit");
    void els.dossierBezel?.offsetWidth;
    els.dossierBezel?.classList.add("is-syzygy-lit");
    if (els.dossierProgress && els.dossierFoot) {
      els.dossierFoot.classList.add("is-syzygy");
      els.dossierProgress.textContent = `SYZYGY · ALL 0${trackData.length} ALIGNED`;
    }
    ensureAstroLoop();
  }

  function buildAstrolabe() {
    const svg = els.chartStageSvg;
    const stage = els.journey;
    const spacer = els.chartSpacer;
    if (!svg || !stage || !spacer || !trackData.length) return;
    svg.innerHTML = "";
    const pal = astroPalette();
    const sr = stage.getBoundingClientRect();
    const pr = spacer.getBoundingClientRect();
    const stageW = Math.max(320, sr.width || window.innerWidth);
    const stageH = Math.max(380, sr.height || 760);
    const desktop = window.innerWidth > 900;

    let cx;
    let cy;
    let G;
    if (desktop && els.dossierBezel) {
      const dr = els.dossierBezel.getBoundingClientRect();
      const dLeft = dr.left - sr.left;
      const dMidY = dr.top - sr.top + dr.height * 0.5;
      cx = Math.max(150, Math.min(dLeft * 0.44, stageW * 0.275));
      cy = Math.max(stageH * 0.49, Math.min(stageH * 0.545, dMidY));
      const maxX = Math.max(180, dLeft - cx - 72);
      const maxY = Math.max(180, (stageH - 140) * 0.44);
      G = Math.max(162, Math.min(maxX, maxY, 304));
    } else {
      const pw = Math.max(220, pr.width);
      const ph = Math.max(190, pr.height);
      cx = pr.left - sr.left + pw * 0.5;
      cy = pr.top - sr.top + ph * 0.46;
      G = window.innerWidth <= 640
        ? Math.max(76, Math.min(pw * 0.34, ph * 0.38, 92))
        : Math.max(92, Math.min(pw * 0.32, ph * 0.38, 114));
    }
    const bezelR = G * (desktop ? 1.055 : 1.135);
    const coreR = desktop ? Math.max(28, Math.min(G * 0.185, 52)) : Math.max(16, Math.min(G * 0.22, 26));
    svg.setAttribute("viewBox", `0 0 ${stageW.toFixed(1)} ${stageH.toFixed(1)}`);

    const defs = svgEl("defs");
    defs.innerHTML = `
      <radialGradient id="astroAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${pal.bp ? "#2B4E80" : pal.accent}" stop-opacity="${pal.bp ? "0.24" : "0.06"}"/>
        <stop offset="52%" stop-color="${pal.bp ? "#152A4A" : pal.accent}" stop-opacity="${pal.bp ? "0.09" : "0.02"}"/>
        <stop offset="100%" stop-color="${pal.bright}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="corePlanet" cx="34%" cy="28%" r="76%">
        <stop offset="0%" stop-color="${pal.bp ? "#2A4A7A" : pal.dark ? "#3D3566" : "#FFFFFF"}"/>
        <stop offset="54%" stop-color="${pal.bp ? "#152744" : pal.dark ? "#221D3B" : "#F3F4F9"}"/>
        <stop offset="86%" stop-color="${pal.bp ? "#0E1A30" : pal.dark ? "#1B1732" : "#E3E5F0"}"/>
        <stop offset="100%" stop-color="${pal.bp ? "#0C1628" : pal.dark ? "#161327" : "#D6D8E8"}"/>
      </radialGradient>
      <linearGradient id="coreGold" x1="0%" y1="20%" x2="100%" y2="80%">
        <stop offset="0%" stop-color="${pal.bp ? "#F4DFB0" : "#E2C585"}"/>
        <stop offset="36%" stop-color="${pal.bp ? "#DFBE7A" : "#C59E52"}"/>
        <stop offset="72%" stop-color="${pal.bp ? "#B68F46" : "#97732F"}"/>
        <stop offset="100%" stop-color="${pal.bp ? "#F0D9A3" : "#D9B976"}"/>
      </linearGradient>
      <filter id="coreShadow" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="${pal.bp ? "0" : "6"}" stdDeviation="${pal.bp ? "8" : "9"}" flood-color="${pal.bp ? "#58B4FF" : "#241C44"}" flood-opacity="${pal.bp ? "0.28" : "0.11"}"/>
      </filter>
      <clipPath id="coreClip"><circle cx="0" cy="0" r="${coreR.toFixed(1)}"/></clipPath>
      <filter id="calloutShadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${pal.bp ? "#020612" : "#12131A"}" flood-opacity="${pal.bp ? "0.45" : "0.1"}"/>
      </filter>`;
    svg.appendChild(defs);

    const root = svgEl("g");
    svg.appendChild(root);

    // Grand full-stage atmospheric aura & giant outer whisper halos
    root.appendChild(svgEl("circle", { cx, cy, r: (G * 1.38).toFixed(1), fill: "url(#astroAura)", style: "pointer-events:none" }));
    if (desktop) {
      root.appendChild(svgEl("circle", { cx, cy, r: (G * 1.24).toFixed(1), fill: "none", stroke: pal.lineFaint, "stroke-width": "0.9", "stroke-dasharray": "3 9" }));
      root.appendChild(svgEl("circle", { cx, cy, r: (G * 1.46).toFixed(1), fill: "none", stroke: pal.bp ? "rgba(223,190,122,0.14)" : "rgba(197,158,82,0.15)", "stroke-width": "0.85" }));
    }
    const crossLen = desktop ? G * 1.32 : bezelR;
    root.appendChild(svgEl("line", { x1: (cx - crossLen).toFixed(1), y1: cy, x2: (cx + (desktop ? G * 1.12 : crossLen)).toFixed(1), y2: cy, stroke: pal.lineFaint, "stroke-width": desktop ? "0.85" : "0.6", "stroke-dasharray": "2 6" }));
    root.appendChild(svgEl("line", { x1: cx, y1: (cy - crossLen).toFixed(1), x2: cx, y2: (cy + crossLen).toFixed(1), stroke: pal.lineFaint, "stroke-width": desktop ? "0.85" : "0.6", "stroke-dasharray": "2 6" }));
    root.appendChild(svgEl("circle", { cx, cy, r: bezelR.toFixed(1), fill: "none", stroke: pal.lineMid, "stroke-width": desktop ? "0.9" : "0.7", opacity: "0.75" }));
    if (desktop) root.appendChild(svgEl("circle", { cx, cy, r: (bezelR + 7).toFixed(1), fill: "none", stroke: pal.lineFaint, "stroke-width": "0.75" }));

    // 5°/15°/30°/90° astronomical degree ticks
    const step = desktop ? 5 : 30;
    for (let deg = 0; deg < 360; deg += step) {
      const a = deg * DEG;
      const is90 = deg % 90 === 0;
      const is30 = deg % 30 === 0;
      const is15 = deg % 15 === 0;
      const len = desktop ? (is90 ? 11 : is30 ? 6.5 : is15 ? 4 : 2.2) : (is90 ? 6 : 2.8);
      root.appendChild(svgEl("line", {
        x1: (cx + Math.cos(a) * bezelR).toFixed(1),
        y1: (cy + Math.sin(a) * bezelR).toFixed(1),
        x2: (cx + Math.cos(a) * (bezelR + len)).toFixed(1),
        y2: (cy + Math.sin(a) * (bezelR + len)).toFixed(1),
        stroke: is90 ? pal.gold : is30 ? pal.accent : pal.lineStrong,
        "stroke-width": desktop ? (is90 ? "1.2" : is30 ? "0.85" : "0.65") : (is90 ? "0.95" : "0.65"),
        opacity: is90 ? "0.84" : is30 ? "0.44" : is15 ? "0.28" : "0.16"
      }));
    }

    if (desktop) {
      const labels = [
        { deg: -90, label: "00°", dx: 0, dy: -16, anchor: "middle" },
        { deg: 90, label: "180°", dx: 0, dy: 24, anchor: "middle" }
      ];
      if (cx - bezelR > 54) labels.push({ deg: 180, label: "270°", dx: -16, dy: 3, anchor: "end" });
      labels.forEach(({ deg, label, dx, dy, anchor }) => {
        const a = deg * DEG;
        const ty = cy + Math.sin(a) * bezelR + dy;
        if (ty < 74 || ty > stageH - 16) return;
        const t = svgEl("text", {
          x: (cx + Math.cos(a) * bezelR + dx).toFixed(1), y: ty.toFixed(1),
          fill: pal.muted, "font-family": "var(--font-mono)", "font-size": "9.5", "letter-spacing": "0.06em",
          "text-anchor": anchor, opacity: "0.56", style: "pointer-events:none;user-select:none"
        });
        t.textContent = label;
        root.appendChild(t);
      });
    }

    const azArc = svgEl("path", { fill: "none", stroke: pal.gold, "stroke-width": desktop ? "1.8" : "1.25", "stroke-linecap": "round", opacity: "0.88" });
    root.appendChild(azArc);
    const azPtr = svgEl("g", { style: "pointer-events:none" });
    const pf = desktop ? 2 : 1.5;
    const pt = desktop ? 10 : 6.8;
    const pw = desktop ? 3.8 : 2.6;
    azPtr.appendChild(svgEl("polygon", { points: `${(bezelR + pf).toFixed(1)},0 ${(bezelR + pt).toFixed(1)},${-pw} ${(bezelR + pt).toFixed(1)},${pw}`, fill: pal.gold, opacity: "0.96" }));
    root.appendChild(azPtr);

    const cursorG = svgEl("g", { opacity: "0", style: "pointer-events:none" });
    const cursorLine = svgEl("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: pal.gold, "stroke-width": "0.85", "stroke-dasharray": "2.5 5.5", opacity: "0.52" });
    const cursorDot = svgEl("circle", { cx, cy, r: "2.6", fill: pal.gold, opacity: "0.9" });
    cursorG.appendChild(cursorLine);
    cursorG.appendChild(cursorDot);
    root.appendChild(cursorG);

    // Bottom-left telemetry label inside SVG (Being exact!)
    const telX = desktop ? Math.max(40, cx - G * 0.86) : cx;
    const telY = desktop ? Math.min(stageH - 22, cy + bezelR + 24) : cy + bezelR + 20;
    const telemetrySvg = svgEl("text", {
      x: telX.toFixed(1), y: telY.toFixed(1),
      fill: pal.muted, "font-family": "var(--font-mono)", "font-size": desktop ? "10" : "9",
      "letter-spacing": "0.09em", "text-anchor": desktop ? "start" : "middle", opacity: "0.68",
      style: "pointer-events:none;user-select:none"
    });
    root.appendChild(telemetrySvg);

    const syzWave = svgEl("circle", { cx, cy, r: "40", fill: "none", stroke: pal.gold, "stroke-width": "1.6", opacity: "0", style: "pointer-events:none" });
    const syzGlow = svgEl("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: pal.gold, "stroke-width": "6.5", "stroke-linecap": "round", opacity: "0", style: "pointer-events:none" });
    const syzBeam = svgEl("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: pal.bp ? "#FFFFFF" : pal.gold, "stroke-width": "1.75", "stroke-linecap": "round", opacity: "0", style: "pointer-events:none" });
    root.appendChild(syzWave);
    root.appendChild(syzGlow);
    root.appendChild(syzBeam);

    // 5 concentric orbits
    const orbitEls = [];
    const wakeG = svgEl("g", { style: "pointer-events:none" });
    trackData.forEach((_, i) => {
      const r = G * (ORBIT_FACTORS[i] || 1);
      const active = i === activeTrackIdx;
      const col = pal.bp ? (i >= 3 ? pal.gold : "#7CC4FF") : TRACK_COLORS[i] || pal.accent;
      if (active) {
        if (desktop) root.appendChild(svgEl("circle", { cx, cy, r: (r + 4.5).toFixed(1), stroke: col, "stroke-width": "0.8", "stroke-dasharray": "2 6", fill: "none", opacity: "0.36" }));
        const dir = ORBIT_SPEEDS[i] >= 0 ? -1 : 1;
        for (let k = 0; k < 7; k++) {
          wakeG.appendChild(svgEl("path", {
            d: svgArcPath(0, 0, r, dir * (4 + k * 5.4), dir * (4 + (k + 1) * 5.4)),
            fill: "none", stroke: i >= 3 ? pal.gold : col, "stroke-width": (2.5 - k * 0.2).toFixed(2),
            "stroke-linecap": "round", opacity: (((7 - k) / 7) * 0.56).toFixed(2)
          }));
        }
        root.appendChild(wakeG);
      }
      const c = svgEl("circle", {
        cx, cy, r: r.toFixed(1), fill: "none", stroke: active ? col : pal.lineMid,
        "stroke-width": active ? (desktop ? "1.6" : "1.25") : (desktop ? "0.95" : "0.75"),
        "stroke-dasharray": active || i % 2 === 0 ? "none" : (desktop ? "4 5" : "2.5 4"),
        opacity: active ? "0.95" : "0.9"
      });
      root.appendChild(c);
      orbitEls.push(c);

      const hit = svgEl("circle", { cx, cy, r: r.toFixed(1), fill: "none", stroke: "transparent", "stroke-width": desktop ? "14" : "12", style: "pointer-events:stroke;cursor:pointer" });
      hit.addEventListener("pointerenter", () => { astroHoverIdx = i; syncDialPreview(); ensureAstroLoop(); });
      hit.addEventListener("pointerleave", () => { if (astroHoverIdx === i) { astroHoverIdx = null; syncDialPreview(); } });
      hit.addEventListener("click", (e) => { e.stopPropagation(); selectTrack(i); });
      root.appendChild(hit);

      if (pal.bp && desktop) {
        const lbl = svgEl("text", { x: (cx + 8).toFixed(1), y: (cy - r - 5).toFixed(1), fill: i >= 3 ? pal.gold : "rgba(144,206,255,0.78)", "font-family": "var(--font-mono)", "font-size": "8.5", style: "pointer-events:none" });
        lbl.textContent = `R${i + 1} · ${Math.round(r)}px`;
        root.appendChild(lbl);
      }
    });

    // Luminous Pearl-White Sculpted Planet Core with Compass-Book engraving + double gold ring!
    const coreG = svgEl("g", { class: "astrolabe-core", style: "pointer-events:all;cursor:pointer" });
    const ringOuter = coreR * 1.48;
    if (desktop) {
      coreG.appendChild(svgEl("circle", { cx, cy, r: ringOuter.toFixed(1), fill: "none", stroke: pal.lineMid, "stroke-width": "0.85", opacity: "0.52" }));
      for (let k = 0; k < 12; k++) {
        const a = k * 30 * DEG;
        const maj = k % 3 === 0;
        coreG.appendChild(svgEl("line", {
          x1: (cx + Math.cos(a) * (ringOuter - (maj ? 4.5 : 2.5))).toFixed(1),
          y1: (cy + Math.sin(a) * (ringOuter - (maj ? 4.5 : 2.5))).toFixed(1),
          x2: (cx + Math.cos(a) * (ringOuter + (maj ? 2.5 : 1))).toFixed(1),
          y2: (cy + Math.sin(a) * (ringOuter + (maj ? 2.5 : 1))).toFixed(1),
          stroke: maj ? pal.gold : pal.lineStrong, "stroke-width": maj ? "1.05" : "0.7", opacity: maj ? "0.78" : "0.42"
        }));
      }
    }
    const coreAura = svgEl("circle", { cx, cy, r: (ringOuter + 24).toFixed(1), fill: pal.gold, opacity: "0", style: "pointer-events:none;transition:opacity .3s ease" });
    const coreDash1 = svgEl("circle", { cx: 0, cy: 0, r: (ringOuter + 9).toFixed(1), fill: "none", stroke: pal.gold, "stroke-width": "1.45", "stroke-dasharray": "4.5 5.5", opacity: "0", transform: `translate(${cx},${cy})`, style: "pointer-events:none;transition:opacity .26s ease" });
    const coreDash2 = svgEl("circle", { cx: 0, cy: 0, r: (ringOuter - 7).toFixed(1), fill: "none", stroke: pal.gold, "stroke-width": "0.9", "stroke-dasharray": "2 6", opacity: "0", transform: `translate(${cx},${cy})`, style: "pointer-events:none;transition:opacity .26s ease" });
    const ping1 = svgEl("circle", { cx, cy, r: ringOuter.toFixed(1), fill: "none", stroke: pal.gold, "stroke-width": "1.35", opacity: "0", style: "pointer-events:none" });
    const ping2 = svgEl("circle", { cx, cy, r: ringOuter.toFixed(1), fill: "none", stroke: pal.accent, "stroke-width": "0.9", "stroke-dasharray": "3 5", opacity: "0", style: "pointer-events:none" });

    const coreParallax = svgEl("g", { transform: `translate(${cx},${cy})`, style: "pointer-events:none" });
    const eRx = coreR * (desktop ? 1.92 : 1.82);
    const eRy = coreR * 0.54;
    // Back half of golden tilted ellipse
    coreParallax.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: eRx.toFixed(1), ry: eRy.toFixed(1), fill: "none", stroke: "url(#coreGold)", "stroke-width": desktop ? "1.5" : "1.05", opacity: "0.42", transform: "rotate(-18)" }));
    // Sculpted sphere with shadow
    const planet = svgEl("g", { filter: "url(#coreShadow)" });
    planet.appendChild(svgEl("circle", { cx: 0, cy: 0, r: coreR.toFixed(1), fill: "url(#corePlanet)", stroke: pal.bp ? "#6EC1FF" : pal.accent, "stroke-width": desktop ? "2" : "1.4" }));
    coreParallax.appendChild(planet);
    // Subtle clipped meridians inside the pearl sphere
    const merid = svgEl("g", { "clip-path": "url(#coreClip)" });
    merid.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: (coreR * 0.44).toFixed(1), ry: (coreR * 1.04).toFixed(1), fill: "none", stroke: pal.accent, "stroke-width": "0.65", opacity: pal.bp ? "0.3" : "0.14", transform: "rotate(-16)" }));
    merid.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: (coreR * 1.04).toFixed(1), ry: (coreR * 0.28).toFixed(1), fill: "none", stroke: pal.accent, "stroke-width": "0.65", opacity: pal.bp ? "0.26" : "0.12", transform: "rotate(-16)" }));
    coreParallax.appendChild(merid);
    // Original open-book mark engraved cleanly in the center of the pearl sphere
    const bs = coreR / 44;
    coreParallax.appendChild(svgEl("path", {
      d: `M0 ${(-9 * bs).toFixed(1)}c${(-5 * bs).toFixed(1)} ${(-3.2 * bs).toFixed(1)} ${(-11 * bs).toFixed(1)} ${(-3.8 * bs).toFixed(1)} ${(-16 * bs).toFixed(1)} ${(-1.8 * bs).toFixed(1)}-.8.3-1.2 1-1.2 1.8v${(22 * bs).toFixed(1)}c0 1.2 1.2 2 2.4 1.6 ${(4.8 * bs).toFixed(1)} ${(-1.6 * bs).toFixed(1)} ${(9.8 * bs).toFixed(1)} ${(-1.1 * bs).toFixed(1)} ${(14.8 * bs).toFixed(1)} ${(1.6 * bs).toFixed(1)} ${(5 * bs).toFixed(1)} ${(-2.7 * bs).toFixed(1)} ${(10 * bs).toFixed(1)} ${(-3.2 * bs).toFixed(1)} ${(14.8 * bs).toFixed(1)} ${(-1.6 * bs).toFixed(1)} 1.2.4 2.4-.4 2.4-1.6V${(-9 * bs).toFixed(1)}c0-.8-.4-1.5-1.2-1.8 ${(-5 * bs).toFixed(1)} ${(-2 * bs).toFixed(1)} ${(-11 * bs).toFixed(1)} ${(-1.4 * bs).toFixed(1)} ${(-16 * bs).toFixed(1)} ${(1.8 * bs).toFixed(1)}Z`,
      fill: pal.bp ? "#0E1A2E" : pal.dark ? "#171429" : "#FFFFFF",
      stroke: pal.bp ? "#78C2FF" : pal.accent, "stroke-width": desktop ? "1.9" : "1.4", "stroke-linejoin": "round"
    }));
    coreParallax.appendChild(svgEl("path", { d: `M0 ${(-9 * bs).toFixed(1)}v${(25 * bs).toFixed(1)}`, stroke: pal.bp ? "#78C2FF" : pal.accent, "stroke-width": desktop ? "1.7" : "1.25", "stroke-linecap": "round" }));
    // Gleaming front half arc of golden ellipse
    const frontArc = svgEl("path", {
      d: `M ${(-eRx).toFixed(1)} 0 A ${eRx.toFixed(1)} ${eRy.toFixed(1)} 0 0 0 ${eRx.toFixed(1)} 0`,
      fill: "none", stroke: "url(#coreGold)", "stroke-width": desktop ? "2.15" : "1.35", "stroke-linecap": "round", transform: "rotate(-18)"
    });
    coreParallax.appendChild(frontArc);
    // Floating 4-point gold rim stars
    coreParallax.appendChild(svgEl("path", { d: fourPtPath(-eRx * 0.78, eRy * 0.95, desktop ? 6.5 : 3.8), fill: pal.bright, stroke: pal.gold, "stroke-width": "1.1" }));
    coreParallax.appendChild(svgEl("path", { d: fourPtPath(coreR * 1.24, -coreR * 0.96, desktop ? 4.4 : 2.6), fill: pal.gold, opacity: "0.85" }));

    coreG.appendChild(coreAura);
    coreG.appendChild(coreDash1);
    coreG.appendChild(coreDash2);
    coreG.appendChild(ping1);
    coreG.appendChild(ping2);
    coreG.appendChild(coreParallax);
    coreG.appendChild(svgEl("circle", { cx, cy, r: (ringOuter + 6).toFixed(1), fill: "transparent" }));
    coreG.addEventListener("pointerenter", () => { astroCoreHover = true; ensureAstroLoop(); });
    coreG.addEventListener("pointerleave", () => { astroCoreHover = false; });
    coreG.addEventListener("click", (e) => {
      e.stopPropagation();
      astroPingAt = performance.now();
      trackData.forEach((_, i) => {
        if (i !== activeTrackIdx) astroBoost[i] = (ORBIT_SPEEDS[i] >= 0 ? 1 : -1) * (16 - i * 2.2);
      });
      ensureAstroLoop();
    });
    coreG.addEventListener("dblclick", (e) => {
      e.preventDefault();
      e.stopPropagation();
      astroPingAt = -1;
      triggerSyzygy();
    });
    root.appendChild(coreG);

    // Connector lines inside the exact same full-stage SVG (zero mismatch!)
    const previewConn = desktop ? svgEl("path", { stroke: pal.gold, "stroke-width": "1.15", "stroke-dasharray": "4 5", fill: "none", opacity: "0", style: "pointer-events:none" }) : null;
    const connHalo = desktop ? svgEl("path", { stroke: pal.gold, "stroke-width": "5", fill: "none", opacity: "0", style: "pointer-events:none;transition:opacity .24s ease" }) : null;
    const connLine = desktop ? svgEl("path", { stroke: pal.bp ? (activeTrackIdx >= 3 ? pal.gold : "#7CC4FF") : TRACK_COLORS[activeTrackIdx] || pal.accent, "stroke-width": "1.25", fill: "none", opacity: "0.86", style: "pointer-events:none;transition:stroke .22s ease,stroke-width .22s ease" }) : null;
    const pulseHalo = desktop ? svgEl("circle", { r: "9.5", fill: pal.gold, opacity: "0", style: "pointer-events:none" }) : null;
    const pulseDot = desktop ? svgEl("circle", { r: "3.3", fill: pal.bright, stroke: pal.gold, "stroke-width": "1.5", opacity: "0", style: "pointer-events:none" }) : null;
    const pulseRing = desktop ? svgEl("circle", { r: "4", fill: "none", stroke: pal.gold, "stroke-width": "1.25", opacity: "0", style: "pointer-events:none" }) : null;
    if (desktop) {
      root.appendChild(previewConn);
      root.appendChild(connHalo);
      root.appendChild(connLine);
      root.appendChild(pulseHalo);
      root.appendChild(pulseRing);
      root.appendChild(pulseDot);
    }

    // 5 distinct geometric orbital nodes
    const nodeEls = [];
    trackData.forEach((t, i) => {
      const active = i === activeTrackIdx;
      const col = pal.bp ? (i >= 3 ? pal.gold : "#7CC4FF") : TRACK_COLORS[i] || pal.accent;
      const g = svgEl("g", { class: `astro-node${active ? " is-active" : ""}`, "data-node-idx": i, role: "button", tabindex: "0", "aria-label": t.label, style: "pointer-events:all;cursor:pointer" });
      g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: desktop ? (active ? "10.5" : "8") : (active ? "6.8" : "5"), fill: pal.bright, opacity: active ? "0.96" : "0.92" }));
      if (active) {
        g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: desktop ? "15.5" : "10", fill: col, "fill-opacity": "0.085", stroke: col, "stroke-width": "0.95", "stroke-opacity": "0.48" }));
      }
      if (i === 0) {
        g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: desktop ? (active ? "6.8" : "4.8") : "4.2", fill: pal.bright, stroke: active ? col : pal.lineStrong, "stroke-width": active ? "1.55" : "1.15" }));
        g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: active ? "2.6" : "1.8", fill: active ? col : pal.muted }));
      } else if (i === 1) {
        const s = desktop ? (active ? "6.8" : "4.8") : "4.2";
        g.appendChild(svgEl("polygon", { points: `0,${-s} ${s},0 0,${s} ${-s},0`, fill: pal.bright, stroke: active ? col : pal.lineStrong, "stroke-width": active ? "1.5" : "1.15" }));
        if (active) g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: "2", fill: col }));
      } else if (i === 2) {
        const s = desktop ? (active ? "8.6" : "6.2") : "5";
        g.appendChild(svgEl("line", { x1: -s, y1: 0, x2: s, y2: 0, stroke: active ? col : pal.lineStrong, "stroke-width": "1.1" }));
        g.appendChild(svgEl("line", { x1: 0, y1: -s, x2: 0, y2: s, stroke: active ? col : pal.lineStrong, "stroke-width": "1.1" }));
        g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: active ? "3.2" : "2.2", fill: active ? col : pal.muted }));
      } else if (i === 3) {
        g.appendChild(svgEl("path", { d: fourPtPath(0, 0, desktop ? (active ? 8.8 : 6.2) : 5), fill: active ? pal.gold : pal.bright, "fill-opacity": active ? "0.28" : "1", stroke: pal.gold, "stroke-width": active ? "1.4" : "1.15" }));
      } else {
        const s = desktop ? (active ? 5.6 : 4.2) : 3.5;
        g.appendChild(svgEl("rect", { x: -s, y: -s, width: s * 2, height: s * 2, rx: "2", fill: active ? pal.gold : pal.bright, "fill-opacity": active ? "0.24" : "1", stroke: active ? pal.gold : pal.lineStrong, "stroke-width": active ? "1.45" : "1.15" }));
      }
      const num = svgEl("text", { x: desktop ? "17" : "10", y: desktop ? "-14" : "-8", fill: active ? col : pal.muted, "font-family": "var(--font-mono)", "font-size": desktop ? (active ? "12" : "10.5") : "8.5", "font-weight": active ? "600" : "500", "text-anchor": "start", opacity: active ? "1" : "0.78", style: "pointer-events:none;user-select:none" });
      num.textContent = `0${i + 1}`;
      g.appendChild(num);
      g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: desktop ? "25" : "18", fill: "transparent" }));
      g.addEventListener("pointerenter", () => { astroHoverIdx = i; syncDialPreview(); ensureAstroLoop(); });
      g.addEventListener("pointerleave", () => { if (astroHoverIdx === i) { astroHoverIdx = null; syncDialPreview(); } });
      g.addEventListener("click", (e) => { e.stopPropagation(); selectTrack(i); });
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectTrack(i);
        }
      });
      root.appendChild(g);
      nodeEls.push(g);
    });

    const reticleG = svgEl("g", { opacity: "0", style: "pointer-events:none" });
    const reticleRing = svgEl("circle", { cx: 0, cy: 0, r: "18", fill: "none", stroke: pal.gold, "stroke-width": "1.15", "stroke-dasharray": "4 4" });
    reticleG.appendChild(reticleRing);
    reticleG.appendChild(svgEl("circle", { cx: 0, cy: 0, r: "12", fill: pal.gold, "fill-opacity": "0.12", stroke: pal.gold, "stroke-width": "0.8" }));
    root.appendChild(reticleG);

    const calloutG = svgEl("g", { opacity: "0", filter: "url(#calloutShadow)", style: "pointer-events:none" });
    calloutG.appendChild(svgEl("rect", { x: 0, y: 0, width: "152", height: "40", rx: "8", fill: pal.cardBg, stroke: pal.gold, "stroke-width": "0.95", "stroke-opacity": "0.62" }));
    const calloutTitle = svgEl("text", { x: "11", y: "17.5", fill: pal.fg, "font-family": "var(--font-sans)", "font-size": "11.5", "font-weight": "600" });
    const calloutSub = svgEl("text", { x: "11", y: "31.5", fill: pal.goldDeep, "font-family": "var(--font-mono)", "font-size": "8.5", "letter-spacing": "0.08em" });
    calloutG.appendChild(calloutTitle);
    calloutG.appendChild(calloutSub);
    root.appendChild(calloutG);

    astroRefs = {
      cx, cy, G, stageW, stageH, desktop, bezelR, pal, azArc, azPtr, wakeG, orbitEls, nodeEls,
      coreAura, coreDash1, coreDash2, coreParallax, ping1, ping2,
      cursorG, cursorLine, cursorDot, syzWave, syzGlow, syzBeam, telemetrySvg,
      reticleG, reticleRing, calloutG, calloutTitle, calloutSub,
      previewConn, connHalo, connLine, pulseHalo, pulseDot, pulseRing
    };

    renderAstroFrame(performance.now());
    ensureAstroLoop();
  }

  function syncDialPreview() {
    els.trackDial?.querySelectorAll(".track-tab").forEach((btn) => {
      const i = Number(btn.dataset.trackIdx);
      btn.classList.toggle("is-orbit-preview", astroHoverIdx !== null && i === astroHoverIdx && i !== activeTrackIdx);
    });
  }

  function renderAstroFrame(now) {
    const r = astroRefs;
    if (!r.orbitEls || !trackData.length) return;
    const { cx, cy, G, stageW, stageH, desktop, bezelR, pal } = r;
    const inSyz = astroSyzygyAt >= 0 && now - astroSyzygyAt < 3000;
    const inPing = astroPingAt >= 0 && now - astroPingAt < 1450;
    const focusIdx = astroFocusIdx();

    const nodeCoords = [];
    let activePt = { x: cx, y: cy };
    trackData.forEach((_, i) => {
      const rad = G * (ORBIT_FACTORS[i] || 1);
      const a = astroAngles[i] * DEG;
      const pt = { x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad };
      nodeCoords.push(pt);
      r.nodeEls[i]?.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      if (i === activeTrackIdx) activePt = pt;
    });

    r.coreParallax.setAttribute("transform", `translate(${(cx + astroParX).toFixed(1)},${(cy + astroParY).toFixed(1)})`);
    r.coreAura.setAttribute("opacity", astroCoreHover ? "0.18" : "0");
    r.coreDash1.setAttribute("opacity", astroCoreHover ? "0.9" : "0");
    r.coreDash2.setAttribute("opacity", astroCoreHover ? "0.55" : "0");
    if (astroCoreHover) {
      r.coreDash1.setAttribute("transform", `translate(${cx},${cy}) rotate(${astroCoreSpin.toFixed(1)})`);
      r.coreDash2.setAttribute("transform", `translate(${cx},${cy}) rotate(${(-astroCoreSpin * 1.4).toFixed(1)})`);
    }

    if (inPing) {
      const u = (now - astroPingAt) / 1450;
      const ease = 1 - Math.pow(1 - Math.min(1, u * 1.15), 3);
      r.ping1.setAttribute("r", (G * 0.24 + ease * G * 0.88).toFixed(1));
      r.ping1.setAttribute("opacity", (Math.max(0, 1 - u * 1.15) * 0.72).toFixed(2));
      const u2 = Math.max(0, (u - 0.14) / 0.86);
      r.ping2.setAttribute("r", (G * 0.22 + (1 - Math.pow(1 - u2, 3)) * G * 0.96).toFixed(1));
      r.ping2.setAttribute("opacity", u2 > 0 ? ((1 - u2) * 0.45).toFixed(2) : "0");
    } else {
      r.ping1.setAttribute("opacity", "0");
      r.ping2.setAttribute("opacity", "0");
    }

    r.wakeG.setAttribute("transform", `translate(${cx},${cy}) rotate(${astroAngles[activeTrackIdx].toFixed(1)})`);
    r.azPtr.setAttribute("transform", `translate(${cx},${cy}) rotate(${astroDialAngle.toFixed(1)})`);
    r.azArc.setAttribute("d", svgArcPath(cx, cy, bezelR + 2.5, astroDialAngle - (inSyz ? 22 : 14), astroDialAngle + (inSyz ? 22 : 14)));

    if (desktop && astroPointerIn && !astroCoreHover && focusIdx === null && !inSyz) {
      const ang = Math.atan2(astroPY - cy, astroPX - cx);
      const bx = cx + Math.cos(ang) * bezelR;
      const by = cy + Math.sin(ang) * bezelR;
      r.cursorLine.setAttribute("x1", astroPX.toFixed(1));
      r.cursorLine.setAttribute("y1", astroPY.toFixed(1));
      r.cursorLine.setAttribute("x2", bx.toFixed(1));
      r.cursorLine.setAttribute("y2", by.toFixed(1));
      r.cursorDot.setAttribute("cx", bx.toFixed(1));
      r.cursorDot.setAttribute("cy", by.toFixed(1));
      r.cursorG.setAttribute("opacity", "1");
    } else {
      r.cursorG.setAttribute("opacity", "0");
    }

    // Orbit preview highlight + reticle + floating SVG callout pill
    if (focusIdx !== null && !inSyz && nodeCoords[focusIdx]) {
      const hp = nodeCoords[focusIdx];
      const ht = trackData[focusIdx];
      const locked = focusIdx === activeTrackIdx;
      r.reticleG.setAttribute("transform", `translate(${hp.x.toFixed(1)},${hp.y.toFixed(1)})`);
      r.reticleRing.setAttribute("transform", `rotate(${astroReticleSpin.toFixed(1)})`);
      r.reticleG.setAttribute("opacity", "1");
      r.orbitEls.forEach((o, i) => {
        if (i === focusIdx && !locked) {
          o.setAttribute("stroke", pal.gold);
          o.setAttribute("stroke-width", desktop ? "1.45" : "1.15");
        } else if (i !== activeTrackIdx) {
          o.setAttribute("stroke", pal.lineMid);
          o.setAttribute("stroke-width", desktop ? "0.95" : "0.75");
        }
      });

      const dRectLeft = desktop && els.dossierBezel && els.journey
        ? els.dossierBezel.getBoundingClientRect().left - els.journey.getBoundingClientRect().left - 12
        : stageW - 14;
      const boxX = hp.x + 186 > dRectLeft ? hp.x - 168 : hp.x + 26;
      const boxY = Math.max(76, Math.min(stageH - 58, hp.y - 20));
      r.calloutG.setAttribute("transform", `translate(${boxX.toFixed(1)},${boxY.toFixed(1)})`);
      r.calloutTitle.textContent = `0${focusIdx + 1} · ${ht.shortLabel || ht.label}`;
      r.calloutSub.textContent = locked ? "LOCKED · ACTIVE ORBIT" : "CLICK TO LOCK ORBIT";
      r.calloutG.setAttribute("opacity", "1");

      if (desktop && r.previewConn && els.dossierAnchor && els.journey && !locked) {
        const sr = els.journey.getBoundingClientRect();
        const ar = els.dossierAnchor.getBoundingClientRect();
        r.previewConn.setAttribute("d", roundedElbowPath(hp.x, hp.y, ar.left + ar.width * 0.5 - sr.left, ar.top + ar.height * 0.5 - sr.top));
        r.previewConn.setAttribute("opacity", "0.78");
      } else if (r.previewConn) {
        r.previewConn.setAttribute("opacity", "0");
      }
    } else {
      r.reticleG.setAttribute("opacity", "0");
      r.calloutG.setAttribute("opacity", "0");
      if (r.previewConn) r.previewConn.setAttribute("opacity", "0");
      if (!inSyz) {
        r.orbitEls.forEach((o, i) => {
          if (i !== activeTrackIdx) {
            o.setAttribute("stroke", pal.lineMid);
            o.setAttribute("stroke-width", desktop ? "0.95" : "0.75");
          }
        });
      }
    }

    if (inSyz) {
      const elapsed = now - astroSyzygyAt;
      const u = (elapsed - 420) / 1900;
      const beamLen = Math.max(bezelR * 1.12, desktop && els.dossierAnchor && els.journey ? els.dossierAnchor.getBoundingClientRect().left - els.journey.getBoundingClientRect().left - cx : bezelR * 1.1);
      if (u > 0 && u < 1) {
        const a = u < 0.18 ? u / 0.18 : 1 - (u - 0.18) / 0.82;
        const len = beamLen * Math.min(1, u * 4.5);
        r.syzBeam.setAttribute("x1", cx); r.syzBeam.setAttribute("y1", cy);
        r.syzBeam.setAttribute("x2", (cx + len).toFixed(1)); r.syzBeam.setAttribute("y2", cy);
        r.syzBeam.setAttribute("opacity", (a * 0.96).toFixed(2));
        r.syzGlow.setAttribute("x1", cx); r.syzGlow.setAttribute("y1", cy);
        r.syzGlow.setAttribute("x2", (cx + len).toFixed(1)); r.syzGlow.setAttribute("y2", cy);
        r.syzGlow.setAttribute("opacity", (a * 0.42).toFixed(2));
      } else {
        r.syzBeam.setAttribute("opacity", "0");
        r.syzGlow.setAttribute("opacity", "0");
      }
      const uw = (elapsed - 480) / 980;
      if (uw > 0 && uw < 1) {
        r.syzWave.setAttribute("r", (G * 0.22 + (1 - Math.pow(1 - uw, 3)) * bezelR * 1.08).toFixed(1));
        r.syzWave.setAttribute("opacity", ((1 - uw) * 0.72).toFixed(2));
      } else {
        r.syzWave.setAttribute("opacity", "0");
      }
      const lit = elapsed > 360 && elapsed < 2250;
      r.orbitEls.forEach((o, i) => {
        o.setAttribute("stroke", lit ? pal.gold : i === activeTrackIdx ? (pal.bp ? (i >= 3 ? pal.gold : "#7CC4FF") : TRACK_COLORS[i]) : pal.lineMid);
        o.setAttribute("stroke-width", lit ? (i === activeTrackIdx ? "2" : "1.3") : i === activeTrackIdx ? "1.6" : "0.95");
      });
    } else {
      r.syzBeam.setAttribute("opacity", "0");
      r.syzGlow.setAttribute("opacity", "0");
      r.syzWave.setAttribute("opacity", "0");
    }

    // Telemetry label directly inside the full-stage SVG
    let telText = "";
    let telCol = pal.muted;
    if (inSyz) {
      telText = `SYZYGY · ALL 0${trackData.length} ALIGNED`;
      telCol = pal.goldDeep;
    } else if (inPing) {
      telText = `PING · 0${trackData.length} ORBITS · DBL SYZYGY`;
      telCol = pal.goldDeep;
    } else if (astroCoreHover) {
      telText = "QIFAN · PING / DBL SYZYGY";
      telCol = pal.goldDeep;
    } else if (focusIdx !== null) {
      const az = String(Math.round(((astroAngles[focusIdx] + 90) % 360 + 360) % 360)).padStart(3, "0");
      telText = `PREVIEW 0${focusIdx + 1} · AZ ${az}°`;
      telCol = pal.goldDeep;
    } else if (desktop && astroPointerIn) {
      const az = String(Math.round(((Math.atan2(astroPY - cy, astroPX - cx) / DEG + 90) % 360 + 360) % 360)).padStart(3, "0");
      const rv = Math.min(1.2, Math.hypot(astroPX - cx, astroPY - cy) / G).toFixed(2);
      telText = `CURSOR · AZ ${az}° · R ${rv}`;
    } else {
      const az = String(Math.round(((astroDialAngle + 90) % 360 + 360) % 360)).padStart(3, "0");
      telText = `TRACK 0${activeTrackIdx + 1} · AZ ${az}° · R ${(ORBIT_FACTORS[activeTrackIdx] || 1).toFixed(2)}`;
    }
    r.telemetrySvg.textContent = telText;
    r.telemetrySvg.setAttribute("fill", telCol);

    // Full-stage orthogonal rounded-elbow connector + thick hover halo + traveling comet pulse
    if (desktop && r.connLine && els.dossierAnchor && els.journey) {
      const sr = els.journey.getBoundingClientRect();
      const ar = els.dossierAnchor.getBoundingClientRect();
      const x2 = ar.left + ar.width * 0.5 - sr.left;
      const y2 = ar.top + ar.height * 0.5 - sr.top;
      const d = roundedElbowPath(activePt.x, activePt.y, x2, y2);
      r.connLine.setAttribute("d", d);
      r.connHalo.setAttribute("d", d);
      r.connHalo.setAttribute("opacity", astroEntryHover ? "0.24" : "0");
      r.connLine.setAttribute("stroke", astroEntryHover ? pal.gold : (pal.bp ? (activeTrackIdx >= 3 ? pal.gold : "#7CC4FF") : TRACK_COLORS[activeTrackIdx] || pal.accent));
      r.connLine.setAttribute("stroke-width", astroEntryHover ? "1.65" : "1.25");

      if (!reducedMotion && astroPulseAt >= 0 && r.pulseDot && r.pulseRing) {
        const elapsed = now - astroPulseAt;
        const u = elapsed / 480;
        if (u >= 0 && u <= 1 && typeof r.connLine.getTotalLength === "function") {
          const pt = r.connLine.getPointAtLength(r.connLine.getTotalLength() * (1 - Math.pow(1 - u, 3)));
          r.pulseDot.setAttribute("cx", pt.x.toFixed(1));
          r.pulseDot.setAttribute("cy", pt.y.toFixed(1));
          r.pulseDot.setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
          r.pulseHalo.setAttribute("cx", pt.x.toFixed(1));
          r.pulseHalo.setAttribute("cy", pt.y.toFixed(1));
          r.pulseHalo.setAttribute("opacity", (Math.sin(u * Math.PI) * 0.44).toFixed(2));
        } else {
          r.pulseDot.setAttribute("opacity", "0");
          r.pulseHalo.setAttribute("opacity", "0");
        }
        const ur = (elapsed - 360) / 440;
        if (ur > 0 && ur < 1) {
          const ease = 1 - Math.pow(1 - ur, 2);
          r.pulseRing.setAttribute("cx", x2.toFixed(1));
          r.pulseRing.setAttribute("cy", y2.toFixed(1));
          r.pulseRing.setAttribute("r", (4 + ease * 19).toFixed(1));
          r.pulseRing.setAttribute("opacity", ((1 - ur) * 0.72).toFixed(2));
        } else {
          r.pulseRing.setAttribute("opacity", "0");
          if (ur >= 1) astroPulseAt = -1;
        }
      }
    }
  }

  function updateConnector() {
    renderAstroFrame(performance.now());
  }

  let astroLastTime = performance.now();
  function ensureAstroLoop() {
    if (astroRafId || reducedMotion) return;
    astroLastTime = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - astroLastTime) / 1000));
      astroLastTime = now;
      if (isHomeActive() && trackData.length && astroRefs.G) {
        const { cx, cy, G, bezelR } = astroRefs;
        const inSyz = astroSyzygyAt >= 0 && now - astroSyzygyAt < 3000;
        const focusIdx = astroFocusIdx();
        const slow = astroPointerIn || astroCoreHover ? 0.24 : 1;
        const tx = astroPointerIn ? Math.max(-1, Math.min(1, (astroPX - cx) / bezelR)) * 3.8 : 0;
        const ty = astroPointerIn ? Math.max(-1, Math.min(1, (astroPY - cy) / bezelR)) * 3.8 : 0;
        astroParX += (tx - astroParX) * Math.min(1, dt * 7);
        astroParY += (ty - astroParY) * Math.min(1, dt * 7);
        if (astroCoreHover) astroCoreSpin = (astroCoreSpin + 18 * dt) % 360;
        if (focusIdx !== null) astroReticleSpin = (astroReticleSpin - 34 * dt) % 360;

        if (inSyz) {
          trackData.forEach((_, i) => {
            astroAngles[i] += shortAngleDiff(astroAngles[i], 0) * Math.min(1, dt * 7.8);
          });
          astroDialAngle += shortAngleDiff(astroDialAngle, 0) * Math.min(1, dt * 9);
        } else {
          trackData.forEach((_, i) => {
            astroBoost[i] = Math.abs(astroBoost[i]) > 0.05 ? astroBoost[i] * Math.pow(0.14, dt) : 0;
            if (i === activeTrackIdx) {
              astroAngles[i] += shortAngleDiff(astroAngles[i], BASE_ANGLES[i] || 0) * Math.min(1, dt * 6.8);
            } else if (i === focusIdx) {
              astroAngles[i] += astroBoost[i] * 0.1 * dt;
            } else {
              astroAngles[i] = (astroAngles[i] + ((ORBIT_SPEEDS[i] || 2.2) * slow + astroBoost[i]) * dt) % 360;
            }
          });
          const targetDial = focusIdx !== null ? astroAngles[focusIdx] : astroAngles[activeTrackIdx];
          astroDialAngle += shortAngleDiff(astroDialAngle, targetDial) * Math.min(1, dt * 8.5);
        }
        renderAstroFrame(now);
      }
      astroRafId = requestAnimationFrame(step);
    };
    astroRafId = requestAnimationFrame(step);
  }

  // Full-stage pointer move tracking over Act 2 #journey (excluding right dossier column)
  els.journey?.addEventListener("pointermove", (e) => {
    if (e.target?.closest(".tracks-col") || !astroRefs.G) {
      astroPointerIn = false;
      return;
    }
    const r = els.journey.getBoundingClientRect();
    astroPX = e.clientX - r.left;
    astroPY = e.clientY - r.top;
    astroPointerIn = Math.hypot(astroPX - astroRefs.cx, astroPY - astroRefs.cy) <= astroRefs.bezelR * 1.15;
  }, { passive: true });
  els.journey?.addEventListener("pointerleave", () => {
    astroPointerIn = false;
    astroCoreHover = false;
    astroHoverIdx = null;
    syncDialPreview();
  }, { passive: true });

  window.addEventListener("resize", () => {
    if (trackData.length) buildAstrolabe();
  }, { passive: true });

  function selectTrack(index) {
    if (!trackData.length) return;
    activeTrackIdx = ((index % trackData.length) + trackData.length) % trackData.length;
    exploredTracks.add(activeTrackIdx);
    astroDialHoverIdx = null;
    astroPulseAt = performance.now();
    renderTrackDial();
    renderDossier();
    buildAstrolabe();
    if (!astroSyzygyUnlocked && exploredTracks.size >= trackData.length) {
      window.setTimeout(() => triggerSyzygy(), 320);
    }
  }

  function renderTrackDial() {
    if (!els.trackDial) return;
    els.trackDial.innerHTML = trackData
      .map(
        (t, i) =>
          `<button class="track-tab${i === activeTrackIdx ? " active" : ""}" type="button" role="tab" aria-selected="${i === activeTrackIdx}" data-track-idx="${i}"><em>0${i + 1}</em><span>${esc(t.shortLabel || t.label)}</span></button>`
      )
      .join("");
    els.trackDial.querySelectorAll("[data-track-idx]").forEach((btn) => {
      const idx = Number(btn.dataset.trackIdx);
      btn.addEventListener("click", () => selectTrack(idx));
      btn.addEventListener("pointerenter", () => {
        if (idx !== activeTrackIdx) {
          astroDialHoverIdx = idx;
          ensureAstroLoop();
        }
      });
      btn.addEventListener("pointerleave", () => {
        if (astroDialHoverIdx === idx) astroDialHoverIdx = null;
      });
    });
  }

  function renderDossier() {
    if (!els.dossierPanel) return;
    const t = trackData[activeTrackIdx];
    if (!t) return;
    const statusCls = t.completed ? "is-done" : "is-ongoing";
    const statusTxt = t.completed ? "已完结" : "未完结";
    const picks3 = t.picks.slice(0, 3);
    const entriesHtml = picks3
      .map(
        (p, idx) =>
          `<button class="dossier-entry${p.isLast ? " is-last" : ""}${idx === 0 ? " is-featured" : ""}" type="button" data-open-id="${esc(p.id)}">
            <div class="entry-top-row"><span class="dossier-entry-top">${esc(p.order || "")}${p.isLast ? " · 上次读到" : idx === 0 ? " · 推荐起点" : ""}</span><span class="entry-arrow-chip" aria-hidden="true">↗</span></div>
            <div class="dossier-entry-title">${esc(p.title)}</div>
          </button>`
      )
      .join("");

    els.dossierPanel.innerHTML = `
      <div class="dossier-panel-inner">
        <div class="dossier-watermark" aria-hidden="true">0${activeTrackIdx + 1}</div>
        <div class="dossier-meta">
          <span>TRACK 0${activeTrackIdx + 1}</span>
          <span>·</span>
          <span>${t.total} ENTRIES</span>
          <span class="status-pill ${statusCls}">${statusTxt}</span>
        </div>
        <div class="dossier-title-row">
          <h3>${esc(t.label)}</h3>
          <button class="dossier-enter-btn" type="button" data-open-cat="${esc(t.label)}">进入目录 →</button>
        </div>
        <p class="dossier-desc">${esc(t.desc)}</p>
        <div class="dossier-inline-stats">
          <span><strong>${t.total}</strong> 篇精读</span>
          <span class="sep">·</span>
          <span><strong>${t.audioCount}</strong> 集播客</span>
          <span class="sep">·</span>
          <span>已读 <strong>${t.pct}%</strong></span>
        </div>
        <div class="dossier-entry-grid is-three">${entriesHtml}</div>
      </div>`;

    els.dossierPanel.querySelector("[data-open-cat]")?.addEventListener("click", (e) => {
      onOpenCategory(e.currentTarget.dataset.openCat);
    });
    els.dossierPanel.querySelectorAll("[data-open-id]").forEach((btn) => {
      btn.addEventListener("click", () => onOpenArticle(btn.dataset.openId));
      btn.addEventListener("pointerenter", () => {
        astroEntryHover = true;
        astroPulseAt = performance.now();
        ensureAstroLoop();
      });
      btn.addEventListener("pointerleave", () => { astroEntryHover = false; });
    });

    if (els.orbitDots) {
      els.orbitDots.innerHTML = trackData
        .map((_, i) => `<span class="orbit-dot${exploredTracks.has(i) ? " is-visited" : ""}${i === activeTrackIdx ? " is-current" : ""}"></span>`)
        .join("");
    }
    if (els.dossierProgress && els.dossierFoot) {
      els.dossierFoot.classList.toggle("is-syzygy", isSyzygy);
      els.dossierProgress.textContent = isSyzygy
        ? `SYZYGY · ALL 0${trackData.length} ALIGNED`
        : `EXPLORED ${exploredTracks.size} / ${trackData.length} · ORBIT LOCKED`;
    }
  }

  /* ---------------- 3. Magnetic Buttons, Spotlight & 3D Card Tilt ---------------- */
  function wirePointerEffects() {
    if (!finePointer || reducedMotion) return;
    document.querySelectorAll(".js-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const dx = (x / r.width - 0.5) * 7;
        const dy = (y / r.height - 0.5) * 5;
        btn.style.setProperty("--bx", `${x.toFixed(1)}px`);
        btn.style.setProperty("--by", `${y.toFixed(1)}px`);
        btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${(dy - 1.5).toFixed(2)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll(".js-spotlight").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
        if (card.classList.contains("js-tilt")) {
          const rx = ((y / r.height - 0.5) * -5.4).toFixed(2);
          const ry = ((x / r.width - 0.5) * 5.4).toFixed(2);
          card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        }
      });
      card.addEventListener("pointerleave", () => {
        if (card.classList.contains("js-tilt")) card.style.transform = "";
      });
    });
  }

  /* ---------------- 4. Smooth 3-Act Fullpage Snap & Rail ---------------- */
  function scrollToAct(index, opts = {}) {
    const list = acts();
    const target = list[Math.max(0, Math.min(list.length - 1, index))];
    if (!target) return;
    currentActIdx = list.indexOf(target);
    syncRailActive();

    if (opts.instant) {
      snapAnimating = false;
      snapCooldown = performance.now() + 280;
      target.querySelectorAll(".reveal-block").forEach((el) => el.classList.add("is-visible"));
      window.scrollTo({ top: target.offsetTop, behavior: "instant" });
      if (bpActive) refreshBlueprintHud();
      return;
    }

    if (reducedMotion || !isFullpageEligible()) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      return;
    }

    const startY = window.scrollY;
    const endY = target.offsetTop;
    const dist = endY - startY;
    if (Math.abs(dist) < 4) return;
    const dur = 680;
    const t0 = performance.now();
    snapAnimating = true;
    const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: startY + dist * ease(p) });
      if (p < 1) requestAnimationFrame(step);
      else {
        snapAnimating = false;
        snapCooldown = performance.now() + 280;
        if (bpActive) refreshBlueprintHud();
      }
    };
    requestAnimationFrame(step);
  }

  function syncRailActive() {
    els.actRail?.querySelectorAll("[data-act-idx]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.actIdx) === currentActIdx);
    });
  }

  function syncHomeScrollChrome() {
    if (!isHomeActive()) return;
    const y = window.scrollY;
    els.header?.classList.toggle("is-scrolled", y > 24);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
    if (els.progress) els.progress.style.transform = `scaleX(${ratio})`;

    const list = acts();
    let closest = 0;
    let minD = Infinity;
    list.forEach((sec, idx) => {
      const d = Math.abs(sec.offsetTop - y);
      if (d < minD) {
        minD = d;
        closest = idx;
      }
    });
    currentActIdx = closest;
    syncRailActive();
    if (bpActive) refreshBlueprintHud();
  }

  function initScrollSystem() {
    els.actRail?.querySelectorAll("[data-act-idx]").forEach((btn) =>
      btn.addEventListener("click", () => scrollToAct(Number(btn.dataset.actIdx)))
    );

    window.addEventListener("wheel", (e) => {
      if (!isFullpageEligible() || isModalOpen()) return;
      if (Math.abs(e.deltaY) < 18) return;
      if (snapAnimating || performance.now() < snapCooldown) {
        e.preventDefault();
        return;
      }
      const next = currentActIdx + (e.deltaY > 0 ? 1 : -1);
      if (next >= 0 && next < acts().length) {
        e.preventDefault();
        scrollToAct(next);
      }
    }, { passive: false });

    window.addEventListener("scroll", syncHomeScrollChrome, { passive: true });
    window.addEventListener("resize", () => {
      updateConnector();
      if (bpActive) applyBlueprintDims();
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      }, { threshold: 0.14 });
      document.querySelectorAll(".reveal-block").forEach((el) => io.observe(el));
    } else {
      document.querySelectorAll(".reveal-block").forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ---------------- 5. Faithful Being Architect Blueprint X-Ray (Shift + B or double-tap X) ---------------- */
  const BP_TARGETS = [
    { selector: ".hero-stage", tag: "HERO STAGE" },
    { selector: ".celestial-ctas", tag: "CTA GROUP" },
    { selector: ".chart-shell", tag: "ASTROLABE SHELL" },
    { selector: ".dossier-stage", tag: "DOSSIER STAGE" },
    { selector: ".contact-head", tag: "SIGNAL HEADER" },
    { selector: ".channels", tag: "CHANNEL GRID · 3-COL" }
  ];

  function applyBlueprintDims() {
    if (!bpActive) return;
    for (const item of BP_TARGETS) {
      const el = document.querySelector(item.selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      el.dataset.bpDim = `${item.tag} · ${Math.round(r.width)}×${Math.round(r.height)}px`;
    }
    refreshBlueprintHud();
  }

  function refreshBlueprintHud() {
    if (!bpHudEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = bpHudEl.querySelector(".bp-hud-vp");
    const act = bpHudEl.querySelector(".bp-hud-act");
    const fps = bpHudEl.querySelector(".bp-hud-fps");
    if (vp) vp.textContent = `${window.innerWidth}×${window.innerHeight} · ${dpr}x`;
    if (act) act.textContent = isHomeActive() ? `ACT 0${currentActIdx + 1}/03` : "READER";
    if (fps) fps.textContent = `${bpFps} FPS`;
  }

  function spawnScanline() {
    if (reducedMotion) return;
    const line = document.createElement("div");
    line.className = "bp-scanline";
    line.setAttribute("aria-hidden", "true");
    document.body.appendChild(line);
    window.setTimeout(() => line.remove(), 520);
  }

  function mountBpHud() {
    if (bpHudEl) return;
    const el = document.createElement("div");
    el.className = "bp-hud";
    el.setAttribute("role", "status");
    el.setAttribute("aria-label", "架构师蓝图透视状态栏");
    el.innerHTML = `
      <span class="bp-hud-badge"><span class="bp-hud-dot" aria-hidden="true"></span>BLUEPRINT X-RAY</span>
      <span class="bp-hud-sep" aria-hidden="true">/</span>
      <span class="bp-hud-vp"></span>
      <span class="bp-hud-sep" aria-hidden="true">/</span>
      <span class="bp-hud-act"></span>
      <span class="bp-hud-sep" aria-hidden="true">/</span>
      <span class="bp-hud-fps">60 FPS</span>
      <button class="bp-hud-exit" type="button">EXIT · ESC</button>`;
    el.querySelector(".bp-hud-exit")?.addEventListener("click", () => setBlueprintMode(false));
    document.body.appendChild(el);
    bpHudEl = el;
  }

  function setBlueprintMode(on) {
    bpActive = Boolean(on);
    if (bpActive) {
      document.documentElement.dataset.blueprint = "on";
      spawnScanline();
      mountBpHud();
      applyBlueprintDims();
      let frames = 0;
      let last = performance.now();
      const loop = (now) => {
        if (!bpActive) return;
        frames++;
        if (now - last >= 500) {
          bpFps = Math.min(120, Math.round((frames * 1000) / (now - last)));
          frames = 0;
          last = now;
          refreshBlueprintHud();
        }
        bpRafId = requestAnimationFrame(loop);
      };
      bpRafId = requestAnimationFrame(loop);
    } else {
      delete document.documentElement.dataset.blueprint;
      cancelAnimationFrame(bpRafId);
      bpHudEl?.remove();
      bpHudEl = null;
      for (const item of BP_TARGETS) {
        const el = document.querySelector(item.selector);
        if (el) delete el.dataset.bpDim;
      }
    }
    heroRedraw();
    buildAstrolabe();
  }

  /* ---------------- 6. Being-Grade Dual-Metal Fragment-Star Sculpture Easter Egg ---------------- */
  let eggActive = false;
  let eggCloseFn = null;

  function eggEaseOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function eggEaseOutCubic(t) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3); }
  function eggEaseInOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }

  // Exact symmetrical open-book contour parameterized by side (-1/+1) and progress u [0..1]
  // Starts at bottom spine (0, 62), curves outward to bottom page corner, up outer edge,
  // arches cleanly across top page, back to top spine (0, -58), then down center spine.
  function bookContourPt(side, u) {
    const t = Math.max(0, Math.min(1, u));
    const W = 122;
    const yBot = 60;
    const yTop = -62;
    let x; let y; let tx; let ty;
    if (t < 0.34) {
      // Bottom page arch: spine (0, 60) -> corner (side*122, 46)
      const p = t / 0.34;
      x = side * (W * p);
      y = yBot - Math.sin(p * Math.PI * 0.62) * 16 - p * 2;
      tx = side * W; ty = -Math.cos(p * Math.PI * 0.62) * 16 * Math.PI * 0.62 - 2;
    } else if (t < 0.62) {
      // Outer vertical edge up: (side*122, 46) -> (side*122, -68)
      const p = (t - 0.34) / 0.28;
      x = side * W;
      y = 44 + (yTop - 6 - 44) * p;
      tx = 0; ty = -1;
    } else if (t < 0.88) {
      // Top page arch back to spine: (side*122, -68) -> (0, -54)
      const p = (t - 0.62) / 0.26;
      const q = 1 - p;
      x = side * (W * q);
      y = yTop + 6 - Math.sin(q * Math.PI * 0.72) * 18;
      tx = -side * W; ty = Math.cos(q * Math.PI * 0.72) * 18 * Math.PI * 0.72;
    } else {
      // Center spine crease down: (0, -54) -> (0, 60)
      const p = (t - 0.88) / 0.12;
      x = 0;
      y = (yTop + 6) + (yBot - (yTop + 6)) * p;
      tx = 0; ty = 1;
    }
    const len = Math.hypot(tx, ty) || 1;
    const ux = tx / len; const uy = ty / len;
    return { x, y, tx: ux, ty: uy, nx: uy, ny: -ux };
  }

  function buildBookPath(progress) {
    const p = new Path2D();
    const steps = Math.max(12, Math.round(92 * progress));
    for (const side of [-1, 1]) {
      for (let i = 0; i <= steps; i++) {
        const pt = bookContourPt(side, (i / steps) * progress);
        if (i === 0) p.moveTo(pt.x, pt.y);
        else p.lineTo(pt.x, pt.y);
      }
    }
    return p;
  }

  const RING_RX = 254;
  const RING_RY_BASE = 76;
  const RING_CUT = Math.acos(Math.sqrt((152 * 152 - RING_RY_BASE * RING_RY_BASE) / (RING_RX * RING_RX - RING_RY_BASE * RING_RY_BASE)));

  function ringContourPt(side, u, tilt, ry, layer = 0) {
    const rx = layer === 0 ? RING_RX : RING_RX + 13;
    const rrY = layer === 0 ? ry : ry * 1.07;
    const c = Math.max(0, Math.min(1, u));
    const th = side > 0 ? -RING_CUT + c * (RING_CUT * 2) : Math.PI + RING_CUT - c * (RING_CUT * 2);
    const ox = Math.cos(th) * rx;
    const oy = Math.sin(th) * rrY;
    const dir = side > 0 ? 1 : -1;
    const dtx = -Math.sin(th) * rx * dir;
    const dty = Math.cos(th) * rrY * dir;
    const dl = Math.hypot(dtx, dty) || 1;
    const utx = dtx / dl; const uty = dty / dl;
    const ct = Math.cos(tilt); const st = Math.sin(tilt);
    return {
      x: ox * ct - oy * st,
      y: ox * st + oy * ct,
      tx: utx * ct - uty * st,
      ty: utx * st + uty * ct,
      th
    };
  }

  function buildRingPath(progress, tilt, ry, layer = 0) {
    const p = new Path2D();
    const steps = Math.max(10, Math.round(54 * progress));
    for (const side of [-1, 1]) {
      for (let i = 0; i <= steps; i++) {
        const pt = ringContourPt(side, (i / steps) * progress, tilt, ry, layer);
        if (i === 0) p.moveTo(pt.x, pt.y);
        else p.lineTo(pt.x, pt.y);
      }
    }
    return p;
  }

  function eggRgb(tone) {
    switch (tone) {
      case "starWhite": return [248, 250, 255];
      case "platinum": return [206, 214, 228];
      case "steel": return [132, 140, 160];
      case "pearl": return [246, 242, 232];
      case "champagne": return [222, 206, 178];
      default: return [176, 159, 130];
    }
  }

  function openEasterEgg() {
    if (eggActive) return;
    const markEl = els.brandHome?.querySelector(".brand-mark") || els.brandHome;
    if (!markEl) return;
    eggActive = true;
    document.documentElement.dataset.easterEgg = "open";

    const mr = markEl.getBoundingClientRect();
    const startX = mr.left + mr.width * 0.5;
    const startY = mr.top + mr.height * 0.5;
    const startScale = Math.max(0.14, mr.width / 200);
    markEl.style.opacity = "0";

    const overlay = document.createElement("div");
    overlay.className = "easter-egg-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "qifan 档案室碎星双金属雕刻演出");
    overlay.innerHTML = `
      <div class="easter-egg-backdrop" aria-hidden="true"></div>
      <canvas class="easter-egg-canvas" aria-hidden="true"></canvas>
      <div class="easter-egg-caption" aria-hidden="true">
        <div class="egg-mark-row">
          <span class="egg-hairline"></span>
          <span class="egg-identity">
            <span class="egg-owner">qifan</span>
            <span class="egg-sep">·</span>
            <span class="egg-wordmark">ARCHIVE</span>
          </span>
          <span class="egg-hairline"></span>
        </div>
        <p class="egg-whisper">Read deeply, navigate calmly.</p>
      </div>`;
    document.body.appendChild(overlay);

    const backdrop = overlay.querySelector(".easter-egg-backdrop");
    const canvas = overlay.querySelector("canvas");
    const caption = overlay.querySelector(".easter-egg-caption");
    const ctx = canvas.getContext("2d", { alpha: true });

    let W = window.innerWidth;
    let H = window.innerHeight;
    let DPR = Math.min(window.devicePixelRatio || 1, 2);
    const stage = () => ({ cx: W * 0.5, cy: H * 0.455, r: Math.max(58, Math.min(W, H) * 0.112) });
    const positionCaption = () => {
      const { cy, r } = stage();
      caption.style.top = `${Math.round(cy + r * 1.66)}px`;
    };
    const resize = () => {
      W = overlay.clientWidth || window.innerWidth;
      H = overlay.clientHeight || window.innerHeight;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      positionCaption();
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Seed 1,380 sculpture micro-particles (860 platinum book + 520 champagne orbital ring)
    const particles = [];
    for (let i = 0; i < 860; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const u = (Math.floor(i / 2) + Math.random() * 0.92) / 430;
      const pt = bookContourPt(side, u);
      const r1 = Math.random();
      const core = r1 < 0.56;
      const mid = r1 >= 0.56 && r1 < 0.88;
      const bell = (Math.random() + Math.random() + Math.random() - 1.5) * 0.66;
      const jn = core ? bell * 3.8 : mid ? 2.5 + Math.abs(bell) * 14 : 5 + Math.random() * 23;
      const jt = (Math.random() - 0.5) * 3.4;
      const r2 = Math.random();
      particles.push({
        group: "book", side, u,
        bx: pt.x + pt.nx * jn + pt.tx * jt,
        by: pt.y + pt.ny * jn + pt.ty * jt,
        th: 0, layer: 0, jn,
        startAng: Math.atan2(pt.y, pt.x) + (Math.random() - 0.5) * 1.85,
        startDist: 1.75 + Math.random() * 2.05,
        swirl: (0.42 + Math.random() * 0.55) * side,
        delay: u * 0.34 + Math.random() * 0.14,
        dur: 0.52 + Math.random() * 0.34,
        ox: 0, oy: 0, vx: 0, vy: 0,
        shed: !core && Math.random() < 0.34,
        shedPhase: Math.random() * TAU,
        shedSpeed: 0.55 + Math.random() * 0.75,
        tone: r2 < 0.54 ? "starWhite" : r2 < 0.84 ? "platinum" : r2 < 0.94 ? "steel" : "champagne",
        size: core ? 0.66 + Math.random() * 1.05 : mid ? 0.55 + Math.random() * 0.92 : 0.45 + Math.random() * 0.75,
        alpha: core ? 0.54 + Math.random() * 0.4 : mid ? 0.3 + Math.random() * 0.4 : 0.16 + Math.random() * 0.28,
        phase: Math.random() * TAU,
        twinkle: 1.8 + Math.random() * 3.8,
        star4: i % 53 === 5
      });
    }
    for (let i = 0; i < 520; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const u = (Math.floor(i / 2) + Math.random() * 0.92) / 260;
      const layer = i % 5 === 0 ? 1 : 0;
      const pt = ringContourPt(side, u, -18 * DEG, RING_RY_BASE, layer);
      const core = Math.random() < 0.6;
      const bell = (Math.random() + Math.random() - 1) * 0.95;
      const jn = core ? bell * 3.8 : bell * 15.5;
      const r2 = Math.random();
      particles.push({
        group: "ring", side, u,
        bx: pt.x, by: pt.y, th: pt.th, layer, jn,
        startAng: Math.atan2(pt.y, pt.x) + (Math.random() - 0.5) * 1.4,
        startDist: 1.9 + Math.random() * 1.75,
        swirl: (0.35 + Math.random() * 0.45) * side,
        delay: 0.14 + u * 0.34 + Math.random() * 0.14,
        dur: 0.56 + Math.random() * 0.32,
        ox: 0, oy: 0, vx: 0, vy: 0,
        shed: !core && Math.random() < 0.36,
        shedPhase: Math.random() * TAU,
        shedSpeed: 0.5 + Math.random() * 0.65,
        tone: r2 < 0.34 ? "pearl" : r2 < 0.76 ? "champagne" : r2 < 0.92 ? "taupeGold" : "platinum",
        size: core ? 0.64 + Math.random() * 1.02 : 0.5 + Math.random() * 0.85,
        alpha: core ? 0.5 + Math.random() * 0.4 : 0.25 + Math.random() * 0.36,
        phase: Math.random() * TAU,
        twinkle: 1.7 + Math.random() * 3.5,
        star4: i % 47 === 9
      });
    }

    // 180 ambient orbiting constellation particles
    const ambient = [];
    for (let i = 0; i < 180; i++) {
      const inner = i < 120;
      const r2 = Math.random();
      ambient.push({
        ang: Math.random() * TAU,
        rad: inner ? 1.38 + Math.random() * 1.25 : 2.35 + Math.random() * 0.95,
        yOff: (Math.random() - 0.5) * (inner ? 0.28 : 0.72),
        speed: (inner ? 0.14 + Math.random() * 0.22 : 0.06 + Math.random() * 0.1) * (i % 2 === 0 ? 1 : -1),
        size: 0.48 + Math.random() * 0.98,
        alpha: inner ? 0.2 + Math.random() * 0.42 : 0.09 + Math.random() * 0.22,
        tone: r2 < 0.56 ? "starWhite" : r2 < 0.78 ? "platinum" : r2 < 0.94 ? "champagne" : "steel",
        phase: Math.random() * TAU
      });
    }

    const sparks = [];
    const trails = [];
    const shockwaves = [];
    const fullBookPath = buildBookPath(1);
    let mx = W * 0.5; let my = H * 0.455; let mActive = false;
    let parTx = 0; let parTy = 0; let parX = 0; let parY = 0;
    let lightAng = -0.62; let lightTgt = -0.62;

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY; mActive = true;
      const { cx, cy } = stage();
      const dx = mx - cx; const dy = my - cy;
      parTx = Math.max(-1, Math.min(1, dx / Math.max(180, W * 0.34))) * 0.34;
      parTy = Math.max(-1, Math.min(1, dy / Math.max(160, H * 0.34))) * 0.28;
      if (Math.hypot(dx, dy) > 12) lightTgt = Math.atan2(dy, dx);
    };
    const onLeave = () => { mActive = false; parTx = 0; parTy = 0; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });

    let phase = reducedMotion ? "active" : "fly-in";
    let phaseAt = performance.now();
    let forgeAt = reducedMotion ? performance.now() - 4000 : -1;
    let flashed = reducedMotion;
    let captionShown = reducedMotion;
    let canClose = reducedMotion;
    if (reducedMotion) caption.classList.add("is-visible");
    else window.setTimeout(() => { canClose = true; }, 420);

    const drawStar4 = (x, y, r, fill, alpha) => {
      if (alpha < 0.02 || r < 0.4) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      const ir = r * 0.18;
      for (let i = 0; i < 8; i++) {
        const a = (i * 45 - 90) * DEG;
        const rr = i % 2 === 0 ? r : ir;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };

    const emitSparks = (x, y, tx, ty, count, gold) => {
      for (let i = 0; i < count; i++) {
        const a = Math.atan2(-ty, -tx) + (Math.random() - 0.5) * 1.15;
        const spd = 48 + Math.random() * 140;
        const r = Math.random();
        sparks.push({
          x: x + (Math.random() - 0.5) * 2.4,
          y: y + (Math.random() - 0.5) * 2.4,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0, maxLife: 0.22 + Math.random() * 0.34,
          size: 0.85 + Math.random() * 1.25,
          kind: r < 0.46 ? "white" : gold ? (r < 0.88 ? "champagne" : "platinum") : (r < 0.78 ? "platinum" : "champagne")
        });
      }
    };

    // Brushed double-metal stroke shader (recessed shadow + anisotropic metallic gradient + glint sweep + cursor spotlight)
    const drawMetalStroke = (path2d, metal, width, alpha, sec, lmx, lmy, spot, glowAmt, hairOnly = false) => {
      if (alpha < 0.015) return;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      if (hairOnly) {
        ctx.globalAlpha = alpha * 0.28;
        ctx.strokeStyle = metal === "platinum" ? "rgba(218,226,244,0.85)" : "rgba(220,206,178,0.82)";
        ctx.lineWidth = width;
        ctx.stroke(path2d);
        ctx.restore();
        return;
      }
      const lx = Math.cos(lightAng); const ly = Math.sin(lightAng);
      ctx.save();
      ctx.translate(-lx * 1.15, -ly * 1.45 + 0.75);
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = "rgba(4,5,9,0.95)";
      ctx.lineWidth = width * 1.26;
      ctx.stroke(path2d);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha * 0.26;
      ctx.shadowColor = metal === "platinum" ? "rgba(220,230,248,0.42)" : "rgba(222,208,180,0.38)";
      ctx.shadowBlur = 5.5;
      ctx.strokeStyle = metal === "platinum" ? "rgba(214,224,242,0.42)" : "rgba(216,202,174,0.4)";
      ctx.lineWidth = width * 1.08;
      ctx.stroke(path2d);
      ctx.restore();

      const gradLen = 248;
      const g = ctx.createLinearGradient(-lx * gradLen, -ly * gradLen, lx * gradLen, ly * gradLen);
      const mid = Math.max(0.24, Math.min(0.76, 0.5 + Math.sin(sec * 0.82) * 0.055));
      if (metal === "platinum") {
        g.addColorStop(0, "#464B5A");
        g.addColorStop(Math.max(0.06, mid - 0.28), "#929AA9");
        g.addColorStop(Math.max(0.14, mid - 0.1), "#E5E9F3");
        g.addColorStop(mid, "#FFFFFF");
        g.addColorStop(Math.min(0.86, mid + 0.11), "#BCC2D1");
        g.addColorStop(Math.min(0.95, mid + 0.29), "#525767");
        g.addColorStop(1, "#D5DBE8");
      } else {
        g.addColorStop(0, "#4E473C");
        g.addColorStop(Math.max(0.06, mid - 0.28), "#948770");
        g.addColorStop(Math.max(0.14, mid - 0.1), "#E0D4BC");
        g.addColorStop(mid, "#FAF7F0");
        g.addColorStop(Math.min(0.86, mid + 0.11), "#BAA98B");
        g.addColorStop(Math.min(0.95, mid + 0.29), "#5E5648");
        g.addColorStop(1, "#D2C4A8");
      }
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = g;
      ctx.lineWidth = width;
      ctx.stroke(path2d);

      if (glowAmt > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * glowAmt * 0.34;
        ctx.strokeStyle = "#E8D6B4";
        ctx.lineWidth = width * 0.9;
        ctx.stroke(path2d);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(lx * 0.5, ly * 0.5);
      ctx.globalAlpha = alpha * (metal === "platinum" ? 0.68 : 0.54);
      ctx.strokeStyle = metal === "platinum" ? "rgba(255,255,255,0.92)" : "rgba(252,248,238,0.88)";
      ctx.lineWidth = width * 0.26;
      ctx.stroke(path2d);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const sw = (sec % 4.6) / 4.6;
      if (sw < 0.34) {
        const sp = eggEaseInOutCubic(sw / 0.34);
        const sx = -290 + sp * 580; const sy = -220 + sp * 440;
        const rg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 114);
        rg.addColorStop(0, metal === "platinum" ? `rgba(255,255,255,${(0.84 * alpha).toFixed(3)})` : `rgba(255,253,246,${(0.84 * alpha).toFixed(3)})`);
        rg.addColorStop(0.45, metal === "platinum" ? `rgba(220,228,248,${(0.28 * alpha).toFixed(3)})` : `rgba(228,214,184,${(0.3 * alpha).toFixed(3)})`);
        rg.addColorStop(1, "rgba(220,228,248,0)");
        ctx.strokeStyle = rg;
        ctx.lineWidth = width * 0.88;
        ctx.stroke(path2d);
      }
      if (spot > 0.02) {
        const rg2 = ctx.createRadialGradient(lmx, lmy, 3, lmx, lmy, 134);
        rg2.addColorStop(0, `rgba(255,255,255,${(0.94 * spot * alpha).toFixed(3)})`);
        rg2.addColorStop(0.38, metal === "platinum" ? `rgba(226,232,246,${(0.36 * spot * alpha).toFixed(3)})` : `rgba(232,218,190,${(0.4 * spot * alpha).toFixed(3)})`);
        rg2.addColorStop(1, "rgba(226,232,246,0)");
        ctx.strokeStyle = rg2;
        ctx.lineWidth = width * 0.96;
        ctx.stroke(path2d);
      }
      ctx.restore();
      ctx.restore();
    };

    const drawObservatoryBackdrop = (cx, cy, R, alpha, sec) => {
      if (alpha < 0.01) return;
      ctx.save();
      ctx.save();
      const vx = Math.max(W * 0.86, R * 6.8);
      const vy = Math.max(H * 0.92, R * 6.2);
      ctx.translate(cx, cy);
      ctx.scale(1, vy / vx);
      const g = ctx.createRadialGradient(0, 0, R * 0.35, 0, 0, vx);
      g.addColorStop(0, `rgba(9,10,15,${(0.86 * alpha).toFixed(3)})`);
      g.addColorStop(0.28, `rgba(12,13,19,${(0.74 * alpha).toFixed(3)})`);
      g.addColorStop(0.56, `rgba(17,18,24,${(0.38 * alpha).toFixed(3)})`);
      g.addColorStop(0.84, `rgba(21,22,28,${(0.1 * alpha).toFixed(3)})`);
      g.addColorStop(1, "rgba(21,22,28,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, vx, 0, TAU);
      ctx.fill();
      ctx.restore();

      const aura = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, R * 2.5);
      aura.addColorStop(0, `rgba(214,224,246,${(0.056 * alpha).toFixed(3)})`);
      aura.addColorStop(0.46, `rgba(182,192,218,${(0.024 * alpha).toFixed(3)})`);
      aura.addColorStop(1, "rgba(182,192,218,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 2.5, 0, TAU);
      ctx.fill();

      const compassR = R * 2.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sec * 0.032);
      ctx.beginPath();
      ctx.setLineDash([1.2, 10]);
      ctx.arc(0, 0, compassR, 0, TAU);
      ctx.strokeStyle = `rgba(212,220,238,${(0.14 * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.setLineDash([]);
      for (let d = 0; d < 360; d += 90) {
        const a = d * DEG;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (compassR - 3.5), Math.sin(a) * (compassR - 3.5));
        ctx.lineTo(Math.cos(a) * (compassR + 5.5), Math.sin(a) * (compassR + 5.5));
        ctx.strokeStyle = `rgba(218,204,176,${(0.36 * alpha).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    };

    const cleanup = () => {
      cancelAnimationFrame(eggRafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      overlay.remove();
      markEl.style.opacity = "";
      els.brandHome?.classList.remove("is-returning");
      void els.brandHome?.offsetWidth;
      els.brandHome?.classList.add("is-returning");
      delete document.documentElement.dataset.easterEgg;
      eggActive = false;
      eggCloseFn = null;
    };

    const startClose = () => {
      if (phase === "fly-out" || !canClose) return;
      if (reducedMotion) { cleanup(); return; }
      phase = "fly-out";
      phaseAt = performance.now();
      caption.classList.remove("is-visible");
    };
    eggCloseFn = startClose;
    overlay.addEventListener("click", startClose);
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopImmediatePropagation();
        startClose();
      }
    };
    window.addEventListener("keydown", onKey, true);

    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const sec = now * 0.001;

      parX += (parTx - parX) * Math.min(1, dt * 6);
      parY += (parTy - parY) * Math.min(1, dt * 6);
      const baseAng = -0.62 + Math.sin(sec * 0.42) * 0.34;
      let dAng = (mActive ? lightTgt : baseAng) - lightAng;
      while (dAng > Math.PI) dAng -= TAU;
      while (dAng < -Math.PI) dAng += TAU;
      lightAng += dAng * Math.min(1, dt * 5.2);

      const { cx, cy, r: R } = stage();
      let sx = cx; let sy = cy; let sr = R;
      let bgBlur = 1; let stageAlpha = 1; let outT = 0;
      let forgeT = 10; let bookP = 1; let ringP = 1;
      let bookPrev = 1; let ringPrev = 1; let forgeGlow = 0;

      if (phase === "fly-in") {
        const u = Math.min(1, (now - phaseAt) / 520);
        const e = eggEaseOutExpo(u);
        bgBlur = eggEaseOutCubic(Math.min(1, u * 1.25));
        stageAlpha = eggEaseOutCubic(Math.max(0, (u - 0.18) / 0.82));
        const arcY = Math.sin(u * Math.PI) * -68;
        sx = startX + (cx - startX) * e;
        sy = startY + (cy - startY) * e + arcY;
        sr = R * (startScale + (1 - startScale) * e);
        if (u < 0.84) {
          for (let k = 0; k < 3; k++) {
            trails.push({ x: sx + (Math.random() - 0.5) * 10, y: sy + (Math.random() - 0.5) * 10, r: 0.85 + Math.random() * 1.4, life: 0, maxLife: 0.36 + Math.random() * 0.2, gold: Math.random() < 0.3 });
          }
        }
        if (u >= 0.62 && forgeAt < 0) forgeAt = now;
        forgeT = forgeAt > 0 ? Math.max(0, (now - forgeAt) / 1000) : 0;
        bookP = 0; ringP = 0;
        if (u >= 1) { phase = "active"; phaseAt = now; if (forgeAt < 0) forgeAt = now; }
      } else if (phase === "active") {
        forgeT = reducedMotion ? 10 : Math.max(0, (now - forgeAt) / 1000);
        const bp = Math.max(0, Math.min(1, (forgeT - 0.34) / 0.92));
        const rp = Math.max(0, Math.min(1, (forgeT - 0.62) / 0.76));
        const bpp = Math.max(0, Math.min(1, (forgeT - dt - 0.34) / 0.92));
        const rpp = Math.max(0, Math.min(1, (forgeT - dt - 0.62) / 0.76));
        bookP = reducedMotion ? 1 : eggEaseInOutCubic(bp);
        ringP = reducedMotion ? 1 : eggEaseInOutCubic(rp);
        bookPrev = reducedMotion ? 1 : eggEaseInOutCubic(bpp);
        ringPrev = reducedMotion ? 1 : eggEaseInOutCubic(rpp);
        forgeGlow = reducedMotion ? 0 : (forgeT < 1.26 ? Math.min(1, Math.max(0, (forgeT - 0.34) / 0.24)) : Math.max(0, 1 - (forgeT - 1.26) / 0.68));
        if (!flashed && bookP >= 0.995) {
          flashed = true;
          const sc = sr / 120;
          emitSparks(sx, sy + 60 * sc, 0, -1, 14, false);
          shockwaves.push({ r: sr * 0.92, maxR: sr * 2.55, alpha: 0.44 });
        }
        if (!captionShown && forgeT >= 1.05) {
          captionShown = true;
          caption.classList.add("is-visible");
        }
      } else {
        const u = Math.min(1, (now - phaseAt) / 480);
        const e = eggEaseInOutCubic(u);
        const target = markEl.getBoundingClientRect();
        const tx = target.left + target.width * 0.5;
        const ty = target.top + target.height * 0.5;
        sx = cx + (tx - cx) * e;
        sy = cy + (ty - cy) * e + Math.sin(u * Math.PI) * -48;
        sr = R * (1 - (1 - startScale) * e);
        outT = eggEaseOutCubic(Math.min(1, u * 1.45));
        stageAlpha = Math.max(0, 1 - u * 1.65);
        bgBlur = Math.max(0, 1 - Math.max(0, (u - 0.16) / 0.84));
        bookP = Math.max(0, 1 - u * 1.8);
        ringP = Math.max(0, 1 - u * 2);
        if (u > 0.12 && u < 0.88) trails.push({ x: sx + (Math.random() - 0.5) * 8, y: sy + (Math.random() - 0.5) * 8, r: 0.85 + Math.random() * 1.25, life: 0, maxLife: 0.26, gold: Math.random() < 0.3 });
        if (u >= 1) { cleanup(); return; }
      }

      backdrop.style.backgroundColor = `rgba(12,13,19,${(bgBlur * 0.74).toFixed(3)})`;
      backdrop.style.backdropFilter = `blur(${(bgBlur * 26).toFixed(1)}px) saturate(${(1 - bgBlur * 0.22).toFixed(2)})`;
      backdrop.style.webkitBackdropFilter = backdrop.style.backdropFilter;

      ctx.clearRect(0, 0, W, H);
      drawObservatoryBackdrop(cx, cy, R, stageAlpha, sec);

      // Flight comet trails
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        tr.life += dt;
        if (tr.life >= tr.maxLife) { trails.splice(i, 1); continue; }
        const a = (1 - tr.life / tr.maxLife) * 0.84;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.r * (1 - (tr.life / tr.maxLife) * 0.45), 0, TAU);
        ctx.fillStyle = tr.gold ? `rgba(224,208,178,${a.toFixed(3)})` : `rgba(246,249,255,${a.toFixed(3)})`;
        ctx.fill();
      }

      // Completion shockwave
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += dt * 360;
        sw.alpha -= dt * 1.35;
        if (sw.alpha <= 0.01 || sw.r > sw.maxR) { shockwaves.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(cx, cy, sw.r, 0, TAU);
        ctx.strokeStyle = `rgba(232,236,248,${(sw.alpha * 0.48).toFixed(3)})`;
        ctx.lineWidth = 0.9 * sw.alpha + 0.3;
        ctx.stroke();
      }

      const scale = sr / 120;
      const tilt = (-18 + parX * 11) * DEG;
      const ry = Math.max(46, RING_RY_BASE + parY * 26);

      // Ambient drifting stars
      if (stageAlpha > 0.02 && forgeT > 0.02) {
        const af = Math.min(1, forgeT * 1.4) * stageAlpha * (1 - outT);
        for (const st of ambient) {
          st.ang += st.speed * dt;
          const lx = Math.cos(st.ang) * st.rad;
          const ly = Math.sin(st.ang) * st.rad;
          const yo = st.yOff + Math.sin(sec * 1.1 + st.phase) * 0.04;
          const px = cx + (lx * Math.cos(tilt) - yo * Math.sin(tilt)) * R;
          const py = cy + (lx * Math.sin(tilt) + yo * Math.cos(tilt) + ly * (0.28 + parY * 0.16)) * R;
          const a = st.alpha * af * (0.52 + 0.48 * Math.sin(sec * 2.2 + st.phase));
          if (a < 0.02) continue;
          const [rr, gg, bb] = eggRgb(st.tone);
          ctx.fillStyle = `rgba(${rr},${gg},${bb},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, st.size, 0, TAU);
          ctx.fill();
        }
      }

      // Faint flying wireframe during launch
      if (phase === "fly-in") {
        const fa = Math.max(0, 1 - forgeT * 2.2) * 0.72;
        if (fa > 0.02) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(scale, scale);
          ctx.strokeStyle = `rgba(232,238,250,${fa.toFixed(3)})`;
          ctx.lineWidth = 5.2;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.stroke(fullBookPath);
          ctx.restore();
        }
      }

      // 1,380 micro-particles converging, shimmering, shedding & repelling cursor
      if (forgeT > 0.005 && stageAlpha > 0.01) {
        const nearMouse = phase === "active" && mActive && Math.hypot(mx - cx, my - cy) < R * 3.2;
        for (const p of particles) {
          let bx = p.bx; let by = p.by;
          if (p.group === "ring") {
            const rx = p.layer === 0 ? RING_RX : RING_RX + 13;
            const rrY = p.layer === 0 ? ry : ry * 1.07;
            const ox = Math.cos(p.th) * rx;
            const oy = Math.sin(p.th) * rrY;
            const ix = ox * Math.cos(tilt) - oy * Math.sin(tilt);
            const iy = ox * Math.sin(tilt) + oy * Math.cos(tilt);
            const il = Math.hypot(ix, iy) || 1;
            bx = ix + (ix / il) * p.jn;
            by = iy + (iy / il) * p.jn;
          } else {
            bx = p.bx * (1 - Math.abs(parX) * 0.06) + parX * 14;
            by = p.by + parY * 12;
          }
          const tx = sx + bx * scale;
          const ty = sy + by * scale;
          const u = (forgeT - p.delay) / p.dur;
          if (u <= 0 && !reducedMotion) continue;
          const uc = reducedMotion ? 1 : Math.min(1, u);
          const e = eggEaseOutExpo(uc);
          let px = tx; let py = ty;
          if (e < 0.999) {
            const inv = 1 - e;
            const a = p.startAng + p.swirl * inv * TAU;
            const d = p.startDist * R * Math.pow(inv, 1.35);
            px = tx + Math.cos(a) * d;
            py = ty + Math.sin(a) * d;
          } else if (outT > 0.005) {
            const a = p.startAng + outT * p.swirl * 2.2;
            const d = outT * R * 0.85;
            px = tx + Math.cos(a) * d;
            py = ty + Math.sin(a) * d;
          }
          let shedFade = 1;
          if (p.shed && e >= 0.99 && outT < 0.05) {
            const s = Math.max(0, Math.sin((sec * p.shedSpeed + p.shedPhase) % TAU));
            const sa = Math.atan2(by, bx) + 0.45 * s;
            px += Math.cos(sa) * s * 13 * scale;
            py += Math.sin(sa) * s * 13 * scale - s * 5;
            shedFade = 1 - s * 0.52;
          }
          if (nearMouse && e > 0.94) {
            const dx = px + p.ox - mx; const dy = py + p.oy - my;
            const d2 = dx * dx + dy * dy;
            if (d2 < 3136 && d2 > 0.5) {
              const d = Math.sqrt(d2);
              const f = (1 - d / 56) * 260 * dt;
              p.vx += (dx / d) * f; p.vy += (dy / d) * f;
            }
          }
          p.vx += -p.ox * 26 * dt; p.vy += -p.oy * 26 * dt;
          const damp = Math.exp(-6.4 * dt);
          p.vx *= damp; p.vy *= damp;
          p.ox += p.vx * dt; p.oy += p.vy * dt;
          px += p.ox; py += p.oy;

          let hot = 0;
          if (phase === "active" && !reducedMotion) {
            if (p.group === "book" && bookP > 0.01 && bookP < 0.995) {
              const dd = Math.abs(bookP - p.u);
              if (dd < 0.09) hot = (1 - dd / 0.09) * 0.65;
            } else if (p.group === "ring" && ringP > 0.01 && ringP < 0.995) {
              const dd = Math.abs(ringP - p.u);
              if (dd < 0.11) hot = (1 - dd / 0.11) * 0.58;
            }
          }
          const tw = 0.62 + 0.38 * Math.sin(sec * p.twinkle + p.phase);
          const a = Math.min(1, (p.alpha * tw + hot) * Math.min(1, uc * 2.4) * shedFade * stageAlpha * (1 - outT * 0.88));
          if (a < 0.025) continue;
          const [rr, gg, bb] = hot > 0.25 ? [255, 255, 255] : eggRgb(p.tone);
          const rad = p.size * (0.78 + 0.24 * e) * (1 + hot * 0.52);
          if (p.star4 && e > 0.85) {
            drawStar4(px, py, rad * 2.2, `rgb(${rr},${gg},${bb})`, a * 0.9);
          } else {
            ctx.fillStyle = `rgba(${rr},${gg},${bb},${a.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, TAU);
            ctx.fill();
          }
        }
      }

      // Live dual-metal forged strokes + gliding pearl
      const lmx = (mx - sx) / Math.max(0.001, scale);
      const lmy = (my - sy) / Math.max(0.001, scale);
      const spot = phase === "active" && mActive ? Math.max(0, 1 - Math.hypot(mx - cx, my - cy) / (R * 3.1)) : 0;

      if ((bookP > 0.01 || ringP > 0.01) && stageAlpha > 0.02) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(scale, scale);
        const alpha = stageAlpha * (1 - outT * 0.92);
        if (ringP > 0.01) {
          drawMetalStroke(buildRingPath(ringP, tilt, ry, 0), "champagne", 3.7, alpha * 0.92, sec, lmx, lmy, spot, forgeGlow * 0.8);
          drawMetalStroke(buildRingPath(ringP, tilt, ry, 1), "champagne", 1.05, alpha * 0.68, sec, lmx, lmy, spot, 0, true);
          if (ringP >= 0.99) {
            const u = (sec * 0.34) % 1;
            const side = Math.floor(sec * 0.34) % 2 === 0 ? 1 : -1;
            const gp = ringContourPt(side, u, tilt, ry, 0);
            const pa = Math.sin(u * Math.PI);
            const rg = ctx.createRadialGradient(gp.x, gp.y, 0.5, gp.x, gp.y, 10);
            rg.addColorStop(0, `rgba(255,255,255,${(0.95 * pa * alpha).toFixed(3)})`);
            rg.addColorStop(0.42, `rgba(232,220,194,${(0.38 * pa * alpha).toFixed(3)})`);
            rg.addColorStop(1, "rgba(232,220,194,0)");
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(gp.x, gp.y, 10, 0, TAU);
            ctx.fill();
          }
        }
        if (bookP > 0.01) {
          ctx.save();
          ctx.translate(parX * 14, parY * 12);
          ctx.scale(1 - Math.abs(parX) * 0.06, 1);
          const bp = bookP >= 0.995 ? fullBookPath : buildBookPath(bookP);
          if (bookP > 0.25) {
            ctx.save();
            ctx.scale(0.92, 0.92);
            drawMetalStroke(bp, "platinum", 1.1, alpha * Math.min(1, (bookP - 0.25) / 0.55) * 0.72, sec, lmx, lmy, spot, 0, true);
            ctx.restore();
          }
          drawMetalStroke(bp, "platinum", 4.4, alpha, sec, lmx, lmy, spot, forgeGlow);
          ctx.restore();
        }
        ctx.restore();
      }

      // Glowing welding starheads throwing sparks along both contours
      if (phase === "active" && !reducedMotion) {
        if (bookP > 0.01 && bookP < 0.992) {
          for (const side of [-1, 1]) {
            const pt = bookContourPt(side, bookP);
            const wx = sx + (pt.x * (1 - Math.abs(parX) * 0.06) + parX * 14) * scale;
            const wy = sy + (pt.y + parY * 12) * scale;
            const rg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, 20);
            rg.addColorStop(0, "rgba(255,255,255,0.88)");
            rg.addColorStop(0.42, "rgba(228,222,210,0.32)");
            rg.addColorStop(1, "rgba(228,222,210,0)");
            ctx.fillStyle = rg;
            ctx.beginPath(); ctx.arc(wx, wy, 20, 0, TAU); ctx.fill();
            drawStar4(wx, wy, 14, "#FFFFFF", 0.98);
            drawStar4(wx, wy, 7.5, "#E4D6BA", 0.88);
            if (bookP > bookPrev) emitSparks(wx, wy, pt.tx, pt.ty, 3, false);
          }
        }
        if (ringP > 0.01 && ringP < 0.992) {
          for (const side of [-1, 1]) {
            const pt = ringContourPt(side, ringP, tilt, ry, 0);
            const wx = sx + pt.x * scale;
            const wy = sy + pt.y * scale;
            const rg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, 15);
            rg.addColorStop(0, "rgba(255,253,246,0.78)");
            rg.addColorStop(1, "rgba(224,208,178,0)");
            ctx.fillStyle = rg;
            ctx.beginPath(); ctx.arc(wx, wy, 15, 0, TAU); ctx.fill();
            drawStar4(wx, wy, 11.5, "#FFFFFF", 0.94);
            if (ringP > ringPrev) emitSparks(wx, wy, pt.tx, pt.ty, 2, true);
          }
        }
      }

      // Render velocity sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) { sparks.splice(i, 1); continue; }
        sp.vx *= Math.exp(-3.1 * dt);
        sp.vy = sp.vy * Math.exp(-3.1 * dt) + 32 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sp.x - sp.vx * 0.032, sp.y - sp.vy * 0.032);
        ctx.lineTo(sp.x, sp.y);
        ctx.strokeStyle = sp.kind === "white" ? `rgba(255,255,255,${(a * 0.96).toFixed(3)})` : sp.kind === "platinum" ? `rgba(210,218,238,${(a * 0.88).toFixed(3)})` : `rgba(224,208,178,${(a * 0.86).toFixed(3)})`;
        ctx.lineWidth = sp.size * (0.45 + 0.55 * a);
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      }

      if (!reducedMotion) eggRafId = requestAnimationFrame(frame);
    };

    if (reducedMotion) frame(performance.now());
    else eggRafId = requestAnimationFrame(frame);
  }

  function closeEasterEgg() {
    eggCloseFn?.();
  }

  /* ---------------- Wire Global Events ---------------- */
  $("dossierPrev")?.addEventListener("click", () => selectTrack(activeTrackIdx - 1));
  $("dossierNext")?.addEventListener("click", () => selectTrack(activeTrackIdx + 1));
  $("heroJumpDaily")?.addEventListener("click", () => scrollToAct(2));
  $("heroJumpChart")?.addEventListener("click", () => scrollToAct(1));
  els.bpToggle?.addEventListener("click", () => setBlueprintMode(!bpActive));
  els.eggClose?.addEventListener("click", closeEasterEgg);
  els.eggModal?.addEventListener("click", (e) => {
    if (e.target === els.eggModal) closeEasterEgg();
  });
  els.brandHome?.addEventListener("dblclick", (e) => {
    e.preventDefault();
    openEasterEgg();
  });
  els.brandHome?.addEventListener("click", () => {
    els.brandHome.classList.remove("is-returning");
    void els.brandHome.offsetWidth;
    els.brandHome.classList.add("is-returning");
  });

  ["dailyFlipCard0"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("click", (e) => {
      if (e.target.closest("button:not(.flip-hint-btn)")) return;
      const next = !el.classList.contains("is-flipped");
      el.classList.toggle("is-flipped", next);
      el.setAttribute("aria-pressed", String(next));
    });
  });

  let lastTapX = 0;
  document.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select";
    if (e.key === "Escape") {
      if (els.eggModal?.classList.contains("open")) {
        e.stopImmediatePropagation();
        closeEasterEgg();
        return;
      }
      if (bpActive) {
        e.stopImmediatePropagation();
        setBlueprintMode(false);
        return;
      }
    }
    if (typing) return;
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.code === "KeyB") {
      e.preventDefault();
      setBlueprintMode(!bpActive);
      return;
    }
    if (!e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "x") {
      const now = performance.now();
      if (now - lastTapX < 420) {
        lastTapX = 0;
        e.preventDefault();
        setBlueprintMode(!bpActive);
      } else {
        lastTapX = now;
      }
    }
  }, true);

  /* ---------------- Public Bridge for app.js ---------------- */
  window.QIFAN_CELESTIAL = {
    configure(opts) {
      if (opts.onOpenArticle) onOpenArticle = opts.onOpenArticle;
      if (opts.onOpenCategory) onOpenCategory = opts.onOpenCategory;
    },
    setTracks(tracks, activeLabel) {
      trackData = Array.isArray(tracks) ? tracks : [];
      const found = trackData.findIndex((t) => t.label === activeLabel);
      if (found >= 0) activeTrackIdx = found;
      exploredTracks.add(activeTrackIdx);
      buildAstrolabe();
      renderTrackDial();
      renderDossier();
    },
    refreshHomeChrome() {
      syncHomeScrollChrome();
      buildAstrolabe();
      heroRedraw();
    },
    getCurrentAct() {
      return currentActIdx;
    },
    scrollToAct,
    setBlueprintMode
  };

  initHeroCanvas();
  wirePointerEffects();
  initScrollSystem();
})();
