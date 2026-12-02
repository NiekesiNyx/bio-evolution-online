// ============================================================================
// 6. 等待室、全岛地质灾害模拟、2.5D 卡牌桌面与 24 动作专属特效
// ============================================================================


// ============================================================================
// 直接效果悬停/长按预览引擎（仅模拟直接数值变化，不触发灭绝/连带灭绝，随机判定以 ? 显示）
// ============================================================================
const ActionPreview = {
  _clearTimer: 0,
  _affectedCards: [],
  _hintedCards: [],

  clear() {
    clearTimeout(this._clearTimer);
    this._clearTimer = 0;
    for (const card of this._affectedCards) {
      card.classList.remove("preview-affected", "preview-uncertain-card");
      card.querySelectorAll(".preview-badge").forEach(el => el.remove());
      const hpNum = card._parts?.hpNumber;
      if (hpNum && hpNum.dataset.origHpText !== undefined) {
        hpNum.textContent = hpNum.dataset.origHpText;
        hpNum.classList.remove("hp-num-preview-loss", "hp-num-preview-gain", "hp-num-preview-uncertain");
        delete hpNum.dataset.origHpText;
      }
      const hpSlot = card._parts?.hpSlot;
      if (hpSlot && hpSlot.dataset.origHpHtml !== undefined) {
        hpSlot.innerHTML = hpSlot.dataset.origHpHtml;
        delete hpSlot.dataset.origHpHtml;
      }
    }
    this._affectedCards = [];
    for (const card of this._hintedCards) {
      card.classList.remove("preview-valid-hint");
    }
    this._hintedCards = [];
  },

  _renderPreviewHealth(curHp, simHp, uncertain) {
    const fillAt = (hp, i) => Math.max(0, Math.min(1, hp - i));
    const barColor = curHp <= 1.5 ? "#c44d5a" : curHp <= 3 ? "#dbaa53" : "#63c69e";
    const cells = Array.from({ length: 6 }, (_, i) => {
      const curFill = fillAt(curHp, i);
      if (uncertain) {
        return `<span class="hp-segment hp-seg-uncertain" style="--hp-fill:${curFill};--hp-before:${curFill}"></span>`;
      }
      const simFill = fillAt(simHp, i);
      if (simFill < curFill) {
        return `<span class="hp-segment hp-seg-sim-loss" style="--hp-fill:${simFill};--hp-sim-from:${curFill}"></span>`;
      }
      if (simFill > curFill) {
        return `<span class="hp-segment hp-seg-sim-gain" style="--hp-fill:${curFill};--hp-sim-to:${simFill}"></span>`;
      }
      return `<span class="hp-segment" style="--hp-fill:${curFill};--hp-before:${curFill}"></span>`;
    }).join("");
    return `<div class="hp-track hp-track-preview" aria-hidden="true" style="--hp-ink:${barColor}">${cells}</div>`;
  },

  _applyCardPreview(p, opts) {
    const card = specimenCards.get(p.pid);
    if (!card || !card._parts) return;
    card.classList.add("preview-affected");
    if (opts.uncertain) card.classList.add("preview-uncertain-card");
    if (!this._affectedCards.includes(card)) this._affectedCards.push(card);

    const portrait = card.querySelector(".portrait-box");
    if (portrait && opts.badge) {
      portrait.querySelectorAll(".preview-badge").forEach(el => el.remove());
      const badge = document.createElement("span");
      badge.className = "preview-badge";
      badge.dataset.tone = opts.tone || (opts.uncertain ? "uncertain" : (opts.delta < 0 ? "loss" : (opts.delta > 0 ? "gain" : "info")));
      badge.textContent = opts.badge;
      portrait.appendChild(badge);
    }

    if (opts.uncertain || typeof opts.delta === "number") {
      const hpNum = card._parts.hpNumber;
      const hpSlot = card._parts.hpSlot;
      if (hpNum && hpNum.dataset.origHpText === undefined) {
        hpNum.dataset.origHpText = hpNum.textContent;
      }
      if (hpSlot && hpSlot.dataset.origHpHtml === undefined) {
        hpSlot.dataset.origHpHtml = hpSlot.innerHTML;
      }
      if (opts.uncertain) {
        if (hpNum) {
          hpNum.textContent = `${fmtHp(p.hp)} → ?`;
          hpNum.classList.add("hp-num-preview-uncertain");
        }
        if (hpSlot) hpSlot.innerHTML = this._renderPreviewHealth(p.hp, p.hp, true);
      } else if (typeof opts.delta === "number" && opts.delta !== 0) {
        const simHp = Math.max(0, Math.min(6, +(p.hp + opts.delta).toFixed(2)));
        if (hpNum) {
          hpNum.textContent = `${fmtHp(p.hp)} → ${fmtHp(simHp)}`;
          hpNum.classList.add(opts.delta < 0 ? "hp-num-preview-loss" : "hp-num-preview-gain");
        }
        if (hpSlot) hpSlot.innerHTML = this._renderPreviewHealth(p.hp, simHp, false);
      }
    }
  },

  previewActionButton(g, actionType, validTargets = [], autoClearMs = 0) {
    this.clear();
    if (!g) return;
    const actor = g.players.find(p => p.isSelf) || (g.activePid != null ? g.players.find(p => p.pid === g.activePid) : null);
    if (!actor || !actor.alive) return;

    if (actionType === "reproduce") {
      this._applyCardPreview(actor, { delta: 2, badge: "下回合 +2", tone: "gain" });
    } else if (actionType === "migrate") {
      const parasitized = g.players.some(x => x.alive && window.GameIds?.isParasite(x) && (x.finalHostId === actor.pid || (x.intermediateHostIds || []).includes(actor.pid)));
      const mHeal = g.migrateHealAmt != null ? g.migrateHealAmt : 3;
      if (parasitized) this._applyCardPreview(actor, { delta: mHeal, badge: `防寄生 下回合 +${mHeal}`, tone: "gain" });
      else this._applyCardPreview(actor, { badge: "3回合防寄生", tone: "info" });
    } else if (actionType === "self_clean") {
      this._applyCardPreview(actor, { badge: "下回合免寄生", tone: "info" });
    } else if (actionType === "parasitic_spec") {
      this._applyCardPreview(actor, { badge: "转为寄生虫", tone: "info" });
    } else if (actionType === "end_turn") {
      if (actor.hasPhotosynthesis) {
        this._applyCardPreview(actor, { delta: 1, badge: "光合 +1", tone: "gain" });
      } else if (window.GameIds?.isPlant(actor) && (actor.facultativePartnerId !== null || actor.obligatePartnerId !== null)) {
        this._applyCardPreview(actor, { delta: 0, badge: "光合 +1 / 分流 -1", tone: "info" });
      }
    } else if (Array.isArray(validTargets) && validTargets.length > 0) {
      for (const pid of validTargets) {
        const card = specimenCards.get(pid);
        if (card) {
          card.classList.add("preview-valid-hint");
          this._hintedCards.push(card);
        }
      }
    }

    if (autoClearMs > 0) {
      this._clearTimer = setTimeout(() => this.clear(), autoClearMs);
    }
  },

  previewTarget(g, actionType, targetPid, autoClearMs = 0) {
    this.clear();
    if (!g) return;
    const actor = g.players.find(p => p.isSelf) || (g.activePid != null ? g.players.find(p => p.pid === g.activePid) : null);
    const target = g.players.find(p => p.pid === targetPid);
    if (!actor || !target || !target.alive) return;

    if (actionType === "compete") {
      this._applyCardPreview(actor, { uncertain: true, badge: "骰子 ?", tone: "uncertain" });
      this._applyCardPreview(target, { uncertain: true, badge: "骰子 ?", tone: "uncertain" });
    } else if (actionType === "animal_prey") {
      const isAmbush = actor.stealthAmbushTargetId === target.pid && actor.stealthAmbushRound === g.roundNum;
      if (isAmbush) {
        this._applyCardPreview(target, { delta: -3, badge: "伏击 -3", tone: "loss" });
        this._applyCardPreview(actor, { delta: 2, badge: "伏击 +2", tone: "gain" });
      } else if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
        this._applyCardPreview(actor, { badge: "被贝壳抵御", tone: "info" });
      } else {
        const hasRandomDodge =
          target.species === "鸟类" ||
          (window.GameIds?.isSpecies(target, GameIds.SPECIES.ANNELID) && window.GameIds?.isTaxon(actor, GameIds.TAXON.INVERTEBRATE)) ||
          target.species === "被子植物" ||
          (window.GameIds?.isPlant(target) && Array.isArray(target.learnedToxins) && target.learnedToxins.includes(actor.species));
        if (hasRandomDodge) {
          this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
          this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
        } else {
          let baseDmg = 1.0;
          if (window.GameIds?.isSpecies(actor, GameIds.SPECIES.AMPHIBIAN) && window.GameIds?.isTaxon(target, GameIds.TAXON.INVERTEBRATE)) baseDmg += 1.0;
          if (window.GameIds?.isSpecies(actor, GameIds.SPECIES.MAMMAL) && window.GameIds?.isTaxon(target, GameIds.TAXON.VERTEBRATE)) baseDmg += 1.0;
          this._applyCardPreview(target, { delta: -baseDmg, badge: `-${fmtHp(baseDmg)}`, tone: "loss" });
          this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
        }
      }
    } else if (actionType === "parasite_feed") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else if (target.learnedImmuneCount > 0 || target.learnedRepellentCount > 0) {
        this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
        this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
      } else {
        const isFinal = actor.finalHostId === target.pid;
        const dmg = isFinal ? 0.5 : 1.0;
        this._applyCardPreview(target, { delta: -dmg, badge: `-${fmtHp(dmg)}`, tone: "loss" });
        this._applyCardPreview(actor, { delta: 0.5, badge: "+0.5", tone: "gain" });
      }
    } else if (actionType === "carnivore_plant") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else if (target.species === "鸟类") {
        this._applyCardPreview(target, { uncertain: true, badge: "?", tone: "uncertain" });
        this._applyCardPreview(actor, { uncertain: true, badge: "?", tone: "uncertain" });
      } else {
        this._applyCardPreview(target, { delta: -1, badge: "-1", tone: "loss" });
        this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
      }
    } else if (actionType === "root_expansion") {
      if (target.hasShell) {
        this._applyCardPreview(target, { badge: "贝壳抵御 (0)", tone: "info" });
      } else {
        this._applyCardPreview(target, { delta: -1, badge: "-1", tone: "loss" });
        this._applyCardPreview(actor, { delta: 1, badge: "+1", tone: "gain" });
      }
    } else if (actionType === "stealth_ambush") {
      this._applyCardPreview(target, { badge: "下回合伏击 -3", tone: "info" });
      this._applyCardPreview(actor, { badge: "暗中蓄力", tone: "info" });
    } else if (actionType === "brood_parasitism") {
      this._applyCardPreview(target, { badge: "2回合后 -1", tone: "info" });
      this._applyCardPreview(actor, { badge: "2回合后 +2", tone: "gain" });
    } else if (actionType === "psych_war") {
      this._applyCardPreview(target, { badge: "下回合禁捕", tone: "info" });
    } else if (actionType === "symbiosis_facultative") {
      this._applyCardPreview(target, { badge: "邀约兼性 ?", tone: "uncertain" });
      this._applyCardPreview(actor, { badge: "待回应 ?", tone: "uncertain" });
    } else if (actionType === "symbiosis_obligate") {
      this._applyCardPreview(target, { badge: "邀约专性 ?", tone: "uncertain" });
      this._applyCardPreview(actor, { badge: "待回应 ?", tone: "uncertain" });
    } else if (actionType === "host_switch" || actionType === "host_succession") {
      this._applyCardPreview(target, { badge: "设为终宿主", tone: "info" });
    }

    if (autoClearMs > 0) {
      this._clearTimer = setTimeout(() => this.clear(), autoClearMs);
    }
  }
};

