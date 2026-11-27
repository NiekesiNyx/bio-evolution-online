// ============================================================================
// 3. 音效、悬停弹窗与通用工具
// ============================================================================

// 声音引擎已升级并独立至 /audio-engine.js (window.Sound)

function fmtHp(v) { return Number.isInteger(v) ? String(v) : Number(v).toFixed(1); }
function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, s => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[s]));
}
function fmtTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

const Popover = {
  owner: null,
  timer: 0,
  show(point, title, bodyHtml, owner = null) {
    const pop = document.getElementById("hover-popover");
    clearTimeout(this.timer);
    this.owner = owner;
    pop.toggleAttribute("data-interactive", Boolean(owner));
    document.getElementById("hover-popover-title").textContent = title;
    document.getElementById("hover-popover-body").innerHTML = bodyHtml;
    pop.scrollTop = 0;
    pop.classList.remove("hidden");
    const bounds = this.bounds();
    if (owner) {
      const box = this.ownerBox(owner);
      const width = pop.offsetWidth;
      // Place the interactive panel beside its card so the pointer can enter it.
      const left = box.right + width + 12 < bounds.width ? box.right + 5 : box.left - width - 5;
      this.position(left, box.top);
    } else this.move(point);
  },
  bounds() {
    if (document.body.classList.contains("force-landscape")) {
      const shell = document.getElementById("landscape-shell");
      return { width: shell.clientWidth, height: shell.clientHeight };
    }
    return { width: window.innerWidth, height: window.innerHeight };
  },
  ownerBox(owner) {
    const rect = owner.getBoundingClientRect();
    if (!document.body.classList.contains("force-landscape")) return rect;
    // Map rotated screen rect back into #landscape-shell local coordinates.
    const left = rect.top;
    const top = window.innerWidth - rect.right;
    return { left, top, right: left + rect.height, bottom: top + rect.width };
  },
  position(left, top) {
    const pop = document.getElementById("hover-popover");
    const bounds = this.bounds();
    const w = this._w || pop.offsetWidth;
    const h = this._h || pop.offsetHeight;
    pop.style.left = `${Math.max(10, Math.min(left, bounds.width - w - 10))}px`;
    pop.style.top = `${Math.max(10, Math.min(top, bounds.height - h - 10))}px`;
  },
  move(evt) {
    const pop = document.getElementById("hover-popover");
    if (pop.classList.contains("hidden") || this.owner) return;
    const bounds = this.bounds();
    const forced = document.body.classList.contains("force-landscape");
    const cx = forced ? evt.clientY : evt.clientX;
    const cy = forced ? (window.innerWidth - evt.clientX) : evt.clientY;
    const pad = 14;
    const w = this._w || (this._w = pop.offsetWidth);
    const h = this._h || (this._h = pop.offsetHeight);
    const x = cx + w + pad < bounds.width ? cx + pad : cx - w - pad;
    const y = cy + h + pad < bounds.height ? cy + pad : cy - h - pad;
    this.position(x, y);
  },
  deferHide(owner) {
    if (this.owner !== owner) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.owner === owner) this.hide(); }, 240);
  },
  hide() {
    clearTimeout(this.timer);
    this.owner = null;
    this._w = 0; this._h = 0;
    document.getElementById("hover-popover").classList.add("hidden");
    RelationshipWeb.highlight(null);
  },
  initialize() {
    const pop = document.getElementById("hover-popover");
    pop.addEventListener("pointerenter", () => {
      clearTimeout(this.timer);
      if (this.owner) RelationshipWeb.highlight(Number(this.owner.dataset.pid));
    });
    pop.addEventListener("pointerleave", () => this.deferHide(this.owner));
    document.addEventListener("pointerdown", event => {
      if (this.owner && !this.owner.contains(event.target) && !pop.contains(event.target)) this.hide();
    });
    window.addEventListener("resize", () => this.hide());
  }
};
const _hoverMediaQuery = window.matchMedia("(hover: hover)");
function bindPopover(el, title, bodyHtml) {
  el.addEventListener("contextmenu", event => event.preventDefault());
  el.addEventListener("mouseenter", event => {
    if (_hoverMediaQuery.matches) Popover.show(event, title, bodyHtml);
  });
  el.addEventListener("mousemove", event => {
    if (_hoverMediaQuery.matches) Popover.move(event);
  });
  el.addEventListener("mouseleave", () => Popover.hide());
  el.addEventListener("focus", () => {
    if (!_hoverMediaQuery.matches) return;
    const rect = el.getBoundingClientRect();
    Popover.show({ clientX: rect.right, clientY: rect.top }, title, bodyHtml);
  });
  el.addEventListener("blur", () => Popover.hide());

  // 移动端长按显示技能描述文本框，阻止系统选中/复制文字与误触执行技能
  let pressTimer = 0;
  let longPressTriggered = false;
  let startX = 0, startY = 0;

  el.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    longPressTriggered = false;
    const t = event.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      longPressTriggered = true;
      Popover.show({ clientX: startX, clientY: startY }, title, bodyHtml, el);
    }, 320);
  }, { passive: true });

  el.addEventListener("touchmove", event => {
    if (!pressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
      clearTimeout(pressTimer);
      pressTimer = 0;
    }
  }, { passive: true });

  const endPress = (event) => {
    clearTimeout(pressTimer);
    pressTimer = 0;
    if (longPressTriggered) {
      event.preventDefault();
      el.dataset.suppressClickUntil = String(Date.now() + 450);
    }
  };
  el.addEventListener("touchend", endPress, { passive: false });
  el.addEventListener("touchcancel", () => {
    clearTimeout(pressTimer);
    pressTimer = 0;
  }, { passive: true });
  el.addEventListener("click", event => {
    if (Number(el.dataset.suppressClickUntil || 0) > Date.now()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
}

function saveSession(code, token, name) { try { localStorage.setItem("bio_evo_session", JSON.stringify({ code, token, name })); } catch (e) {} }
function loadSession() { try { const raw = localStorage.getItem("bio_evo_session"); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
function clearSession() { try { localStorage.removeItem("bio_evo_session"); } catch (e) {} }
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("已复制邀请链接，发给好友即可加入！")).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}
function fallbackCopy(text) {
  const ta = document.createElement("textarea"); ta.value = text;
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); showToast("已复制邀请链接！"); } catch (e) { showToast("请手动复制地址栏链接"); }
  document.body.removeChild(ta);
}

