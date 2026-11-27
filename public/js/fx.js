// ============================================================================
// 2. HTML5 Canvas 24动作粒子特效引擎 + 14种地质灾害真实大气模拟
// ============================================================================

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)");

const GEOLOGICAL_WEATHER = {
  "紫色地球事件": "purple",
  "休伦冰河期": "snow",
  "古新世始新世极热事件": "ember",
  "寒武纪生命大爆发": "life",
  "卡尼期洪积事件": "rain",
  "石炭纪雨林崩溃事件": "ember",
  "大氧化事件": "bubble",
  "泥盆纪海洋富营养化事件": "bubble",
  "西伯利亚火山大爆发": "ember",
  "小行星坠落": "meteor",
  "白垩纪末大灭绝": "meteor",
  "盘古大陆分裂": "split",
  "二叠纪末大灭绝": "meteor",
  "埃迪卡拉纪": "life",
  "志留纪生物多样性事件": "life",
  "早三叠世生物复苏事件": "life",
  "大奥陶纪生物辐射事件": "life"
};

const FACTION_PRESENTATION = {
  "寄生虫": { key: "parasite", icon: "parasite" },
  "食肉动物": { key: "carnivore", icon: "claw" },
  "食草动物": { key: "herbivore", icon: "shield" },
  "植物": { key: "plant", icon: "sprout" }
};

const WEATHER_PARTICLES = {
  snow: { count: 39, color: "#dcf8ff", size: 2.3, vx: 8, vy: 16 },
  ember: { count: 25, color: "#ffab57", size: 2.3, vx: 13, vy: -29 },
  rain: { count: 67, color: "#a3dfe9", size: 2, vx: -98, vy: 255 },
  purple: { count: 17, color: "#c48ef4", size: 7, vx: 10, vy: -6 },
  bubble: { count: 25, color: "#80ead4", size: 4.4, vx: 3, vy: -23 },
  life: { count: 28, color: "#f5e7a3", size: 2.8, vx: 8, vy: -18 },
  meteor: { count: 19, color: "#ffa177", size: 2.3, vx: -41, vy: 35 },
  split: { count: 16, color: "#e6a771", size: 3, vx: 11, vy: -17 },
  plague: { count: 25, color: "#a4a95f", size: 4.5, vx: -9, vy: -10 }
};

function measureCanvas(canvas, cap = 2) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(cap, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  return { width, height, ratio };
}