function syncSelectedActionButtons() {
  const box = document.getElementById("action-buttons");
  if (!box) return;
  const activeType = pendingTargetPick ? pendingTargetPick.actionType : null;
  box.querySelectorAll("button[data-tut-action]").forEach(btn => {
    btn.classList.toggle("is-selected-action", Boolean(activeType && btn.dataset.tutAction === activeType));
  });
}

function cancelPendingTargetPick(silent = false) {
  if (!pendingTargetPick) return false;
  const prevLabel = pendingTargetPick.label || "";
  pendingTargetPick = null;
  ActionPreview.clear();
  document.getElementById("target-prompt")?.classList.add("hidden");
  syncSelectedActionButtons();
  if (state && state.game) renderIslandBoard(state.game);
  if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
  if (!silent && prevLabel) showToast(`已取消${prevLabel}`);
  return true;
}

function bindActionPreviewTriggers(button, actionType, validTargets = []) {
  button.addEventListener("mouseenter", () => {
    if (_hoverMediaQuery.matches && state?.game && !button.disabled) {
      ActionPreview.previewActionButton(state.game, actionType, validTargets);
    }
  });
  button.addEventListener("mouseleave", () => {
    if (_hoverMediaQuery.matches) ActionPreview.clear();
  });
  let pressTimer = 0;
  let startX = 0, startY = 0;
  button.addEventListener("touchstart", event => {
    if (event.touches.length !== 1 || button.disabled) return;
    const t = event.touches[0];
    startX = t.clientX; startY = t.clientY;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      if (state?.game) ActionPreview.previewActionButton(state.game, actionType, validTargets, 2200);
    }, 280);
  }, { passive: true });
  button.addEventListener("touchmove", event => {
    if (!pressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
      clearTimeout(pressTimer); pressTimer = 0;
    }
  }, { passive: true });
  const stopPress = () => { clearTimeout(pressTimer); pressTimer = 0; };
  button.addEventListener("touchend", stopPress, { passive: true });
  button.addEventListener("touchcancel", stopPress, { passive: true });
}

function renderWaitingRoom() {
  document.getElementById("wait-room-code").textContent = state.code;
  const count = state.members.length;
  document.getElementById("wait-seat-summary").textContent = window.I18n ? I18n.t("wait.joined_summary", { count }) : `已加入 ${count} / 9 位真人`;
  document.getElementById("wait-ai-summary").textContent = window.I18n ? I18n.t("wait.ai_summary", { count: 9 - count }) : `剩余 ${9 - count} 个席位将由 AI 自动补位`;

  const grid = document.getElementById("wait-member-grid");
  grid.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const m = state.members[i];
    const div = document.createElement("div");
    div.className = "wait-seat";
    div.toggleAttribute("data-self", Boolean(m?.isSelf));
    div.toggleAttribute("data-empty", !m);
    if (m) {
      div.innerHTML = `
        <div class="wait-seat-head">
          <span class="seat-stamp" aria-hidden="true">#${i + 1}</span>
          <span class="text-[11px] font-medium ${m.online ? "seat-online text-emerald-300" : "text-amber-300"}">${m.online ? "● 在线" : "● 离线"}</span>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-bold text-[#f5ebd6] break-words"><span data-l10n-user>${escapeHtml(m.name)}</span> ${m.isHost ? "(房主)" : ""}</div>
          <div class="text-[11px] text-[#9cb0a9]">${m.isSelf ? "我" : "真人玩家"}</div>
        </div>
      `;
    } else {
      div.innerHTML = `<div class="wait-seat-head"><span class="seat-stamp">席位 #${i + 1}</span></div><span class="text-[11px] text-[#a1b0a7]">AI 补位</span>`;
    }
    grid.appendChild(div);
  }
  document.getElementById("wait-host-controls").classList.toggle("hidden", !state.isHost);
  document.getElementById("wait-guest-tip").classList.toggle("hidden", state.isHost);
}

