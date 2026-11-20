/* ============================================================================
 * 《生物进化》升级版 Web Audio 音频引擎 (v2.0)
 * - 零外部依赖，纯 Web Audio API 合成
 * - 包含主总线压限器、算法立体声混响、BGM 自动闪避 (Ducking)
 * - 16 小节无缝循环《博物岛屿》自适应背景音乐（支持大厅/对局/危机/结算情绪切换）
 * - 28+ 种多层有机合成音效（涵盖捕食、竞争掷骰、共生、寄生、地质灾害、瘟疫、灭绝、倒计时、胜负）
 * - 自动处理浏览器自动播放策略、页面切后台静音暂停、localStorage 偏好持久化
 * ============================================================================ */
(function (global) {
  "use strict";

  const STORAGE_KEY = "bio_evo_audio_v2";
  const DEFAULT_PREFS = {
    sfxEnabled: true,
    bgmEnabled: true,
    sfxVolume: 0.82,
    bgmVolume: 0.52
  };

  function clamp(v, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function loadPrefs() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return {
        sfxEnabled: typeof parsed.sfxEnabled === "boolean" ? parsed.sfxEnabled : DEFAULT_PREFS.sfxEnabled,
        bgmEnabled: typeof parsed.bgmEnabled === "boolean" ? parsed.bgmEnabled : DEFAULT_PREFS.bgmEnabled,
        sfxVolume: clamp(parsed.sfxVolume ?? DEFAULT_PREFS.sfxVolume, 0, 1),
        bgmVolume: clamp(parsed.bgmVolume ?? DEFAULT_PREFS.bgmVolume, 0, 1)
      };
    } catch (e) {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(prefs) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      }
    } catch (e) {}
  }

  // 16 小节 D Dorian / F Major 博物岛屿循环和声进行 (每小节 4 拍, 74 BPM)
  const BGM_CHORDS = [
    // Phrase A: 探索与神秘岛屿
    { bass: 38, pad: [50, 57, 60, 64], arp: [62, 65, 69, 72, 74, 72, 69, 65] }, // Dm9
    { bass: 46, pad: [50, 53, 57, 62], arp: [65, 69, 70, 74, 77, 74, 70, 69] }, // BbMaj7
    { bass: 41, pad: [48, 53, 57, 64], arp: [64, 65, 69, 72, 76, 72, 69, 65] }, // Fmaj7
    { bass: 48, pad: [52, 55, 60, 62], arp: [62, 64, 67, 72, 74, 72, 67, 64] }, // Cadd9
    // Phrase B: 演化与暗流
    { bass: 38, pad: [50, 57, 60, 64], arp: [62, 69, 72, 76, 74, 72, 69, 65] }, // Dm9
    { bass: 43, pad: [50, 53, 58, 62], arp: [62, 65, 67, 70, 74, 70, 67, 65] }, // Gm9
    { bass: 45, pad: [52, 55, 60, 64], arp: [64, 67, 69, 72, 76, 72, 69, 67] }, // Am7
    { bass: 45, pad: [50, 55, 57, 62], arp: [62, 67, 69, 72, 74, 69, 67, 64] }, // A7sus4
    // Phrase C: 生态繁荣与阳光
    { bass: 41, pad: [53, 57, 60, 64], arp: [65, 69, 72, 76, 77, 76, 72, 69] }, // Fmaj7
    { bass: 40, pad: [52, 55, 60, 62], arp: [64, 67, 72, 74, 76, 74, 72, 67] }, // C/E
    { bass: 38, pad: [50, 53, 57, 64], arp: [62, 65, 69, 74, 76, 74, 69, 65] }, // Dm9
    { bass: 46, pad: [50, 53, 57, 62], arp: [62, 65, 69, 70, 74, 70, 69, 65] }, // BbMaj7
    // Phrase D: 地质沉淀与回归
    { bass: 43, pad: [50, 55, 58, 62], arp: [62, 67, 70, 74, 77, 74, 70, 67] }, // Gm9
    { bass: 41, pad: [50, 57, 60, 62], arp: [62, 65, 69, 72, 74, 72, 69, 65] }, // Dm9/F
    { bass: 40, pad: [50, 55, 58, 62], arp: [62, 64, 67, 70, 74, 70, 67, 64] }, // Em7b5
    { bass: 45, pad: [50, 55, 57, 61], arp: [61, 64, 69, 72, 73, 69, 64, 61] }  // A7sus4->A7
  ];

  // 危机/瘟疫/灾难时的暗色调和声色彩（仅替换少数高音，保持丝滑过渡）
  const TENSE_ARP_OFFSET = [0, 0, -1, 0, -1, 0, 0, -1];

  const Sound = {
    ctx: null,
    masterGain: null,
    compressor: null,
    reverbNode: null,
    sfxGain: null,
    sfxReverbSend: null,
    bgmGain: null,
    bgmDuckGain: null,
    bgmFilter: null,
    bgmReverbSend: null,
    noiseBuffer: null,
    brownNoiseBuffer: null,
    breezeNode: null,
    breezeGain: null,

    prefs: loadPrefs(),
    mood: "lobby", // "lobby" | "playing" | "tense" | "gameover"
    unlocked: false,
    bgmRunning: false,
    bgmTimer: null,
    bgmStep: 0,
    bgmNextTime: 0,
    duckTimer: null,
    listeners: new Set(),
    lastPlayAt: {},

    // 兼容旧代码 Sound.enabled 读写
    get enabled() {
      return this.prefs.sfxEnabled || this.prefs.bgmEnabled;
    },
    set enabled(val) {
      const on = Boolean(val);
      this.prefs.sfxEnabled = on;
      this.prefs.bgmEnabled = on;
      savePrefs(this.prefs);
      this._applyGains(0.18);
      if (on) this.startBgm();
      else this.stopBgm();
      this._emit();
    },

    get sfxEnabled() { return this.prefs.sfxEnabled; },
    get bgmEnabled() { return this.prefs.bgmEnabled; },
    get sfxVolume() { return this.prefs.sfxVolume; },
    get bgmVolume() { return this.prefs.bgmVolume; },

    onChange(fn) {
      if (typeof fn === "function") this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    },

    _emit() {
      for (const fn of this.listeners) {
        try { fn(this.getState()); } catch (e) {}
      }
    },

    getState() {
      return {
        sfxEnabled: this.prefs.sfxEnabled,
        bgmEnabled: this.prefs.bgmEnabled,
        sfxVolume: this.prefs.sfxVolume,
        bgmVolume: this.prefs.bgmVolume,
        unlocked: this.unlocked,
        bgmRunning: this.bgmRunning,
        mood: this.mood
      };
    },

    setSfxEnabled(on) {
      this.prefs.sfxEnabled = Boolean(on);
      savePrefs(this.prefs);
      this._applyGains(0.08);
      this._emit();
    },

    setBgmEnabled(on) {
      this.prefs.bgmEnabled = Boolean(on);
      savePrefs(this.prefs);
      if (this.prefs.bgmEnabled) {
        this.init();
        this.startBgm();
      } else {
        this.stopBgm();
      }
      this._applyGains(0.25);
      this._emit();
    },

    setSfxVolume(vol) {
      this.prefs.sfxVolume = clamp(vol, 0, 1);
      if (this.prefs.sfxVolume > 0 && !this.prefs.sfxEnabled) this.prefs.sfxEnabled = true;
      savePrefs(this.prefs);
      this._applyGains(0.05);
      this._emit();
    },

    setBgmVolume(vol) {
      this.prefs.bgmVolume = clamp(vol, 0, 1);
      if (this.prefs.bgmVolume > 0 && !this.prefs.bgmEnabled) {
        this.prefs.bgmEnabled = true;
        this.init();
        this.startBgm();
      }
      savePrefs(this.prefs);
      this._applyGains(0.08);
      this._emit();
    },

    toggleMuteAll() {
      const anyOn = this.prefs.sfxEnabled || this.prefs.bgmEnabled;
      this.enabled = !anyOn;
      if (this.prefs.sfxEnabled) this.play("click");
    },

    setMood(nextMood) {
      const valid = ["lobby", "playing", "tense", "gameover"];
      const m = valid.includes(nextMood) ? nextMood : "lobby";
      if (this.mood === m) return;
      this.mood = m;
      if (this.ctx && this.bgmFilter) {
        const now = this.ctx.currentTime;
        const targetFreq = m === "playing" ? 2800 : (m === "tense" ? 1550 : (m === "gameover" ? 1450 : 1850));
        this.bgmFilter.frequency.cancelScheduledValues(now);
        this.bgmFilter.frequency.setTargetAtTime(targetFreq, now, 0.8);
      }
      if (this.ctx && this.breezeGain) {
        const now = this.ctx.currentTime;
        const targetBreeze = m === "playing" ? 0.022 : (m === "tense" ? 0.032 : 0.015);
        this.breezeGain.gain.setTargetAtTime(targetBreeze, now, 0.9);
      }
      this._emit();
    },

    init() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
          this._buildGraph();
        } catch (e) {
          return false;
        }
      }
      if (this.ctx.state === "suspended") {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.then === "function") {
            p.then(() => {
              this.unlocked = true;
              if (this.prefs.bgmEnabled && !this.bgmRunning) this.startBgm();
              this._emit();
            }).catch(() => {});
          }
        } catch (e) {}
      } else if (this.ctx.state === "running") {
        this.unlocked = true;
      }
      return Boolean(this.ctx);
    },

    unlock() {
      if (!this.init()) return;
      if (this.ctx.state === "running") {
        this.unlocked = true;
        if (this.prefs.bgmEnabled && !this.bgmRunning) this.startBgm();
        this._emit();
      }
    },

    _buildGraph() {
      const ctx = this.ctx;
      const now = ctx.currentTime;

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, now);
      this.compressor.knee.setValueAtTime(18, now);
      this.compressor.ratio.setValueAtTime(4, now);
      this.compressor.attack.setValueAtTime(0.006, now);
      this.compressor.release.setValueAtTime(0.22, now);

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, now);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(ctx.destination);

      // 共享立体声算法混响（温暖博物大厅空间感）
      this.reverbNode = ctx.createConvolver();
      this.reverbNode.buffer = this._createReverbIR(ctx, 1.9, 2.6);
      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = "lowpass";
      reverbFilter.frequency.setValueAtTime(3200, now);
      const reverbReturn = ctx.createGain();
      reverbReturn.gain.setValueAtTime(0.42, now);
      this.reverbNode.connect(reverbFilter);
      reverbFilter.connect(reverbReturn);
      reverbReturn.connect(this.masterGain);

      // SFX 总线
      this.sfxGain = ctx.createGain();
      this.sfxReverbSend = ctx.createGain();
      this.sfxReverbSend.gain.setValueAtTime(0.28, now);
      this.sfxGain.connect(this.masterGain);
      this.sfxGain.connect(this.sfxReverbSend);
      this.sfxReverbSend.connect(this.reverbNode);

      // BGM 总线（带情绪滤波 + 闪避）
      this.bgmFilter = ctx.createBiquadFilter();
      this.bgmFilter.type = "lowpass";
      this.bgmFilter.frequency.setValueAtTime(2000, now);
      this.bgmFilter.Q.setValueAtTime(0.6, now);

      this.bgmDuckGain = ctx.createGain();
      this.bgmDuckGain.gain.setValueAtTime(1.0, now);

      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.0001, now);

      this.bgmReverbSend = ctx.createGain();
      this.bgmReverbSend.gain.setValueAtTime(0.45, now);

      this.bgmFilter.connect(this.bgmDuckGain);
      this.bgmDuckGain.connect(this.bgmGain);
      this.bgmGain.connect(this.masterGain);
      this.bgmGain.connect(this.bgmReverbSend);
      this.bgmReverbSend.connect(this.reverbNode);

      // 预生成白噪声 & 棕噪声缓冲（避免每次播放重复分配内存）
      this.noiseBuffer = this._createNoiseBuffer(ctx, 2.0, false);
      this.brownNoiseBuffer = this._createNoiseBuffer(ctx, 2.5, true);

      this._applyGains(0.05);
    },

    _createReverbIR(ctx, duration, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.012)));
          const white = Math.random() * 2 - 1;
          lp = lp * 0.62 + white * 0.38; // 高频阻尼，避免金属刺耳
          data[i] = lp * env;
        }
      }
      return impulse;
    },

    _createNoiseBuffer(ctx, seconds, isBrown) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      if (!isBrown) {
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      } else {
        let last = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.03 * white) / 1.03;
          data[i] = clamp(last * 3.2, -1, 1);
        }
      }
      return buf;
    },

    _applyGains(rampSec = 0.12) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const sfxTarget = this.prefs.sfxEnabled ? Math.max(0.0001, this.prefs.sfxVolume) : 0.0001;
      const bgmTarget = (this.prefs.bgmEnabled && this.bgmRunning)
        ? Math.max(0.0001, this.prefs.bgmVolume * 0.56)
        : 0.0001;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(sfxTarget, now, rampSec * 0.4);
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(bgmTarget, now, rampSec);
    },

    _duckBgm(amount = 0.42, holdMs = 1500) {
      if (!this.ctx || !this.bgmDuckGain || !this.bgmRunning) return;
      const now = this.ctx.currentTime;
      this.bgmDuckGain.gain.cancelScheduledValues(now);
      this.bgmDuckGain.gain.setTargetAtTime(amount, now, 0.08);
      clearTimeout(this.duckTimer);
      this.duckTimer = setTimeout(() => {
        if (!this.ctx || !this.bgmDuckGain) return;
        const t = this.ctx.currentTime;
        this.bgmDuckGain.gain.cancelScheduledValues(t);
        this.bgmDuckGain.gain.setTargetAtTime(1.0, t, 0.45);
      }, holdMs);
    },

    // ========================================================================
    // 背景音乐（无缝 16 小节自适应循环）
    // ========================================================================
    startBgm() {
      if (!this.prefs.bgmEnabled) return;
      if (!this.init()) return;
      if (this.ctx.state !== "running") return;
      if (this.bgmRunning) {
        this._applyGains(0.35);
        return;
      }
      this.bgmRunning = true;
      this.bgmNextTime = this.ctx.currentTime + 0.08;
      this._startIslandBreeze();
      this._applyGains(0.6);

      // Lookahead 调度器：每 80ms 预排未来 240ms 的音符，保证节拍丝滑无卡顿
      clearInterval(this.bgmTimer);
      this.bgmTimer = setInterval(() => this._scheduleBgmWindow(), 80);
      this._scheduleBgmWindow();
      this._emit();
    },

    stopBgm() {
      this.bgmRunning = false;
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
      this._stopIslandBreeze();
      if (this.ctx && this.bgmGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.18);
      }
      this._emit();
    },

    _startIslandBreeze() {
      if (!this.ctx || this.breezeNode) return;
      try {
        const ctx = this.ctx;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = this.brownNoiseBuffer;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(340, now);
        bp.Q.setValueAtTime(0.7, now);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.11, now); // 慢海风呼吸
        lfoGain.gain.setValueAtTime(120, now);
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);

        const gain = ctx.createGain();
        const target = this.mood === "playing" ? 0.022 : (this.mood === "tense" ? 0.032 : 0.015);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.setTargetAtTime(target, now, 1.2);

        src.connect(bp);
        bp.connect(gain);
        gain.connect(this.bgmFilter);

        src.start(now);
        lfo.start(now);
        this.breezeNode = { src, lfo };
        this.breezeGain = gain;
      } catch (e) {}
    },

    _stopIslandBreeze() {
      if (!this.breezeNode) return;
      try {
        const now = this.ctx ? this.ctx.currentTime : 0;
        if (this.breezeGain && this.ctx) {
          this.breezeGain.gain.setTargetAtTime(0.0001, now, 0.15);
        }
        const nodes = this.breezeNode;
        setTimeout(() => {
          try { nodes.src.stop(); nodes.lfo.stop(); } catch (e) {}
        }, 450);
      } catch (e) {}
      this.breezeNode = null;
      this.breezeGain = null;
    },

    _scheduleBgmWindow() {
      if (!this.bgmRunning || !this.ctx || this.ctx.state !== "running") return;
      const stepDur = 60 / 74 / 2; // 74 BPM, 每步为八分音符 (~0.405s)
      const lookahead = 0.28;
      // 若因页面切后台导致时间落后过多，直接对齐当前时钟避免积压爆音
      if (this.bgmNextTime < this.ctx.currentTime - 0.5) {
        this.bgmNextTime = this.ctx.currentTime + 0.06;
      }
      while (this.bgmNextTime < this.ctx.currentTime + lookahead) {
        this._scheduleBgmStep(this.bgmStep, this.bgmNextTime, stepDur);
        this.bgmNextTime += stepDur;
        this.bgmStep = (this.bgmStep + 1) % (BGM_CHORDS.length * 8);
      }
    },

    _scheduleBgmStep(globalStep, t, stepDur) {
      const barIndex = Math.floor(globalStep / 8);
      const stepInBar = globalStep % 8;
      const chord = BGM_CHORDS[barIndex];
      const isPlaying = this.mood === "playing";
      const isTense = this.mood === "tense";
      const isGameOver = this.mood === "gameover";

      // 1. 每小节第 0 拍：温暖毛毡钢琴 / 弦乐铺底和弦 + 大提琴低音
      if (stepInBar === 0) {
        this._bgmBass(midiToFreq(chord.bass), t, stepDur * 7.8, isTense ? 0.19 : 0.15);
        chord.pad.forEach((midi, idx) => {
          const offset = isTense && idx === 2 ? -1 : 0;
          this._bgmPadVoice(midiToFreq(midi + offset), t + idx * 0.025, stepDur * 7.7, 0.048);
        });
      }

      // 2. 竖琴 / 卡林巴分解琶音（大厅略稀疏，对局饱满流畅）
      const playArp = isGameOver ? (stepInBar % 2 === 0) : (isPlaying || isTense || stepInBar !== 3);
      if (playArp) {
        let note = chord.arp[stepInBar];
        if (isTense) note += TENSE_ARP_OFFSET[stepInBar];
        const accent = (stepInBar === 0 || stepInBar === 4) ? 1.0 : 0.72;
        this._bgmHarpPluck(midiToFreq(note), t, stepDur * 2.4, 0.068 * accent);
      }

      // 3. 抒情长笛 / 柔音主旋律（每 16 小节自然呼吸）
      this._scheduleMelodyForBar(barIndex, stepInBar, t, stepDur, isGameOver ? 0.03 : 0.055);

      // 4. 仅在对局中激活：极柔和的木质部落沙锤/轻鼓律动
      if ((isPlaying || isTense) && !isGameOver) {
        if (stepInBar === 0) this._bgmSoftPerc(t, "low", 0.065);
        else if (stepInBar === 4) this._bgmSoftPerc(t, "mid", 0.042);
        else if (stepInBar === 2 || stepInBar === 6) this._bgmSoftPerc(t, "shaker", 0.022);
        else if (stepInBar === 7 && barIndex % 2 === 1) this._bgmSoftPerc(t, "wood", 0.032);
      }
    },

    _scheduleMelodyForBar(barIndex, stepInBar, t, stepDur, vol) {
      // 16 小节轻量旋律表（与和声完全契合）
      const motifs = [
        [{ s: 0, n: 74, d: 3.5 }, { s: 5, n: 72, d: 2.2 }],
        [{ s: 0, n: 70, d: 3.8 }, { s: 6, n: 69, d: 2.0 }],
        [{ s: 0, n: 72, d: 3.2 }, { s: 4, n: 76, d: 3.0 }],
        [{ s: 0, n: 74, d: 5.2 }],
        [{ s: 0, n: 77, d: 3.0 }, { s: 4, n: 76, d: 2.0 }, { s: 6, n: 74, d: 2.0 }],
        [{ s: 0, n: 70, d: 4.0 }, { s: 5, n: 74, d: 2.4 }],
        [{ s: 0, n: 72, d: 3.5 }, { s: 4, n: 69, d: 3.2 }],
        [{ s: 0, n: 69, d: 5.5 }],
        [{ s: 0, n: 76, d: 3.0 }, { s: 4, n: 77, d: 2.0 }, { s: 6, n: 76, d: 2.0 }],
        [{ s: 0, n: 74, d: 3.4 }, { s: 4, n: 72, d: 3.2 }],
        [{ s: 0, n: 69, d: 3.6 }, { s: 5, n: 72, d: 2.4 }],
        [{ s: 0, n: 74, d: 5.0 }],
        [{ s: 0, n: 70, d: 3.2 }, { s: 4, n: 74, d: 3.0 }],
        [{ s: 0, n: 72, d: 3.6 }, { s: 5, n: 69, d: 2.5 }],
        [{ s: 0, n: 67, d: 3.5 }, { s: 4, n: 69, d: 3.0 }],
        [{ s: 0, n: 69, d: 4.2 }, { s: 6, n: 73, d: 2.0 }]
      ];
      const list = motifs[barIndex];
      if (!list) return;
      for (const item of list) {
        if (item.s === stepInBar) {
          this._bgmFluteLead(midiToFreq(item.n), t, stepDur * item.d, vol);
        }
      }
    },

    _bgmBass(freq, t, dur, vol) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      sub.type = "sine";
      sub.frequency.setValueAtTime(freq * 0.5, t);

      filt.type = "lowpass";
      filt.frequency.setValueAtTime(280, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.32);
      g.gain.setValueAtTime(vol * 0.88, t + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(filt);
      sub.connect(filt);
      filt.connect(g);
      g.connect(this.bgmFilter);

      osc.start(t); sub.start(t);
      osc.stop(t + dur + 0.05); sub.stop(t + dur + 0.05);
    },

    _bgmPadVoice(freq, t, dur, vol) {
      const ctx = this.ctx;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, t);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 1.003, t); // 轻微失谐带来温暖合唱感

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.45);
      g.gain.setValueAtTime(vol * 0.85, t + dur * 0.68);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(this.bgmFilter);

      osc1.start(t); osc2.start(t);
      osc1.stop(t + dur + 0.05); osc2.stop(t + dur + 0.05);
    },

    _bgmHarpPluck(freq, t, dur, vol) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();
      const og = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      og.gain.setValueAtTime(0.0001, t);
      og.gain.linearRampToValueAtTime(vol * 0.28, t + 0.008);
      og.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35);

      osc.connect(g);
      overtone.connect(og);
      og.connect(g);
      g.connect(this.bgmFilter);

      osc.start(t); overtone.start(t);
      osc.stop(t + dur + 0.04); overtone.stop(t + dur * 0.4 + 0.04);
    },

    _bgmFluteLead(freq, t, dur, vol) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const g = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      vib.frequency.setValueAtTime(4.6, t);
      vibGain.gain.setValueAtTime(freq * 0.005, t);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.18, dur * 0.25));
      g.gain.setValueAtTime(vol * 0.78, t + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(g);
      g.connect(this.bgmFilter);

      osc.start(t); vib.start(t);
      osc.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
    },

    _bgmSoftPerc(t, kind, vol) {
      const ctx = this.ctx;
      if (kind === "low" || kind === "mid") {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        const startF = kind === "low" ? 112 : 168;
        const endF = kind === "low" ? 54 : 88;
        osc.frequency.setValueAtTime(startF, t);
        osc.frequency.exponentialRampToValueAtTime(endF, t + 0.11);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(g);
        g.connect(this.bgmFilter);
        osc.start(t); osc.stop(t + 0.18);
      } else if (kind === "wood") {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(590, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.035);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        osc.connect(g);
        g.connect(this.bgmFilter);
        osc.start(t); osc.stop(t + 0.055);
      } else {
        // 轻柔沙锤
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.setValueAtTime(5600, t);
        hp.Q.setValueAtTime(1.8, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        src.connect(hp); hp.connect(g); g.connect(this.bgmFilter);
        src.start(t, Math.random() * 1.2, 0.07);
      }
    },

    // ========================================================================
    // 精良多层音效库 (SFX)
    // ========================================================================
    _tone(type, f0, f1, dur, vol, delay = 0, filterFreq = null) {
      const ctx = this.ctx;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, f0), t);
      if (f1 && f1 !== f0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.15));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      if (filterFreq) {
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(filterFreq, t);
        osc.connect(filt);
        filt.connect(g);
      } else {
        osc.connect(g);
      }
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },

    _noise(dur, vol, delay = 0, filterType = "bandpass", f0 = 1200, f1 = null, q = 1.2, useBrown = false) {
      const ctx = this.ctx;
      const t = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = useBrown ? this.brownNoiseBuffer : this.noiseBuffer;

      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.frequency.setValueAtTime(Math.max(40, f0), t);
      if (f1 && f1 !== f0) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      }
      filt.Q.setValueAtTime(q, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.18));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filt);
      filt.connect(g);
      g.connect(this.sfxGain);

      const maxOffset = Math.max(0, src.buffer.duration - dur - 0.05);
      src.start(t, Math.random() * maxOffset, dur + 0.04);
    },

    _canPlay(type, minGapMs = 35) {
      const now = Date.now();
      const last = this.lastPlayAt[type] || 0;
      if (now - last < minGapMs) return false;
      this.lastPlayAt[type] = now;
      return true;
    },

    play(type) {
      if (!this.prefs.sfxEnabled) return;
      if (!this.init() || this.ctx.state !== "running") return;
      if (!this._canPlay(type, type === "click" ? 30 : 50)) return;

      try {
        switch (type) {
          case "click":
            // 温润木质/黄铜博物交互轻击
            this._tone("triangle", 460, 290, 0.048, 0.12, 0, 1800);
            this._noise(0.022, 0.055, 0, "bandpass", 2400, 1200, 2.0);
            break;

          case "tab":
            // 羊皮纸翻页感
            this._noise(0.055, 0.06, 0, "bandpass", 1800, 3200, 1.4);
            this._tone("sine", 540, 480, 0.04, 0.05, 0.01);
            break;

          case "chat":
            // 柔和竹木/卡林巴提示音
            this._tone("sine", 784, 784, 0.09, 0.09, 0);
            this._tone("triangle", 1175, 1175, 0.12, 0.06, 0.045);
            break;

          case "alert":
            // 轮到你行动：清脆悦耳的博物铜铃双音
            this._tone("triangle", 587.3, 587.3, 0.18, 0.14, 0, 2600);
            this._tone("sine", 1174.6, 1174.6, 0.14, 0.05, 0);
            this._tone("triangle", 880, 880, 0.28, 0.16, 0.11, 3000);
            this._tone("sine", 1760, 1760, 0.22, 0.055, 0.11);
            break;

          case "countdown":
            // 最后 5 秒木质秒针滴答
            this._tone("triangle", 980, 620, 0.035, 0.09, 0);
            this._noise(0.018, 0.04, 0, "highpass", 3200, null, 1.0);
            break;

          case "attack_claw":
            // 食肉动物利爪捕食：破风撕裂 + 沉重打击
            this._noise(0.18, 0.24, 0, "bandpass", 2800, 520, 1.4);
            this._tone("sawtooth", 190, 52, 0.16, 0.18, 0.03, 720);
            this._tone("sine", 118, 38, 0.22, 0.26, 0.035);
            this._noise(0.09, 0.16, 0.04, "lowpass", 900, 240, 0.9, true);
            break;

          case "hit":
          case "attack":
            // 通用有机撞击
            this._tone("triangle", 195, 58, 0.17, 0.22, 0, 850);
            this._tone("sine", 110, 42, 0.2, 0.22, 0.01);
            this._noise(0.09, 0.14, 0, "bandpass", 950, 320, 1.1);
            break;

          case "compete":
            // 生态位竞争：木骰连击翻滚 + 判定音
            for (let i = 0; i < 4; i++) {
              const dt = i * 0.062 + Math.random() * 0.015;
              const f = 520 + Math.random() * 260;
              this._tone("triangle", f, f * 0.72, 0.04, 0.11, dt, 2200);
              this._noise(0.025, 0.07, dt, "bandpass", 2200 + i * 250, null, 2.2);
            }
            this._tone("triangle", 440, 660, 0.18, 0.12, 0.26, 2400);
            break;

          case "heal":
            // 治疗恢复：温暖植物竖琴三连音
            [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
              this._tone("sine", f, f, 0.34, 0.095, idx * 0.055);
              this._tone("triangle", f * 2, f * 2, 0.18, 0.028, idx * 0.055);
            });
            break;

          case "photosynthesis":
            // 光合作用：金色阳光和弦绽放
            [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
              this._tone("sine", f, f * 1.004, 0.55, 0.08, idx * 0.05);
            });
            this._noise(0.32, 0.04, 0.04, "bandpass", 3600, 6200, 1.5);
            break;

          case "symbiosis":
          case "bond":
            // 共生羁绊：和谐双声部钟鸣
            this._tone("sine", 440, 440, 0.48, 0.11, 0);
            this._tone("sine", 659.25, 659.25, 0.52, 0.11, 0.08);
            this._tone("triangle", 880, 880, 0.42, 0.06, 0.16, 2600);
            break;

          case "obligate_bond":
            // 专性共生：更华丽的金色五度共鸣
            [392, 493.88, 587.33, 783.99, 987.77].forEach((f, idx) => {
              this._tone("sine", f, f, 0.58, 0.09, idx * 0.05);
            });
            break;

          case "parasite":
            // 寄生侵染：诡异低频滑音 + 湿润气泡
            this._tone("sawtooth", 240, 135, 0.24, 0.09, 0, 680);
            this._tone("sine", 340, 620, 0.11, 0.08, 0.06);
            this._tone("sine", 290, 520, 0.1, 0.07, 0.15);
            this._noise(0.18, 0.08, 0.02, "bandpass", 900, 420, 2.8);
            break;

          case "toxin":
            // 毒液/释放毒素：嘶嘶腐蚀声 + 气泡
            this._noise(0.32, 0.16, 0, "bandpass", 3400, 1100, 1.8);
            this._tone("sine", 260, 490, 0.09, 0.08, 0.08);
            this._tone("sine", 310, 560, 0.09, 0.07, 0.17);
            break;

          case "shield":
            // 护盾/防御/潜伏：清澈甲壳结界音
            this._tone("triangle", 330, 495, 0.22, 0.13, 0, 2200);
            this._tone("sine", 990, 990, 0.3, 0.075, 0.03);
            this._tone("sine", 1485, 1485, 0.24, 0.04, 0.05);
            break;

          case "bird_fly":
            // 鸟类展翅飞翔：双次振翅风声 + 轻盈鸣音
            this._noise(0.16, 0.15, 0, "bandpass", 650, 1800, 1.3);
            this._noise(0.18, 0.14, 0.15, "bandpass", 800, 2200, 1.3);
            this._tone("sine", 740, 1180, 0.22, 0.06, 0.12);
            break;

          case "hatch_egg":
            // 孵蛋新生：蛋壳微裂 + 欢快新生和弦
            this._noise(0.025, 0.11, 0, "highpass", 3200, null, 1.2);
            this._noise(0.025, 0.12, 0.07, "highpass", 3800, null, 1.2);
            [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
              this._tone("triangle", f, f, 0.3, 0.09, 0.13 + idx * 0.055, 3200);
            });
            break;

          case "root_expansion":
            // 根系扩张：深沉土地生长 + 木质萌发
            this._noise(0.32, 0.18, 0, "lowpass", 320, 140, 0.9, true);
            this._tone("triangle", 145, 220, 0.28, 0.12, 0.05, 900);
            this._tone("sine", 440, 587.33, 0.3, 0.08, 0.14);
            break;

          case "psych_war":
            // 心理战 / 特殊技能：空灵共振
            this._tone("sine", 528, 524, 0.45, 0.1, 0);
            this._tone("sine", 533, 529, 0.45, 0.09, 0);
            this._tone("triangle", 792, 786, 0.38, 0.05, 0.06, 2200);
            break;

          case "self_clean":
            // 自我清洁：清澈水滴三连音
            [620, 820, 1060].forEach((f, idx) => {
              this._tone("sine", f * 0.78, f * 1.22, 0.09, 0.095, idx * 0.075);
            });
            break;

          case "desperate_counter":
            // 绝境反击：金属交锋 + 战鼓重击
            this._tone("sawtooth", 260, 92, 0.24, 0.16, 0, 1400);
            this._tone("sine", 95, 36, 0.28, 0.28, 0);
            this._noise(0.2, 0.19, 0.02, "bandpass", 2600, 900, 2.0);
            break;

          case "migrate":
            // 迁徙：掠风声 + 轻步
            this._noise(0.28, 0.12, 0, "bandpass", 500, 1500, 1.2);
            this._tone("triangle", 320, 440, 0.16, 0.08, 0.08, 1600);
            break;

          case "era":
            // 地质年代更迭：庄严远古号角五度 + 定音鼓
            this._duckBgm(0.45, 1400);
            this._tone("sine", 98, 73.4, 0.6, 0.22, 0);
            this._tone("triangle", 146.83, 146.83, 0.95, 0.14, 0.05, 1100);
            this._tone("triangle", 220.0, 220.0, 0.95, 0.13, 0.12, 1400);
            this._tone("sine", 293.66, 293.66, 0.9, 0.11, 0.18);
            this._tone("sine", 440.0, 440.0, 0.75, 0.06, 0.24);
            break;

          case "event_quake":
            // 火山 / 陨石 / 大陆分裂：深层地震轰鸣
            this._duckBgm(0.38, 1600);
            this._noise(0.95, 0.34, 0, "lowpass", 280, 90, 0.8, true);
            this._tone("sine", 86, 28, 0.85, 0.32, 0);
            this._noise(0.45, 0.16, 0.08, "bandpass", 1200, 320, 1.1);
            break;

          case "event_ice":
            // 休伦冰河期：凛冽冰风 + 晶莹冰晶风铃
            this._duckBgm(0.48, 1300);
            this._noise(0.7, 0.12, 0, "bandpass", 1400, 3600, 2.2);
            [1174.66, 1396.91, 1760, 2093].forEach((f, idx) => {
              this._tone("sine", f, f, 0.45, 0.065, 0.06 + idx * 0.08);
            });
            break;

          case "event_rain":
            // 卡尼期洪积事件：暴雨倾泻 + 远雷
            this._duckBgm(0.5, 1300);
            this._noise(0.9, 0.16, 0, "bandpass", 2400, 1600, 0.8);
            this._noise(0.65, 0.18, 0.18, "lowpass", 220, 80, 0.7, true);
            break;

          case "event_bubble":
            // 大氧化 / 海洋富营养化：上升气泡群
            this._duckBgm(0.55, 1100);
            [320, 410, 520, 680, 840].forEach((f, idx) => {
              this._tone("sine", f * 0.72, f * 1.32, 0.13, 0.085, idx * 0.08);
            });
            break;

          case "event_life":
            // 寒武纪生命大爆发 / 埃迪卡拉纪：生机盎然的大九和弦竖琴
            this._duckBgm(0.5, 1300);
            [293.66, 369.99, 440, 554.37, 659.25, 880].forEach((f, idx) => {
              this._tone("triangle", f, f, 0.65, 0.095, idx * 0.065, 3200);
            });
            break;

          case "event_purple":
            // 紫色地球事件：神秘远古星云共鸣
            this._duckBgm(0.5, 1300);
            this._tone("sine", 220, 233.08, 0.85, 0.12, 0);
            this._tone("triangle", 329.63, 349.23, 0.85, 0.09, 0.06, 1500);
            this._tone("sine", 659.25, 622.25, 0.75, 0.06, 0.12);
            break;

          case "plague":
            // 瘟疫爆发：不协和三全音低沉警示 + 虫群嘶鸣
            this._duckBgm(0.36, 1600);
            this._tone("sawtooth", 146.83, 138.59, 0.85, 0.11, 0, 560);
            this._tone("sawtooth", 207.65, 196.0, 0.85, 0.09, 0.04, 620);
            this._tone("sine", 73.42, 65.41, 0.9, 0.2, 0);
            this._noise(0.65, 0.11, 0.08, "bandpass", 2800, 1400, 2.4);
            break;

          case "death":
            // 物种灭绝：低沉哀婉的大提琴/古钟长鸣
            this._tone("triangle", 196, 174.61, 0.75, 0.14, 0, 900);
            this._tone("sine", 130.81, 110, 0.9, 0.18, 0.05);
            this._tone("sine", 293.66, 261.63, 0.65, 0.07, 0.1);
            break;

          case "win":
            // 胜利凯旋：庄严华丽的自然史诗终曲
            this._duckBgm(0.32, 2600);
            this._tone("sine", 130.81, 130.81, 1.3, 0.2, 0);
            [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, idx) => {
              this._tone("triangle", f, f, 0.75, 0.11, idx * 0.09, 3400);
              this._tone("sine", f * 0.5, f * 0.5, 0.8, 0.06, idx * 0.09);
            });
            // 终音和弦
            [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
              this._tone("sine", f, f, 1.45, 0.09, 0.48);
            });
            break;

          case "lose":
            // 全员灭绝 / 落败：庄重深沉的挽歌落句
            this._duckBgm(0.35, 2200);
            [440, 392, 349.23, 293.66].forEach((f, idx) => {
              this._tone("triangle", f, f, 0.72, 0.1, idx * 0.16, 1600);
            });
            this._tone("sine", 146.83, 146.83, 1.3, 0.18, 0.45);
            this._tone("sine", 220, 220, 1.2, 0.09, 0.48);
            break;

          default:
            this._tone("sine", 520, 480, 0.08, 0.07, 0);
            break;
        }
      } catch (e) {}
    },

    // 根据游戏动作上下文智能选择最贴合的精良音效
    playAction(game, act) {
      if (!act) return;
      const actor = game && Array.isArray(game.players)
        ? game.players.find(p => p.pid === act.actorPid)
        : null;
      const type = act.animType || act.symbol;
      const obligate = act.symbol === "bond" && actor && actor.obligatePartnerId === act.targetPid;

      if (type === "bird_fly") return this.play("bird_fly");
      if (type === "hatch_egg") return this.play("hatch_egg");
      if (type === "photosynthesis") return this.play("photosynthesis");
      if (type === "root_expansion") return this.play("root_expansion");
      if (type === "psych_war") return this.play("psych_war");
      if (type === "self_clean") return this.play("self_clean");
      if (type === "desperate_counter") return this.play("desperate_counter");
      if (type === "migrate") return this.play("migrate");
      if (type === "competition" || act.kind === "compete") return this.play("compete");
      if (act.symbol === "toxin") return this.play("toxin");
      if (act.symbol === "parasite" || type === "parasite") return this.play("parasite");
      if (act.symbol === "shield") return this.play("shield");
      if (obligate) return this.play("obligate_bond");
      if (act.kind === "symbiosis" || act.symbol === "bond") return this.play("symbiosis");
      if (act.kind === "heal" || act.symbol === "cross") return this.play("heal");
      if (actor && actor.role === "食肉动物" && (act.kind === "attack" || type === "sword")) {
        return this.play("attack_claw");
      }
      if (act.kind === "attack" || type === "sword") return this.play("hit");
      if (act.kind === "special") return this.play("psych_war");
      if (act.kind === "buff") return this.play("shield");
    },

    // 根据地质年代/事件/瘟疫横幅播放对应的环境大音效
    playBanner(banner, weatherTheme) {
      if (!banner) return;
      if (banner.kind === "plague") return this.play("plague");
      if (banner.kind === "era") return this.play("era");
      if (banner.kind === "event") {
        if (weatherTheme === "ember" || weatherTheme === "meteor" || weatherTheme === "split") {
          return this.play("event_quake");
        }
        if (weatherTheme === "snow") return this.play("event_ice");
        if (weatherTheme === "rain") return this.play("event_rain");
        if (weatherTheme === "bubble") return this.play("event_bubble");
        if (weatherTheme === "life") return this.play("event_life");
        if (weatherTheme === "purple") return this.play("event_purple");
        return this.play("era");
      }
      return this.play("alert");
    }
  };

  // 自动监听首次用户交互解锁 AudioContext 并启动循环 BGM
  const unlockOnce = () => {
    Sound.unlock();
    if (Sound.unlocked) {
      global.removeEventListener("pointerdown", unlockOnce, true);
      global.removeEventListener("keydown", unlockOnce, true);
      global.removeEventListener("touchstart", unlockOnce, true);
    }
  };
  global.addEventListener("pointerdown", unlockOnce, true);
  global.addEventListener("keydown", unlockOnce, true);
  global.addEventListener("touchstart", unlockOnce, true);

  // 页面切后台自动静音暂停 BGM，回到前台平滑恢复
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (!Sound.ctx || !Sound.masterGain) return;
      const now = Sound.ctx.currentTime;
      if (document.hidden) {
        Sound.masterGain.gain.cancelScheduledValues(now);
        Sound.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      } else {
        if (Sound.ctx.state === "suspended") {
          try { Sound.ctx.resume(); } catch (e) {}
        }
        Sound.masterGain.gain.cancelScheduledValues(now);
        Sound.masterGain.gain.setTargetAtTime(1.0, now, 0.25);
        if (Sound.bgmRunning) Sound.bgmNextTime = Sound.ctx.currentTime + 0.08;
      }
    });
  }

  global.Sound = Sound;
})(window);
