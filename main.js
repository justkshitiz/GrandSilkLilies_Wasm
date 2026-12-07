window.addEventListener('error', e => {
  document.body.insertAdjacentHTML('beforeend', `<pre style="position:fixed;inset:12px;z-index:99999;background:#200;color:#fbb;padding:12px;border-radius:8px;white-space:pre-wrap;font:12px monospace">JS ERR: ${e.message}\n${e.filename}:${e.lineno}</pre>`);
});
import init, { SceneEngine } from './pkg/lily_wasm.js?v=48';

const TAU = Math.PI * 2;
const SECRET_AY = 0.42;
const SECRET_AX = 0.06;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, x) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};

function showLoader() {
  if (!document.getElementById('archivo-black-font')) {
    const link = document.createElement('link');
    link.id = 'archivo-black-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap';
    document.head.appendChild(link);
  }

  const style = document.createElement('style');
  style.textContent = `
    #lily-loader {
      position: fixed; inset: 0; z-index: 9990;
      display: flex; align-items: center; justify-content: center;
      background: #000000;
      overflow: hidden;
      opacity: 1;
      will-change: opacity;
      transition: opacity 1.15s cubic-bezier(0.22, 1, 0.36, 1);
      user-select: none; -webkit-user-select: none;
    }
    #lily-confetti-cvs {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      z-index: 1;
      will-change: contents;
    }
    .lily-bday-slide {
      position: absolute;
      inset: 0;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 28px;
      opacity: 0;
      transform: translate3d(0, 14px, 0) scale(0.97);
      will-change: opacity, transform;
      transition:
        opacity 1.05s cubic-bezier(0.22, 1, 0.36, 1),
        transform 1.15s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .lily-bday-slide.active {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
    .lily-bday-slide.exit {
      opacity: 0;
      transform: translate3d(0, -12px, 0) scale(1.015);
    }
    .lily-s1-title {
      font: 900 clamp(34px, 9.2vw, 68px)/1.06 'Archivo Black', 'Arial Black', Impact, sans-serif;
      color: #ffffff;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      text-shadow: 0 0 24px rgba(255, 77, 141, 0.35);
    }
    .lily-s1-title span {
      display: inline-block;
      color: #ff6fa5;
      text-shadow: 0 0 28px rgba(255, 77, 141, 0.65);
    }
    .lily-s2-kicker {
      font: 900 clamp(10px, 2.5vw, 12px)/1 'Archivo Black', 'Arial Black', sans-serif;
      color: #ff85b3;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      margin-bottom: 14px;
    }
    .lily-s2-title {
      font: 900 clamp(22px, 5.8vw, 42px)/1.25 'Archivo Black', 'Arial Black', Impact, sans-serif;
      color: rgba(255, 255, 255, 0.94);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      max-width: 17ch;
    }
    .lily-s3-pill {
      display: inline-block;
      background: #ff4d8d;
      color: #000000;
      border: 2px solid #ffffff;
      border-radius: 999px;
      padding: 5px 15px;
      font: 900 clamp(10px, 2.6vw, 12px)/1 'Archivo Black', 'Arial Black', sans-serif;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      box-shadow: 4px 4px 0px #ffffff;
      margin-bottom: 18px;
    }
    .lily-s3-hero {
      font: 900 clamp(38px, 10.5vw, 82px)/0.98 'Archivo Black', 'Arial Black', Impact, sans-serif;
      color: #ffffff;
      letter-spacing: -0.01em;
      text-transform: uppercase;
      text-shadow:
        4px 4px 0px #ff4d8d,
        8px 8px 0px rgba(255, 209, 102, 0.42);
    }
    .lily-s3-name {
      display: block;
      margin-top: 6px;
      color: #ffd166;
      text-shadow:
        4px 4px 0px #ff4d8d,
        8px 8px 0px #000000;
    }
    .lily-s3-sub {
      margin-top: 20px;
      font: 900 clamp(11px, 2.8vw, 14px)/1.35 'Archivo Black', 'Arial Black', sans-serif;
      color: rgba(255, 240, 246, 0.85);
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .lily-s4-pill {
      display: inline-block;
      background: rgba(255, 209, 102, 0.14);
      color: #ffd166;
      border: 1.5px solid rgba(255, 209, 102, 0.55);
      border-radius: 999px;
      padding: 5px 14px;
      font: 900 clamp(10px, 2.5vw, 11.5px)/1 'Archivo Black', 'Arial Black', sans-serif;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      margin-bottom: 16px;
    }
    .lily-s4-title {
      font: 900 clamp(22px, 5.8vw, 40px)/1.2 'Archivo Black', 'Arial Black', Impact, sans-serif;
      color: #ffffff;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      max-width: 17ch;
    }
    .lily-s4-clue {
      margin-top: 16px;
      font: 900 clamp(11.5px, 3vw, 14px)/1.45 'Archivo Black', 'Arial Black', sans-serif;
      color: #ff85b3;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      max-width: 26ch;
    }
    #lily-explore-whisper {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translate3d(-50%, -8px, 0);
      z-index: 25;
      width: max-content;
      max-width: 90vw;
      padding: 8px 16px;
      border-radius: 999px;
      background: rgba(10, 14, 22, 0.82);
      border: 1px solid rgba(255, 209, 102, 0.35);
      color: rgba(255, 246, 238, 0.94);
      font: 700 10.5px/1.3 'Archivo Black', -apple-system, sans-serif;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      text-align: center;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
      opacity: 0;
      will-change: opacity, transform;
      pointer-events: none;
      transition: opacity 0.85s ease, transform 0.85s ease;
    }
    #lily-explore-whisper.show {
      opacity: 1;
      transform: translate3d(-50%, 0, 0);
    }
    .bloom-dock {
      opacity: 0;
      will-change: opacity;
      transition: opacity 1.05s ease;
    }
    .bloom-dock.revealed {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'lily-loader';
  el.innerHTML = `
    <canvas id="lily-confetti-cvs"></canvas>
    <div class="lily-bday-slide" id="lily-slide-1">
      <div class="lily-s1-title">HEYY! <span>SHREYA</span></div>
    </div>
    <div class="lily-bday-slide" id="lily-slide-2">
      <div class="lily-s2-kicker">✦ FOR YOU ✦</div>
      <div class="lily-s2-title">I MADE THIS FLOWER<br>GARDEN FOR YOU...</div>
    </div>
    <div class="lily-bday-slide" id="lily-slide-3">
      <div class="lily-s3-pill">✦ CELEBRATING YOU ✦</div>
      <div class="lily-s3-hero">HAPPY<br>BIRTHDAY<span class="lily-s3-name">SHREYA!</span></div>
      <div class="lily-s3-sub">MAY YOUR YEAR BLOOM IN SILK &amp; GOLD</div>
    </div>
    <div class="lily-bday-slide" id="lily-slide-4">
      <div class="lily-s4-pill">✦ BEFORE IT BLOOMS ✦</div>
      <div class="lily-s4-title">MOVE AROUND<br>&amp; ENJOY</div>
      <div class="lily-s4-clue">ZOOM CLOSELY ON ANY DOT TO DISCOVER A SECRET ✨</div>
    </div>
  `;
  document.body.appendChild(el);

  const whisper = document.createElement('div');
  whisper.id = 'lily-explore-whisper';
  whisper.textContent = 'MOVE AROUND · ZOOM ON ANY DOT FOR A SECRET ✨';
  document.body.appendChild(whisper);

  const cvs = document.getElementById('lily-confetti-cvs');
  const ctx = cvs.getContext('2d', { alpha: true, desynchronized: true });
  let cw = 0, ch = 0, cdpr = 1;

  function resizeConfetti() {
    if (!cvs) return;
    // Cap DPR at 1.5 so entry-level GPUs never stall on 2D overlay fill-rate
    cdpr = Math.min(1.5, window.devicePixelRatio || 1);
    cw = window.innerWidth;
    ch = window.innerHeight;
    cvs.width = Math.round(cw * cdpr);
    cvs.height = Math.round(ch * cdpr);
    ctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti, { passive: true });

  // Pre-allocated fixed particle pool (0 GC allocations during confetti bursts)
  const CONFETTI_COLORS = ['#ff4d8d', '#ffd166', '#ffffff', '#ff85b3', '#39d353', '#c084fc', '#fde68a'];
  const POOL_SIZE = 160;
  const pool = new Array(POOL_SIZE);
  for (let i = 0; i < POOL_SIZE; i++) {
    pool[i] = {
      active: false,
      x: 0, y: 0, vx: 0, vy: 0,
      w: 8, h: 5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: 0, vRot: 0,
      flip: 0, vFlip: 0,
      drag: 0.98, grav: 220,
      swayPhase: 0,
      isPetal: (i % 3) === 0,
    };
  }

  let activeCount = 0;
  let confettiWarmed = false;
  let confettiActive = false;
  let needsClear = false;

  // Warm up 2D canvas & rasterizer in the background while "HEYY! SHREYA" is visible
  function warmUpConfettiEngine() {
    if (confettiWarmed || !ctx) return;
    confettiWarmed = true;
    ctx.globalAlpha = 0.01;
    ctx.fillStyle = '#ff4d8d';
    ctx.fillRect(-20, -20, 8, 5);
    ctx.beginPath();
    ctx.ellipse(-20, -20, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    ctx.clearRect(0, 0, cw, ch);
  }

  function spawnBurst(originX, originY, count, spreadRad, speedMin, speedMax, centerAngle) {
    let spawned = 0;
    for (let i = 0; i < POOL_SIZE && spawned < count; i++) {
      const p = pool[i];
      if (p.active) continue;
      const ang = centerAngle + (Math.random() - 0.5) * spreadRad;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      p.active = true;
      p.x = originX;
      p.y = originY;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd;
      p.w = 6 + Math.random() * 6.5;
      p.h = 4 + Math.random() * 4.5;
      p.color = CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0];
      p.rot = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 10;
      p.flip = Math.random() * Math.PI * 2;
      p.vFlip = 5 + Math.random() * 7;
      p.drag = 0.982 - Math.random() * 0.01;
      p.grav = 185 + Math.random() * 120;
      p.swayPhase = Math.random() * Math.PI * 2;
      p.isPetal = Math.random() < 0.35;
      spawned++;
      activeCount++;
    }
  }

  function launchCelebrationConfetti() {
    confettiActive = true;
    spawnBurst(cw * 0.12, ch * 0.72, 46, 0.95, 350, 740, -Math.PI * 0.36);
    spawnBurst(cw * 0.88, ch * 0.72, 46, 0.95, 350, 740, -Math.PI * 0.64);
    spawnBurst(cw * 0.50, ch * 0.14, 42, Math.PI * 0.9, 120, 360, Math.PI * 0.5);
  }

  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (confettiActive) {
      spawnBurst(e.clientX, e.clientY, 28, Math.PI * 2, 140, 460, 0);
    }
  });

  let lastCts = performance.now();
  let running = true;
  function tickConfetti(now) {
    if (!running || !document.getElementById('lily-loader')) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastCts) * 0.001));
    lastCts = now;

    if (activeCount > 0 || needsClear) {
      ctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      needsClear = activeCount > 0;

      const damp = Math.pow(0.98, dt * 60);
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;

        p.vx *= damp;
        p.vy = p.vy * damp + p.grav * dt;
        p.swayPhase += dt * 4.5;
        p.x += (p.vx + Math.sin(p.swayPhase) * 26) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        p.flip += p.vFlip * dt;

        if (p.y > ch + 28) {
          p.active = false;
          activeCount--;
          continue;
        }

        const c = Math.cos(p.rot) * cdpr;
        const s = Math.sin(p.rot) * cdpr;
        const sy = Math.max(0.18, Math.abs(Math.cos(p.flip)));
        ctx.setTransform(c, s, -s * sy, c * sy, p.x * cdpr, p.y * cdpr);
        ctx.fillStyle = p.color;

        if (p.isPetal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.w * 0.65, p.h * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        }
      }
    }
    requestAnimationFrame(tickConfetti);
  }
  requestAnimationFrame(tickConfetti);

  // Unhurried 4-Screen Choreography Timeline (~21.2 seconds total)
  const s1 = document.getElementById('lily-slide-1');
  const s2 = document.getElementById('lily-slide-2');
  const s3 = document.getElementById('lily-slide-3');
  const s4 = document.getElementById('lily-slide-4');

  let wasmReady = false;
  let timelineReady = false;
  let revealed = false;

  function tryRevealLilies() {
    if (revealed || !wasmReady || !timelineReady) return;
    revealed = true;
    if (typeof window.__LILY_ON_INTRO_REVEAL === 'function') {
      window.__LILY_ON_INTRO_REVEAL();
    }
    const dockEl = document.getElementById('dock');
    if (dockEl) dockEl.classList.add('revealed');
    el.style.opacity = '0';
    const instantBlack = document.getElementById('lily-instant-black');
    if (instantBlack) {
      instantBlack.style.opacity = '0';
      setTimeout(() => instantBlack.remove(), 1200);
    }

    setTimeout(() => {
      if (whisper) whisper.classList.add('show');
    }, 1600);
    setTimeout(() => {
      if (whisper) {
        whisper.classList.remove('show');
        setTimeout(() => whisper.remove(), 950);
      }
    }, 16000);

    setTimeout(() => {
      running = false;
      window.removeEventListener('resize', resizeConfetti);
      el.remove();
    }, 1200);
  }

  // Screen 1: HEYY! SHREYA (0.2s -> 4.7s) + background confetti pre-warm at 0.55s
  setTimeout(() => { if (s1) s1.classList.add('active'); }, 200);
  setTimeout(warmUpConfettiEngine, 550);
  setTimeout(() => { if (s1) { s1.classList.remove('active'); s1.classList.add('exit'); } }, 3600);

  // Screen 2: I MADE THIS FLOWER GARDEN FOR YOU... (4.6s -> 9.7s)
  setTimeout(() => { if (s2) s2.classList.add('active'); }, 4600);
  setTimeout(() => { if (s2) { s2.classList.remove('active'); s2.classList.add('exit'); } }, 8600);

  // Screen 3: HAPPY BIRTHDAY SHREYA! + Instant Pre-Warmed Confetti Burst (9.6s -> 16.3s)
  setTimeout(() => {
    if (s3) s3.classList.add('active');
    launchCelebrationConfetti();
  }, 9600);

  setTimeout(() => {
    if (!revealed) {
      spawnBurst(cw * 0.28, ch * 0.24, 24, Math.PI, 90, 300, Math.PI * 0.5);
      spawnBurst(cw * 0.72, ch * 0.24, 24, Math.PI, 90, 300, Math.PI * 0.5);
    }
  }, 11600);

  setTimeout(() => {
    if (!revealed) {
      spawnBurst(cw * 0.50, ch * 0.20, 28, Math.PI, 100, 320, Math.PI * 0.5);
    }
  }, 13400);

  setTimeout(() => { if (s3) { s3.classList.remove('active'); s3.classList.add('exit'); } }, 15200);

  // Screen 4: MOVE AROUND & ENJOY + ZOOM ON ANY DOT SECRET CLUE (16.2s -> 21.2s)
  setTimeout(() => { if (s4) s4.classList.add('active'); }, 16200);

  // Dissolve gently into the blooming lilies at 21.2s
  setTimeout(() => {
    timelineReady = true;
    tryRevealLilies();
  }, 21200);

  return {
    step() {},
    done() {
      wasmReady = true;
      tryRevealLilies();
    },
  };
}
async function boot() {
  const loader = showLoader();
  await new Promise(r => requestAnimationFrame(r));

  loader.step(38, 'BAKING SILK<br>PETALS...');
  await init();
  const _t0 = performance.now();
  const engine = new SceneEngine();

  loader.step(76, 'PACKING 3D<br>VOXELS...');
  if (typeof engine.optimize_for_mobile === 'function') {
    engine.optimize_for_mobile();
  }
  window.__BUILD_MS = performance.now() - _t0;

  loader.step(94, 'WEAVING POND<br>MIRROR...');
  const cv = document.getElementById('gl');
  const gl = cv.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: true,
    stencil: false,
    desynchronized: true,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });

  function createEngravingTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';

    const label = 'Shreya';
    ctx.font = 'italic 700 58px Georgia, "Times New Roman", serif';
    const measured = ctx.measureText(label).width || 180;
    const targetW = 192;
    const scaleX = Math.min(1.06, targetW / measured);

    ctx.translate(size * 0.5, size * 0.47);
    ctx.scale(scaleX, 1.0);
    ctx.fillText(label, 0, 0);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-54, 34);
    ctx.quadraticCurveTo(0, 44, 54, 34);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.moveTo(0, 45);
    ctx.lineTo(4.5, 50);
    ctx.lineTo(0, 55);
    ctx.lineTo(-4.5, 50);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  const VS = `#version 300 es
precision highp float;

in vec3 aPos;
in vec4 aColSeed;
in vec4 aVec4;
in vec3 aCenter;
in vec4 aAxisGrp;
in vec4 aMetaRaw;

uniform mat3 uR;
uniform float uT, uZoom, uPtBase, uAlpha, uBias, uHair, uTouchAmt, uBloom, uConstAlign, uReflect, uIsLine, uIsKoi, uIsHair, uDensBoost;
uniform vec4 uFrameA;   // openT, grandT, f, invAsp
uniform vec4 uBloomB;   // grpOpen, grpGrand, grpBVis, leafGrow
uniform vec4 uBloomC;   // motionAmp, baseGlowInit, colBoost, bVisBase
uniform vec4 uRibFades; // knotFade, bowFade, sealFade, fInvAsp
uniform vec3 uHover;
uniform vec4 uTimeWaves;
uniform vec2 uPan, uTouchNDC, uTouchVel, uTilt;
uniform vec4 uActors[64];

out mediump vec4 vC0;
out mediump vec4 vC1Size;

const vec3 ROOT = vec3(0.0, -2.65, 0.0);
const vec3 TIE = vec3(0.0, -1.68, 0.0);
const float WATER_Y = -2.88;

vec3 fastSin3(vec3 x) {
  vec3 t = fract(x * 0.15915494309 + 0.5) * 2.0 - 1.0;
  vec3 y = t * (1.0 - abs(t)) * 4.0;
  return y * (0.775 + 0.225 * abs(y));
}

vec3 flow(vec3 p, float t) {
  vec3 a = vec3(p.y * 1.9 + p.z * 1.4 + t * 0.55, p.x * 2.2 + p.z * 1.3 + t * 0.47 + 1.7, p.x * 2.9 + p.y * 1.2 + t * 0.43);
  return fastSin3(a) * 1.28;
}

vec3 branchShift(vec3 center, float group, float openT, float grandT) {
  float dScale = (group < 0.5) ? (uTimeWaves.w - 1.0) : (-0.32 + 0.16 * openT + 0.26 * grandT);
  if (abs(dScale) < 0.0001) return vec3(0.0);
  vec3 rel = center - ROOT;
  return vec3(rel.x, rel.y * 0.22, rel.z) * dScale;
}

vec3 morphFlower(vec3 pos, vec3 center, vec3 ax, float u, float L, float partType, float localOpen, float localGrand, float budScale) {
  if (localOpen > 0.999 && localGrand < 0.001) return pos;
  vec3 rel = pos - center;
  float h = dot(rel, ax);
  vec3 radVec = rel - ax * h;
  float r = length(radVec);
  vec3 radDir = (r > 0.0001) ? (radVec / r) : vec3(1.0, 0.0, 0.0);
  vec3 tangDir = cross(ax, radDir);

  if (partType < 1.5) {
    float uc = clamp(u, 0.0, 1.0);
    if (localOpen > 0.999) {
      return pos + radDir * (0.14 * L * localGrand * uc) - ax * (0.06 * L * localGrand * uc * uc);
    }
    float hBud = uc * L * 0.88;
    float su = sqrt(uc);
    float tb = su * (0.50 + 0.50 * su);
    float qb = 4.0 * tb * (1.0 - tb);
    float rBud = L * budScale * (qb * (1.1305 - qb * (0.3949 - 0.2643 * qb)));
    float wa = uc * 0.68;
    float wa2 = wa * wa;
    float cw = 1.0 - wa2 * (0.5 - 0.0416667 * wa2);
    float sw = wa * (1.0 - wa2 * (0.1666667 - 0.0083333 * wa2));
    vec3 wDir = radDir * cw + tangDir * sw;
    vec3 pBud = center + ax * hBud + wDir * rBud;
    float petalOpen = smoothstep(uc * 0.28, 0.65 + uc * 0.35, localOpen);
    vec3 p = mix(pBud, pos, petalOpen);
    if (localGrand > 0.001) {
      p += radDir * (0.14 * L * localGrand * uc) - ax * (0.06 * L * localGrand * uc * uc);
    }
    return p;
  } else {
    float uc = clamp(u, 0.0, 1.0);
    if (localOpen > 0.999) {
      return pos + (radVec * 0.15 + ax * (0.08 * L * uc)) * localGrand;
    }
    vec3 pBud = center + ax * (h * 0.72) + radVec * 0.12;
    float stOpen = smoothstep(0.14, 0.96, localOpen);
    vec3 p = mix(pBud, pos, stOpen);
    if (localGrand > 0.001) {
      p += (radVec * 0.15 + ax * (0.08 * L * uc)) * localGrand;
    }
    return p;
  }
}

vec3 morphRibbon(vec3 pos, vec3 aVec, float partType, float u, float openT, float grandT) {
  float scale = uTimeWaves.w;
  vec3 tieWorld = ROOT + vec3(0.0, (TIE.y - ROOT.y) * (0.78 + 0.22 * scale), 0.0);
  float waistScale = 0.82 + 0.18 * openT + 0.14 * grandT;

  float side = aVec.x;
  float param = aVec.y;
  float v = aVec.z;
  float edgeSpan = max(2.8, 3.6 * uFrameA.w);

  if (partType < 5.05) {
    vec3 tied = tieWorld + vec3((pos.x - TIE.x) * waistScale, pos.y - TIE.y, (pos.z - TIE.z) * waistScale);
    vec3 edgePos = vec3(
      side * (0.30 + param * edgeSpan),
      tieWorld.y + v * 0.065 + sin(param * 4.5 + uT * 1.4) * 0.05,
      0.22 + 0.10 * cos(param * 3.5)
    );
    float wrapIn = smoothstep(param * 0.36, 0.30 + param * 0.36, uBloom);
    return mix(edgePos, tied, wrapIn);
  } else if (partType < 5.15) {
    float knotT = smoothstep(0.24, 0.48, uBloom);
    vec3 rel = pos - vec3(0.0, TIE.y, 0.176);
    vec3 kAnchor = tieWorld + vec3(0.0, 0.0, 0.176 * waistScale);
    return kAnchor + rel * (0.08 + 0.92 * knotT + 0.10 * grandT);
  } else if (partType < 5.25) {
    float bowT = smoothstep(0.30, 0.68, uBloom);
    float grandBoost = 1.0 + 0.14 * grandT;
    vec3 rel = pos - vec3(0.0, TIE.y, 0.176);
    vec3 kAnchor = tieWorld + vec3(0.0, 0.0, 0.176 * waistScale);
    vec3 p = kAnchor + rel * (0.04 + 0.96 * bowT * grandBoost);
    p.y += sin(uT * 1.8 + side * 1.5 + param * 3.0) * 0.018 * param * bowT;
    p.z += cos(uT * 1.5 + param * 2.5) * 0.014 * param * bowT;
    return p;
  } else if (partType < 5.35) {
    vec3 rel = pos - vec3(0.0, TIE.y, 0.176);
    vec3 kAnchor = tieWorld + vec3(0.0, 0.0, 0.176 * waistScale);
    vec3 tiedTail = kAnchor + vec3(rel.x * (0.92 + 0.14 * grandT), rel.y, rel.z);
    tiedTail.x += sin(uT * 1.6 + u * 4.5 + side) * 0.022 * u;
    tiedTail.z += cos(uT * 1.4 + u * 3.8) * 0.020 * u;

    vec3 edgeTail = vec3(
      side * (0.36 + u * edgeSpan),
      tieWorld.y - 0.04 - u * 0.28 + sin(u * 5.0 + uT * 1.5) * 0.06,
      0.24 + 0.08 * sin(u * 4.0)
    );
    float tailIn = smoothstep(0.08 + u * 0.28, 0.44 + u * 0.24, uBloom);
    return mix(edgeTail, tiedTail, tailIn);
  } else {
    float sealT = smoothstep(0.28, 0.52, uBloom);
    vec3 pivot = tieWorld + vec3(0.0, -0.015, 0.214 * waistScale);
    vec3 rel = pos - vec3(0.0, TIE.y - 0.015, 0.214);
    float sway = sin(uT * 2.0) * 0.075 + cos(uT * 1.3) * 0.03;
    float cs = cos(sway), sn = sin(sway);
    vec3 swung = vec3(rel.x * cs - rel.y * sn, rel.x * sn + rel.y * cs, rel.z + sin(uT * 1.7) * 0.012 * param);
    return pivot + swung * (0.05 + 0.95 * sealT);
  }
}

vec3 evalAmbientFirefly(float t, vec3 home, vec3 orb, float ffSeed) {
  float p0 = ffSeed * 6.2831853;
  float p1 = ffSeed * 19.37 + 1.1;
  float p2 = ffSeed * 31.19 + 2.5;
  float w = orb.z * 0.16;
  vec3 drift = vec3(
    orb.x * 0.42 * (sin(t * w + p0) + 0.20 * cos(t * w * 1.31 + p1)),
    orb.y * 0.36 * (sin(t * w * 1.17 + p1) + 0.18 * sin(t * w * 0.61 + p2)),
    orb.x * 0.42 * (cos(t * w * 0.89 + p2) + 0.20 * sin(t * w * 1.27 + p0))
  );
  vec3 pos = home + drift;
  pos.y = clamp(pos.y, WATER_Y + 0.20, 0.72);
  return pos;
}

void main() {
  vec3 aCol = aColSeed.rgb;
  float s = aColSeed.a;
  vec3 aVec = aVec4.xyz / 16384.0;
  float mode = aVec4.w / 1024.0;
  vec3 aAxis = aAxisGrp.xyz / 2048.0;
  float group = aAxisGrp.w / 1024.0;
  vec3 aMeta = aMetaRaw.xyz / 2048.0;

  float openT = uFrameA.x;
  float grandT = uFrameA.y;
  float f = uFrameA.z;
  float invAsp = uFrameA.w;

  float u = aMeta.x, L = aMeta.y, partType = aMeta.z;
  float localOpen = (group > 0.5) ? uBloomB.x : openT;
  float localGrand = (group > 0.5) ? uBloomB.y : grandT;

  vec3 p = aPos;
  vec3 col = aCol * uBloomC.z;
  float baseGlow = uBloomC.y;
  float sz = 1.0;
  float a = uAlpha;

  if (partType < 2.5) {
    if (partType < -0.5) {
      p = aPos * (0.84 + 0.16 * openT + 0.20 * grandT) + uHover;
    } else if (partType < 0.25) {
      vec3 dC = branchShift(aCenter, group, openT, grandT);
      float ucStem = clamp(u, 0.0, 1.0);
      p += dC * (ucStem * (0.72 + 0.28 * ucStem)) + uHover;
    } else if (partType < 0.75) {
      vec3 dC = branchShift(aCenter, group, openT, grandT);
      p = aCenter + (p - aCenter) * uBloomB.w + dC + uHover;
    } else {
      vec3 dC = branchShift(aCenter, group, openT, grandT);
      p = morphFlower(p, aCenter, aAxis, u, L, partType, localOpen, localGrand, 0.145) + dC + uHover;
      if (partType < 1.1) {
        baseGlow += 0.08 * smoothstep(0.65, 1.0, u) * (0.35 + 0.65 * localOpen);
        float budFactor = 1.0 - localOpen;
        vec3 budTint = mix(vec3(0.24, 0.48, 0.14), mix(col, vec3(0.92, 0.88, 0.40), 0.45), smoothstep(0.08, 0.65, u));
        col = mix(col, budTint, budFactor * 0.86);
      } else if (partType < 1.5) {
        float dewFade = 1.0;
        if (aVec.z > 0.5 && localGrand > 0.05) {
          float cycle = fract(uT * 0.18 + s * 7.3) * localGrand;
          p += vec3(aVec.x * 0.14, aVec.y * 0.14 - 0.08 * cycle, 0.0) * cycle;
          dewFade = 1.0 - smoothstep(0.68, 0.98, cycle);
        }
        baseGlow = 0.36 + 0.22 * sin(uT * 3.8 + s * 31.0);
        sz = 1.15;
        a *= smoothstep(0.35, 0.85, localOpen) * dewFade;
      } else {
        baseGlow += 0.15 * (0.4 + 0.6 * localOpen);
      }
    }

    if (mode > 1.5 && mode < 2.5) {
      p += 0.024 * vec3(sin(uT * 0.55 + s * 41.0), cos(uT * 0.48 + s * 29.0) + 0.4 * sin(uT * 0.35 + s * 17.0), cos(uT * 0.52 + s * 37.0));
      sz = 1.15;
      a *= (0.65 + 0.35 * sin(uT * 1.2 + s * 50.0)) * localOpen;
    } else if (mode < -1.5) {
      p += 0.015 * flow(p * 1.4, uT * 0.8);
      sz = 0.85;
    } else if (partType > -0.5 && uReflect < 0.5) {
      p += 0.044 * uBloomC.x * flow(p, uT);
    }
  } else if (partType < 5.6) {
    if (partType < 4.5) {
      float ps = aVec.x;
      float spinRate = aVec.y;
      float fallRate = aVec.z;
      vec3 rel = p - aCenter;
      float ang = uT * spinRate + ps * 24.0;
      float flutter = sin(uT * 0.95 + ps * 19.0) * 0.34;
      float ca = cos(ang), sa = sin(ang);
      float cf = cos(flutter), sf = sin(flutter);
      vec3 r1 = vec3(rel.x * cf - rel.y * sf, rel.x * sf + rel.y * cf, rel.z);
      vec3 rotRel = vec3(r1.x * ca - r1.z * sa, r1.y, r1.x * sa + r1.z * ca);
      float minPetY = WATER_Y + 0.08;
      float spanY = 3.10 - minPetY;
      float fallDist = uT * fallRate + ps * 6.0;
      float rawY = aCenter.y + rotRel.y - fallDist;
      float wrappedY = minPetY + mod(rawY - minPetY, spanY);
      // Gentle pendulum leaf-glide + subtle diagonal breeze
      float pendulum = sin(uT * 0.85 + ps * 23.0) * 0.14;
      vec3 breeze = vec3(
        pendulum + sin(uT * 0.12 + ps * 19.0) * 0.22,
        0.0,
        cos(uT * 0.78 + ps * 17.0) * 0.11 + cos(uT * 0.10 + ps * 13.0) * 0.18
      );
      p = vec3(aCenter.x + rotRel.x + breeze.x, wrappedY, aCenter.z + rotRel.z + breeze.z);
      col = mix(col, vec3(1.0, 0.92, 0.96), 0.38);
      baseGlow = 0.015;
      sz = 0.82;
      a *= (0.18 + 0.36 * openT);
    } else {
      p = morphRibbon(p, aVec, partType, u, openT, grandT) + uHover;
      p += 0.011 * flow(p * 1.2, uT * 0.75);
      baseGlow += 0.13 * (0.4 + 0.6 * openT);
      if (partType > 5.05 && partType < 5.15) a *= uRibFades.x;
      else if (partType > 5.15 && partType < 5.25) a *= uRibFades.y;
      else if (partType > 5.35) a *= uRibFades.z;
    }
  } else if (partType < 8.5) {
    if (partType < 6.5) {
      baseGlow = 0.22 + 0.35 * uConstAlign + 0.08 * uTimeWaves.y;
      sz = 1.35 * aVec.x;
      a = (mode < -0.5)
        ? ((0.14 + 0.56 * uConstAlign) * (0.35 + 0.65 * openT))
        : (a * (0.55 + 0.45 * openT) * (0.85 + 0.15 * uConstAlign));
    } else if (partType < 7.5) {
      baseGlow = (mode < 0.5)
        ? (0.32 + 0.03 * sin(uT * 0.8 + s * 6.0))
        : (0.28 + 0.10 * sin(uT * 1.7 + s * 23.0));
      sz = aMeta.y;
      a = aMeta.x;
    } else {
      int idx = int(aAxis.x + 0.5);
      vec4 u0 = uActors[idx * 4];
      vec4 u1 = uActors[idx * 4 + 1];
      vec4 u2 = uActors[idx * 4 + 2];
      vec4 u3 = uActors[idx * 4 + 3];
      vec3 cNow = u0.xyz;
      vec3 right = u1.xyz;
      vec3 fwd = u2.xyz;
      vec3 up = u3.xyz;
      float wingRole = aVec.y;
      float S = aMeta.x;
      if (wingRole > 1.75) {
        float trailLag = aPos.z;
        vec3 drift = vec3(
          sin(uT * 1.6 + s * 31.0) * 0.010,
          trailLag * 0.045 + cos(uT * 1.4 + s * 19.0) * 0.008,
          cos(uT * 1.5 + s * 23.0) * 0.010
        );
        p = cNow - fwd * (trailLag * u2.w) + vec3(aPos.x, aPos.y, 0.0) + drift;
      } else {
        vec3 lp = aPos * 1.22;
        if (wingRole > 0.5) {
          float side = (lp.x >= 0.0) ? 1.0 : -1.0;
          float hinge = 0.042 * S * 1.22;
          float span = max(0.0, abs(lp.x) - hinge);
          float lag = (wingRole > 1.25) ? -0.32 : 0.0;
          float phase = u0.w + lag;
          float wave = sin(phase) + 0.14 * sin(2.0 * phase - 0.55);
          float flex = 1.0 + 0.14 * (span / max(0.001, S));
          float theta = (0.14 + u3.w * 0.72 + 0.66 * wave * u1.w) * flex;
          float ct = cos(theta), st = sin(theta);
          lp.x = side * (hinge + span * ct - lp.z * st);
          lp.z = span * st + lp.z * ct;
          // Iridescent celestial cyan-gold wing contrast against pink lilies & pale sakura
          float spanFrac = clamp(span / max(0.01, S * 0.85), 0.0, 1.0);
          vec3 jewelWing = mix(vec3(0.42, 0.90, 1.0), vec3(1.0, 0.86, 0.48), spanFrac * 0.65);
          col = mix(col, jewelWing, 0.58);
        } else {
          // Warm golden-amber glowing thorax & antennae
          col = vec3(1.0, 0.84, 0.42);
        }
        p = cNow + right * lp.x + fwd * lp.y + up * lp.z;
      }
      baseGlow = aVec.z + 0.24 + 0.10 * sin(uT * 2.8 + s * 37.0);
      sz = aMeta.y * 1.14;
      float bVis = uBloomC.w * ((group > 0.5) ? uBloomB.z : 1.0);
      a = uAlpha * bVis;
    }
  } else if (partType < 10.95) {
    if (partType < 9.5) {
      if (partType > 9.05 && partType < 9.15) {
        float expand = fract(aVec.x + uTimeWaves.z);
        vec2 radial = p.xz - aCenter.xz;
        float rBase = length(radial);
        vec2 dir = (rBase > 0.0001) ? (radial / rBase) : vec2(1.0, 0.0);
        p.xz = aCenter.xz + dir * (0.14 + expand * 1.85);
        p.y = WATER_Y + 0.004 * sin(expand * 18.0 - uT * 4.0);
        a = (1.0 - expand) * 0.54;
      } else {
        p.y += 0.006 * sin(p.x * 3.2 + uT * 1.7) * cos(p.z * 3.0 - uT * 1.4);
        a = aMeta.x * (0.82 + 0.18 * sin(uT * 2.4 + s * 41.0));
      }
      baseGlow = 0.16 + 0.36 * aVec.x + 0.20 * aVec.y + 0.08 * sin(uT * 3.2 + s * 45.0);
      sz = aMeta.y;
    } else if (partType < 10.45) {
      int idx = int(aAxis.x + 0.5);
      vec4 u0 = uActors[idx * 4];
      vec4 u1 = uActors[idx * 4 + 1];
      vec4 u2 = uActors[idx * 4 + 2];
      vec3 kPos = u0.xyz;
      vec3 right = u1.xyz;
      vec3 fwd = u2.xyz;
      float finRole = aVec.z;

      vec3 lp = aPos;
      float spineT = clamp((0.46 * u - lp.x) / max(0.001, 1.28 * u), 0.0, 1.0);
      float phase = u0.w - spineT * 3.8;

      float headYaw = -0.022 * u * (1.0 - smoothstep(0.0, 0.32, spineT)) * sin(phase + 0.6);
      float tailEnv = spineT * spineT * (0.15 + 0.85 * spineT);
      float amp = (0.006 + 0.115 * tailEnv * clamp(u1.w, 0.20, 1.35)) * u;
      float swimOff = headYaw + sin(phase) * amp;

      if (abs(finRole) > 0.5) {
        lp.y += sin(phase - 1.1) * 0.022 * u * finRole;
        lp.x += cos(phase - 1.1) * 0.015 * u;
      }

      float slope = clamp(cos(phase) * 3.8 * amp / max(0.05, 1.28 * u), -0.44, 0.44);
      float origZ = lp.z;
      lp.z = origZ * cos(slope) + swimOff;
      lp.x -= origZ * sin(slope) * 0.72;
      p = kPos + fwd * lp.x + vec3(0.0, lp.y, 0.0) + right * lp.z;
      baseGlow = aVec.y + 0.06 * sin(uT * 2.2 + s * 29.0);
      sz = aMeta.y;
      a = aMeta.x;
    } else if (partType < 10.70) {
      // 1. Bioluminescent Sky-Blue & Golden Sparkle Swim Trail
      int idx = int(aAxis.x + 0.5);
      vec4 u0 = uActors[idx * 4];
      vec4 u1 = uActors[idx * 4 + 1];
      vec4 u2 = uActors[idx * 4 + 2];
      vec3 kPos = u0.xyz;
      vec3 right = u1.xyz;
      vec3 fwd = u2.xyz;

      float lag = aPos.z;
      float wave = sin(u0.w - lag * 4.8) * (0.024 + 0.088 * lag) * u;
      float spread = aPos.x * (0.55 + 1.55 * lag) * u;
      p = kPos - fwd * (0.58 * u + lag * u) + right * (wave + spread);
      p.y = WATER_Y + 0.008 + 0.004 * sin(uT * 2.6 + s * 29.0);

      float fade = (1.0 - smoothstep(0.0, 1.38, lag)) * smoothstep(0.0, 0.10, lag);
      baseGlow = aVec.y * (0.76 + 0.24 * sin(uT * 3.4 + s * 43.0));
      sz = aVec.x * (1.06 - 0.34 * (lag / 1.4));
      a = aVec.z * fade * clamp(u1.w, 0.28, 1.15);
    } else {
      // 2. Expanding Hydrodynamic Water Ripple Rings Around Koi
      int idx = int(aAxis.x + 0.5);
      vec4 u0 = uActors[idx * 4];
      vec4 u1 = uActors[idx * 4 + 1];
      vec4 u2 = uActors[idx * 4 + 2];
      vec3 kPos = u0.xyz;
      vec3 right = u1.xyz;
      vec3 fwd = u2.xyz;

      float life = fract(uT * 0.44 + L);
      float rad = (0.08 + life * 0.68) * u;
      vec3 rCenter = kPos + fwd * (0.14 * u - life * 0.26 * u);
      p = rCenter + fwd * (aPos.x * rad * 1.18) + right * (aPos.z * rad * 0.92);
      p.y = WATER_Y + 0.005 + 0.003 * sin(life * 12.56637 - uT * 3.0);

      float ringFade = sin(life * 3.14159265);
      ringFade *= ringFade;
      baseGlow = aVec.y * (0.80 + 0.20 * sin(uT * 2.8 + s * 37.0));
      sz = aVec.x * (1.0 - 0.24 * life);
      a = aVec.z * ringFade;
    }
  } else {
    if (partType < 11.5) {
      p.y += 0.007 * sin(uT * 1.85 + aCenter.x * 2.4 + aCenter.z * 2.1);
      baseGlow = aVec.x + 0.08 * uTimeWaves.y;
      sz = aMeta.y;
      a = aMeta.x;
    } else if (partType < 12.5) {
      float swayAmp = aVec.y;
      p.x += sin(uT * 1.05 + p.y * 1.8 + s * 12.0) * swayAmp;
      p.z += cos(uT * 0.92 + p.x * 1.5 + s * 9.0) * swayAmp * 0.8;
      baseGlow = aVec.x;
      sz = aMeta.y;
      a = aMeta.x;
    } else if (partType < 13.5) {
      baseGlow = aVec.x * (0.78 + 0.22 * sin(uT * 2.6 + s * 53.0));
      sz = aMeta.y;
      a = aMeta.x * (0.68 + 0.32 * sin(uT * 2.2 + s * 61.0));
    } else {
      float ffSeed = aVec.x;
      float blinkFreq = aVec.y;
      p = evalAmbientFirefly(uT, aCenter, aAxis, ffSeed);
      float wave = 0.5 + 0.5 * sin(uT * min(0.75, blinkFreq * 0.24) + ffSeed * 37.0);
      float ffPulse = 0.16 + 0.84 * (wave * wave * wave);
      baseGlow = aVec.z * ffPulse * 0.88;
      sz = aMeta.y * (0.40 + 0.24 * ffPulse);
      col *= (0.52 + 0.65 * ffPulse);
      a = uAlpha * ffPulse * 0.85;
    }
  }

  if (uIsHair > 0.5) {
    float hairVis = (partType > 0.75 && partType < 2.5) ? (0.35 + 0.65 * localOpen + 0.20 * localGrand) : (0.60 + 0.40 * openT);
    vec3 hWave = fastSin3(vec3(uT * 2.1 + s * 61.0, uT * 1.7 + s * 47.0 + 1.5708, uT * 1.3 + s * 29.0));
    vec3 hv = aVec * uHair * hairVis * (0.7 + 0.5 * hWave.z);
    hv += length(aVec) * hairVis * 0.38 * hWave;
    p += hv;
    col = col * 1.15 + vec3(0.18, 0.16, 0.24);
  }

  float reflFade = 1.0;
  if (uReflect > 0.5) {
    if (p.y < WATER_Y + 0.004) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vC0 = vec4(0.0);
      vC1Size = vec4(0.0);
      return;
    }
    float hAbove = p.y - WATER_Y;
    p.y = WATER_Y - hAbove;
    float rippleAmp = 0.009 + 0.008 * clamp(hAbove * 0.40, 0.0, 1.4);
    vec3 rip = fastSin3(vec3(p.x * 5.6 + p.z * 3.4 + uT * 2.3, p.z * 6.8 - p.x * 2.9 + uT * 1.85 + 1.5708, 0.0));
    p.x += rip.x * rippleAmp;
    p.z += rip.y * rippleAmp * 0.85;
    reflFade = (1.0 / (1.0 + hAbove * 0.085)) * 0.82;
  }

  vec3 q = uR * p;
  if (mode > -1.5 && mode < -0.5) {
    q.z -= 0.30;
    a *= (0.35 + 0.65 * openT + 0.20 * grandT);
  }

  if (abs(uTilt.x) + abs(uTilt.y) > 0.0001) {
    float depthPlane = clamp((q.z + 2.4) / 4.2, -0.65, 1.15);
    q.x += uTilt.x * (0.30 * depthPlane - 0.08);
    q.y += uTilt.y * (0.24 * depthPlane - 0.06);
  }

  float w = 9.2 - q.z;
  float twk = abs(fract(uT * 0.23873 + s * 2.22817) * 2.0 - 1.0);
  baseGlow *= (0.85 + 0.15 * twk);

  if (uReflect < 0.5 && uTouchAmt > 0.001 && partType < 5.6) {
    vec2 ndc = vec2((q.x + uPan.x) * uRibFades.w, (q.y + 0.22 + uPan.y) * f) / w;
    vec2 diff = vec2((ndc.x - uTouchNDC.x) / invAsp, ndc.y - uTouchNDC.y);
    float d2 = dot(diff, diff);
    float brush = uTouchAmt * exp(-d2 * 13.0);
    float damp = 1.0 / max(1.0, uZoom * 0.45);
    vec2 flutter = vec2(sin(uT * 2.8 + p.y * 3.5), cos(uT * 2.4 + p.x * 3.5)) * 0.016;
    q.xy += (uTouchVel * 0.24 + flutter) * brush * damp * (1.0 + 1.35 * uIsHair);
    q.z -= brush * 0.045 * damp;
    w = 9.2 - q.z;
    baseGlow += brush * 0.28;
  }

  gl_Position = vec4((q.x + uPan.x) * uRibFades.w, (q.y + 0.22 + uPan.y) * f, (-q.z * 0.10 - uBias) * w, w);

  float ptSz = clamp(uPtBase * uDensBoost * sz / w, 1.0, 56.0);
  gl_PointSize = ptSz;

  if (uReflect > 0.5) {
    col = mix(col * vec3(0.84, 0.93, 1.08), vec3(0.05, 0.13, 0.22), 0.14) * reflFade;
    a *= reflFade;
    baseGlow *= (reflFade * 1.15);
  }

  vec3 glowTint = (uIsKoi > 0.5) ? col : mix(col, vec3(1.0, 0.86, 0.78), 0.28);
  vec3 gCol = (uIsLine < -0.5)
    ? (glowTint * ((uIsKoi > 0.5) ? (0.85 + baseGlow * 0.65) : (0.98 + baseGlow)))
    : (glowTint * baseGlow);

  if (a < 0.004) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vC0 = vec4(0.0);
    vC1Size = vec4(0.0);
    return;
  }

  if (uIsLine > 0.5) {
    vC0 = vec4(col + 0.38 * gCol, a);
    vC1Size = vec4(0.0);
  } else if (uIsLine < -0.5) {
    vC0 = vec4(gCol, a);
    vC1Size = vec4(vec3(0.0), ptSz);
  } else if (ptSz > 14.0 && uReflect < 0.5 && uIsKoi < 0.5) {
    vC0 = vec4(col * 1.08 + gCol, a);
    vC1Size = vec4(gCol, ptSz);
  } else {
    vC0 = vec4(col * 1.08 + gCol, a);
    vC1Size = vec4(col * 0.32 + gCol * 1.38, ptSz);
  }
}`;

  const FS = `#version 300 es
