/* ===== OAS NINJA =====
   They made your mouth itch. Now they answer for it. */

"use strict";

/* ---------- data ---------- */

// Allergen groups drive the end-screen archetype title.
const GROUPS = { BIRCH: "birch", RAGWEED: "ragweed", GRASS_LATEX: "grass_latex", OTHER: "other" };

const TRIGGER_CHIPS = [
  { id: "apple",      label: "apple",      emoji: "🍎", group: GROUPS.BIRCH },
  { id: "cherry",     label: "cherry",     emoji: "🍒", group: GROUPS.BIRCH },
  { id: "peach",      label: "peach",      emoji: "🍑", group: GROUPS.BIRCH },
  { id: "plum",       label: "plum",       emoji: "🟣", group: GROUPS.BIRCH },
  { id: "pear",       label: "pear",       emoji: "🍐", group: GROUPS.BIRCH },
  { id: "melon",      label: "melon",      emoji: "🍈", group: GROUPS.RAGWEED },
  { id: "watermelon", label: "watermelon", emoji: "🍉", group: GROUPS.RAGWEED },
  { id: "banana",     label: "banana",     emoji: "🍌", group: GROUPS.RAGWEED },
  { id: "cucumber",   label: "cucumber",   emoji: "🥒", group: GROUPS.RAGWEED },
  { id: "kiwi",       label: "kiwi",       emoji: "🥝", group: GROUPS.GRASS_LATEX },
  { id: "carrot",     label: "carrot",     emoji: "🥕", group: GROUPS.BIRCH },
  { id: "celery",     label: "celery",     emoji: "🥬", group: GROUPS.BIRCH },
  { id: "tomato",     label: "tomato",     emoji: "🍅", group: GROUPS.GRASS_LATEX },
  { id: "almond",     label: "almond",     emoji: "🌰", group: GROUPS.BIRCH },
  { id: "hazelnut",   label: "hazelnut",   emoji: "🌰", group: GROUPS.BIRCH },
  { id: "avocado",    label: "avocado",    emoji: "🥑", group: GROUPS.GRASS_LATEX },
  { id: "orange",     label: "orange",     emoji: "🍊", group: GROUPS.GRASS_LATEX },
  { id: "persimmon",  label: "persimmon",  emoji: "🟠", group: GROUPS.BIRCH },
];

// Heat denatures OAS proteins: the cooked counterpart is the innocent one.
const SAFE_MAP = {
  apple:      { label: "apple pie",        emoji: "🥧" },
  cherry:     { label: "cherry pie",       emoji: "🥧" },
  peach:      { label: "peach cobbler",    emoji: "🍮" },
  plum:       { label: "plum jam",         emoji: "🫙" },
  pear:       { label: "poached pear",     emoji: "🍲" },
  melon:      { label: "melon sorbet",     emoji: "🍧" },
  watermelon: { label: "grilled watermelon", emoji: "🍢" },
  banana:     { label: "banana bread",     emoji: "🍞" },
  cucumber:   { label: "pickles",          emoji: "🫙" },
  kiwi:       { label: "kiwi jam",         emoji: "🫙" },
  carrot:     { label: "carrot soup",      emoji: "🍲" },
  celery:     { label: "celery soup",      emoji: "🍲" },
  tomato:     { label: "tomato sauce",     emoji: "🥫" },
  almond:     { label: "roasted almonds",  emoji: "🥜" },
  hazelnut:   { label: "hazelnut spread",  emoji: "🍫" },
  avocado:    { label: "avocado tempura",  emoji: "🍤" },
  orange:     { label: "marmalade",        emoji: "🫙" },
  persimmon:  { label: "persimmon pudding", emoji: "🍮" },
};
const SAFE_FALLBACK = (label) => ({ label: "cooked " + label, emoji: "🍲" });

const SLICE_LINES = [
  "SEEN.",
  "HEARD.",
  "AVENGED.",
  "WITNESSED.",
  "VALIDATED.",
  "You have been so brave.",
  "Alone no more.",
  "Stronger together.",
  "Raw fruit is scary.",
  "It was never just an itchy mouth.",
  "The tingling ends tonight.",
  "Cross-react with THIS.",
  "Your suffering was real.",
];
const SAFE_HIT_LINES = ["That one never hurt you.", "The applesauce was innocent."];
const MISS_LINE = "It got away with it. As they always do.";