const IslandAtmosphere = {
  layers: [],
  frame: 0,
  lastTime: 0,
  key: "",
  _canvas: null,
  _ctx: null,
  _dims: null,
  invalidateSize() { this._dims = null; },
  configure(table, g) {
    const weather = GEOLOGICAL_WEATHER[g.currentEvent] || "";
    // The engine clears or replaces the previous round's environment after the era reveal.
    const earlyReveal = g.envBanner?.round === g.roundNum && ["era", "plague"].includes(g.envBanner.kind);
    const weatherVisible = earlyReveal ? "" : weather;
    const prosperous = g.prosperityMinStreak > 0 && !g.plantProsperityDisabled;
    const plague = g.envBanner?.kind === "era" && g.envBanner.round === g.roundNum ? "" : (g.currentPlague || "");
    table.dataset.era = g.currentEra || "";
    table.dataset.event = g.currentEvent || "";
    table.dataset.plague = g.currentPlague || "";
    table.dataset.weather = weatherVisible;
    table.toggleAttribute("data-outbreak", Boolean(plague));
    table.toggleAttribute("data-prosperity", prosperous);
    const key = `${weatherVisible}/${plague}/${prosperous}`;
    if (key === this.key) return;
    this.key = key;
    const modes = new Set([weatherVisible, plague ? "plague" : "", prosperous ? "life" : ""]);
    this.layers = [...modes].filter(Boolean).map(mode => ({
      mode,
      particles: Array.from({ length: WEATHER_PARTICLES[mode].count }, () => ({
        x: Math.random(), y: Math.random(), size: .45 + Math.random() * .9,
        alpha: .16 + Math.random() * .45, speed: .48 + Math.random() * .65, phase: Math.random() * Math.PI * 2
      }))
    }));
    this.schedule();
  },
  schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(time => this.draw(time));
  },
  draw(time) {
    this.frame = 0;
    const elapsed = Math.min(.075, (time - (this.lastTime || time)) / 1000);
    if (elapsed < .028 && this.lastTime && this.layers.length && !reducedMotion.matches) {
      this.schedule();
      return;
    }
    const canvas = this._canvas || (this._canvas = document.getElementById("table-ambient"));
    if (!canvas) return;
    const ctx = this._ctx || (this._ctx = canvas.getContext("2d"));
    const dims = this._dims || (this._dims = measureCanvas(canvas, 1.35));
    const { width, height, ratio } = dims;
    if (!width || !height) { this._dims = null; return; }
    this.lastTime = time;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const density = (width < 630 || document.body.classList.contains("short-landscape")) ? .45 : 1;
    for (const { mode, particles } of this.layers) {
      const style = WEATHER_PARTICLES[mode];
      ctx.strokeStyle = ctx.fillStyle = style.color;
      const count = Math.ceil(particles.length * density);
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const drift = Math.sin(time / 1200 + p.phase) * 9;
        p.x = (p.x + (style.vx * p.speed + drift) * elapsed / width + 1) % 1;
        p.y = (p.y + style.vy * p.speed * elapsed / height + 1) % 1;
        const x = p.x * width;
        const y = p.y * height;
        const r = p.size * style.size;
        const corner = Math.max(Math.abs(p.x - .5), Math.abs(p.y - .5)) * 2;
        ctx.globalAlpha = mode === "plague" ? p.alpha * corner ** 3 : p.alpha;
        ctx.beginPath();
        if (mode === "rain" || mode === "meteor") {
          ctx.moveTo(x, y);
          ctx.lineTo(x - style.vx * .065, y - style.vy * .065);
          ctx.lineWidth = r * .62;
          ctx.stroke();
        } else if (mode === "bubble" || mode === "plague") {
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.lineWidth = .85;
          ctx.stroke();
          if (mode === "plague") {
            ctx.beginPath();
            ctx.arc(x + r / 5, y - r / 4, r / 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.arc(x, y, r, 0, Math.PI * 2);
          if (mode === "purple") ctx.globalAlpha *= .30;
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (this.layers.length && !reducedMotion.matches) this.schedule();
  },
  reset() {
    cancelAnimationFrame(this.frame);
    this.frame = this.lastTime = 0;
    this.key = "";
    this.layers = [];
    this._dims = null;
    const canvas = this._canvas || document.getElementById("table-ambient");
    if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }
};
window.addEventListener("resize", () => IslandAtmosphere.invalidateSize());

function stageOffset(element, table) {
  let x = 0, y = 0;
  // Layout coordinates stay in table space even when the landscape shell is rotated.
  for (let node = element; node && node !== table; node = node.offsetParent) {
    x += node.offsetLeft + (node.offsetParent === table ? 0 : node.offsetParent?.clientLeft || 0);
    y += node.offsetTop + (node.offsetParent === table ? 0 : node.offsetParent?.clientTop || 0);
  }
  return { x, y };
}

function portraitPoint(card, table) {
  const portrait = card.querySelector(".portrait-box");
  const origin = stageOffset(portrait, table);
  return { x: origin.x + portrait.offsetWidth / 2, y: origin.y + portrait.offsetHeight / 2 };
}

function relationshipPath(from, to, panel, offset = 0) {
  const { left, top, right, bottom } = panel;
  // O(1) Liang-Barsky 线段与轴对齐矩形严格相交判定（替代19点采样循环）
  const crosses = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    let t0 = 0, t1 = 1;
    const clip = (p, q) => {
      if (p === 0) return q > 0;
      const r = q / p;
      if (p < 0) { if (r >= t1) return false; if (r > t0) t0 = r; }
      else { if (r <= t0) return false; if (r < t1) t1 = r; }
      return true;
    };
    return clip(-dx, a.x - left) && clip(dx, right - a.x) && clip(-dy, a.y - top) && clip(dy, bottom - a.y) && t0 < t1;
  };
  const commands = [["M", from.x, from.y]];
  if (crosses(from, to)) {
    const corners = [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }];
    const candidates = corners.flatMap((corner, i) => [[corner], [corner, corners[(i + 1) % 4]], [corner, corners[(i + 3) % 4]]]);
    let route = null;
    let length = Infinity;
    for (const turnPoints of candidates) {
      const points = [from, ...turnPoints, to];
      let distance = 0;
      for (let i = 1; i < points.length; i++) {
        if (crosses(points[i - 1], points[i])) { distance = Infinity; break; }
        distance += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      }
      if (distance < length) { route = points; length = distance; }
    }
    if (route) {
      const inset = (a, b) => {
        const ratio = Math.min(.25, 9 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)));
        return [a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio];
      };
      for (let i = 1; i < route.length - 1; i++) {
        const corner = route[i];
        commands.push(["L", ...inset(corner, route[i - 1])], ["Q", corner.x, corner.y, ...inset(corner, route[i + 1])]);
      }
      commands.push(["L", to.x, to.y]);
    }
  }
  if (commands.length === 1) commands.push(["Q", (from.x + to.x) / 2, (from.y + to.y) / 2 - 9, to.x, to.y]);
  return commands.map(([key, ...coords]) => key + coords.map(pos => (pos + offset).toFixed(1)).join(" ")).join(" ");
}