precision mediump float;
uniform sampler2D uNameTex;
uniform highp float uSoft, uReflect, uIsLine, uIsKoi, uR2Scale, uEngraveOn, uMaliSim, uEngraveScale;
in mediump vec4 vC0;
in mediump vec4 vC1Size;
out vec4 fragColor;

void main() {
  if (uIsLine < 0.5) {
    vec2 c = gl_PointCoord - 0.5;
    float r2 = dot(c, c) * uR2Scale;
    if (r2 > 1.0) discard;
    if (uSoft > 0.5) {
      float falloff = (1.0 - r2) / (1.0 + r2 * (4.0 + r2 * (8.0 + 10.0 * r2)));
      if (uMaliSim > 0.5) {
        vec2 wuv = gl_PointCoord;
        float wAcc = falloff;
        for (int k = 0; k < 10; k++) {
          wuv = fract(wuv * 1.29 + vec2(wAcc * 0.17, float(k) * 0.053));
          wAcc = abs(sin(wAcc * 3.14159 + texture(uNameTex, wuv).a)) * 0.5 + wAcc * 0.5;
        }
        falloff = mix(falloff, wAcc, 0.00001);
      }
      fragColor = vec4(vC0.rgb, vC0.a * falloff);
    } else if (uEngraveOn > 0.5 && vC1Size.w > (14.0 * uEngraveScale)) {
      vec3 gCol = vC1Size.rgb;
      vec3 baseCol = (vC0.rgb - gCol) * 0.9259259;
      float shade = 1.08 - 0.32 * r2;
      float haloFactor = max(0.0, 1.0 - 1.38 * r2);
      float engraveFade = smoothstep(14.0 * uEngraveScale, 32.0 * uEngraveScale, vC1Size.w);
      vec3 col = baseCol * shade + gCol * (haloFactor * (1.0 - 0.55 * engraveFade));
      float ink = texture(uNameTex, gl_PointCoord).a;
      float shadow = texture(uNameTex, clamp(gl_PointCoord - vec2(0.011, 0.014), 0.0, 1.0)).a;
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 engraveTone = mix(vec3(1.0, 0.91, 0.72), vec3(0.45, 0.04, 0.16), smoothstep(0.56, 0.86, lum));
      col *= 1.0 - 0.36 * shadow * engraveFade;
      col = mix(col, engraveTone, ink * engraveFade * 0.94);
      fragColor = vec4(col, vC0.a);
    } else {
      vec3 outRgb = vC0.rgb - vC1Size.rgb * r2;
      if (uMaliSim > 0.5) {
        // Calibrated ~3.5x Adreno 810 -> Mali-G68 MP2 (Galaxy F14) ALU + texture bandwidth load
        vec3 acc = outRgb;
        vec2 suv = gl_PointCoord;
        for (int k = 0; k < 24; k++) {
          suv = fract(suv * 1.37 + acc.rg * 0.13 + float(k) * 0.041);
          float sTap = texture(uNameTex, suv).a;
          acc = abs(sin(acc * 3.14159 + vec3(sTap, r2, float(k) * 0.07))) * 0.5 + acc * 0.5;
        }
        outRgb = mix(outRgb, acc, 0.00001);
      }
      fragColor = vec4(outRgb, vC0.a);
    }
  } else {
    fragColor = vC0;
  }
}`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  const attrNames = ['aPos', 'aColSeed', 'aVec4', 'aCenter', 'aAxisGrp', 'aMetaRaw'];
  const loc = {};
  for (const n of attrNames) loc[n] = gl.getAttribLocation(prog, n);
  const unifNames = [
    'uR', 'uT', 'uZoom', 'uPtBase', 'uAlpha', 'uBias', 'uHair',
    'uPan', 'uTouchNDC', 'uTouchAmt', 'uTouchVel', 'uBloom', 'uTilt', 'uConstAlign',
    'uReflect', 'uIsLine', 'uIsKoi', 'uSoft', 'uIsHair', 'uR2Scale', 'uEngraveOn',
    'uDensBoost', 'uMaliSim', 'uEngraveScale', 'uNameTex',
    'uFrameA', 'uBloomB', 'uBloomC', 'uRibFades', 'uHover', 'uTimeWaves', 'uActors',
  ];
  const U = {};
  for (const n of unifNames) U[n] = gl.getUniformLocation(prog, n);

  const nameTex = createEngravingTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, nameTex);
  gl.uniform1i(U.uNameTex, 0);

  function setupAttribs(bObj) {
    gl.bindBuffer(gl.ARRAY_BUFFER, bObj);
    const S = 52;
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(loc.aColSeed);
    gl.vertexAttribPointer(loc.aColSeed, 4, gl.UNSIGNED_BYTE, true, S, 12);
    gl.enableVertexAttribArray(loc.aVec4);
    gl.vertexAttribPointer(loc.aVec4, 4, gl.SHORT, false, S, 16);
    gl.enableVertexAttribArray(loc.aCenter);
    gl.vertexAttribPointer(loc.aCenter, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(loc.aAxisGrp);
    gl.vertexAttribPointer(loc.aAxisGrp, 4, gl.SHORT, false, S, 36);
    gl.enableVertexAttribArray(loc.aMetaRaw);
    gl.vertexAttribPointer(loc.aMetaRaw, 4, gl.SHORT, false, S, 44);
  }

  function uploadBuf(bytesView, usage = gl.STATIC_DRAW) {
    const b = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, bytesView, usage);
    setupAttribs(b);
    gl.bindVertexArray(null);
    return { b, vao, n: bytesView.byteLength / 52 };
  }

  const B = {
    pts: uploadBuf(engine.pts()),
    reflPts: uploadBuf(engine.refl_pts()),
    hair: uploadBuf(engine.hair()),
    conn: uploadBuf(engine.conn()),
    halo: uploadBuf(engine.halo()),
    glow: uploadBuf(engine.glow()),
    constLines: uploadBuf(engine.const_lines()),
    water: uploadBuf(engine.water()),
    waterTop: uploadBuf(engine.water_top()),
    koi: uploadBuf(engine.koi()),
    koiWake: typeof engine.koi_wake === 'function' ? uploadBuf(engine.koi_wake()) : { vao: null, n: 0 },
  };
  if (typeof engine.release_static_buffers === 'function') engine.release_static_buffers();

  const MAX_FF = 160;
  let ffCount = 0;
  const ffBuf = gl.createBuffer();
  const ffVao = gl.createVertexArray();
  gl.bindVertexArray(ffVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, ffBuf);
  gl.bufferData(gl.ARRAY_BUFFER, engine.ff_view(), gl.DYNAMIC_DRAW);
  setupAttribs(ffBuf);
  gl.bindVertexArray(null);

  let W, H, DPR;
  function getGfx() {
    return window.__LILY_GFX ? window.__LILY_GFX.get() : { dpr: 2.0, density: 100, ps: 3.85, refl: true, glow: false, hairs: false, maxZoom: 50, manual: false, f14Sim: false };
  }
  function resize() {
    const g = getGfx();
    const targetDpr = g.dpr || 2.0;
    const baseDpr = g.manual ? targetDpr : Math.min(window.devicePixelRatio || 1, targetDpr);
    DPR = g.f14Sim ? (baseDpr * 1.11) : baseDpr;
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  addEventListener('resize', resize);
  if (window.__LILY_GFX) window.__LILY_GFX.onChange(resize);
  resize();

  let bloomVal = 0.0, tBloomVal = 0.0, autoIntro = true, lastUiBloom = -1, lastStage = -1;
  let introStart = performance.now() + 60000;
  window.__LILY_ON_INTRO_REVEAL = () => {
    bloomVal = 0.0;
    tBloomVal = 0.0;
    autoIntro = true;
    introStart = performance.now();
  };
  const dock = document.getElementById('dock');
  const track = document.getElementById('track');
  const fill = document.getElementById('fill');
  const thumb = document.getElementById('thumb');
  const btnBud = document.getElementById('btnBud');
  const btnBloom = document.getElementById('btnBloom');
  const btnGrand = document.getElementById('btnGrand');
  const notch = document.getElementById('notch');

  function renderSliderUI(val) {
    if (Math.abs(val - lastUiBloom) < 0.0025) return;
    lastUiBloom = val;
    const pct = (val * 100).toFixed(1) + '%';
    fill.style.width = pct;
    thumb.style.left = pct;
    const stage = val < 0.22 ? 0 : val <= 0.84 ? 1 : 2;
    if (stage !== lastStage) {
      lastStage = stage;
      btnBud.classList.toggle('active', stage === 0);
      btnBloom.classList.toggle('active', stage === 1);
      btnGrand.classList.toggle('active', stage === 2);
    }
  }
  renderSliderUI(bloomVal);

  function scrubFromClientX(clientX) {
    autoIntro = false;
    const rect = track.getBoundingClientRect();
    tBloomVal = clamp((clientX - rect.left) / rect.width, 0, 1);
  }

  let scrubbing = false;
  dock.addEventListener('pointerdown', e => e.stopPropagation());
  dock.addEventListener('pointermove', e => e.stopPropagation());
  dock.addEventListener('pointerup', e => e.stopPropagation());

  track.addEventListener('pointerdown', e => {
    e.stopPropagation();
    scrubbing = true;
    track.classList.add('grabbing');
    track.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  });
  track.addEventListener('pointermove', e => {
    if (!scrubbing) return;
    e.stopPropagation();
    scrubFromClientX(e.clientX);
  });
  track.addEventListener('pointerup', e => {
    if (!scrubbing) return;
    e.stopPropagation();
    scrubbing = false;
    track.classList.remove('grabbing');
  });
  track.addEventListener('pointercancel', () => {
    scrubbing = false;
    track.classList.remove('grabbing');
  });

  btnBud.addEventListener('click', e => { e.stopPropagation(); autoIntro = false; tBloomVal = 0.0; });
  btnBloom.addEventListener('click', e => { e.stopPropagation(); autoIntro = false; tBloomVal = 0.62; });
  btnGrand.addEventListener('click', e => { e.stopPropagation(); autoIntro = false; tBloomVal = 1.0; });
  notch.addEventListener('click', e => { e.stopPropagation(); autoIntro = false; tBloomVal = 0.62; });

  const tilt = { x: 0, y: 0, tx: 0, ty: 0, baseB: null, baseG: null, enabled: false };
  function handleOrientation(e) {
    if (e.gamma === null || e.beta === null) return;
    if (tilt.baseG === null) { tilt.baseG = e.gamma; tilt.baseB = e.beta; }
    tilt.tx = clamp((e.gamma - tilt.baseG) / 28, -1, 1);
    tilt.ty = -clamp((e.beta - tilt.baseB) / 28, -1, 1);
  }
  function initTilt() {
    if (tilt.enabled) return;
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(res => {
        if (res === 'granted') { tilt.enabled = true; window.addEventListener('deviceorientation', handleOrientation, true); }
      }).catch(() => {});
    } else if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      tilt.enabled = true;
      window.addEventListener('deviceorientation', handleOrientation, true);
    }
  }
  initTilt();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0, dragX: 0, dragY: 0, tDragX: 0, tDragY: 0, panX: 0, panY: 0, tPanX: 0, tPanY: 0 };
  let dragging = false, lx = 0, ly = 0, autoSpin = 0, zoom = 1.0, tZoom = 1.0, pinchDist = 0, pinchMidX = 0, pinchMidY = 0;
  let touchNDC = [0, 0], touchAmt = 0, tTouchAmt = 0, touchVel = [0, 0], tTouchVel = [0, 0], lastTap = 0;
  let latestR = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  const pointers = new Map();

  function setTouchNDC(cx, cy) { touchNDC = [(cx / W) * 2 - 1, 1 - (cy / H) * 2]; }

  cv.addEventListener('pointerdown', e => {
    initTilt();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setTouchNDC(e.clientX, e.clientY);
    if (pointers.size === 1) {
      const now = performance.now();
      if (now - lastTap < 280) {
        tZoom = 1.0; mouse.tPanX = 0; mouse.tPanY = 0; tilt.baseG = null; tilt.baseB = null;
      }
      lastTap = now;
      dragging = true; lx = e.clientX; ly = e.clientY;
      tTouchAmt = 1.0; tTouchVel = [0, 0];
      for (let k = 0; k < 3; k++) {
        engine.spawn_firefly(touchNDC[0], touchNDC[1], latestR, zoom, cv.width / cv.height, mouse.panX, mouse.panY);
      }
      ffCount = 1;
    } else if (pointers.size === 2) {
      dragging = false; tTouchAmt = 0.0; tTouchVel = [0, 0];
      const pts = [...pointers.values()];
      pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchMidX = (pts[0].x + pts[1].x) * 0.5;
      pinchMidY = (pts[0].y + pts[1].y) * 0.5;
    }
  });

  addEventListener('pointerup', e => {
    pointers.delete(e.pointerId);
    if (pointers.size === 0) { dragging = false; tTouchAmt = 0.0; }
    else if (pointers.size === 1) { const p = [...pointers.values()][0]; lx = p.x; ly = p.y; dragging = true; }
  });
  addEventListener('pointercancel', e => { pointers.delete(e.pointerId); dragging = false; tTouchAmt = 0.0; });

  addEventListener('pointermove', e => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mx = (pts[0].x + pts[1].x) * 0.5, my = (pts[0].y + pts[1].y) * 0.5;
      if (pinchDist > 4) tZoom = clamp(tZoom * (d / pinchDist), 0.40, getGfx().maxZoom || 50.0);
      const panScale = 3.6 / Math.max(0.45, zoom);
      mouse.tPanX = clamp(mouse.tPanX + ((mx - pinchMidX) / W) * panScale, -3.8, 3.8);
      mouse.tPanY = clamp(mouse.tPanY - ((my - pinchMidY) / H) * panScale * (H / W), -3.8, 3.8);
      pinchDist = d; pinchMidX = mx; pinchMidY = my;
    } else if (dragging) {
      setTouchNDC(e.clientX, e.clientY);
      tTouchAmt = 1.0;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      tTouchVel[0] = clamp(tTouchVel[0] + (dx / W) * 9.0, -1.6, 1.6);
      tTouchVel[1] = clamp(tTouchVel[1] - (dy / H) * 9.0, -1.6, 1.6);
      const rotScale = 1.0 / Math.max(1.0, Math.sqrt(zoom) * 0.85);
      mouse.tDragX += (dx / W) * 3.8 * rotScale;
      mouse.tDragY = clamp(mouse.tDragY + (dy / H) * 2.2 * rotScale, -1.35, 1.35);
      lx = e.clientX; ly = e.clientY;
      for (let k = 0; k < 2; k++) {
        engine.spawn_firefly(touchNDC[0], touchNDC[1], latestR, zoom, cv.width / cv.height, mouse.panX, mouse.panY);
      }
      ffCount = 1;
    } else {
      mouse.tx = (e.clientX / W) * 2 - 1;
      mouse.ty = (e.clientY / H) * 2 - 1;
    }
  });

  addEventListener('wheel', e => { tZoom = clamp(tZoom * (e.deltaY > 0 ? 0.90 : 1.11), 0.40, getGfx().maxZoom || 50.0); }, { passive: true });

  let paused = false, t = 0, last = performance.now(), loaderDismissed = false;
  addEventListener('keydown', e => { if (e.key === ' ') { paused = !paused; e.preventDefault(); } });

  function angleDiff(a, b) {
    let d = (a - b) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }

  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!paused) {
      t += dt;
      if (!dragging && pointers.size === 0 && zoom < 2.2) autoSpin += dt * 0.11;
      tTouchVel[0] *= Math.pow(0.03, dt);
      tTouchVel[1] *= Math.pow(0.03, dt);
      ffCount = engine.update_fireflies(dt, t);
      if (ffCount > 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, ffBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, engine.ff_view());
      }
    }

    if (autoIntro && !paused) {
      const elapsed = (now - introStart - 350) / 4200;
      const p = clamp(elapsed, 0, 1);
      tBloomVal = p * p * (3 - 2 * p);
      if (p >= 1) autoIntro = false;
    }

    bloomVal += (tBloomVal - bloomVal) * (scrubbing ? 0.35 : 0.14);
    renderSliderUI(bloomVal);

    zoom += (tZoom - zoom) * 0.14;
    touchAmt += (tTouchAmt - touchAmt) * (tTouchAmt > touchAmt ? 0.20 : 0.08);
    touchVel[0] += (tTouchVel[0] - touchVel[0]) * 0.18;
    touchVel[1] += (tTouchVel[1] - touchVel[1]) * 0.18;
    tilt.x += (tilt.tx - tilt.x) * 0.10;
    tilt.y += (tilt.ty - tilt.y) * 0.10;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    mouse.dragX += (mouse.tDragX - mouse.dragX) * 0.09; mouse.dragY += (mouse.tDragY - mouse.dragY) * 0.09;
    mouse.panX += (mouse.tPanX - mouse.panX) * 0.12; mouse.panY += (mouse.tPanY - mouse.panY) * 0.12;

    const ay = autoSpin + mouse.x * 0.18 + mouse.dragX + tilt.x * 0.28;
    const ax = Math.sin(t * 0.18 + 1) * 0.04 + mouse.y * 0.12 + mouse.dragY + tilt.y * 0.22;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    latestR.set(R);
    const asp = cv.width / cv.height;

    const dAy = angleDiff(ay, SECRET_AY);
    const dAx = angleDiff(ax, SECRET_AX);
    const angDist = Math.hypot(dAy, dAx * 1.3);
    const constAlign = Math.exp(-angDist * angDist * 8.5);

    const openT = clamp(bloomVal / 0.62, 0, 1);
    const grandT = smooth(0.62, 1.0, bloomVal);
    const baseF = Math.min(4.8, Math.max(3.45, 5.2 * asp));
    const f = baseF * zoom;
    const zoomScaleJS = zoom <= 2.4 ? zoom : (2.4 * Math.pow(zoom / 2.4, 0.68));
    const gfx = getGfx();
    const densFrac = clamp((gfx.density || 100) / 100, 0.25, 1.0);
    const reflFrac = clamp((gfx.reflFrac || 1.0) * densFrac, 0.25, 1.0);
    const glowFrac = clamp((gfx.glowFrac || 1.0) * densFrac, 0.25, 1.0);
    const glowComp = glowFrac < 0.99 ? Math.min(1.55, 1.0 / Math.pow(glowFrac, 0.58)) : 1.0;
    const densBoost = densFrac < 0.99 ? Math.min(1.62, 1.0 / Math.pow(densFrac, 0.47)) : 1.0;
    const psBase = Math.max(2.6, Math.min(cv.height, cv.width * 1.2) / 900 * gfx.ps) * zoomScaleJS * 8.0;
    const softAlphaDamp = zoom > 2.5 ? clamp(2.5 / zoom, 0.22, 1.0) : 1.0;

    gl.uniform4fv(U.uActors, engine.update_actors(t, openT, grandT));
    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uZoom, zoom);
    gl.uniform1f(U.uBloom, bloomVal);
    gl.uniform1f(U.uConstAlign, constAlign);
    gl.uniform1f(U.uMaliSim, gfx.f14Sim ? 1.0 : 0.0);
    gl.uniform1f(U.uEngraveScale, clamp(DPR / 2.25, 0.62, 1.0));
    gl.uniform4f(U.uFrameA, openT, grandT, f, 1.0 / asp);
    gl.uniform4f(
      U.uBloomB,
      smooth(0.62, 0.98, bloomVal),
      smooth(0.82, 1.0, bloomVal) * 0.6,
      smooth(0.58, 0.92, bloomVal),
      0.76 + 0.24 * openT + 0.18 * grandT
    );
    gl.uniform4f(
      U.uBloomC,
      0.65 + 0.35 * openT + 0.20 * grandT,
      0.075 + 0.035 * grandT,
      1.03 + 0.05 * grandT,
      0.42 + 0.58 * smooth(0.10, 0.62, openT)
    );
    gl.uniform4f(
      U.uRibFades,
      smooth(0.20, 0.34, bloomVal),
      smooth(0.26, 0.40, bloomVal),
      smooth(0.26, 0.44, bloomVal),
      f / asp
    );
    gl.uniform3f(U.uHover, 0.032 * Math.sin(t * 0.72), 0.42 + 0.085 * Math.sin(t * 1.15) + 0.024 * Math.cos(t * 2.05), 0.032 * Math.cos(t * 0.64));
    gl.uniform4f(U.uTimeWaves, zoomScaleJS, Math.sin(t * 2.4), (t * 0.22) % 1.0, 0.74 + 0.26 * openT + 0.22 * grandT);
    gl.uniform2f(U.uTilt, tilt.x, tilt.y);
    gl.uniform2f(U.uPan, mouse.panX, mouse.panY);
    gl.uniform2f(U.uTouchNDC, touchNDC[0], touchNDC[1]);
    gl.uniform1f(U.uTouchAmt, touchAmt);
    gl.uniform2f(U.uTouchVel, touchVel[0], touchVel[1]);
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));

    gl.depthMask(true);
    gl.depthRange(0.0, 1.0);
    gl.clearColor(0.008, 0.015, 0.032, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);

    // FRONT-TO-BACK OPAQUE PASSES FIRST (Native full-resolution crispness)
    // A1. Main Above-Water Opaque Dots (Depth Band: 0.0 -> 0.33)
    gl.depthRange(0.0, 0.33);
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.uniform1f(U.uReflect, 0.0); gl.uniform1f(U.uIsLine, 0.0); gl.uniform1f(U.uIsKoi, 0.0); gl.uniform1f(U.uSoft, 0.0); gl.uniform1f(U.uIsHair, 0.0); gl.uniform1f(U.uR2Scale, 4.0); gl.uniform1f(U.uEngraveOn, zoom > 2.2 ? 1.0 : 0.0); if (zoom > 2.0) { const w = document.getElementById('lily-explore-whisper'); if (w && w.classList.contains('show')) { w.classList.remove('show'); setTimeout(() => w.remove(), 950); } } gl.uniform1f(U.uDensBoost, densBoost);
    gl.uniform1f(U.uPtBase, psBase * 1.0); gl.uniform1f(U.uAlpha, 1.0); gl.uniform1f(U.uBias, 0.0);
    gl.bindVertexArray(B.pts.vao); gl.drawArrays(gl.POINTS, 0, Math.floor(B.pts.n * densFrac));

    // A2. Opaque Koi Fish (Depth Band: 0.34 -> 0.67)
    gl.depthRange(0.34, 0.67);
    gl.uniform1f(U.uDensBoost, 1.0);
    gl.uniform1f(U.uIsKoi, 1.0); gl.uniform1f(U.uEngraveOn, 0.0);
    gl.uniform1f(U.uPtBase, psBase * 1.08);
    gl.bindVertexArray(B.koi.vao); gl.drawArrays(gl.POINTS, 0, B.koi.n);

    // A3. Native-Resolution Mirror Pond Reflection Dots (Depth Band: 0.68 -> 1.0)
    if (gfx.refl) {
      gl.depthRange(0.68, 1.0);
      gl.uniform1f(U.uDensBoost, densBoost);
      gl.uniform1f(U.uReflect, 1.0); gl.uniform1f(U.uIsKoi, 0.0);
      const reflSizeBoost = reflFrac < densFrac ? Math.min(1.28, Math.sqrt(densFrac / reflFrac)) : 1.0;
      gl.uniform1f(U.uPtBase, psBase * 1.12 * reflSizeBoost);
      gl.bindVertexArray(B.reflPts.vao); gl.drawArrays(gl.POINTS, 0, Math.floor(B.reflPts.n * reflFrac));
    }

    // BLENDED PASSES
    // B1. Mirror Pond Soft Reflection Glow (Depth Band: 0.68 -> 1.0)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
    if (gfx.refl && gfx.glow) {
      gl.depthRange(0.68, 1.0);
      gl.uniform1f(U.uDensBoost, densBoost);
      gl.uniform1f(U.uReflect, 1.0); gl.uniform1f(U.uIsLine, -1.0); gl.uniform1f(U.uSoft, 1.0); gl.uniform1f(U.uR2Scale, 8.6505);
      gl.uniform1f(U.uPtBase, psBase * 2.55 * 0.68);
      gl.uniform1f(U.uAlpha, (0.068 + 0.028 * bloomVal) * 3.8 * softAlphaDamp); gl.uniform1f(U.uBias, 0.002);
      gl.bindVertexArray(B.glow.vao); gl.drawArrays(gl.POINTS, 0, Math.floor((B.glow.n / 4) * densFrac));
    }

    // B2. Pond Water & Koi Aura (Depth Band: 0.34 -> 0.67)
    gl.depthRange(0.34, 0.67);
    gl.uniform1f(U.uDensBoost, 1.0);
    gl.uniform1f(U.uReflect, 0.0);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(U.uIsLine, -1.0); gl.uniform1f(U.uSoft, 1.0); gl.uniform1f(U.uIsKoi, 0.0); gl.uniform1f(U.uR2Scale, 8.6505);
    gl.uniform1f(U.uPtBase, psBase * 1.25 * 0.68);
    gl.uniform1f(U.uAlpha, 0.85 * softAlphaDamp); gl.uniform1f(U.uBias, 0.0);
    gl.bindVertexArray(B.water.vao); gl.drawArrays(gl.POINTS, 0, B.water.n);

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.uniform1f(U.uIsKoi, 1.0);
    gl.uniform1f(U.uPtBase, psBase * 1.75 * 0.68);
    gl.uniform1f(U.uAlpha, 0.14 * softAlphaDamp); gl.uniform1f(U.uBias, 0.001);
    gl.bindVertexArray(B.koi.vao); gl.drawArrays(gl.POINTS, 0, Math.floor(B.koi.n / 2));

    if (B.koiWake.n > 0) {
      gl.uniform1f(U.uPtBase, psBase * 1.95 * 0.68);
      gl.uniform1f(U.uAlpha, (gfx.glow ? 1.0 : 0.45) * softAlphaDamp); gl.uniform1f(U.uBias, 0.002);
      gl.bindVertexArray(B.koiWake.vao); gl.drawArrays(gl.POINTS, 0, B.koiWake.n);
    }

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(U.uIsKoi, 0.0);
    gl.uniform1f(U.uPtBase, psBase * 1.45 * 0.68);
    gl.uniform1f(U.uAlpha, 0.45 * softAlphaDamp); gl.uniform1f(U.uBias, 0.0);
    gl.bindVertexArray(B.waterTop.vao); gl.drawArrays(gl.POINTS, 0, B.waterTop.n);

    // B3. Main Above-Water Webbing, Petal Halo, Silk Micro-Hairs, Glow & Fireflies (Depth Band: 0.0 -> 0.33)
    gl.depthRange(0.0, 0.33);
    gl.uniform1f(U.uIsLine, 1.0); gl.uniform1f(U.uSoft, 0.0); gl.uniform1f(U.uR2Scale, 4.0);
    gl.uniform1f(U.uPtBase, psBase * 1.0);
    gl.uniform1f(U.uAlpha, 0.24);
    gl.bindVertexArray(B.conn.vao); gl.drawArrays(gl.LINES, 0, B.conn.n);

    gl.uniform1f(U.uAlpha, 1.0);
    gl.bindVertexArray(B.constLines.vao); gl.drawArrays(gl.LINES, 0, B.constLines.n);

    // Petal Rim Halo (uBias = 0.001 avoids gl.LESS z-fighting with B.pts at uBias = 0.0)
    gl.uniform1f(U.uIsLine, 0.0); gl.uniform1f(U.uEngraveOn, zoom > 2.2 ? 1.0 : 0.0);
    gl.uniform1f(U.uAlpha, gfx.glow ? 0.72 : 0.0); gl.uniform1f(U.uBias, 0.001);
    if (gfx.glow) {
      gl.bindVertexArray(B.halo.vao); gl.drawArrays(gl.POINTS, 0, B.halo.n);
    }

    // Luminous Silk Micro-Hairs (additive silk sheen visible even at 3.0x DPR 1px line width)
    if (gfx.hairs !== false) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(U.uIsLine, 1.0); gl.uniform1f(U.uIsHair, 1.0);
      gl.uniform1f(U.uAlpha, 0.46); gl.uniform1f(U.uBias, 0.004);
      gl.bindVertexArray(B.hair.vao); gl.drawArrays(gl.LINES, 0, B.hair.n);
      gl.uniform1f(U.uIsHair, 0.0);
    }

    if (gfx.glow) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(U.uDensBoost, densBoost);
      gl.uniform1f(U.uIsLine, -1.0); gl.uniform1f(U.uSoft, 1.0); gl.uniform1f(U.uR2Scale, 8.6505);
      gl.uniform1f(U.uPtBase, psBase * 2.35 * 0.68);
      gl.uniform1f(U.uAlpha, (0.055 + 0.025 * bloomVal) * 2.75 * softAlphaDamp * glowComp); gl.uniform1f(U.uBias, 0.002);
      gl.bindVertexArray(B.glow.vao); gl.drawArrays(gl.POINTS, 0, Math.floor(B.glow.n * glowFrac));
      gl.uniform1f(U.uDensBoost, 1.0);
    }

    if (ffCount > 0) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(U.uIsLine, -1.0); gl.uniform1f(U.uSoft, 1.0); gl.uniform1f(U.uR2Scale, 8.6505);
      gl.uniform1f(U.uPtBase, psBase * 1.55 * 0.68);
      gl.uniform1f(U.uAlpha, 1.0 * softAlphaDamp); gl.uniform1f(U.uBias, 0.003);
      gl.bindVertexArray(ffVao); gl.drawArrays(gl.POINTS, 0, MAX_FF);
    }

    if (!loaderDismissed) {
      loaderDismissed = true;
      loader.done();
    }

    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
}

boot().catch(err => {
  document.body.insertAdjacentHTML('beforeend', `<pre style="position:fixed;inset:12px;z-index:99999;background:#200;color:#fbb;padding:12px;border-radius:8px;white-space:pre-wrap;font:12px monospace">BOOT ERR: ${err?.stack || err}</pre>`);
});