const ARCHETYPES = {
  [GROUPS.BIRCH]: "The Birch Betrayed",
  [GROUPS.RAGWEED]: "The Melon Mourner",
  [GROUPS.GRASS_LATEX]: "The Nightshade Widow",
  [GROUPS.OTHER]: "The Uncharted Betrayal",
};

const LS_TRIGGERS = "oasNinjaTriggers";
const LS_HIGHSCORE = "oasNinjaHighScore";

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- tiny helpers ---------- */

const $ = (sel) => document.querySelector(sel);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function lsGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function lsSet(key, val) {
  try { localStorage.setItem(key, val); } catch { /* private mode: play on, remember nothing */ }
}

function pluralize(name, n) {
  if (n === 1) return name;
  if (/[^aeiou]y$/.test(name)) return name.slice(0, -1) + "ies";
  if (/(s|ch|sh|x)$/.test(name)) return name + "es";
  return name + "s";
}

/* ---------- screens ---------- */

const screens = {
  title: $("#screen-title"),
  picker: $("#screen-picker"),
  play: $("#screen-play"),
  over: $("#screen-over"),
};
function showScreen(name) {
  for (const [k, el] of Object.entries(screens)) el.classList.toggle("active", k === name);
}

/* ---------- trigger picker ---------- */

const selected = new Map(); // id -> {id,label,emoji,group}
const customFoods = [];
const chipGrid = $("#chip-grid");
const btnAvenge = $("#btn-avenge");

function refreshAvenge() {
  btnAvenge.disabled = selected.size === 0;
}

function makeChip(food, removable) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "chip";
  btn.setAttribute("aria-pressed", selected.has(food.id) ? "true" : "false");
  btn.textContent = `${food.emoji} ${food.label}`;
  if (removable) {
    const x = document.createElement("span");
    x.className = "chip-x";
    x.textContent = "✕";
    btn.appendChild(x);
  }
  btn.addEventListener("click", () => {
    if (removable) {
      selected.delete(food.id);
      const i = customFoods.findIndex((f) => f.id === food.id);
      if (i >= 0) customFoods.splice(i, 1);
      btn.remove();
    } else if (selected.has(food.id)) {
      selected.delete(food.id);
      btn.setAttribute("aria-pressed", "false");
    } else {
      selected.set(food.id, food);
      btn.setAttribute("aria-pressed", "true");
    }
    refreshAvenge();
  });
  return btn;
}

function buildPicker() {
  chipGrid.innerHTML = "";
  for (const food of TRIGGER_CHIPS) chipGrid.appendChild(makeChip(food, false));
  for (const food of customFoods) chipGrid.appendChild(makeChip(food, true));
  refreshAvenge();
}

function addCustom() {
  const nameEl = $("#custom-name");
  const emojiEl = $("#custom-emoji");
  const label = nameEl.value.trim().toLowerCase();
  if (!label) return;
  const id = "custom:" + label;
  if (selected.has(id)) { nameEl.value = ""; return; }
  const food = { id, label, emoji: emojiEl.value.trim() || "🍽️", group: GROUPS.OTHER };
  customFoods.push(food);
  selected.set(id, food);
  chipGrid.appendChild(makeChip(food, true));
  nameEl.value = "";
  emojiEl.value = "";
  refreshAvenge();
}

function restoreTriggers() {
  const raw = lsGet(LS_TRIGGERS);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    for (const f of saved) {
      if (f.id.startsWith("custom:")) {
        customFoods.push(f);
        selected.set(f.id, f);
      } else {
        const chip = TRIGGER_CHIPS.find((c) => c.id === f.id);
        if (chip) selected.set(chip.id, chip);
      }
    }
  } catch { /* stale data, start clean */ }
}

function persistTriggers() {
  lsSet(LS_TRIGGERS, JSON.stringify([...selected.values()]));
}

/* ---------- emoji sprites ---------- */