function renderCinematicBanner(banner) {
  const overlay = document.getElementById("cinematic-overlay");
  const tableEl = document.getElementById("eco-table");
  if (!banner) {
    overlay.classList.add("hidden");
    clearTimeout(cinematicTimer);
    return false;
  }
  if (banner.id <= lastEnvBannerId) return false;
  lastEnvBannerId = banner.id;
  const duration = state.game?.allHumansEliminated ? 1000 : Math.max(1500, state.game?.aiSpeed || state.aiSpeed || 0);
  const remaining = Math.min(duration, duration - (Date.now() - banner.ts));
  clearTimeout(cinematicTimer);
  if (remaining < 80) {
    overlay.classList.add("hidden");
    return false;
  }

  const theme = banner.kind === "event" ? GEOLOGICAL_WEATHER[state.game.currentEvent] : banner.kind;
  let cardStyle = "bg-[#0e1923]/92 border-sky-400/55 text-white";
  let iconBg = "bg-sky-500/20 text-sky-300 border border-sky-400/40";
  let affCls = "bg-sky-400/20 text-sky-100 border border-sky-300/30";
  let kicker = "GEOLOGICAL ERA 地质年代";
  let svgIcon = `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14M5 21h14M7 3v4a5 5 0 0 0 10 0V3M7 21v-4a5 5 0 0 1 10 0v4"/></svg>`;
  let quake = false;

  if (banner.kind === "plague") {
    cardStyle = "bg-[#230b10]/92 border-rose-500/65 text-white";
    iconBg = "bg-rose-500/25 text-rose-300 border border-rose-400/50";
    affCls = "bg-rose-500/25 text-rose-100 border border-rose-400/40";
    kicker = "BIOLOGICAL HAZARD 瘟疫爆发";
    svgIcon = getFxSvgGlyph("parasite", 32);
  } else if (banner.kind === "event") {
    kicker = "GEOLOGICAL EVENT 地质事件";
    const mode = theme;
    if (mode === "snow") { cardStyle = "bg-[#0a1d2a]/92 border-cyan-300/55 text-white"; iconBg = "bg-cyan-400/20 text-cyan-200 border border-cyan-300/40"; affCls = "bg-cyan-400/20 text-cyan-100"; }
    else if (mode === "ember") { quake = true; cardStyle = "bg-[#261009]/92 border-orange-400/65 text-white"; iconBg = "bg-orange-500/25 text-orange-300 border border-orange-400/50"; affCls = "bg-orange-500/20 text-orange-100"; }
    else if (mode === "meteor") { quake = true; cardStyle = "bg-[#240e12]/92 border-amber-400/65 text-white"; iconBg = "bg-amber-500/25 text-amber-300 border border-amber-400/50"; affCls = "bg-amber-500/20 text-amber-100"; }
    else if (mode === "rain") { cardStyle = "bg-[#0b1929]/92 border-blue-400/55 text-white"; iconBg = "bg-blue-400/20 text-blue-200 border border-blue-300/40"; affCls = "bg-blue-400/20 text-blue-100"; }
    else if (mode === "split") { quake = true; cardStyle = "bg-[#21150d]/92 border-amber-500/60 text-white"; iconBg = "bg-amber-500/20 text-amber-200 border border-amber-400/40"; affCls = "bg-amber-500/20 text-amber-100"; }
    else if (mode === "purple") { cardStyle = "bg-[#1c0e29]/92 border-purple-400/55 text-white"; iconBg = "bg-purple-400/20 text-purple-200 border border-purple-300/40"; affCls = "bg-purple-400/20 text-purple-100"; }
    else if (mode === "bubble") { cardStyle = "bg-[#092026]/92 border-teal-400/55 text-white"; iconBg = "bg-teal-400/20 text-teal-200 border border-teal-300/40"; affCls = "bg-teal-400/20 text-teal-100"; }
    else if (mode === "life") { cardStyle = "bg-[#0b231a]/92 border-emerald-400/60 text-white"; iconBg = "bg-emerald-400/20 text-emerald-300 border border-emerald-300/40"; affCls = "bg-emerald-400/20 text-emerald-100"; }
    svgIcon = `<svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 20h20L12 2zm0 6v5m0 3h.01" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  const card = document.getElementById("cinematic-card");
  card.dataset.theme = theme || "";
  card.className = `ornamented relative z-10 max-w-md w-full rounded-2xl border p-5 sm:p-6 text-center shadow-2xl overflow-hidden anim-cinematic ${cardStyle}`;
  const iconEl = document.getElementById("cinematic-icon");
  iconEl.className = `w-14 h-14 mx-auto mb-2.5 rounded-2xl flex items-center justify-center shadow-md ${iconBg}`;
  iconEl.innerHTML = svgIcon;
  document.getElementById("cinematic-kicker").textContent = kicker;
  document.getElementById("cinematic-title").textContent = banner.title;
  document.getElementById("cinematic-sub").textContent = banner.subtitle;
  const affEl = document.getElementById("cinematic-aff");
  affEl.className = `inline-block text-xs mt-3 px-3.5 py-1 rounded-full font-semibold ${affCls}`;
  affEl.textContent = banner.affectedText;

  overlay.classList.remove("hidden");
  card.classList.remove("anim-cinematic");
  const progress = document.getElementById("cinematic-progress");
  progress.style.animation = "none";
  void card.offsetWidth;
  card.classList.add("anim-cinematic");
  progress.style.animation = reducedMotion.matches ? "none" : `cinematic-progress ${duration}ms linear -${duration - remaining}ms both`;
  progress.style.transform = reducedMotion.matches ? `scaleX(${remaining / duration})` : "";
  cinematicTimer = setTimeout(() => overlay.classList.add("hidden"), remaining);
  if (banner.kind === "event") Sound.playGeologicalEvent(banner.eventName || state.game.currentEvent);
  else if (banner.kind === "plague") Sound.playPlagueBanner();
  else Sound.playEraBanner(banner.eraName || state.game.currentEra);
  if (quake) stageQuake(tableEl);
  return true;
}

function renderGame() {
  const g = state.game;
  if (!g) return;
  IslandAtmosphere.configure(document.getElementById("eco-table"), g);

  document.getElementById("env-era").textContent = g.currentEra ? (window.I18n ? I18n.era(g.currentEraId || g.currentEra) : g.currentEra) : (window.I18n ? I18n.t("game.era_waiting") : "等待开局");
  document.getElementById("env-era-desc").textContent = g.currentEra ? (window.I18n ? I18n.t("game.era_buffs", { list: (g.currentEraBuffs || []).map(s => I18n.species(s)).join(I18n.isEnglish() ? ", " : "、") }) : `受惠(+1)：${g.currentEraBuffs.join("、")}`) : "-";
  document.getElementById("env-event").textContent = g.currentEvent ? (window.I18n ? I18n.event(g.currentEventId || g.currentEvent) : g.currentEvent) : (window.I18n ? I18n.t("game.event_waiting") : "等待刷新地质事件");
  document.getElementById("env-event-desc").textContent = g.currentEventDesc || "-";

  const plagueEl = document.getElementById("env-plague");
  if (g.currentPlague) {
    plagueEl.textContent = window.I18n ? I18n.t("game.plague_active", { group: I18n.plague(g.currentPlagueId || g.currentPlague) }) : `${g.currentPlague}瘟疫`;
    plagueEl.className = "text-xs font-bold px-2.5 py-0.5 rounded-lg bg-rose-950/90 text-rose-200 border border-rose-400/50";
  } else {
    plagueEl.textContent = window.I18n ? I18n.t("game.plague_none", { round: Math.ceil((g.roundNum + 1) / 3) * 3 }) : `无瘟疫(R${Math.ceil((g.roundNum + 1) / 3) * 3})`;
    plagueEl.className = "text-xs font-medium px-2.5 py-0.5 rounded-lg bg-white/10 text-[#c9c3b8] border border-white/15";
  }

  const ecoAlerts = [];
  if (g.carnivoreCollapseRound != null) ecoAlerts.push(`食肉崩溃R${g.carnivoreCollapseRound}`);
  if (g.herbivoreCollapseRound != null) ecoAlerts.push(`食草崩溃R${g.herbivoreCollapseRound}`);
  document.getElementById("env-eco").textContent = ecoAlerts.length ? ecoAlerts.join(" ") : (window.I18n ? I18n.t("game.eco_intact") : "食物链完整");
  document.getElementById("env-eco-desc").textContent = window.I18n ? (g.plantProsperityDisabled ? I18n.t("game.prosperity_off") : I18n.t("game.prosperity_progress", { cur: g.prosperityMinStreak })) : (g.plantProsperityDisabled ? "生态繁荣：失效" : `生态繁荣：${g.prosperityMinStreak}/3`);

  document.getElementById("env-eco").toggleAttribute("data-alert", ecoAlerts.length > 0);
  const sprouts = document.getElementById("eco-sprouts");
  sprouts.toggleAttribute("data-disabled", g.plantProsperityDisabled);
  [...sprouts.children].forEach((sprout, i) => sprout.classList.toggle("is-lit", !g.plantProsperityDisabled && i < g.prosperityMinStreak));
  const newBanner = renderCinematicBanner(g.envBanner);

  // 真人玩家全灭时弹出屏幕中央加速提示
  if (g.allHumansEliminated && g.speedupAnnouncedAt && g.speedupAnnouncedAt !== lastSpeedupAnnouncedAt) {
    lastSpeedupAnnouncedAt = g.speedupAnnouncedAt;
    showSpeedupBanner();
  }

  const me = g.players.find(p => p.isSelf);
  const secretBar = document.getElementById("human-secret-bar");
  if (me) {
    secretBar.classList.remove("hidden");
    document.getElementById("human-secret-attrs").textContent = window.I18n ? I18n.t("game.my_identity", { num: me.pid + 1, species: I18n.species(me.speciesId || me.species), role: I18n.role(me.roleId || me.role), attrs: (me.attributes || []).map(a => I18n.attr(a)).join(I18n.isEnglish() ? ", " : "、") }) : `我的身份：#${me.pid + 1} ${me.species}(${me.role}) 隐藏属性：${me.attributes.join("、")}`;
    document.getElementById("human-secret-talent").textContent = window.I18n ? I18n.t("game.my_talent", { talent: I18n.talent(me.speciesId || me.species, me.talent) }) : `天赋：${me.talent}`;
  } else secretBar.classList.add("hidden");

  let newAnim = null;
  if (g.lastAction && g.lastAction.id > lastActionAnimId) {
    lastActionAnimId = g.lastAction.id;
    newAnim = g.lastAction;
    renderActionSpotlight(newAnim);
    Sound.playActionEvent(newAnim, g);
  }

  const hpDeltas = {};
  g.players.forEach(p => {
    if (prevHpByPid[p.pid] !== undefined) {
      const diff = +(p.hp - prevHpByPid[p.pid]).toFixed(2);
      if (diff !== 0) hpDeltas[p.pid] = diff;
    }
    prevHpByPid[p.pid] = p.hp;
  });

  renderControlsAndModal(g);
  const plagueRevealPending = Boolean(g.currentPlague && g.envBanner?.round === g.roundNum && ["era", "plague"].includes(g.envBanner.kind));
  renderIslandBoard(g, hpDeltas, plagueRevealPending);
  if (newBanner && g.envBanner.kind === "plague") playPlagueDamage(g);
  const prevLogIdBeforeRender = lastRenderedLogId;
  renderLogsIncremental(g.logs);
  if (prevLogIdBeforeRender > 0 && g.logs) {
    const freshLogs = g.logs.filter(l => l.id > prevLogIdBeforeRender);
    if (freshLogs.some(l => l.tone === "death")) Sound.play("death");
    if (freshLogs.some(l => String(l.text || "").includes("竞争释放"))) Sound.playSkill("competitive_release");
  }

  if (newAnim && newAnim.actorPid !== null) {
    const code = state.code;
    requestAnimationFrame(() => {
      if (currentView === "game" && state?.code === code) trigger23ActionFx(g, newAnim);
    });
  }
}