const RelationshipWeb = {
  focus: null,
  frame: 0,
  activeGame: null,
  markup: "",
  schedule(g = this.activeGame) {
    this.activeGame = g;
    if (this.frame || !g) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.activeGame) this.draw(this.activeGame);
    });
  },
  highlight(pid) {
    this.focus = pid;
    const svg = document.getElementById("table-web-svg");
    svg.classList.toggle("has-focus", pid !== null);
    for (const path of svg.children) {
      path.classList.toggle("is-related", path.dataset.from === String(pid) || path.dataset.to === String(pid));
    }
  },
  draw(g) {
    const table = document.getElementById("eco-table");
    const svg = document.getElementById("table-web-svg");
    const living = new Map(g.players.filter(p => p.alive).map(p => [p.pid, p]));
    const points = new Map([...table.querySelectorAll(".species-card")].map(card => [Number(card.dataset.pid), portraitPoint(card, table)]));
    svg.setAttribute("viewBox", `0 0 ${table.clientWidth} ${table.clientHeight}`);
    const compass = document.getElementById("table-center");
    const origin = stageOffset(compass, table);
    const clearance = 8;
    const panel = {
      left: origin.x - clearance, top: origin.y - clearance,
      right: origin.x + compass.offsetWidth + clearance, bottom: origin.y + compass.offsetHeight + clearance
    };
    const edges = new Map();
    const add = (type, a, b) => {
      if (!living.has(b) || a === b) return;
      const key = type + ":" + Math.min(a, b) + ":" + Math.max(a, b);
      edges.set(key, { type, a, b });
    };
    for (const p of living.values()) {
      add("obligate", p.pid, p.obligatePartnerId);
      add("facultative", p.pid, p.facultativePartnerId);
      if (window.GameIds?.isParasite(p)) {
        add("final", p.pid, p.finalHostId);
        p.intermediateHostIds.forEach(pid => add("intermediate", p.pid, pid));
      }
    }
    const markup = [...edges.values()].map(({ type, a, b }) => {
      const from = points.get(a);
      const to = points.get(b);
      if (!from || !to) return "";
      const path = relationshipPath(from, to, panel, type === "obligate" ? -2 : 0);
      const second = type === "obligate" ? " " + relationshipPath(from, to, panel, 2) : "";
      return `<path class="web-edge web-${type}" data-from="${a}" data-to="${b}" d="${path}${second}"/>`;
    }).join("");
    if (markup !== this.markup) {
      this.markup = markup;
      svg.innerHTML = markup;
      this.highlight(this.focus);
    }
  },
  reset() {
    this.activeGame = null;
    this.markup = "";
    this.highlight(null);
    document.getElementById("table-web-svg").replaceChildren();
  }
};