const SPRITE_SIZE = 128;
const spriteCache = new Map();
function sprite(emoji) {
  let c = spriteCache.get(emoji);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = SPRITE_SIZE;
    const g = c.getContext("2d");
    g.font = `${SPRITE_SIZE * 0.8}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(emoji, SPRITE_SIZE / 2, SPRITE_SIZE / 2 + SPRITE_SIZE * 0.05);
    spriteCache.set(emoji, c);
  }
  return c;
}

/* ---------- game engine ---------- */

const canvas = $("#game-canvas");
const ctx = canvas.getContext("2d");
let W = 0, H = 0, DPR = 1;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener("resize", () => { if (game.running) resize(); });

const game = {
  running: false,
  foods: [],       // flying whole foods
  halves: [],      // sliced halves
  particles: [],
  floats: [],      // floating text
  trail: [],       // blade trail points
  score: 0,
  lives: 3,
  elapsed: 0,
  spawnTimer: 0,
  sliceTally: new Map(),   // trigger id -> count
  totalSliced: 0,
  maxCombo: 1,
  combo: { count: 0, timer: 0, x: 0, y: 0 },
  pointerDown: false,
  lastPointer: null,
  flash: 0,        // red screen flash on penalty
  overAt: 0,       // delay before showing game-over screen
  rafId: 0,
  lastTs: 0,
  pool: [],        // spawnable foods: {food, safe:{label,emoji}|null ...}
};

function buildPool() {
  game.pool = [];
  for (const food of selected.values()) {
    const safe = SAFE_MAP[food.id] || SAFE_FALLBACK(food.label);
    game.pool.push({ trigger: food, safe });
  }
}

function foodRadius() {
  return clamp(Math.min(W, H) * 0.075, 28, 52);
}

function spawnWave() {
  // 1-3 at a time, more as the round wears on
  const heat = clamp(game.elapsed / 90, 0, 1);
  const n = 1 + (Math.random() < 0.35 + heat * 0.4 ? 1 : 0) + (Math.random() < heat * 0.35 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    setTimeout(() => { if (game.running) spawnFood(); }, i * rand(60, 160));
  }
}

function spawnFood() {
  const entry = pick(game.pool);
  const isSafe = Math.random() < 0.2; // 80% triggers, 20% innocent cooked foods
  const r = foodRadius();
  const x = rand(W * 0.12, W * 0.88);
  const g = gravity();
  // peak between 55% and 85% up the screen
  const peak = rand(H * 0.55, H * 0.85);
  const vy = -Math.sqrt(2 * g * peak);
  // drift toward mid-screen so arcs stay reachable, plus a little chaos
  const vx = (W / 2 - x) * rand(0.15, 0.45) + rand(-40, 40);
  game.foods.push({
    x, y: H + r, vx, vy, r,
    rot: rand(0, Math.PI * 2),
    vrot: rand(-2.5, 2.5),
    emoji: isSafe ? entry.safe.emoji : entry.trigger.emoji,
    label: isSafe ? entry.safe.label : entry.trigger.label,
    triggerId: entry.trigger.id,
    isSafe,
    sliced: false,
  });
}

function gravity() { return H * 1.1; } // px/s², scaled so arcs feel the same on any screen

/* ----- slicing ----- */

function segCircleHit(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = 0;
  if (len2 > 0) t = clamp(((cx - x1) * dx + (cy - y1) * dy) / len2, 0, 1);
  const px = x1 + t * dx - cx, py = y1 + t * dy - cy;
  return px * px + py * py <= r * r;
}

function sliceFood(food, dirX, dirY) {
  food.sliced = true;
  const spr = sprite(food.emoji);
  const speed = 180;
  // two halves fly apart perpendicular to the swipe
  const nx = -dirY, ny = dirX;
  for (const side of [-1, 1]) {
    game.halves.push({
      x: food.x, y: food.y, r: food.r,
      vx: food.vx * 0.4 + nx * speed * side + rand(-30, 30),
      vy: Math.min(food.vy * 0.4, 0) - 80 + ny * speed * side,
      rot: food.rot, vrot: side * rand(3, 7),
      spr, side, life: 1.6,
    });
  }
  burstParticles(food.x, food.y, food.isSafe ? "#8a8f98" : null);
}

function handleSlice(food, dirX, dirY) {
  sliceFood(food, dirX, dirY);
  if (food.isSafe) {
    // the innocent, struck down
    loseLife();
    game.flash = 0.5;
    addFloat(food.x, food.y, pick(SAFE_HIT_LINES), "#ff5470", 18, 2.2);
  } else {
    game.totalSliced++;
    game.sliceTally.set(food.triggerId, (game.sliceTally.get(food.triggerId) || 0) + 1);
    game.score += 10;
    addFloat(food.x, food.y - food.r, "+10", "#c8f542", 22, 0.9);
    if (Math.random() < 0.45) {
      addFloat(food.x + rand(-30, 30), food.y - food.r - 34, pick(SLICE_LINES), "#f2eaf7", 17, 1.4);
    }
    // combo bookkeeping: resolved when the window closes
    game.combo.count++;
    game.combo.timer = 0.3;
    game.combo.x = food.x;
    game.combo.y = food.y;
  }
  updateHud();
}

function resolveCombo() {
  const c = game.combo;
  if (c.count >= 2) {
    const bonus = c.count * 15;
    game.score += bonus;
    game.maxCombo = Math.max(game.maxCombo, c.count);
    addFloat(c.x, c.y - 60, `CROSS-REACTIVITY COMBO x${c.count}`, "#c8f542", 20, 1.8);
    addFloat(c.x, c.y - 30, `+${bonus}`, "#c8f542", 26, 1.2);
    updateHud();
  }
  c.count = 0;
  c.timer = 0;
}

function loseLife() {
  game.lives--;
  updateHud();
  if (game.lives <= 0 && !game.overAt) game.overAt = 1.1; // let the last slice land, then reckon
}

/* ----- particles & floats ----- */

function burstParticles(x, y, colorOverride) {
  const n = REDUCED_MOTION ? 6 : 18;
  const colors = colorOverride
    ? [colorOverride]
    : ["#c8f542", "#ff5470", "#ffb347", "#f2eaf7"];
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(60, 320);
    game.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      r: rand(2, 5),
      color: pick(colors),
      life: rand(0.35, 0.7),
      t: 0,
    });
  }
}

function addFloat(x, y, text, color, size, life) {
  game.floats.push({ x: clamp(x, 70, W - 70), y, text, color, size, life, t: 0 });
}

/* ----- pointer / blade ----- */

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

canvas.addEventListener("pointerdown", (e) => {
  if (!game.running) return;
  canvas.setPointerCapture(e.pointerId);
  game.pointerDown = true;
  game.lastPointer = canvasPos(e);
  game.trail.push({ ...game.lastPointer, t: 0 });
});

canvas.addEventListener("pointermove", (e) => {
  if (!game.running || !game.pointerDown) return;
  const p = canvasPos(e);
  const lp = game.lastPointer;
  if (lp) {
    const dx = p.x - lp.x, dy = p.y - lp.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      for (const food of game.foods) {
        if (!food.sliced && segCircleHit(lp.x, lp.y, p.x, p.y, food.x, food.y, food.r)) {
          handleSlice(food, dx / d, dy / d);
        }
      }
      game.trail.push({ x: p.x, y: p.y, t: 0 });
      if (game.trail.length > 24) game.trail.shift();
      game.lastPointer = p;
    }
  } else {
    game.lastPointer = p;
  }
});

function endStroke() {
  game.pointerDown = false;
  game.lastPointer = null;
  resolveCombo();
}
canvas.addEventListener("pointerup", endStroke);
canvas.addEventListener("pointercancel", endStroke);

/* ----- HUD ----- */

function updateHud() {
  $("#hud-score").textContent = game.score;
  $("#hud-lives").textContent = "❤️".repeat(Math.max(0, game.lives)) + "🖤".repeat(3 - Math.max(0, game.lives));
}

/* ----- main loop ----- */

function startGame() {
  buildPool();
  persistTriggers();
  showScreen("play");
  resize();
  Object.assign(game, {
    running: true,
    foods: [], halves: [], particles: [], floats: [], trail: [],
    score: 0, lives: 3, elapsed: 0, spawnTimer: 0.8,
    sliceTally: new Map(), totalSliced: 0, maxCombo: 1,
    combo: { count: 0, timer: 0, x: 0, y: 0 },
    pointerDown: false, lastPointer: null, flash: 0, overAt: 0, lastTs: 0,
  });
  updateHud();

  const banner = $("#round-banner");
  banner.hidden = false;
  banner.style.animation = "none";
  void banner.offsetWidth; // restart the CSS animation
  banner.style.animation = "";
  setTimeout(() => { banner.hidden = true; }, 2500);

  cancelAnimationFrame(game.rafId);
  game.rafId = requestAnimationFrame(tick);
}

function tick(ts) {
  if (!game.running) return;
  if (!game.lastTs) game.lastTs = ts;
  const dt = Math.min((ts - game.lastTs) / 1000, 0.05); // clamp so tab-switch doesn't teleport fruit
  game.lastTs = ts;
  update(dt);
  render();
  game.rafId = requestAnimationFrame(tick);
}

function update(dt) {
  game.elapsed += dt;
  const g = gravity();

  // spawn cadence ramps from ~1.5s down to ~0.65s
  if (!game.overAt) {
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      spawnWave();
      const heat = clamp(game.elapsed / 90, 0, 1);
      game.spawnTimer = rand(1.5 - heat * 0.85, 1.9 - heat * 0.9);
    }
  }

  // combo window (also resolves mid-stroke if the swipe pauses)
  if (game.combo.timer > 0) {
    game.combo.timer -= dt;
    if (game.combo.timer <= 0) resolveCombo();
  }

  // foods
  for (let i = game.foods.length - 1; i >= 0; i--) {
    const f = game.foods[i];
    if (f.sliced) { game.foods.splice(i, 1); continue; }
    f.vy += g * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.rot += f.vrot * dt;
    if (f.y - f.r > H && f.vy > 0) {
      game.foods.splice(i, 1);
      if (!f.isSafe && !game.overAt) {
        loseLife();
        addFloat(clamp(f.x, 90, W - 90), H - 60, MISS_LINE, "#b39cc4", 15, 1.8);
      }
    }
  }

  // halves
  for (let i = game.halves.length - 1; i >= 0; i--) {
    const h = game.halves[i];
    h.vy += g * dt;
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.rot += h.vrot * dt;
    h.life -= dt;
    if (h.life <= 0 || h.y - h.r > H + 40) game.halves.splice(i, 1);
  }

  // particles
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.t += dt;
    if (p.t >= p.life) { game.particles.splice(i, 1); continue; }
    p.vy += g * 0.6 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  // floating text
  for (let i = game.floats.length - 1; i >= 0; i--) {
    const f = game.floats[i];
    f.t += dt;
    f.y -= 34 * dt;
    if (f.t >= f.life) game.floats.splice(i, 1);
  }

  // blade trail fade
  for (const p of game.trail) p.t += dt;
  while (game.trail.length && game.trail[0].t > 0.25) game.trail.shift();

  if (game.flash > 0) game.flash -= dt;

  // delayed game-over
  if (game.overAt) {
    game.overAt -= dt;
    if (game.overAt <= 0) endGame();
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);

  // night dojo backdrop
  const bg = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 1.2);
  bg.addColorStop(0, "#2e1a3a");
  bg.addColorStop(0.55, "#1c1024");
  bg.addColorStop(1, "#120a18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // halves
  for (const h of game.halves) {
    const alpha = clamp(h.life / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    const s = h.r * 2;
    const half = SPRITE_SIZE / 2;
    if (h.side < 0) {
      ctx.drawImage(h.spr, 0, 0, half, SPRITE_SIZE, -s / 2, -s / 2, s / 2, s);
    } else {
      ctx.drawImage(h.spr, half, 0, half, SPRITE_SIZE, 0, -s / 2, s / 2, s);
    }
    ctx.restore();
  }

  // whole foods
  for (const f of game.foods) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    const s = f.r * 2;
    ctx.drawImage(sprite(f.emoji), -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  // particles
  for (const p of game.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // blade trail: the one acid-lime slash
  if (game.trail.length > 1) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      ctx.moveTo(game.trail[0].x, game.trail[0].y);
      for (let i = 1; i < game.trail.length; i++) ctx.lineTo(game.trail[i].x, game.trail[i].y);
      if (pass === 0) {
        ctx.strokeStyle = "rgba(200,245,66,0.25)";
        ctx.lineWidth = 14;
      } else {
        ctx.strokeStyle = "#c8f542";
        ctx.lineWidth = 4;
      }
      ctx.stroke();
    }
  }

  // floating text
  for (const f of game.floats) {
    const a = 1 - Math.pow(f.t / f.life, 2);
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.font = `${f.size}px Anton, Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#120a18";
    ctx.fillText(f.text, f.x + 2, f.y + 2);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // penalty flash
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255,84,112,${clamp(game.flash, 0, 0.5) * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ---------- game over & sharing ---------- */

function archetypeTitle() {
  let topId = null, topN = -1;
  for (const [id, n] of game.sliceTally) {
    if (n > topN) { topN = n; topId = id; }
  }
  if (!topId) return "The Unscathed. Somehow.";
  if (topId === "avocado") return "The Avocado Martyr";
  const food = selected.get(topId);
  return ARCHETYPES[food ? food.group : GROUPS.OTHER];
}

function tallyText() {
  const parts = [...game.sliceTally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => {
      const food = selected.get(id);
      const label = food ? food.label : id;
      return `${n} ${pluralize(label, n)}`;
    });
  return parts.join(", ");
}

function endGame() {
  game.running = false;
  cancelAnimationFrame(game.rafId);

  const prevBest = parseInt(lsGet(LS_HIGHSCORE) || "0", 10);
  const isBest = game.score > prevBest;
  if (isBest) lsSet(LS_HIGHSCORE, String(game.score));

  $("#over-archetype").textContent = archetypeTitle();
  $("#over-score").textContent = game.score;
  $("#over-stats").innerHTML =
    `<div class="stat"><b>${game.totalSliced}</b><span>foods avenged</span></div>` +
    `<div class="stat"><b>${game.maxCombo}x</b><span>max cross-reactivity combo</span></div>`;
  $("#over-tally").textContent = game.totalSliced
    ? "The record of grievances settled: " + tallyText() + "."
    : "Not one was avenged. They remain at large.";
  $("#over-newbest").hidden = !isBest;
  const shareBtn = $("#btn-share");
  shareBtn.textContent = "Share my vengeance";
  showScreen("over");
}

function shareText() {
  return `I sliced ${game.totalSliced} foods that DARED to make my mouth itch. OAS Ninja score: ${game.score} 🔪 Max cross-reactivity combo: ${game.maxCombo}x. I have never felt so seen. 🍑🍒`;
}

async function share() {
  const text = shareText();
  const btn = $("#btn-share");
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return; // user closed the sheet; not a failure
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "Copied. Make them witness it.";
  } catch {
    btn.textContent = "Copy failed. Screenshot your pain.";
  }
  setTimeout(() => { btn.textContent = "Share my vengeance"; }, 2200);
}

/* ---------- wire up ---------- */

$("#btn-begin").addEventListener("click", () => showScreen("picker"));
$("#btn-avenge").addEventListener("click", startGame);
$("#btn-add-custom").addEventListener("click", addCustom);
$("#custom-name").addEventListener("keydown", (e) => { if (e.key === "Enter") addCustom(); });
$("#custom-emoji").addEventListener("keydown", (e) => { if (e.key === "Enter") addCustom(); });
$("#btn-share").addEventListener("click", share);
$("#btn-again").addEventListener("click", startGame);
$("#btn-repick").addEventListener("click", () => showScreen("picker"));

restoreTriggers();
buildPicker();

const best = parseInt(lsGet(LS_HIGHSCORE) || "0", 10);
if (best > 0) {
  const line = $("#title-highscore");
  line.textContent = `Peak vengeance: ${best}`;
  line.hidden = false;
}