function renderActionSpotlight(act) {
  const el = document.getElementById("action-spotlight");
  const styles = {
    attack: "bg-rose-950/75 border-rose-400/45 text-rose-100",
    heal: "bg-emerald-950/75 border-emerald-400/45 text-emerald-100",
    symbiosis: "bg-teal-950/75 border-teal-400/45 text-teal-100",
    compete: "bg-amber-950/75 border-amber-400/45 text-amber-100",
    special: "bg-purple-950/75 border-purple-400/45 text-purple-100",
    buff: "bg-sky-950/75 border-sky-400/45 text-sky-100"
  };
  el.className = `rounded-xl border px-2.5 py-2 text-center text-xs font-bold shadow ${styles[act.kind] || styles.buff}`;
  el.textContent = stripLeadingEmoji(act.label);
}

function createActionGroup(box) {
  const group = document.createElement("div");
  group.className = "action-group";
  box.append(group);
  return group;
}

function setActionLabel(button, label, symbol) {
  button.innerHTML = getFxSvgGlyph(symbol || "end", 14) + `<span>${escapeHtml(label)}</span>`;
}

function renderControlsAndModal(g) {
  const prompt = g.myPrompt;
  const titleEl = document.getElementById("turn-title");
  const leftEl = document.getElementById("turn-actions-left");
  const box = document.getElementById("action-buttons");
  const modalOverlay = document.getElementById("modal-overlay");
  const timerBadge = document.getElementById("turn-timer-badge");
  // 同步顶部导航栏“XXX行动中”状态文字
  const headerTurnBadge = document.getElementById("header-turn-badge");
  const curActive = g.activePid !== null ? g.players[g.activePid] : null;
  const voting = g.phase === "endgame_vote";
  if (headerTurnBadge) {
    if (voting) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_vote") : "残局投票";
    } else if (prompt) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_yours") : "轮到你行动";
    } else if (g.waitingForName) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_other", { name: g.waitingForName }) : `${g.waitingForName} 行动中`;
    } else if (curActive) {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_other", { name: curActive.name }) : `${curActive.name} 行动中`;
    } else {
      headerTurnBadge.textContent = window.I18n ? I18n.t("game.turn_env") : "环境演化中";
    }
  }

  // 自动折叠策略：若玩家手动收起了操作栏，则仅在轮到玩家主动操作（非弹窗）时临时展开，操作结束后自动恢复收起
  const needsActionBar = Boolean(prompt && prompt.kind !== "modal");
  if (needsActionBar) {
    const manuallyHiddenThisPrompt = actionPanelManualCollapsedPromptId != null && prompt.id === actionPanelManualCollapsedPromptId;
    if (actionPanelCollapsed && !manuallyHiddenThisPrompt) {
      actionPanelManualCollapsedPromptId = null;
      setActionPanelCollapsed(false, false);
    }
  } else {
    actionPanelManualCollapsedPromptId = null;
    if (actionPanelPreferCollapsed && !actionPanelCollapsed) {
      setActionPanelCollapsed(true, false);
    }
  }

  const nextStamp = prompt
    ? JSON.stringify(prompt)
    : `idle:${g.roundNum}:${g.phase}:${g.activePid}:${g.waitingForName || ""}:${g.allHumansEliminated ? 1 : 0}`;
  if (nextStamp === controlsStamp) return;
  controlsStamp = nextStamp;

  if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
  if (prompt && prompt.id !== lastAlertPromptId) { lastAlertPromptId = prompt.id; Sound.play("alert"); }

  const updateTimer = () => {
    if (!prompt || !prompt.expiresAt) {
      timerBadge.classList.add("hidden");
      document.getElementById("modal-timer").textContent = "";
      return;
    }
    const sec = Math.max(0, Math.ceil((prompt.expiresAt - Date.now()) / 1000));
    timerBadge.classList.remove("hidden");
    timerBadge.textContent = `${sec}s`;
    const modalTimer = document.getElementById("modal-timer");
    modalTimer.textContent = `${sec}s`;
    for (const timer of [timerBadge, modalTimer]) {
      if (sec <= 15) timer.dataset.urgency = sec <= 5 ? "critical" : "warning";
      else delete timer.dataset.urgency;
    }
  };
  if (prompt) { updateTimer(); countdownTimer = setInterval(updateTimer, 1000); }
  else timerBadge.classList.add("hidden");

  if (prompt && prompt.kind === "modal") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = "等待你响应";
    box.innerHTML = `<span class="text-xs text-amber-300 font-medium">请在弹出的窗口中做出选择...</span>`;

    document.getElementById("modal-title").textContent = stripLeadingEmoji(prompt.title);
    document.getElementById("modal-desc").textContent = prompt.desc;
    const mActions = document.getElementById("modal-actions");
    mActions.innerHTML = "";
    prompt.options.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutValue = String(opt.value);
      b.textContent = stripLeadingEmoji(opt.label);
      b.className = opt.primary
        ? "px-4 py-2 rounded-xl bg-gradient-to-r from-[#b89252] to-[#967035] hover:from-[#cca460] hover:to-[#a88040] text-[#0f1614] text-sm font-bold transition"
        : (opt.danger
          ? "px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-sm font-semibold transition"
          : "px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-[#e8dec9] text-sm font-medium transition");
      b.addEventListener("click", async () => {
        Sound.play("click");
        const code = roomCode;
        const siblings = [...mActions.querySelectorAll("button")];
        siblings.forEach(btn => { btn.disabled = true; });
        try {
          const data = await apiPost(`/api/rooms/${code}/respond`, { token: myToken, promptId: prompt.id, value: opt.value });
          if (roomCode !== code) return;
          if (state?.game?.myPrompt?.id === prompt.id) modalOverlay.classList.add("hidden");
          if (data && data.snapshot) onStateSnapshot(data.snapshot);
        } catch (e) {
          showToast(e.message);
          siblings.forEach(btn => { btn.disabled = false; });
        }
      });
      mActions.appendChild(b);
    });
    modalOverlay.classList.remove("hidden");
    if (voting) mActions.querySelector("button")?.focus({ preventScroll: true });
    return;
  }

  modalOverlay.classList.add("hidden");

  if (prompt && prompt.kind === "opening") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = "开局选项 (选则结束回合)";
    box.innerHTML = "";
    const group = createActionGroup(box);
    prompt.options.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutValue = String(opt.value);
      setActionLabel(b, stripLeadingEmoji(opt.label), { reproduce: "egg", migrate: "shield", skip: "end" }[opt.value]);
      const cls = opt.color === "emerald" ? "bg-emerald-800 hover:bg-emerald-700 text-emerald-50 border border-emerald-500/40"
        : (opt.color === "sky" ? "bg-sky-800 hover:bg-sky-700 text-sky-50 border border-sky-500/40"
        : (opt.color === "dark" ? "bg-slate-800 text-slate-400 border border-slate-600/40" : "bg-[#c9a66b] hover:bg-[#dbb97e] text-[#0f1614]"));
      b.className = `px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${cls}`;
      if (opt.disabled) {
        b.disabled = true;
        b.classList.add("opacity-45", "cursor-not-allowed");
      }
      if (opt.tip) bindPopover(b, stripLeadingEmoji(opt.label), escapeHtml(opt.tip));
      bindActionPreviewTriggers(b, opt.value, []);
      b.addEventListener("click", async () => {
        Sound.play("click"); Popover.hide(); ActionPreview.clear();
        const siblings = [...group.querySelectorAll("button")];
        siblings.forEach(btn => { btn.disabled = true; });
        try {
          const data = await apiPost(`/api/rooms/${roomCode}/respond`, { token: myToken, promptId: prompt.id, value: opt.value });
          if (data && data.snapshot) onStateSnapshot(data.snapshot);
        } catch (e) {
          showToast(e.message);
          siblings.forEach(btn => { btn.disabled = false; });
        }
      });
      group.appendChild(b);
    });
    return;
  }

  if (prompt && prompt.kind === "action") {
    titleEl.textContent = stripLeadingEmoji(prompt.title);
    leftEl.textContent = `剩余主动操作: ${prompt.actionsLeft}/3`;
    box.innerHTML = "";

    const colorMap = {
      danger: "bg-rose-800/90 hover:bg-rose-700 text-rose-50 border border-rose-500/45",
      purple: "bg-purple-800/90 hover:bg-purple-700 text-purple-50 border border-purple-400/45",
      emerald: "bg-emerald-800/90 hover:bg-emerald-700 text-emerald-50 border border-emerald-400/45",
      dark: "bg-gradient-to-r from-[#b89252] to-[#967035] hover:from-[#cca460] hover:to-[#a88040] text-[#0f1614]",
      default: "bg-white/10 hover:bg-white/15 text-[#f5ebd6] border border-[#c9a66b]/35"
    };

    const offensive = new Set(["parasite_feed", "animal_prey", "stealth_ambush", "compete", "carnivore_plant", "root_expansion"]);
    const groupIndex = action => action.type === "end_turn" ? 2 : (offensive.has(action.type) || action.color === "danger") ? 0 : 1;
    const groups = new Map([...new Set(prompt.options.map(groupIndex))].sort().map(index => [index, createActionGroup(box)]));
    const glyphs = {
      parasite_feed: "parasite", stealth_ambush: "ambush", compete: "dice", symbiosis_facultative: "bond", symbiosis_obligate: "bond",
      end_turn: "end", self_clean: "clean", root_expansion: "sprout", psych_war: "wave",
      brood_parasitism: "parasite", parasitic_spec: "parasite", host_switch: "parasite",
      host_succession: "parasite"
    };

    prompt.options.forEach(act => {
      const cleanLabel = stripLeadingEmoji(act.label);
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tutAction = String(act.type);
      setActionLabel(b, cleanLabel, glyphs[act.type] || (groupIndex(act) === 0 ? "sword" : "parasite"));
      b.disabled = !act.enabled;
      b.className = act.enabled
        ? `px-3 py-1.5 rounded-xl text-xs font-semibold transition ${colorMap[act.color] || colorMap.default}`
        : "px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 text-white/30 border border-white/10 cursor-not-allowed";

      if (act.tip) {
        const statusNote = act.enabled ? "" : `<div class="mt-1 text-amber-300">（当前回合不可用或无合法目标）</div>`;
        bindPopover(b, cleanLabel, `<div>${escapeHtml(act.tip)}</div>${statusNote}`);
      }

      if (act.enabled) {
        bindActionPreviewTriggers(b, act.type, act.validTargets || []);
        b.addEventListener("click", async () => {
          Popover.hide();
          ActionPreview.clear();
          if (act.needsTarget) {
            // 需求4：再次点击已选中的操作按钮即可取消当前操作
            if (pendingTargetPick && pendingTargetPick.actionType === act.type) {
              Sound.play("click");
              cancelPendingTargetPick(false);
              return;
            }
            if (act.type === "stealth_ambush") Sound.playSkill("stealth_ambush");
            else Sound.play("click");
            pendingTargetPick = { promptId: prompt.id, actionType: act.type, label: cleanLabel, validIds: new Set(act.validTargets) };
            document.getElementById("target-prompt-text").textContent = `已选中${cleanLabel}：点击高亮物种确认（再次点击该按钮或双击空白处可取消）`;
            document.getElementById("target-prompt").classList.remove("hidden");
            syncSelectedActionButtons();
            renderIslandBoard(state.game);
            if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
          } else {
            cancelPendingTargetPick(true);
            Sound.play("click");
            const siblings = [...box.querySelectorAll("button:not(:disabled)")];
            siblings.forEach(btn => { btn.disabled = true; });
            try {
              const data = await apiPost(`/api/rooms/${roomCode}/respond`, { token: myToken, promptId: prompt.id, actionType: act.type });
              if (data && data.snapshot) onStateSnapshot(data.snapshot);
            } catch (e) {
              showToast(e.message);
              siblings.forEach(btn => { btn.disabled = false; });
            }
          }
        });
      }
      groups.get(groupIndex(act)).appendChild(b);
    });
    return;
  }

  const activeP = g.activePid !== null ? g.players[g.activePid] : null;
  if (voting) {
    titleEl.textContent = "等待其他在线玩家投票";
    leftEl.textContent = "残局投票";
    box.textContent = "";
    return;
  }
  if (g.waitingForName) {
    titleEl.textContent = `正在等待${g.waitingForName}做出决策...`;
    leftEl.textContent = "等待真人玩家";
  } else if (activeP) {
    titleEl.textContent = `${activeP.isHuman && !activeP.aiTakeover ? "玩家" : "AI"} 行动中：${activeP.name}（${activeP.species} ${activeP.role}）`;
    leftEl.textContent = activeP.isHuman && !activeP.aiTakeover ? "他人回合" : "AI 思考中";
  } else {
    titleEl.textContent = "正在演化本回合岛屿环境...";
    leftEl.textContent = "地质演化中";
  }
  box.innerHTML = `<span class="text-xs text-[#95a8a1]">${g.allHumansEliminated ? "玩家已全灭，AI 正在 1 秒/步加速演化中..." : "当前非你的行动回合，请观战岛屿演化..."}</span>`;
}