const TableFX = {
  particles: [],
  rings: [],
  bolts: [],
  timers: new Set(),
  frame: 0,
  _canvas: null,
  _ctx: null,
  _mistSprites: new Map(),

  _getMistSprite(color) {
    let sprite = this._mistSprites.get(color);
    if (sprite) return sprite;
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "00");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);
    this._mistSprites.set(color, sprite);
    return sprite;
  },

  later(callback, duration) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      callback();
    }, duration);
    this.timers.add(timer);
    return timer;
  },

  ring(point, color, radius = 64, delay = 0) {
    if (reducedMotion.matches) return;
    this.rings.push({ point, color, radius, start: performance.now() + delay });
    this.start();
  },

  burst(point, color, count, mode = "spark", destination = null) {
    if (reducedMotion.matches) return;
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + Math.random() * .45;
      const speed = 16 + Math.random() * (mode === "mist" ? 43 : 104);
      this.particles.push({
        x: point.x + (mode === "leaf" ? (Math.random() - .5) * 42 : 0), y: point.y,
        vx: mode === "leaf" ? Math.cos(angle) * 16 : Math.cos(angle) * speed,
        vy: mode === "leaf" ? -speed : mode === "feather" ? -speed * .24 : Math.sin(angle) * speed,
        size: mode === "mist" ? 12 + Math.random() * 21 : 1.4 + Math.random() * 3,
        start: now, ttl: .35 + Math.random() * .44, color, mode, destination
      });
    }
    this.start();
  },

  bolt(from, control, to, color, duration) {
    if (reducedMotion.matches) return;
    this.bolts.push({ from, control, to, color, duration, start: performance.now() });
    this.start();
  },

  start() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(time => this.draw(time));
  },

  draw(time) {
    this.frame = 0;
    const canvas = this._canvas || (this._canvas = document.getElementById("table-fx-canvas"));
    if (!canvas) return;
    const ctx = this._ctx || (this._ctx = canvas.getContext("2d"));
    const { width, height, ratio } = measureCanvas(canvas);
    if (!width || !height) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    this.rings = this.rings.filter(ring => {
      const t = (time - ring.start) / 560;
      if (t < 0) return true;
      if (t >= 1) return false;
      ctx.globalAlpha = (1 - t) * .75;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = (1 - t) * 2.2 + .5;
      ctx.beginPath();
      ctx.ellipse(ring.point.x, ring.point.y, 5 + ring.radius * t, 4 + ring.radius * .61 * t, 0, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    });

    this.particles = this.particles.filter(particle => {
      const elapsed = (time - particle.start) / 1000;
      const t = Math.max(0, elapsed / particle.ttl);
      if (t >= 1) return false;
      const { x, y, vx, vy, size, color, mode, destination } = particle;
      let px = x + vx * elapsed;
      let py = y + vy * elapsed;
      if (destination) {
        px += (destination.x - x) * t + vx * -elapsed * t;
        py += (destination.y - y) * t - Math.sin(t * Math.PI) * 35 + vy * -elapsed * t;
      }
      if (mode === "feather") {
        px += Math.sin(t * 8) * 12;
        py += elapsed * elapsed * 165;
      }
      ctx.globalAlpha = (1 - t) * (mode === "mist" ? .45 : .88);
      if (mode === "mist") {
        const radius = size * (1 + t);
        const sprite = this._getMistSprite(color);
        ctx.drawImage(sprite, px - radius, py - radius, radius * 2, radius * 2);
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(px, py, size * (mode === "feather" ? 2.25 : 1),
          size * (mode === "leaf" || mode === "feather" ? .42 : 1), mode === "feather" ? t * 3 : vx / 26, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    });

    this.bolts = this.bolts.filter(bolt => {
      const t = Math.max(0, (time - bolt.start) / bolt.duration);
      if (t >= 1) return false;
      for (let trail = 4; trail >= 0; trail--) {
        const point = pointOnArc(bolt.from, bolt.control, bolt.to, Math.max(0, t - trail * .037));
        ctx.globalAlpha = 1 - trail * .18;
        ctx.fillStyle = trail === 0 ? "#fff3d5" : bolt.color;
        if (!coarsePointer.matches) {
          ctx.shadowColor = bolt.color;
          ctx.shadowBlur = 10 * ratio;
        }
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5 - trail * .78, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      return true;
    });
    ctx.globalAlpha = 1;
    if (this.rings.length || this.particles.length || this.bolts.length) this.start();
  },

  reset() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.rings = [];
    this.particles = [];
    this.bolts = [];
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    document.getElementById("table-fx-svg").replaceChildren();
    document.getElementById("dice-duel-stage").classList.add("hidden");
    const canvas = document.getElementById("table-fx-canvas");
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }
};

function pointOnArc(from, control, to, t) {
  const a = (1 - t) ** 2;
  const b = 2 * (1 - t) * t;
  const c = t ** 2;
  return { x: a * from.x + b * control.x + c * to.x, y: a * from.y + b * control.y + c * to.y };
}

function addStageGraphic(svg, markup, ttl) {
  const graphic = document.createElementNS("http://www.w3.org/2000/svg", "g");
  graphic.innerHTML = markup;
  svg.append(graphic);
  TableFX.later(() => graphic.remove(), ttl);
  return graphic;
}

function showDiceDuel(g, act) {
  const stage = document.getElementById("dice-duel-stage");
  const faces = [document.getElementById("dice-p1-face"), document.getElementById("dice-p2-face")];
  const values = [act.meta.r1, act.meta.r2];
  document.getElementById("dice-p1-name").textContent = g.players.find(p => p.pid === act.actorPid).name;
  document.getElementById("dice-p2-name").textContent = g.players.find(p => p.pid === act.targetPid).name;
  stage.dataset.roll = String(act.id);
  stage.classList.remove("hidden");
  const showResult = () => faces.forEach((face, i) => {
    face.textContent = values[i];
    face.dataset.result = values[i] === values[1 - i] ? "tie" : values[i] > values[1 - i] ? "win" : "loss";
  });
  if (reducedMotion.matches) showResult();
  else {
    faces.forEach((face, i) => {
      delete face.dataset.result;
      face.getAnimations().forEach(animation => animation.cancel());
      face.animate([
        { transform: `perspective(160px) rotateX(0) rotateZ(${i ? 22 : -22}deg) scale(.75)` },
        { transform: "perspective(160px) rotateX(155deg) rotateY(42deg) translateY(-13px) scale(1.25)" },
        { transform: "perspective(160px) rotateX(320deg) rotateY(-22deg) translateY(3px)" },
        { transform: "perspective(160px) rotateX(360deg) rotateY(0) translateY(0)" }
      ], { duration: 340, easing: "cubic-bezier(.2,.65,.3,1)" });
    });
    for (let step = 0; step < 5; step++) {
      TableFX.later(() => {
        if (stage.dataset.roll === String(act.id)) faces.forEach(face => { face.textContent = 1 + Math.floor(Math.random() * 6); });
      }, step * 62);
    }
    TableFX.later(() => { if (stage.dataset.roll === String(act.id)) showResult(); }, 340);
  }
  TableFX.later(() => { if (stage.dataset.roll === String(act.id)) stage.classList.add("hidden"); }, 1130);
}

function impactBadge(card, symbol, color) {
  const portrait = card.querySelector(".portrait-box");
  const emblem = document.createElement("span");
  emblem.className = "fx-emblem-burst";
  emblem.setAttribute("aria-hidden", "true");
  emblem.style.setProperty("--impact", color);
  emblem.innerHTML = getFxSvgGlyph(symbol, 18);
  portrait.appendChild(emblem);
  TableFX.later(() => emblem.remove(), 600);
}

function stageQuake(table) {
  if (reducedMotion.matches) return;
  table.classList.remove("anim-quake");
  void table.offsetWidth;
  table.classList.add("anim-quake");
}

function trigger23ActionFx(g, act) {
  const table = document.getElementById("eco-table");
  const svg = document.getElementById("table-fx-svg");
  const fromEl = table.querySelector(`[data-pid="${act.actorPid}"]`);
  const toEl = act.targetPid == null ? fromEl : table.querySelector(`[data-pid="${act.targetPid}"]`);
  if (!fromEl || !toEl) return;
  const from = portraitPoint(fromEl, table);
  const to = portraitPoint(toEl, table);
  const actor = g.players.find(p => p.pid === act.actorPid);
  const type = act.animType || act.symbol;
  const self = fromEl === toEl;
  const obligate = act.symbol === "bond" && actor?.obligatePartnerId === act.targetPid;
  const colors = { sword: "#fa666f", parasite: "#bc86f6", dice: "#efa956", bond: "#76e4cb", shield: "#a7dff7", cross: "#83e3ac", toxin: "#abef57" };
  const special = { root_expansion: "#64dc87", hatch_egg: "#ffda89", photosynthesis: "#ffe2a1", psych_war: "#c499fb", desperate_counter: "#f5c478", migrate: "#e9c28e", self_clean: "#b0f3f4", bird_fly: "#c6e6ff", stealth_ambush: "#b968ff" };
  const roleStrike = type === "sword" && ({ "食草动物": "#e8bc80", "植物": "#82e2a7" })[actor?.role];
  const color = special[type] || roleStrike || (obligate ? "#f7ce82" : colors[act.symbol]) || "#f0c975";
  const strandLight = { parasite: "#ecd2ff", bond: obligate ? "#fff0b5" : "#bbfff1", root_expansion: "#a5f7af" };
  const eraGlow = getComputedStyle(table).getPropertyValue("--era-light").trim();
  const claw = (window.GameIds?.isCarnivore(actor) && type === "sword") || type === "stealth_ambush";
  const helix = ["parasite", "bond", "root_expansion"].includes(type);

  svg.setAttribute("viewBox", `0 0 ${table.clientWidth} ${table.clientHeight}`);
  if (type === "competition" && act.meta) showDiceDuel(g, act);
  const strike = () => {
    if (!toEl.isConnected) return;
    const shield = act.symbol === "shield";
    const glyph = ({ self_clean: "clean", hatch_egg: "egg", bird_fly: "feather", root_expansion: "sprout", photosynthesis: "sun" })[type] || act.symbol;
    impactBadge(shield ? fromEl : toEl, glyph, color);
    TableFX.ring(to, color, type === "desperate_counter" ? 88 : 62);
    TableFX.ring(to, eraGlow, 72, 108);

    if (type === "bird_fly") {
      const portrait = fromEl.querySelector(".portrait-box");
      portrait.classList.add("anim-fly");
      TableFX.later(() => portrait.classList.remove("anim-fly"), 680);
      TableFX.burst(from, color, 17, "feather");
      addStageGraphic(svg, `<g transform="translate(${from.x - 29} ${from.y - 29})" color="${color}" class="fx-beam">${getFxSvgGlyph("feather", 58)}</g>`, 800);
    } else if (claw) {
      stageQuake(table);
      const portrait = toEl.querySelector(".portrait-box");
      portrait.classList.add("anim-hit", "impact-freeze");
      TableFX.later(() => portrait.classList.remove("impact-freeze"), 80);
      TableFX.later(() => portrait.classList.remove("anim-hit"), 420);
      TableFX.burst(to, "#ff5369", 28);
      addStageGraphic(svg, `<g transform="translate(${to.x - 31} ${to.y - 27})" filter="url(#fx-glow)">
        <path class="claw-stroke" d="M10 9 Q28 16 49 47" stroke="#fb7a8b" stroke-width="3.6"/>
        <path class="claw-stroke" style="animation-delay:42ms" d="M19 3 Q40 15 58 41" stroke="#ffe4de" stroke-width="2.4"/>
        <path class="claw-stroke" style="animation-delay:84ms" d="M4 19 Q21 28 39 52" stroke="#ff4368" stroke-width="3.2"/>
      </g>`, 520);
    } else if (type === "root_expansion" || (type === "parasite" && act.kind === "attack")) {
      TableFX.burst(to, color, 13, type === "root_expansion" ? "leaf" : "spark", from);
      TableFX.burst(to, color, 13, "mist");
      if (type === "root_expansion") TableFX.burst(from, "#b9fac2", 9, "leaf", to);
    } else if (act.symbol === "toxin") {
      TableFX.burst(to, color, 23, "mist");
      TableFX.burst(to, "#e1ffc3", 10);
    } else if (type === "photosynthesis") {
      TableFX.burst(from, "#98f2af", 24, "leaf");
      addStageGraphic(svg, `<path class="fx-beam" d="M${from.x - 16} ${from.y - 110} L${from.x + 16} ${from.y - 110} L${from.x + 26} ${from.y + 3} L${from.x - 26} ${from.y + 3}Z" fill="url(#fx-sunlight)"/>`, 800);
    } else if (type === "hatch_egg") {
      TableFX.burst(from, "#ffe1a1", 27);
      TableFX.ring(from, "#f3b74c", 44, 70);
    } else if (shield || type === "desperate_counter") {
      TableFX.ring(from, color, 54, 62);
      if (type === "psych_war") TableFX.ring(to, "#eeaeff", 94, 134);
      TableFX.burst(shield ? from : to, color, 20, type === "self_clean" ? "leaf" : "spark");
    } else {
      const particleShape = act.kind === "heal" || act.symbol === "bond" || (roleStrike && window.GameIds?.isPlant(actor)) ? "leaf" : "spark";
      TableFX.burst(to, color, 20, particleShape);
      if (act.symbol === "bond") {
        TableFX.ring(from, color, 65);
        TableFX.ring(from, eraGlow, 72, 88);
      }
    }
  };

  if (self || reducedMotion.matches) {
    strike();
    return;
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const arcColor = act.meta?.arcTone === "violet" ? colors.parasite : color;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const height = Math.min(135, Math.max(27, distance * .32), (from.y + to.y) * .46 + 4);
  const control = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - height };
  const path = `M${from.x} ${from.y} Q${control.x} ${control.y} ${to.x} ${to.y}`;
  const strands = helix ? [-1, 1].map(side => {
    const segments = 42;
    const wave = Array.from({ length: segments + 1 }, (_, i) => {
      const t = i / segments;
      const point = pointOnArc(from, control, to, t);
      const offset = Math.sin(t * Math.PI * 8) * Math.sin(t * Math.PI) * 8 * side;
      return `${i ? "L" : "M"}${point.x - dy / distance * offset} ${point.y + dx / distance * offset}`;
    }).join(" ");
    return `<path class="fx-trail" d="${wave}" stroke="${side === 1 ? color : strandLight[type]}" stroke-width="1.9"/>`;
  }).join("") : `<path class="fx-trail" d="${path}" stroke="${arcColor}" stroke-width="2.8"/>`;

  addStageGraphic(svg, `
    <path class="fx-trail" d="M${from.x} ${from.y + 14} L${to.x} ${to.y + 14}" stroke="#030b0eaa" stroke-width="7" filter="url(#fx-glow)"/>
    <g filter="url(#fx-glow)">
      <path class="fx-trail" d="${path}" stroke="${eraGlow}" stroke-opacity=".32" stroke-width="6"/>
      ${strands}
    </g>`, 740);
  const travel = Math.min(310, 138 + distance * .28);
  TableFX.bolt(from, control, to, arcColor, travel);
  TableFX.later(strike, travel);
}