function showSpeedupBanner() {
  const el = document.getElementById("speedup-overlay");
  if (!el) return;
  el.classList.remove("hidden");
  clearTimeout(speedupTimer);
  speedupTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function hideGameIntroTip() {
  clearTimeout(introTipTimer);
  clearInterval(introTipInterval);
  introTipTimer = null;
  introTipInterval = null;
  document.getElementById("game-intro-tip")?.classList.add("hidden");
}

function showGameIntroTip() {
  const el = document.getElementById("game-intro-tip");
  const cdEl = document.getElementById("intro-tip-countdown");
  if (!el) return;
  hideGameIntroTip();
  let sec = 5;
  if (cdEl) cdEl.textContent = `${sec} 秒后自动关闭`;
  el.classList.remove("hidden");
  introTipInterval = setInterval(() => {
    sec -= 1;
    if (sec <= 0) {
      hideGameIntroTip();
    } else if (cdEl) {
      cdEl.textContent = `${sec} 秒后自动关闭`;
    }
  }, 1000);
  introTipTimer = setTimeout(hideGameIntroTip, 5000);
}

const specimenCards = new Map();
let specimenBoardKey = null;

function specimenStatuses(p, g, parasites) {
  if (!p.alive) return [];
  const statuses = [];
  const add = (label, glyph, tone, details, aura, tipTitle, tipDesc) =>
    statuses.push({ label, glyph, tone, details: details || label, aura: Boolean(aura), tipTitle: tipTitle || label, tipDesc: tipDesc || details || label });
  const named = pid => g.players.find(player => player.pid === pid)?.name || "";
  if (p.hasShell) {
    add("贝壳", "shield", "ice", "贝壳（抵御下一次伤害）", true,
      "软体动物天赋 贝壳",
      "若本回合未受到任何伤害性操作则制造贝壳；下一回合可抵御任意一次伤害（被潜行伏击时无法抵御，已制造好的贝壳将会保留，用于防御下一次伤害；单次生效后失效，后续可再次制造）。");
  }
  if (p.species === "爬行类" && !p.amnioticEggUsed) {
    add("羊膜卵", "egg", "gold", "羊膜卵（濒死可孵化+3血）", false,
      "爬行类专属（被动）  孵化羊膜卵",
      "开局留存一枚羊膜卵。处于濒死状态（血量 ≤ 2）时可随时选择孵化（不限定在自己回合内），使血量 +3；整局游戏仅限发动一次。");
  }
  if (p.facultativePartnerId != null) {
    const partnerName = named(p.facultativePartnerId);
    add("兼性", "bond", "teal", `兼性共生：${partnerName}`, true,
      `兼性互利共生 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血；一方死亡另一方 -2 血；互攻即立刻破裂。植物共生期间回合末先光合作用 +1，随后触发【光合产物分流】-1 维持共生，并暂停寄生特化，解除后恢复。");
  }
  if (p.obligatePartnerId != null) {
    const partnerName = named(p.obligatePartnerId);
    add("专性", "bond", "gold", `专性共生：${partnerName}`, true,
      `专性互利共生 伙伴：${partnerName}`,
      "每回合开始时双方各 +0.5 血，不可互攻且不可取消；同生共死；场上仅剩双方或一方达胜时共赢（≥2对同时达标须待仅剩唯一一对时结算）。植物共生期间回合末先光合作用 +1，随后触发【光合产物分流】-1 维持共生，并暂停寄生特化，解除后恢复。");
  }
  if (p.rootExpansionUnlocked) {
    add("根系", "sprout", "green", "根系扩张（已解锁）", false,
      "植物特有 根系扩张",
      "连续 2 回合血量始终 ≥ 3 后获得。主动指定另一植物使其血量 -1、自身血量 +1；每回合限指定 1 个目标，发动后冷却 1 回合。");
  }
  if (p.learnedToxins.length) {
    const targets = p.learnedToxins.join("、");
    add("毒素", "toxin", "green", `毒素(${targets})`, true,
      `植物特有 毒素抗性（针对：${targets}）`,
      "再次被上述分类物种捕食时：50% 概率自身 -0.5 血且捕食者血量不变，50% 概率自身 -1 血且捕食者 -0.5 血；无论哪种情况，该捕食者下一次捕食均不能以本植物为目标。当某一食草动物累计被同一毒素攻击 2 次后，该毒素失效，植物可随时再次产生针对它的毒素。");
  }
  if (p.learnedRepellentCount) {
    add("驱虫", "toxin", "green", "天然驱虫剂（已习得）", true,
      "植物特有（被动）  天然驱虫剂",
      "被寄生虫捕食后有 25% 概率习得。后续每次被该寄生虫捕食时，自身仅 -0.5 血，寄生虫判定捕食成功但不加血，反而 -0.5 血。");
  }
  if (p.learnedImmuneCount) {
    add("免疫", "shield", "ice", "免疫防御（已习得）", false,
      "动物特有（被动）  免疫防御",
      "被寄生虫累计造成 ≥ 2 点伤害后习得。后续每次被该寄生虫捕食结算后，有 50% 概率将其彻底清除出体内，解除当前寄生。若该寄生虫仍存活，之后可以通过宿主转换再次指定该个体。");
  }
  if (p.selfCleanImmuneRound > 0 && p.selfCleanImmuneRound >= g.roundNum) {
    add("清洁", "clean", "ice", `自我清洁（R${p.selfCleanImmuneRound}免寄生捕食）`, true,
      "动物特有 自我清洁",
      `已发动自我清洁：第 ${p.selfCleanImmuneRound} 回合内寄生虫无法对自己发动捕食。`);
  }
  if (p.migrateImmuneUntilRound > 0 && p.migrateImmuneUntilRound >= g.roundNum) {
    add("迁徙", "shield", "ice", `迁徙护盾（至R${p.migrateImmuneUntilRound}）`, true,
      g.migrateTitle || "迁徙状态 跨海避寄生",
      `至第 ${p.migrateImmuneUntilRound} 回合前不能被指定为寄生虫的新目标；若发动迁徙时已被寄生，则下回合寄生虫无法捕食自己且自身血量 +${g.migrateHealAmt != null ? g.migrateHealAmt : 3}（冷却 2 回合）。`);
  }
  const psychTargets = Object.keys(p.psychWarUnlockByPredator || {}).map(Number);
  if (psychTargets.length > 0) {
    const targetNames = psychTargets.map(id => named(id)).filter(Boolean).join("、");
    add("心理战", "wave", "violet", `心理战（${targetNames || "已解锁"}）`, false,
      `食草动物特有 心理战（针对：${targetNames || "特定食肉动物"}）`,
      "成功发动一次绝地反击后获得针对该食肉动物的心理战（对其他食肉动物无效）。从下一回合开始，可在自己回合指定该血量 > 2 的食肉动物，使其在下回合不能捕食自己（食肉动物血量 ≤ 2 时不可发动，冷却 1 回合）。");
  }
  if (p.stealthAmbushTargetId != null) {
    const targetName = named(p.stealthAmbushTargetId);
    add("潜行", "ambush", "violet", `潜行伏击：${targetName}（仅自己可见）`, true,
      `食肉动物特有 潜行伏击（目标：${targetName}）`,
      `仅自己可见。第 ${p.stealthAmbushRound} 回合对 ${targetName} 捕食时，造成 3 点伤害、自身血量 +2，且对方无法防御与绝地反击，鸟类不触发飞行，软体动物无法利用贝壳抵御（贝壳保留）。若对方发动心理战导致下回合无法捕食，则潜行伏击失效。`);
  }
  for (const para of parasites) {
    if (para.finalHostId === p.pid) {
      add("终宿主", "parasite", "violet", `终宿主(${para.name})`, true,
        `寄生关系 ${para.name} 的终宿主`,
        "寄生虫捕食终宿主时，寄生虫自身 +0.5 血、终宿主 -0.5 血。若终宿主灭绝且存在存活中间宿主，寄生虫下回合需执行宿主继任；若场上仅剩唯一寄生虫及其终宿主且无中间宿主，寄生虫直接获胜。");
    } else if (para.intermediateHostIds.includes(p.pid)) {
      add("中间宿主", "parasite", "violet", `中间宿主(${para.name})`, true,
        `寄生关系 ${para.name} 的中间宿主`,
        "由寄生虫发动宿主转换后的原终宿主转变而来。寄生虫捕食中间宿主时，寄生虫自身 +0.5 血、中间宿主 -1 血；终宿主灭绝后可被指定继任为新终宿主。");
    }
  }
  return statuses;
}

function specimenDetails(p, statuses, attrText) {
  const art = SPECIES_ART_URL[p.species] || "/assets/moss.jpg";
  const interHtml = p.isSelf
    ? `<div class="text-emerald-300">这是你的角色 隐藏属性：${escapeHtml(p.attributes.join("、"))}</div>`
    : (p.myInteractions?.length
      ? `<div class="mt-1.5 pt-1.5 border-t border-white/15"><div class="text-[#f0c975] font-semibold mb-1">我与 TA 的互动履历：</div>${p.myInteractions.map(it => `<div class="text-[11px] text-[#e6dec9]">• [R${it.round}] ${escapeHtml(it.text)}</div>`).join("")}</div>`
      : `<div class="mt-1.5 pt-1.5 border-t border-white/15 text-[#8ea09a]">暂无我与 TA 的直接互动记录</div>`);
  const statusHtml = statuses.length
    ? `<div class="popover-status">${statuses.map(tag => escapeHtml(tag.details)).join(" ")}</div>` : "";
  return `<img class="popover-portrait" src="${art}" alt="${escapeHtml(p.species)}"><div>天赋：${escapeHtml(p.talent)}</div>
    <div class="text-[#becbc2]">${escapeHtml(attrText)}</div>${statusHtml}${interHtml}`;
}

function identityLabel(p) {
  if (!p.isHuman) return "AI";
  if (p.aiTakeover) return "AI托管";
  return (p.isSelf ? "我" : "真人") + (p.online ? "" : " 离线");
}

function renderHealth(p, delta) {
  const barColor = p.hp <= 1.5 ? "#c44d5a" : p.hp <= 3 ? "#dbaa53" : "#63c69e";
  const fillAt = (hp, i) => Math.max(0, Math.min(1, hp - i));
  const label = p.alive ? `${fmtHp(p.hp)}/6` : "已灭绝";
  const cells = Array.from({ length: 6 }, (_, i) => {
    const fill = fillAt(p.hp, i);
    const before = fillAt(p.hp - Math.min(0, delta), i);
    return `<span class="hp-segment${before > fill ? " has-loss" : ""}" style="--hp-fill:${fill};--hp-before:${before}"></span>`;
  }).join("");
  return `<div class="hp-track" aria-hidden="true" style="--hp-ink:${barColor}" title="${label}">${cells}</div>`;
}

async function selectSpeciesTarget(pid) {
  const pick = pendingTargetPick;
  if (!pick?.validIds.has(pid) || pick.submitting) return;
  pick.submitting = true;
  Sound.play("click");
  Popover.hide();
  ActionPreview.clear();
  try {
    const data = await apiPost(`/api/rooms/${roomCode}/respond`, {
      token: myToken, promptId: pick.promptId, actionType: pick.actionType, targetId: pid
    });
    if (pendingTargetPick === pick) {
      pendingTargetPick = null;
      document.getElementById("target-prompt").classList.add("hidden");
      syncSelectedActionButtons();
      if (data && data.snapshot) {
        onStateSnapshot(data.snapshot);
      } else if (state?.status === "playing") {
        renderIslandBoard(state.game);
      }
    }
  } catch (e) {
    pick.submitting = false;
    showToast(e.message);
  }
}

function createSpecimenCard(pid) {
  const card = document.createElement("article");
  card.className = "species-card ornamented";
  card.dataset.pid = String(pid);
  card.tabIndex = 0;
  card.style.setProperty("--seat-delay", `${-(pid * .67)}s`);
  const open = event => {
    RelationshipWeb.highlight(pid);
    const pointer = event.type.startsWith("pointer");
    if (pendingTargetPick) {
      if (pendingTargetPick.validIds.has(pid) && (!pointer || event.pointerType === "mouse" || event.pointerType === "pen")) {
        ActionPreview.previewTarget(state?.game, pendingTargetPick.actionType, pid);
      }
      return;
    }
    if (pointer && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const rect = card.getBoundingClientRect();
    const point = pointer ? event : { clientX: rect.right - 8, clientY: rect.top + 8 };
    Popover.show(point, card.detailTitle, card.detailBody, card);
  };
  const close = () => {
    if (RelationshipWeb.focus === pid) RelationshipWeb.highlight(null);
    if (pendingTargetPick) ActionPreview.clear();
    Popover.deferHide(card);
  };
  card.addEventListener("pointerenter", open);
  card.addEventListener("pointerleave", close);
  card.addEventListener("focus", open);
  card.addEventListener("blur", close);

  // 移动端长按目标卡牌：预览直接效果（不执行）；短按：确定执行
  let cardPressTimer = 0;
  let cardLongPressed = false;
  let cardStartX = 0, cardStartY = 0;
  card.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) return;
    cardLongPressed = false;
    const t = event.touches[0];
    cardStartX = t.clientX; cardStartY = t.clientY;
    clearTimeout(cardPressTimer);
    if (pendingTargetPick?.validIds.has(pid)) {
      cardPressTimer = setTimeout(() => {
        cardLongPressed = true;
        ActionPreview.previewTarget(state?.game, pendingTargetPick.actionType, pid, 2400);
      }, 280);
    }
  }, { passive: true });
  card.addEventListener("touchmove", event => {
    if (!cardPressTimer || event.touches.length !== 1) return;
    const t = event.touches[0];
    if (Math.hypot(t.clientX - cardStartX, t.clientY - cardStartY) > 10) {
      clearTimeout(cardPressTimer); cardPressTimer = 0;
    }
  }, { passive: true });
  card.addEventListener("touchend", event => {
    clearTimeout(cardPressTimer); cardPressTimer = 0;
    if (cardLongPressed) {
      event.preventDefault();
      card.dataset.suppressClickUntil = String(Date.now() + 420);
    }
  }, { passive: false });
  card.addEventListener("touchcancel", () => {
    clearTimeout(cardPressTimer); cardPressTimer = 0;
  }, { passive: true });

  card.addEventListener("keydown", event => {
    if (event.target !== card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    if (pendingTargetPick?.validIds.has(pid)) selectSpeciesTarget(pid);
    else open(event);
  });
  card.addEventListener("click", event => {
    if (event.target.closest(".takeover-btn")) return;
    if (Number(card.dataset.suppressClickUntil || 0) > Date.now()) {
      event.preventDefault();
      return;
    }
    if (pendingTargetPick) {
      if (pendingTargetPick.validIds.has(pid)) {
        selectSpeciesTarget(pid);
      }
    } else if (window.matchMedia("(hover: none)").matches || document.body.classList.contains("short-landscape")) {
      if (Popover.owner === card && !document.getElementById("hover-popover").classList.contains("hidden")) {
        Popover.hide();
      } else {
        open(event);
      }
    }
  });
  return card;
}

function displayHealthDelta(card, delta, infected = false) {
  const portrait = card.querySelector(".portrait-box");
  if (!portrait || !delta) return;
  portrait.querySelector(".float-delta")?.remove();
  const label = document.createElement("span");
  label.className = "float-delta";
  label.toggleAttribute("data-heal", delta > 0);
  label.toggleAttribute("data-infected", infected);
  label.textContent = (delta > 0 ? "+" : "") + fmtHp(delta);
  portrait.appendChild(label);
  TableFX.later(() => label.remove(), 970);
}

function renderIslandBoard(g, hpDeltas = {}, deferPlague = false) {
  ActionPreview.clear();
  const boardKey = state.code === "CAMPAIGN" ? g.campaignBoardKey : state.code;
  if (boardKey !== specimenBoardKey) {
    Popover.hide();
    for (const card of specimenCards.values()) card.remove();
    specimenCards.clear();
    specimenBoardKey = boardKey;
  }

  const table = document.getElementById("eco-table");
  const zones = Object.fromEntries(Object.entries({
    "寄生虫": "seat-top", "食草动物": "seat-left", "食肉动物": "seat-right", "植物": "seat-bottom"
  }).map(([role, id]) => [role, document.getElementById(id)]));
  const parasites = g.players.filter(p => p.alive && window.GameIds?.isParasite(p));
  const players = new Set(g.players.map(p => p.pid));
  for (const [pid, card] of specimenCards) {
    if (players.has(pid)) continue;
    card.remove();
    specimenCards.delete(pid);
  }
  table.toggleAttribute("data-picking", Boolean(pendingTargetPick));
  for (const p of g.players) {
    let card = specimenCards.get(p.pid);
    if (!card) {
      card = createSpecimenCard(p.pid);
      specimenCards.set(p.pid, card);
    }
    const zone = zones[p.role];
    if (card.parentElement !== zone) {
      const successor = [...zone.children].find(other => Number(other.dataset.pid) > p.pid);
      zone.insertBefore(card, successor || null);
    }
    const isTarget = p.alive && Boolean(pendingTargetPick?.validIds.has(p.pid));
    const hasPlague = p.alive && p.taxonomicGroup === g.currentPlague && p.species !== "蕨类植物" && table.hasAttribute("data-outbreak");
    const statuses = specimenStatuses(p, g, parasites);
    const takeover = state.isHost && p.isHuman && !p.isSelf && p.alive && !p.online && !p.aiTakeover;
    const details = !p.attrsHidden ? (p.attributes.length ? p.attributes.join(" ") : "无属性") : "隐藏属性";
    const identity = identityLabel(p);
    const title = `#${p.pid + 1} ${p.name}（${p.species} ${p.role}）`;
    const detailBody = specimenDetails(p, statuses, details);
    if (Popover.owner === card && (card.detailTitle !== title || card.detailBody !== detailBody)) {
      document.getElementById("hover-popover-title").textContent = title;
      document.getElementById("hover-popover-body").innerHTML = detailBody;
    }
    card.detailTitle = title;
    card.detailBody = detailBody;
    card.setAttribute("aria-label", title);
    if (isTarget) card.setAttribute("role", "button");
    else card.removeAttribute("role");
    card.dataset.faction = FACTION_PRESENTATION[p.role].key;
    card.classList.toggle("card-fossil", !p.alive);
    card.classList.toggle("card-active", p.alive && g.activePid === p.pid);
    card.classList.toggle("card-target", isTarget);
    card.toggleAttribute("data-benefit", p.alive && g.currentEraBuffs.includes(p.species));
    card.toggleAttribute("data-critical", p.alive && p.hp <= 1.5);
    card.toggleAttribute("data-infected", hasPlague);
    const cardSubtitle = state.code === "CAMPAIGN" ? p.taxonomicGroup : p.name;
    const content = JSON.stringify([title, cardSubtitle, identity, p.isSelf, p.hp, p.alive, p.deathRound, details, statuses, takeover]);
    const delta = hpDeltas[p.pid] || 0;
    card.dataset.species = p.species;
    if (card.contentStamp !== content) {
      card.contentStamp = content;
      const tones = [...new Set(statuses.filter(tag => tag.aura).map(tag => tag.tone))];
      const auraHtml = tones.map(tone => `<span class="portrait-aura" data-tone="${tone}" aria-hidden="true"></span>`).join("");
      const tagHtml = statuses.map(tag => `<span class="status-tag" data-tone="${tag.tone}" data-tip-title="${escapeHtml(tag.tipTitle)}" data-tip-desc="${escapeHtml(tag.tipDesc)}">${getFxSvgGlyph(tag.glyph, 10)}${tag.label}</span>`).join("");
      const artUrl = SPECIES_ART_URL[p.species] || "/assets/moss.jpg";

      if (!card._parts) {
        card.innerHTML = `
          <div class="card-body">
            <div class="portrait-box">
              <img src="${artUrl}" alt="${escapeHtml(p.species)}" decoding="async">
              <span class="portrait-aura-slot" style="display:contents"></span>
              <span class="fossil-stamp-slot" style="display:contents"></span>
            </div>
            <div class="card-info">
              <div class="card-heading">
                <span class="card-seat"></span>
                <span class="card-nickname"></span>
                <span class="card-identity"></span>
              </div>
              <div class="card-health">
                <span class="species-name"></span>
                <span class="hp-number"></span>
              </div>
              <div class="hp-track-slot" style="display:contents"></div>
              <div class="card-attributes"></div>
              <div class="status-strip-slot" style="display:contents"></div>
            </div>
          </div>`;
        card._parts = {
          img: card.querySelector(".portrait-box img"),
          auraSlot: card.querySelector(".portrait-aura-slot"),
          fossilSlot: card.querySelector(".fossil-stamp-slot"),
          seat: card.querySelector(".card-seat"),
          nickname: card.querySelector(".card-nickname"),
          identity: card.querySelector(".card-identity"),
          speciesName: card.querySelector(".species-name"),
          hpNumber: card.querySelector(".hp-number"),
          hpSlot: card.querySelector(".hp-track-slot"),
          attrs: card.querySelector(".card-attributes"),
          statusSlot: card.querySelector(".status-strip-slot")
        };
        card._renderedArt = artUrl;
        card._renderedSpecies = p.species;
      }

      const parts = card._parts;
      // 复用既有 <img> 节点，仅在物种或资源地址变更时更新，彻底消除移动端反复异步解码与闪烁
      if (card._renderedArt !== artUrl || card._renderedSpecies !== p.species) {
        parts.img.src = artUrl;
        parts.img.alt = p.species;
        card._renderedArt = artUrl;
        card._renderedSpecies = p.species;
      }
      parts.auraSlot.innerHTML = auraHtml;
      const exitWord = state.code === "CAMPAIGN" ? "退场" : "灭绝";
      const dRound = p.deathRound || g.roundNum || 1;
      parts.fossilSlot.innerHTML = p.alive ? "" : `<span class="fossil-stamp" aria-hidden="true">R${dRound} ${exitWord}</span>`;
      parts.seat.textContent = `#${p.pid + 1}`;
      parts.nickname.textContent = cardSubtitle;
      parts.identity.textContent = identity;
      parts.identity.toggleAttribute("data-self", Boolean(p.isSelf));
      parts.identity.toggleAttribute("data-takeover", Boolean(p.aiTakeover));
      parts.speciesName.textContent = p.species;
      parts.hpNumber.textContent = p.alive ? `${fmtHp(p.hp)}/6` : `已${exitWord}`;
      parts.hpSlot.innerHTML = renderHealth(p, delta);
      parts.attrs.textContent = p.alive ? details : `第${dRound}回合${exitWord}`;
      parts.statusSlot.innerHTML = (tagHtml || takeover)
        ? `<div class="status-strip">${tagHtml}${takeover
          ? `<button type="button" class="takeover-btn px-1.5 rounded bg-amber-600 text-white font-semibold hover:bg-amber-500">AI接管</button>` : ""}</div>`
        : "";

      parts.statusSlot.querySelector(".takeover-btn")?.addEventListener("click", async event => {
        event.stopPropagation();
        try {
          await apiPost(`/api/rooms/${roomCode}/takeover`, { token: myToken, pid: p.pid, aiTakeover: true });
          showToast(`已将 ${p.name} 交由 AI 托管`);
        } catch (error) { showToast(error.message); }
      });
    }
    if (delta && !(deferPlague && delta < 0 && p.taxonomicGroup === g.currentPlague && p.species !== "蕨类植物")) {
      displayHealthDelta(card, delta);
      if (delta > 0) {
        const point = portraitPoint(card, table);
        const color = g.currentEraBuffs.includes(p.species) && g.envBanner?.kind === "era" ? "#f5d99a" : "#a0efb7";
        TableFX.burst(point, color, 9, "leaf");
      }
    }
  }
  RelationshipWeb.schedule(g);
  if (window.Tutorial && window.Tutorial.isActive()) window.Tutorial.syncHighlights();
}

function playPlagueDamage(g) {
  if (g.envBanner?.kind !== "plague") return;
  const table = document.getElementById("eco-table");
  let entries = Array.isArray(g.envBanner.plagueDamages) ? g.envBanner.plagueDamages : null;
  if (!entries) {
    entries = [];
    const logs = g.logs.filter(log => log.round === g.roundNum && log.tone === "damage");
    for (const p of g.players) {
      if (p.taxonomicGroup !== g.currentPlague || p.species === "蕨类植物") continue;
      const prefix = `${p.name}(${p.species}) 遭遇${g.currentPlague}瘟疫，血量 -`;
      const hit = logs.find(log => log.text.startsWith(prefix));
      const delta = hit && Number.parseFloat(hit.text.slice(prefix.length));
      if (delta) entries.push({ pid: p.pid, delta });
    }
  }
  for (const { pid, delta } of entries) {
    const card = specimenCards.get(pid);
    if (!card || !delta) continue;
    const point = portraitPoint(card, table);
    displayHealthDelta(card, -delta, true);
    TableFX.ring(point, "#b16b70", 68);
    TableFX.ring(point, "#afb665", 53, 100);
    TableFX.burst(point, "#818e3f", 18, "mist");
    TableFX.burst(point, "#aa5366", 12);
  }
}

function renderLogsIncremental(logs) {
  const el = document.getElementById("panel-log");
  document.getElementById("log-count").textContent = `(${logs.length})`;
  const styles = {
    round: "font-bold text-[#f0c975] bg-[#c9a66b]/15 px-2 py-1 rounded text-center my-1 border border-[#c9a66b]/25",
    env: "text-sky-200 bg-sky-950/60 px-2 py-1 rounded border border-sky-500/20",
    damage: "text-rose-300",
    heal: "text-emerald-300",
    death: "font-bold text-rose-200 bg-rose-950/75 px-2 py-1 rounded border border-rose-500/35",
    skill: "text-indigo-200",
    warn: "text-amber-200 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/25",
    info: "text-[#c4d0cb]",
    normal: "text-[#ded7c8]"
  };

  let appended = false;
  logs.forEach(item => {
    if (item.id <= lastRenderedLogId) return;
    lastRenderedLogId = item.id;
    appended = true;
    const div = document.createElement("div");
    div.className = `log-entry ${styles[item.tone] || styles.normal}`;
    div.dataset.tone = item.tone;
    div.textContent = item.tone === "round" ? item.text : `[R${item.round}] ${stripLeadingEmoji(item.text)}`;
    el.appendChild(div);
  });
  if (appended) el.scrollTop = el.scrollHeight;
}

function renderGameOver() {
  const g = state.game;
  document.getElementById("gameover-win-type").textContent = g.winType;
  const winners = g.winnerIds.map(id => g.players.find(p => p.pid === id)).filter(Boolean);
  document.getElementById("honor-gallery").innerHTML = winners.map(p => `
    <figure class="honor-card ornamented" data-faction="${FACTION_PRESENTATION[p.role].key}">
      <img src="${SPECIES_ART_URL[p.species]}" alt="${escapeHtml(p.species)}">
      <svg class="honor-laurel" viewBox="0 0 92 36" aria-hidden="true"><use href="#honor-laurel"/></svg>
      <figcaption>${escapeHtml(p.name)}<span>${escapeHtml(p.species)} ${escapeHtml(p.role)}</span></figcaption>
    </figure>`).join("");
  document.getElementById("gameover-title").textContent = winners.length
    ? `获胜者：${winners.map(w => `${w.name}(${w.species})`).join("、")}`
    : g.winType === "超时平局" ? "本局以平局结束" : "所有物种均已灭绝";
  document.getElementById("gameover-subtitle").textContent = `共历经 ${g.roundNum} 个地质回合`;

  const tbody = document.getElementById("gameover-table-body");
  tbody.innerHTML = "";
  g.players.forEach(p => {
    const won = g.winnerIds.includes(p.pid);
    const tr = document.createElement("tr");
    tr.className = won ? "bg-[#c9a66b]/15 font-medium" : "";
    tr.innerHTML = `
      <td class="py-2.5 px-2">#${p.pid + 1} ${escapeHtml(p.name)} <span class="text-[10px] text-[#9cb0a9]">(${p.isHuman ? "真人" : "AI"})</span></td>
      <td class="py-2.5 px-2"><span class="result-specimen" data-faction="${FACTION_PRESENTATION[p.role].key}">
        <img src="${SPECIES_ART_URL[p.species]}" alt=""><span>${escapeHtml(p.species)} ${escapeHtml(p.role)}</span>
      </span></td>
      <td class="py-2.5 px-2 text-[#c4d0cb]">${p.attributes.join("、")}</td>
      <td class="py-2.5 px-2">${fmtHp(p.hp)}</td>
      <td class="py-2.5 px-2">${won ? `<span class="text-[#f0c975] font-bold">获胜</span>` : (p.alive ? "存活" : `第${p.deathRound}回合灭绝`)}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("btn-play-again").classList.toggle("hidden", !state.isHost);
}

