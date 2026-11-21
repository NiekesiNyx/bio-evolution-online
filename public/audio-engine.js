"use strict";

// ============================================================================
// 《生物进化》升级版 Web Audio 声音引擎 (v2.0)
// - 23 项核心技能 + 衍生天赋专属精细合成音效（捕食竞争残酷感 / 回血光明感）
// - 14 项地质事件 + 地质年代 + 瘟疫高冲击力宏大电影级音效
// - 16 小节无缝循环《进化史诗》多乐器和弦管弦乐背景音乐（支持自动闪避 Ducking）
// ============================================================================

(function (global) {
  const NOTE_FREQ = {};
  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  for (let oct = 0; oct <= 8; oct++) {
    for (let i = 0; i < 12; i++) {
      const midi = (oct + 1) * 12 + i;
      NOTE_FREQ[`${NOTE_NAMES[i]}${oct}`] = 440 * Math.pow(2, (midi - 69) / 12);
    }
  }
  const FLAT_MAP = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };
  function hz(note) {
    if (typeof note === "number") return note;
    const m = /^([A-G][b#]?)(\d)$/.exec(String(note));
    if (!m) return 440;
    const name = FLAT_MAP[m[1]] || m[1];
    return NOTE_FREQ[`${name}${m[2]}`] || 440;
  }

  // 23 项技能完整目录（供程序路由与前端试听室使用）
  const SKILL_CATALOG = [
    { key: "photosynthesis", num: 1, name: "光合作用", category: "heal", desc: "温暖阳光竖琴琶音 + 晶体泛音（光明感）" },
    { key: "predation", num: 2, name: "捕食", category: "brutal", desc: "猛兽咆哮低吼 + 骨骼撕咬爆裂重击（残酷感）" },
    { key: "defend", num: 3, name: "防御", category: "defense", desc: "重甲角质格挡铿锵 + 沉稳震地反震" },
    { key: "competition", num: 4, name: "种间竞争", category: "brutal", desc: "骨骰急促翻滚 + 犄角金属残酷撞击 + 紧张铜管" },
    { key: "parasitoid", num: 5, name: "拟寄生", category: "parasite", desc: "虫翼高频颤振 + 尖刺穿刺 + 阴森潜伏低震" },
    { key: "competitive_release", num: 6, name: "竞争释放", category: "heal", desc: "生态位解放号角五度舒展 + 晨光和弦绽放（光明感）" },
    { key: "hatch_egg", num: 7, name: "孵化羊膜卵", category: "heal", desc: "三声清脆破壳裂响 + 金色新生大七和弦钟琴（光明感）" },
    { key: "symbiosis_facultative", num: 8, name: "兼性互利共生", category: "heal", desc: "双声部马林巴与长笛三五度交织呼应（和谐光明）" },
    { key: "symbiosis_obligate", num: 9, name: "专性互利共生", category: "heal", desc: "圣殿金钟共鸣 + 双重谐波锁定八度宏大誓约（庄严光明）" },
    { key: "apparent_competition", num: 10, name: "似然竞争", category: "brutal", desc: "祸水东引鞭裂弹射 + 冷冽捕猎短促尖刺（残酷感）" },
    { key: "bird_fly", num: 11, name: "飞行闪避", category: "defense", desc: "三连羽翼破风拍击 + 凌空清越哨音攀升" },
    { key: "reproduce", num: 12, name: "繁殖", category: "heal", desc: "温暖双搏生命心跳 + 五声音阶竖琴星辉绽放（光明感）" },
    { key: "migrate", num: 13, name: "迁徙", category: "defense", desc: "跨海疾风呼啸 + 远行蹄步韵律 + 辽阔圆号呼唤" },
    { key: "root_expansion", num: 14, name: "根系扩张", category: "brutal", desc: "地底低频轰鸣 + 木质根须爆裂穿刺 + 树液汲取吸吮" },
    { key: "release_toxin", num: 15, name: "释放毒素", category: "brutal", desc: "高压毒雾喷射嘶鸣 + 腐蚀酸液沸泡 + 增四度毒刺" },
    { key: "parasitic_spec", num: 16, name: "寄生特化", category: "parasite", desc: "植物和弦扭曲畸变 + 暗黑虫群嗡鸣 + 深渊转化低扫" },
    { key: "carnivore_plant", num: 17, name: "食肉者", category: "brutal", desc: "黏液陷阱触发 + 锯齿捕虫夹猛然咬合 + 酸液消化嘶响（残酷感）" },
    { key: "desperate_counter", num: 18, name: "绝地反击", category: "brutal", desc: "烈性冲击波爆鸣 + 不屈战号咆哮 + 惨烈双重骨裂反杀（残酷感）" },
    { key: "psych_war", num: 19, name: "心理战", category: "defense", desc: "双耳失谐精神震荡 + 诡异水晶钵脉冲 + 压迫低频威慑" },
    { key: "natural_repellent", num: 20, name: "天然驱虫剂", category: "defense", desc: "辛辣草本雾气喷涌 + 清冽驱散高音铃 + 灼烧退散嘶响" },
    { key: "self_clean", num: 21, name: "自我清洁", category: "heal", desc: "清泉水花飞溅 + 晶莹气泡涟漪 + 纯净五度风铃（光明感）" },
    { key: "immune_clear", num: 22, name: "免疫防御", category: "heal", desc: "圣光高通净化脉冲 + 金色三和弦璀璨肃清（光明感）" },
    { key: "host_switch", num: 23, name: "宿主转换", category: "parasite", desc: "阴湿触须剥离滑行 + 诡异相位转移 + 骤然吸附锁定" }
  ];

  // 14 项地质事件完整目录
  const EVENT_CATALOG = [
    { key: "紫色地球事件", category: "disaster", desc: "异星日蚀低频嗡鸣 + 紫雾共振圣咏 + 暗影压境" },
    { key: "休伦冰河期", category: "disaster", desc: "极地暴风雪呼啸 + 巨型冰川炸裂轰鸣 + 碎冰晶铃" },
    { key: "古新世始新世极热事件", category: "disaster", desc: "烈日耀斑热浪轰鸣 + 焦土扭曲扫频 + 干裂火星爆响" },
    { key: "寒武纪生命大爆发", category: "blessing", desc: "宏大管弦黎明号角 + 璀璨生命竖琴星瀑 + 暖心定音鼓（史诗光明）" },
    { key: "卡尼期洪积事件", category: "disaster", desc: "撕裂雷霆炸响 + 百万年暴雨倾盆 + 滔天洪峰奔涌" },
    { key: "大氧化事件", category: "disaster", desc: "行星大气狂飙 + 臭氧电离高频闪烁 + 氧化灼烧嘶鸣" },
    { key: "泥盆纪海洋富营养化事件", category: "disaster", desc: "深海高压沉闷呻吟 + 藻华窒息浓密气泡 + 悲怆鲸鸣沉寂" },
    { key: "西伯利亚火山大爆发", category: "cataclysm", desc: "超低频地壳核爆级震颤 + 熔岩喷发过载咆哮 + 火山碎石坠落" },
    { key: "小行星坠落", category: "cataclysm", desc: "超音速陨石撕裂大气尖啸 → 灭世级撞击冲击波核爆" },
    { key: "白垩纪末大灭绝", category: "cataclysm", desc: "末日巨兽铜管哀鸣（BRAAAM）+ 灭世震荡 + 焦土寒风余烬" },
    { key: "盘古大陆分裂", category: "cataclysm", desc: "超级大陆板块撕裂碾压 + 地壳锁链崩断 + 大洋裂谷奔涌" },
    { key: "二叠纪末大灭绝", category: "cataclysm", desc: "史上最大灭绝双重地壳震爆 + 末日丧钟铜管 + 死寂虚空狂风" },
    { key: "埃迪卡拉纪", category: "blessing", desc: "太古海洋清澈回响 + 透明水下竖琴泛音 + 原始生命光晕（光明）" },
    { key: "志留纪生物多样性事件", category: "blessing", desc: "远古森林苏醒木琴与长笛琶音 + 林海清风 + 翡翠利底亚和弦（光明）" }
  ];

  const STORAGE_KEY = "bio_evo_audio_prefs_v2";

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          sfxEnabled: p.sfxEnabled !== false,
          bgmEnabled: p.bgmEnabled !== false,
          sfxVolume: typeof p.sfxVolume === "number" ? Math.max(0, Math.min(1, p.sfxVolume)) : 0.85,
          bgmVolume: typeof p.bgmVolume === "number" ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.55
        };
      }
    } catch (e) {}
    return { sfxEnabled: true, bgmEnabled: true, sfxVolume: 0.85, bgmVolume: 0.55 };
  }

  function savePrefs(prefs) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function makeDistortionCurve(amount = 40) {
    const n = 2048;
    const curve = new Float32Array(n);
    const k = amount;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  function createNoiseBuffers(ctx) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.5);

    const white = ctx.createBuffer(2, len, sr);
    const pink = ctx.createBuffer(2, len, sr);
    const brown = ctx.createBuffer(2, len, sr);

    for (let ch = 0; ch < 2; ch++) {
      const wData = white.getChannelData(ch);
      const pData = pink.getChannelData(ch);
      const bData = brown.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let lastOut = 0;

      for (let i = 0; i < len; i++) {
        const wn = Math.random() * 2 - 1;
        wData[i] = wn;

        b0 = 0.99886 * b0 + wn * 0.0555179;
        b1 = 0.99332 * b1 + wn * 0.0750759;
        b2 = 0.96900 * b2 + wn * 0.1538520;
        b3 = 0.86650 * b3 + wn * 0.3104856;
        b4 = 0.55000 * b4 + wn * 0.5329522;
        b5 = -0.7616 * b5 - wn * 0.0168980;
        pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + wn * 0.5362) * 0.11;
        b6 = wn * 0.115926;

        lastOut = (lastOut + 0.02 * wn) / 1.02;
        bData[i] = Math.max(-1, Math.min(1, lastOut * 3.6));
      }
    }
    return { white, pink, brown };
  }

  function createHallReverbBuffer(ctx, duration = 2.3, decay = 2.8) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const n = (Math.random() * 2 - 1) * env;
        // 温暖大厅高频自然滚降
        lp = lp * 0.55 + n * 0.45;
        data[i] = lp * (i < sr * 0.018 ? i / (sr * 0.018) : 1);
      }
    }
    return buf;
  }

  // ==========================================================================
  // 核心音频引擎对象
  // ==========================================================================
  const prefs = loadPrefs();

  const SoundEngine = {
    SKILL_CATALOG,
    EVENT_CATALOG,

    ctx: null,
    ready: false,
    masterComp: null,
    sfxBus: null,
    bgmBus: null,
    bgmDuckGain: null,
    convolver: null,
    sfxReverbSend: null,
    bgmReverbSend: null,
    noise: null,
    curves: null,

    // 兼容旧版 Sound.enabled 属性
    get enabled() { return prefs.sfxEnabled; },
    set enabled(v) { this.setSfxEnabled(Boolean(v)); },

    get bgmEnabled() { return prefs.bgmEnabled; },
    set bgmEnabled(v) { this.setBgmEnabled(Boolean(v)); },

    get sfxVolume() { return prefs.sfxVolume; },
    get bgmVolume() { return prefs.bgmVolume; },

    _bgmRunning: false,
    _bgmTimer: null,
    _bgmStep: 0,
    _bgmNextNoteTime: 0,
    _bgmPendingStart: false,
    _duckReleaseTimer: null,
    _onStateChange: [],

    onChange(cb) {
      if (typeof cb === "function") this._onStateChange.push(cb);
    },

    _notify() {
      this._onStateChange.forEach(fn => { try { fn(this); } catch (e) {} });
    },

    init() {
      if (!this.ctx && (global.AudioContext || global.webkitAudioContext)) {
        try {
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          this.ctx = new AudioCtx();

          this.masterComp = this.ctx.createDynamicsCompressor();
          this.masterComp.threshold.setValueAtTime(-13, this.ctx.currentTime);
          this.masterComp.knee.setValueAtTime(18, this.ctx.currentTime);
          this.masterComp.ratio.setValueAtTime(4, this.ctx.currentTime);
          this.masterComp.attack.setValueAtTime(0.004, this.ctx.currentTime);
          this.masterComp.release.setValueAtTime(0.18, this.ctx.currentTime);
          this.masterComp.connect(this.ctx.destination);

          this.convolver = this.ctx.createConvolver();
          this.convolver.buffer = createHallReverbBuffer(this.ctx, 2.3, 2.7);
          const reverbReturn = this.ctx.createGain();
          reverbReturn.gain.value = 0.42;
          this.convolver.connect(reverbReturn);
          reverbReturn.connect(this.masterComp);

          this.sfxBus = this.ctx.createGain();
          this.sfxBus.gain.value = prefs.sfxEnabled ? prefs.sfxVolume : 0;
          this.sfxBus.connect(this.masterComp);

          this.sfxReverbSend = this.ctx.createGain();
          this.sfxReverbSend.gain.value = 0.28;
          this.sfxBus.connect(this.sfxReverbSend);
          this.sfxReverbSend.connect(this.convolver);

          this.bgmBus = this.ctx.createGain();
          this.bgmBus.gain.value = prefs.bgmEnabled ? prefs.bgmVolume * 0.62 : 0;
          this.bgmDuckGain = this.ctx.createGain();
          this.bgmDuckGain.gain.value = 1.0;

          this.bgmBus.connect(this.bgmDuckGain);
          this.bgmDuckGain.connect(this.masterComp);

          this.bgmReverbSend = this.ctx.createGain();
          this.bgmReverbSend.gain.value = 0.45;
          this.bgmDuckGain.connect(this.bgmReverbSend);
          this.bgmReverbSend.connect(this.convolver);

          this.noise = createNoiseBuffers(this.ctx);
          this.curves = {
            soft: makeDistortionCurve(18),
            brutal: makeDistortionCurve(85),
            harsh: makeDistortionCurve(150)
          };
          this.ready = true;
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        try {
          this.ctx.resume().then(() => {
            if (prefs.bgmEnabled && (this._bgmPendingStart || !this._bgmRunning)) {
              this.startBgm();
            }
          }).catch(() => {});
        } catch (e) {}
      }
      return Boolean(this.ctx);
    },

    unlockAndAutoStartBgm() {
      this.init();
      if (prefs.bgmEnabled && !this._bgmRunning) {
        if (this.ctx && this.ctx.state === "running") {
          this.startBgm();
        } else {
          this._bgmPendingStart = true;
        }
      }
    },

    setSfxEnabled(flag) {
      prefs.sfxEnabled = Boolean(flag);
      savePrefs(prefs);
      if (this.sfxBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.sfxBus.gain.cancelScheduledValues(now);
        this.sfxBus.gain.setTargetAtTime(prefs.sfxEnabled ? prefs.sfxVolume : 0, now, 0.02);
      }
      this._notify();
    },

    setSfxVolume(vol) {
      prefs.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      savePrefs(prefs);
      if (this.sfxBus && this.ctx && prefs.sfxEnabled) {
        this.sfxBus.gain.setTargetAtTime(prefs.sfxVolume, this.ctx.currentTime, 0.03);
      }
      this._notify();
    },

    setBgmEnabled(flag) {
      prefs.bgmEnabled = Boolean(flag);
      savePrefs(prefs);
      if (prefs.bgmEnabled) {
        this.init();
        this.startBgm();
      } else {
        this.stopBgm();
      }
      this._notify();
    },

    setBgmVolume(vol) {
      prefs.bgmVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      savePrefs(prefs);
      if (this.bgmBus && this.ctx && prefs.bgmEnabled) {
        this.bgmBus.gain.setTargetAtTime(prefs.bgmVolume * 0.62, this.ctx.currentTime, 0.05);
      }
      this._notify();
    },

    // 大型事件/技能发生时平滑压低背景音乐，突出冲击力
    duckBgm(amount = 0.45, holdSec = 1.1) {
      if (!this.bgmDuckGain || !this.ctx || !this._bgmRunning) return;
      const now = this.ctx.currentTime;
      this.bgmDuckGain.gain.cancelScheduledValues(now);
      this.bgmDuckGain.gain.setTargetAtTime(Math.max(0.15, 1 - amount), now, 0.04);
      clearTimeout(this._duckReleaseTimer);
      this._duckReleaseTimer = setTimeout(() => {
        if (this.bgmDuckGain && this.ctx) {
          this.bgmDuckGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.35);
        }
      }, Math.max(200, holdSec * 1000));
    },

    // ========================================================================
    // 底层合成原语（供技能、地质事件与管弦乐 BGM 共享）
    // ========================================================================
    _tone({
      type = "sine", freq = 440, freqEnd = null, start = 0, dur = 0.25,
      gain = 0.18, attack = 0.008, decay = null, detune = 0,
      filterType = null, filterFreq = 2400, filterFreqEnd = null, filterQ = 1.0,
      pan = 0, distort = null, dest = null
    }) {
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (freqEnd !== null && freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + Math.max(0.015, dur));
      }
      if (detune) osc.detune.setValueAtTime(detune, t0);

      let node = osc;
      if (distort && this.curves[distort]) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = this.curves[distort];
        shaper.oversample = "2x";
        node.connect(shaper);
        node = shaper;
      }

      if (filterType) {
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
        if (filterFreqEnd !== null) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t0 + Math.max(0.02, dur));
        }
        flt.Q.setValueAtTime(filterQ, t0);
        node.connect(flt);
        node = flt;
      }

      const env = ctx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.max(0.003, atk));
      const relTime = decay !== null ? t0 + atk + decay : t0 + dur;
      env.gain.exponentialRampToValueAtTime(0.0001, Math.max(t0 + atk + 0.01, relTime));
      node.connect(env);

      let out = env;
      if (pan !== 0 && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
        env.connect(panner);
        out = panner;
      }
      out.connect(dest || this.sfxBus);

      osc.start(t0);
      osc.stop(Math.max(t0 + dur, relTime) + 0.03);
    },

    _noise({
      color = "white", start = 0, dur = 0.25, gain = 0.2,
      attack = 0.005, filterType = "bandpass", filterFreq = 1200,
      filterFreqEnd = null, filterQ = 1.2, pan = 0, distort = null, dest = null
    }) {
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noise[color] || this.noise.white;
      src.loop = true;

      let node = src;
      if (distort && this.curves[distort]) {
        const shaper = ctx.createWaveShaper();
        shaper.curve = this.curves[distort];
        node.connect(shaper);
        node = shaper;
      }

      if (filterType) {
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(30, filterFreq), t0);
        if (filterFreqEnd !== null) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t0 + Math.max(0.02, dur));
        }
        flt.Q.setValueAtTime(filterQ, t0);
        node.connect(flt);
        node = flt;
      }

      const env = ctx.createGain();
      const atk = Math.min(attack, dur * 0.45);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.max(0.003, atk));
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      node.connect(env);

      let out = env;
      if (pan !== 0 && ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
        env.connect(panner);
        out = panner;
      }
      out.connect(dest || this.sfxBus);

      const offset = Math.random() * 1.2;
      src.start(t0, offset);
      src.stop(t0 + dur + 0.04);
    },

    _fmBell({
      freq = 523.25, modRatio = 2.0, modIndex = 120, start = 0, dur = 0.8,
      gain = 0.14, attack = 0.005, pan = 0, dest = null
    }) {
      const ctx = this.ctx;
      const t0 = start || ctx.currentTime;
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const env = ctx.createGain();

      carrier.type = "sine";
      carrier.frequency.setValueAtTime(freq, t0);
      mod.type = "sine";
      mod.frequency.setValueAtTime(freq * modRatio, t0);

      modGain.gain.setValueAtTime(modIndex, t0);
      modGain.gain.exponentialRampToValueAtTime(1, t0 + dur * 0.75);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(gain, t0 + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);

      if (pan !== 0 && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.setValueAtTime(pan, t0);
        env.connect(p);
        p.connect(dest || this.sfxBus);
      } else {
        env.connect(dest || this.sfxBus);
      }

      carrier.start(t0);
      mod.start(t0);
      carrier.stop(t0 + dur + 0.04);
      mod.stop(t0 + dur + 0.04);
    },

    _subImpact(t0, peakFreq = 115, endFreq = 32, dur = 0.55, gain = 0.42) {
      this._tone({
        type: "sine", freq: peakFreq, freqEnd: endFreq, start: t0, dur,
        gain, attack: 0.004
      });
      this._tone({
        type: "triangle", freq: peakFreq * 1.4, freqEnd: endFreq * 1.1, start: t0, dur: dur * 0.65,
        gain: gain * 0.45, attack: 0.003, distort: "soft"
      });
    },

    // ========================================================================
    // 1. 通用 UI / 状态音效（向后兼容 Sound.play(...)）
    // ========================================================================
    play(type) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const now = this.ctx.currentTime;

      if (this._skillSynth[type]) {
        this.playSkill(type);
        return;
      }

      if (type === "click") {
        // 博物学黄铜木质清脆按键声
        this._tone({ type: "triangle", freq: 680, freqEnd: 460, start: now, dur: 0.055, gain: 0.09, attack: 0.002 });
        this._noise({ color: "white", start: now, dur: 0.025, gain: 0.045, filterType: "bandpass", filterFreq: 2600, filterQ: 2.5 });
      } else if (type === "chat") {
        this._fmBell({ freq: hz("E5"), modRatio: 2, modIndex: 35, start: now, dur: 0.16, gain: 0.08 });
        this._fmBell({ freq: hz("A5"), modRatio: 2, modIndex: 25, start: now + 0.06, dur: 0.22, gain: 0.07 });
      } else if (type === "alert") {
        this._fmBell({ freq: hz("D5"), modRatio: 1.5, modIndex: 45, start: now, dur: 0.28, gain: 0.12 });
        this._fmBell({ freq: hz("A5"), modRatio: 1.5, modIndex: 35, start: now + 0.1, dur: 0.36, gain: 0.11 });
      } else if (type === "hit") {
        this.playSkill("predation");
      } else if (type === "heal") {
        this.playSkill("photosynthesis");
      } else if (type === "death") {
        this.duckBgm(0.35, 1.0);
        // 物种灭绝：庄严肃穆的低音大提琴与深钟丧音
        this._tone({ type: "sawtooth", freq: hz("D2"), freqEnd: hz("C#2"), start: now, dur: 1.35, gain: 0.22, attack: 0.04, filterType: "lowpass", filterFreq: 380, filterFreqEnd: 140 });
        this._fmBell({ freq: hz("A2"), modRatio: 1.414, modIndex: 130, start: now, dur: 1.5, gain: 0.16, attack: 0.01 });
        this._noise({ color: "brown", start: now + 0.08, dur: 1.2, gain: 0.16, attack: 0.15, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
      } else if (type === "win") {
        this.duckBgm(0.55, 2.2);
        // 进化凯旋宏大交响号角
        const chords = [
          { t: 0.0, notes: ["D4", "A4", "D5", "F#5"], dur: 0.45 },
          { t: 0.38, notes: ["G4", "B4", "D5", "G5"], dur: 0.45 },
          { t: 0.76, notes: ["A4", "C#5", "E5", "A5"], dur: 0.55 },
          { t: 1.18, notes: ["D4", "A4", "D5", "F#5", "A5", "D6"], dur: 1.55 }
        ];
        this._subImpact(now, 90, 42, 0.5, 0.32);
        this._subImpact(now + 1.18, 110, 38, 0.8, 0.38);
        chords.forEach((c, idx) => {
          c.notes.forEach((n, i) => {
            this._tone({
              type: i < 2 ? "sawtooth" : "triangle",
              freq: hz(n), start: now + c.t, dur: c.dur,
              gain: idx === 3 ? 0.11 : 0.09, attack: 0.03,
              filterType: "lowpass", filterFreq: 2400, filterFreqEnd: 1100,
              pan: (i % 2 === 0 ? -0.35 : 0.35)
            });
          });
        });
        ["D5", "F#5", "A5", "D6", "F#6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 50, start: now + 1.2 + i * 0.075, dur: 1.2, gain: 0.09, pan: -0.4 + i * 0.2 });
        });
      }
    },

    // ========================================================================
    // 2. 23 项核心技能 + 衍生机制专属音效合成库
    // ========================================================================
    playSkill(skillKey) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const fn = this._skillSynth[skillKey];
      if (fn) {
        try { fn.call(this, this.ctx.currentTime); } catch (e) {}
      } else {
        this.play("click");
      }
    },

    // 根据后端广播的 lastAction 智能路由到最精确的技能音效
    playActionEvent(act, game) {
      if (!act) return;
      if (act.sfx && this._skillSynth[act.sfx]) {
        this.playSkill(act.sfx);
        return;
      }
      const t = act.animType || "";
      if (this._skillSynth[t]) {
        this.playSkill(t);
        return;
      }
      const lbl = String(act.label || "");
      if (lbl.includes("贝壳")) return this.playSkill("shell_block");
      if (lbl.includes("天然驱虫剂")) return this.playSkill("natural_repellent");
      if (lbl.includes("毒素")) return this.playSkill("release_toxin");
      if (lbl.includes("似然竞争")) return this.playSkill("apparent_competition");
      if (lbl.includes("宿主继任")) return this.playSkill("host_succession");
      if (lbl.includes("宿主转换")) return this.playSkill("host_switch");
      if (lbl.includes("锁定终宿主")) return this.playSkill("host_lock");
      if (lbl.includes("拟寄生")) return this.playSkill("parasitoid");
      if (lbl.includes("寄生特化")) return this.playSkill("parasitic_spec");
      if (lbl.includes("捕食宿主")) return this.playSkill("parasite_feed");
      if (lbl.includes("专性")) return this.playSkill("symbiosis_obligate");
      if (lbl.includes("兼性") || act.symbol === "bond") return this.playSkill("symbiosis_facultative");
      if (lbl.includes("25%免伤")) return this.playSkill("angiosperm_evade");
      if (lbl.includes("闪避成功")) return this.playSkill("annelid_evade");
      if (lbl.includes("防御")) return this.playSkill("defend");
      if (lbl.includes("捕食")) {
        const actor = game?.players?.find(p => p.pid === act.actorPid);
        return this.playSkill(actor?.role === "植物" ? "carnivore_plant" : "predation");
      }
      if (act.kind === "attack" || act.kind === "compete") return this.playSkill("predation");
      if (act.kind === "heal") return this.playSkill("photosynthesis");
      this.play("alert");
    },

    _skillSynth: {
      // 1. 光合作用（光明感 · 晨曦竖琴与晶体光辉）
      photosynthesis(now) {
        const notes = ["D5", "F#5", "A5", "C#6", "E6", "A6"];
        notes.forEach((n, i) => {
          const t = now + i * 0.055;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.65, gain: 0.11, attack: 0.006, pan: -0.45 + i * 0.18 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 35, start: t, dur: 0.55, gain: 0.06, pan: 0.45 - i * 0.18 });
        });
        // 温暖阳光呼吸铺底
        ["D4", "A4", "F#5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: now, dur: 0.95, gain: 0.065, attack: 0.14 });
        });
      },

      // 2. 捕食（残酷感 · 猛兽低吼扑杀 + 骨骼撕咬爆裂重击）
      predation(now) {
        this.duckBgm(0.32, 0.7);
        // 猛兽扑击低吼（失真锯齿波 + 共振带通扫描）
        this._tone({
          type: "sawtooth", freq: 155, freqEnd: 58, start: now, dur: 0.26,
          gain: 0.24, attack: 0.012, distort: "brutal",
          filterType: "bandpass", filterFreq: 680, filterFreqEnd: 210, filterQ: 2.2
        });
        // 重击胸腔低频冲击
        this._subImpact(now + 0.04, 130, 34, 0.34, 0.42);
        // 撕裂肉骨的高频爆裂噪音
        this._noise({
          color: "white", start: now + 0.045, dur: 0.16, gain: 0.3,
          attack: 0.002, filterType: "bandpass", filterFreq: 1950, filterFreqEnd: 520, filterQ: 1.4, distort: "brutal"
        });
        // 二次咬合骨骼脆裂
        this._noise({
          color: "white", start: now + 0.14, dur: 0.09, gain: 0.24,
          attack: 0.002, filterType: "highpass", filterFreq: 1600, filterQ: 1.8
        });
        this._tone({ type: "square", freq: 310, freqEnd: 92, start: now + 0.13, dur: 0.11, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 950 });
      },

      // 2b. 寄生捕食（湿黏吸血汲取）
      parasite_feed(now) {
        this._tone({ type: "sawtooth", freq: 240, freqEnd: 98, start: now, dur: 0.38, gain: 0.15, attack: 0.02, filterType: "bandpass", filterFreq: 900, filterFreqEnd: 260, filterQ: 4.5 });
        this._noise({ color: "pink", start: now + 0.04, dur: 0.32, gain: 0.2, attack: 0.02, filterType: "bandpass", filterFreq: 1400, filterFreqEnd: 480, filterQ: 3.8 });
        // 汲取脉动
        for (let i = 0; i < 3; i++) {
          this._tone({ type: "sine", freq: 110 + i * 28, freqEnd: 75, start: now + i * 0.11, dur: 0.12, gain: 0.16, attack: 0.01 });
        }
      },

      // 3. 防御（沉稳硬质角质/盾牌格挡反震）
      defend(now) {
        this._subImpact(now, 140, 58, 0.22, 0.28);
        this._fmBell({ freq: 420, modRatio: 2.76, modIndex: 220, start: now, dur: 0.42, gain: 0.19, attack: 0.003 });
        this._fmBell({ freq: 635, modRatio: 1.82, modIndex: 140, start: now + 0.02, dur: 0.38, gain: 0.12, attack: 0.004 });
        this._noise({ color: "white", start: now, dur: 0.07, gain: 0.18, attack: 0.002, filterType: "bandpass", filterFreq: 2800, filterQ: 2.0 });
      },

      // 4. 种间竞争（残酷角力 · 骨骰急促翻滚 → 犄角金属爆裂撞击 + 不协和短号）
      competition(now) {
        this.duckBgm(0.3, 0.85);
        // 5 声清脆骨骰快速滚动碰撞
        const clicks = [0, 0.055, 0.105, 0.15, 0.195];
        clicks.forEach((dt, i) => {
          const f = 980 + (i % 3) * 260 + Math.random() * 140;
          this._tone({ type: "triangle", freq: f, freqEnd: f * 0.65, start: now + dt, dur: 0.04, gain: 0.13, attack: 0.002, pan: (i % 2 ? 0.35 : -0.35) });
          this._noise({ color: "white", start: now + dt, dur: 0.028, gain: 0.09, filterType: "bandpass", filterFreq: 2400 + i * 250, filterQ: 3 });
        });
        // 胜负对撞残酷冲击
        const hit = now + 0.27;
        this._subImpact(hit, 125, 36, 0.42, 0.4);
        this._noise({ color: "white", start: hit, dur: 0.2, gain: 0.28, attack: 0.002, filterType: "bandpass", filterFreq: 1450, filterFreqEnd: 380, filterQ: 1.5, distort: "brutal" });
        // 紧张小二度铜管短刺（残酷竞争张力）
        this._tone({ type: "sawtooth", freq: hz("D3"), start: hit, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("Eb3"), start: hit + 0.01, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: 0.3 });
      },

      // 5. 拟寄生（昆虫振翅 + 锐利产卵管穿刺 + 暗伏脉动）
      parasitoid(now) {
        // 高频昆虫翅振
        for (let i = 0; i < 6; i++) {
          this._tone({ type: "sawtooth", freq: 720 + (i % 2) * 110, start: now + i * 0.032, dur: 0.04, gain: 0.075, attack: 0.003, filterType: "bandpass", filterFreq: 1900, filterQ: 3.5 });
        }
        // 锐利穿刺针击
        const sting = now + 0.19;
        this._tone({ type: "sawtooth", freq: 1850, freqEnd: 290, start: sting, dur: 0.14, gain: 0.2, attack: 0.002, distort: "soft" });
        this._noise({ color: "white", start: sting, dur: 0.06, gain: 0.18, filterType: "highpass", filterFreq: 3200 });
        // 潜伏低频蠕动
        this._tone({ type: "triangle", freq: 92, freqEnd: 64, start: sting + 0.04, dur: 0.48, gain: 0.18, attack: 0.03, filterType: "lowpass", filterFreq: 320 });
      },

      // 6. 竞争释放（光明舒展 · 生态位敞开的明亮五度号角与晨露琶音）
      competitive_release(now) {
        // 温暖五度铜管舒展
        ["G3", "D4", "G4", "B4"].forEach((n, i) => {
          this._tone({
            type: i < 2 ? "sawtooth" : "triangle", freq: hz(n), start: now, dur: 0.85,
            gain: 0.09, attack: 0.08, filterType: "lowpass", filterFreq: 1800, filterFreqEnd: 2600,
            pan: -0.3 + i * 0.2
          });
        });
        ["D5", "G5", "B5", "D6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 40, start: now + 0.12 + i * 0.07, dur: 0.65, gain: 0.095, pan: -0.35 + i * 0.23 });
        });
      },

      // 7. 孵化羊膜卵（破壳三连脆响 → 金色光明新生大七和弦）
      hatch_egg(now) {
        this.duckBgm(0.25, 0.9);
        // 三声清脆蛋壳裂纹
        [0, 0.11, 0.21].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.032, gain: 0.22 + i * 0.04, attack: 0.001, filterType: "bandpass", filterFreq: 2600 + i * 500, filterQ: 2.8 });
          this._tone({ type: "triangle", freq: 900 + i * 240, freqEnd: 320, start: now + dt, dur: 0.035, gain: 0.12, attack: 0.001 });
        });
        // 破壳刹那金色光辉绽放
        const bloom = now + 0.30;
        const chord = ["C5", "E5", "G5", "B5", "D6", "G6"];
        chord.forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 45, start: bloom + i * 0.055, dur: 0.95, gain: 0.1, pan: -0.4 + i * 0.16 });
        });
        ["C4", "G4", "E5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: bloom, dur: 1.05, gain: 0.08, attack: 0.08 });
        });
      },

      // 8. 兼性互利共生（双声部马林巴/木管交织和谐共鸣）
      symbiosis_facultative(now) {
        const leftNotes = ["F4", "A4", "C5", "F5"];
        const rightNotes = ["C5", "E5", "G5", "A5"];
        leftNotes.forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), start: now + i * 0.09, dur: 0.42, gain: 0.12, attack: 0.01, pan: -0.5 });
        });
        rightNotes.forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 28, start: now + 0.045 + i * 0.09, dur: 0.48, gain: 0.09, pan: 0.5 });
        });
      },

      // 9. 专性互利共生（神圣金钟 + 宏大八度誓约共鸣）
      symbiosis_obligate(now) {
        this.duckBgm(0.32, 1.1);
        // 圣殿金钟重击共鸣
        this._fmBell({ freq: hz("D4"), modRatio: 2.0, modIndex: 110, start: now, dur: 1.45, gain: 0.18, pan: -0.25 });
        this._fmBell({ freq: hz("A4"), modRatio: 2.0, modIndex: 95, start: now + 0.06, dur: 1.4, gain: 0.16, pan: 0.25 });
        this._fmBell({ freq: hz("D5"), modRatio: 3.0, modIndex: 65, start: now + 0.14, dur: 1.35, gain: 0.12 });
        // 庄严丝绒弦乐誓约铺底
        ["D3", "A3", "F#4", "D5"].forEach((n, i) => {
          this._tone({
            type: "triangle", freq: hz(n), start: now + 0.1, dur: 1.35, gain: 0.09,
            attack: 0.18, filterType: "lowpass", filterFreq: 1900, pan: -0.35 + i * 0.23
          });
        });
      },

      // 10. 似然竞争（祸水东引 · 弹射鞭裂 + 迅猛冷酷追击刺击）
      apparent_competition(now) {
        // 鞭裂转嫁弹射
        this._tone({ type: "sawtooth", freq: 380, freqEnd: 1450, start: now, dur: 0.11, gain: 0.15, attack: 0.004, filterType: "bandpass", filterFreq: 1400, filterQ: 2.4 });
        this._noise({ color: "white", start: now + 0.09, dur: 0.09, gain: 0.25, attack: 0.002, filterType: "highpass", filterFreq: 2200, distort: "soft" });
        // 落点残酷刺击
        const hit = now + 0.16;
        this._subImpact(hit, 118, 40, 0.28, 0.34);
        this._tone({ type: "sawtooth", freq: hz("F#3"), freqEnd: hz("F3"), start: hit, dur: 0.26, gain: 0.18, attack: 0.005, distort: "brutal", filterType: "lowpass", filterFreq: 1300 });
        this._tone({ type: "sawtooth", freq: hz("G3"), freqEnd: hz("F#3"), start: hit + 0.01, dur: 0.25, gain: 0.14, attack: 0.005, filterType: "lowpass", filterFreq: 1500 });
      },

      // 11. 飞行闪避（羽翼三连振风 + 凌空清越哨音）
      bird_fly(now) {
        [0, 0.11, 0.22].forEach((dt, i) => {
          this._noise({
            color: "pink", start: now + dt, dur: 0.13, gain: 0.22 - i * 0.03,
            attack: 0.025, filterType: "bandpass", filterFreq: 620 + i * 240, filterFreqEnd: 1650 + i * 300, filterQ: 1.8,
            pan: -0.4 + i * 0.4
          });
        });
        this._tone({ type: "sine", freq: 920, freqEnd: 1880, start: now + 0.08, dur: 0.36, gain: 0.09, attack: 0.05 });
        this._tone({ type: "triangle", freq: 1380, freqEnd: 2480, start: now + 0.16, dur: 0.32, gain: 0.06, attack: 0.04 });
      },

      // 12. 繁殖（温暖双搏生命心跳 + 明亮五声生机星辉）
      reproduce(now) {
        // 两次温暖心跳
        this._subImpact(now, 88, 42, 0.18, 0.32);
        this._subImpact(now + 0.17, 98, 44, 0.22, 0.28);
        // 生命繁茂五声琶音（光明感）
        const notes = ["G4", "A4", "B4", "D5", "E5", "G5", "B5"];
        notes.forEach((n, i) => {
          const t = now + 0.24 + i * 0.058;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.58, gain: 0.1, attack: 0.008, pan: -0.45 + i * 0.15 });
          if (i >= 3) this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 30, start: t, dur: 0.5, gain: 0.065 });
        });
      },

      // 13. 迁徙（海风呼啸 + 辽阔远行圆号）
      migrate(now) {
        // 海面长风扫过
        this._noise({
          color: "pink", start: now, dur: 0.85, gain: 0.22, attack: 0.12,
          filterType: "bandpass", filterFreq: 380, filterFreqEnd: 1450, filterQ: 1.6
        });
        // 远航圆号五度呼唤
        this._tone({ type: "sawtooth", freq: hz("D4"), start: now + 0.08, dur: 0.34, gain: 0.12, attack: 0.05, filterType: "lowpass", filterFreq: 1100, filterFreqEnd: 1700, pan: -0.25 });
        this._tone({ type: "sawtooth", freq: hz("A4"), start: now + 0.32, dur: 0.58, gain: 0.13, attack: 0.06, filterType: "lowpass", filterFreq: 1300, filterFreqEnd: 1950, pan: 0.25 });
        this._tone({ type: "triangle", freq: hz("D5"), start: now + 0.45, dur: 0.5, gain: 0.08, attack: 0.08 });
      },

      // 14. 根系扩张（地底轰鸣 + 木质根须穿刺 + 汲取养分）
      root_expansion(now) {
        this._noise({ color: "brown", start: now, dur: 0.45, gain: 0.3, attack: 0.03, filterType: "lowpass", filterFreq: 260, filterFreqEnd: 95 });
        // 木质根须爆裂穿刺
        [0.08, 0.16, 0.23].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.055, gain: 0.2, attack: 0.002, filterType: "bandpass", filterFreq: 780 + i * 320, filterQ: 3.2, distort: "soft" });
          this._tone({ type: "sawtooth", freq: 180 + i * 55, freqEnd: 82, start: now + dt, dur: 0.09, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 680 });
        });
        // 养分回流滋养上扬
        this._tone({ type: "triangle", freq: 240, freqEnd: 587, start: now + 0.28, dur: 0.38, gain: 0.12, attack: 0.04, filterType: "bandpass", filterFreq: 900, filterQ: 1.5 });
      },

      // 15. 释放毒素（毒雾高压喷射 + 酸液沸腾气泡 + 增四度毒刺）
      release_toxin(now) {
        // 高压毒雾嘶鸣
        this._noise({
          color: "white", start: now, dur: 0.52, gain: 0.24, attack: 0.015,
          filterType: "bandpass", filterFreq: 3400, filterFreqEnd: 920, filterQ: 2.8
        });
        // 腐蚀酸液气泡（随机跳频正弦）
        for (let i = 0; i < 6; i++) {
          const t = now + 0.05 + i * 0.065;
          const base = 280 + (i % 3) * 140;
          this._tone({ type: "sine", freq: base, freqEnd: base * 1.85, start: t, dur: 0.06, gain: 0.11, attack: 0.005, pan: -0.4 + i * 0.16 });
        }
        // 危险增四度毒刺
        this._tone({ type: "sawtooth", freq: hz("F#4"), freqEnd: hz("C4"), start: now + 0.04, dur: 0.36, gain: 0.13, attack: 0.01, filterType: "bandpass", filterFreq: 1200, filterQ: 2.5 });
      },

      // 16. 寄生特化（植物异变扭曲堕落为寄生虫）
      parasitic_spec(now) {
        this.duckBgm(0.4, 1.2);
        // 原本明亮的植物和弦骤然向下弯音畸变
        ["D4", "F#4", "A4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.58, start: now, dur: 0.95,
            gain: 0.12, attack: 0.03, distort: "soft",
            filterType: "lowpass", filterFreq: 2200, filterFreqEnd: 280, pan: -0.35 + i * 0.35
          });
        });
        // 暗黑深渊脉动与虫群嘶鸣
        this._subImpact(now + 0.25, 95, 32, 0.75, 0.36);
        this._noise({ color: "pink", start: now + 0.15, dur: 0.8, gain: 0.2, attack: 0.08, filterType: "bandpass", filterFreq: 1800, filterFreqEnd: 420, filterQ: 4.5 });
      },

      // 17. 食肉者（残酷捕虫草 · 锯齿巨夹猛然咬合 + 酸液嘶响）
      carnivore_plant(now) {
        this.duckBgm(0.32, 0.75);
        // 藤蔓鞭甩
        this._noise({ color: "pink", start: now, dur: 0.11, gain: 0.18, attack: 0.01, filterType: "bandpass", filterFreq: 700, filterFreqEnd: 2400, filterQ: 2 });
        // 捕虫夹重型锯齿咬合（高冲击力）
        const snap = now + 0.1;
        this._subImpact(snap, 145, 36, 0.32, 0.4);
        this._noise({ color: "white", start: snap, dur: 0.14, gain: 0.32, attack: 0.002, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 450, filterQ: 1.6, distort: "harsh" });
        this._tone({ type: "sawtooth", freq: 220, freqEnd: 62, start: snap, dur: 0.24, gain: 0.22, attack: 0.003, distort: "brutal", filterType: "lowpass", filterFreq: 920 });
        // 消化酸液嘶鸣余韵
        this._noise({ color: "white", start: snap + 0.12, dur: 0.34, gain: 0.14, attack: 0.02, filterType: "highpass", filterFreq: 2600 });
      },

      // 18. 绝地反击（惨烈不屈 · 冲击波爆鸣 + 咆哮铜管 + 双重重击反杀）
      desperate_counter(now) {
        this.duckBgm(0.42, 0.95);
        // 第一击：迎面爆裂反击
        this._subImpact(now, 150, 34, 0.42, 0.46);
        this._noise({ color: "white", start: now, dur: 0.22, gain: 0.34, attack: 0.002, filterType: "bandpass", filterFreq: 1900, filterFreqEnd: 420, filterQ: 1.3, distort: "harsh" });
        // 金属冲击波锐鸣
        this._fmBell({ freq: 520, modRatio: 2.38, modIndex: 320, start: now, dur: 0.48, gain: 0.18, attack: 0.002 });
        // 不屈战号五度咆哮
        this._tone({ type: "sawtooth", freq: hz("A3"), start: now + 0.05, dur: 0.55, gain: 0.17, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 1850, filterFreqEnd: 650, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("E4"), start: now + 0.07, dur: 0.55, gain: 0.16, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 2100, filterFreqEnd: 750, pan: 0.3 });
        // 第二击：惨烈反制余震
        this._subImpact(now + 0.2, 110, 30, 0.38, 0.38);
      },

      // 19. 心理战（双耳失谐精神震慑波 + 空灵威压低脉动）
      psych_war(now) {
        this.duckBgm(0.3, 0.9);
        // 双耳微差失谐震荡（营造强烈心理压迫与眩晕感）
        this._tone({ type: "sine", freq: 392, freqEnd: 370, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: -0.6 });
        this._tone({ type: "sine", freq: 400, freqEnd: 379, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: 0.6 });
        // 水晶钵神秘脉冲泛音
        this._fmBell({ freq: 784, modRatio: 1.5, modIndex: 90, start: now + 0.06, dur: 0.75, gain: 0.11 });
        // 低频震慑心跳
        this._tone({ type: "triangle", freq: 72, freqEnd: 46, start: now, dur: 0.78, gain: 0.24, attack: 0.05, filterType: "lowpass", filterFreq: 220 });
      },

      // 20. 天然驱虫剂（草本清冽喷雾 + 辛辣铃响退散）
      natural_repellent(now) {
        // 高频草本雾气喷射
        this._noise({
          color: "white", start: now, dur: 0.32, gain: 0.24, attack: 0.008,
          filterType: "bandpass", filterFreq: 4200, filterFreqEnd: 1800, filterQ: 2.2
        });
        // 清脆辛辣驱散高音
        ["E5", "B5", "F#6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.5, modIndex: 65, start: now + i * 0.045, dur: 0.36, gain: 0.09, pan: -0.3 + i * 0.3 });
        });
      },

      // 21. 自我清洁（清泉水花 + 晶莹气泡涟漪 + 纯净光明风铃）
      self_clean(now) {
        // 轻快水花滤波噪音
        this._noise({ color: "pink", start: now, dur: 0.26, gain: 0.16, attack: 0.015, filterType: "bandpass", filterFreq: 1600, filterFreqEnd: 3600, filterQ: 2.5 });
        // 5 颗跃动清澈气泡音
        [520, 680, 860, 1080, 1340].forEach((f, i) => {
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.48, start: now + 0.03 + i * 0.055, dur: 0.085, gain: 0.1, attack: 0.004, pan: -0.4 + i * 0.2 });
        });
        // 洁净五度微光
        this._fmBell({ freq: hz("A5"), modRatio: 2, modIndex: 25, start: now + 0.24, dur: 0.55, gain: 0.085 });
        this._fmBell({ freq: hz("E6"), modRatio: 2, modIndex: 20, start: now + 0.30, dur: 0.55, gain: 0.075 });
      },

      // 22. 免疫防御（圣光净化波 + 金色三和弦彻底肃清）
      immune_clear(now) {
        this.duckBgm(0.32, 0.95);
        // 净化扫频光波
        this._noise({ color: "pink", start: now, dur: 0.55, gain: 0.18, attack: 0.03, filterType: "bandpass", filterFreq: 480, filterFreqEnd: 4600, filterQ: 2.6 });
        // 璀璨大调圣光和弦
        ["D5", "F#5", "A5", "D6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 40, start: now + 0.08 + i * 0.055, dur: 0.95, gain: 0.11, pan: -0.4 + i * 0.2 });
        });
        ["D4", "A4"].forEach(n => {
          this._tone({ type: "triangle", freq: hz(n), start: now + 0.05, dur: 0.9, gain: 0.11, attack: 0.06 });
        });
      },

      // 23. 宿主转换（潜行相位滑移 + 诡异湿黏重新吸附）
      host_switch(now) {
        this._tone({ type: "sine", freq: 420, freqEnd: 160, start: now, dur: 0.22, gain: 0.15, attack: 0.015, pan: -0.5 });
        this._tone({ type: "sine", freq: 170, freqEnd: 510, start: now + 0.2, dur: 0.24, gain: 0.15, attack: 0.015, pan: 0.5 });
        this._noise({ color: "pink", start: now + 0.05, dur: 0.36, gain: 0.16, attack: 0.03, filterType: "bandpass", filterFreq: 750, filterFreqEnd: 2100, filterQ: 3.5 });
        // 终末吸附咔哒
        this._subImpact(now + 0.42, 130, 52, 0.16, 0.24);
      },

      // 衍生技能：宿主继任（暗黑王冠交接）
      host_succession(now) {
        ["D3", "Ab3", "D4"].forEach((n, i) => {
          this._tone({ type: "sawtooth", freq: hz(n), start: now + i * 0.08, dur: 0.65, gain: 0.11, attack: 0.03, filterType: "lowpass", filterFreq: 1100 });
        });
        this._fmBell({ freq: hz("A4"), modRatio: 1.414, modIndex: 110, start: now + 0.22, dur: 0.7, gain: 0.12 });
      },

      // 衍生技能：开局锁定终宿主
      host_lock(now) {
        this._fmBell({ freq: 660, modRatio: 1.5, modIndex: 80, start: now, dur: 0.25, gain: 0.1 });
        this._fmBell({ freq: 495, modRatio: 1.5, modIndex: 90, start: now + 0.16, dur: 0.35, gain: 0.12 });
        this._subImpact(now + 0.16, 100, 48, 0.22, 0.22);
      },

      // 衍生天赋：软体动物贝壳抵御
      shell_block(now) {
        this._fmBell({ freq: 880, modRatio: 2.15, modIndex: 95, start: now, dur: 0.36, gain: 0.15, attack: 0.002 });
        this._fmBell({ freq: 1320, modRatio: 1.5, modIndex: 45, start: now + 0.02, dur: 0.32, gain: 0.1 });
        this._subImpact(now, 150, 72, 0.15, 0.2);
      },

      // 衍生天赋：被子植物 25% 免伤
      angiosperm_evade(now) {
        this._noise({ color: "pink", start: now, dur: 0.24, gain: 0.14, attack: 0.01, filterType: "highpass", filterFreq: 2200 });
        ["E5", "G#5", "B5"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + i * 0.045, dur: 0.32, gain: 0.085, attack: 0.005 });
        });
      },

      // 衍生天赋：环节动物钻地闪避
      annelid_evade(now) {
        this._noise({ color: "brown", start: now, dur: 0.24, gain: 0.22, attack: 0.01, filterType: "bandpass", filterFreq: 420, filterFreqEnd: 150, filterQ: 1.8 });
        this._tone({ type: "triangle", freq: 290, freqEnd: 110, start: now, dur: 0.18, gain: 0.12, attack: 0.005 });
      }
    },

    // ========================================================================
    // 3. 14 项地质事件 + 地质年代 + 随机瘟疫 宏大高冲击力音效
    // ========================================================================
    playGeologicalEvent(eventName) {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      const fn = this._geoSynth[eventName];
      this.duckBgm(0.55, 1.8);
      if (fn) {
        try { fn.call(this, this.ctx.currentTime); } catch (e) {}
      } else {
        this.playEraBanner();
      }
    },

    playEraBanner(eraName = "") {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      this.duckBgm(0.32, 1.1);
      const now = this.ctx.currentTime;
      // 根据年代微调主音色（奥陶/志留/泥盆/石炭/二叠/三叠/侏罗/白垩/寒武）
      const roots = {
        "奥陶纪": "C4", "志留纪": "D4", "泥盆纪": "E4", "石炭纪": "F4",
        "二叠纪": "G4", "三叠纪": "A3", "侏罗纪": "Bb3", "白垩纪": "C4", "寒武纪": "D4"
      };
      const rootHz = hz(roots[eraName] || "D4");
      [1, 1.5, 2].forEach((mult, i) => {
        this._tone({
          type: i === 0 ? "sawtooth" : "triangle",
          freq: rootHz * mult, start: now, dur: 1.15, gain: 0.11 - i * 0.02,
          attack: 0.12, filterType: "lowpass", filterFreq: 1450, filterFreqEnd: 780,
          pan: -0.3 + i * 0.3
        });
      });
      this._fmBell({ freq: rootHz * 2, modRatio: 2, modIndex: 55, start: now + 0.08, dur: 1.1, gain: 0.1 });
      this._subImpact(now, 82, 42, 0.55, 0.25);
    },

    playPlagueBanner() {
      if (!prefs.sfxEnabled) return;
      if (!this.init()) return;
      this.duckBgm(0.48, 1.5);
      const now = this.ctx.currentTime;
      // 生物危害不协和警报低吼 + 传染沸泡嘶鸣
      this._subImpact(now, 96, 36, 0.6, 0.35);
      this._tone({ type: "sawtooth", freq: hz("Eb3"), freqEnd: hz("D3"), start: now, dur: 1.25, gain: 0.16, attack: 0.05, distort: "soft", filterType: "bandpass", filterFreq: 720, filterFreqEnd: 290, filterQ: 2.2, pan: -0.35 });
      this._tone({ type: "sawtooth", freq: hz("E3"), freqEnd: hz("Eb3"), start: now + 0.04, dur: 1.25, gain: 0.15, attack: 0.05, filterType: "bandpass", filterFreq: 860, filterFreqEnd: 340, filterQ: 2.2, pan: 0.35 });
      this._noise({ color: "pink", start: now + 0.1, dur: 1.1, gain: 0.22, attack: 0.08, filterType: "bandpass", filterFreq: 1850, filterFreqEnd: 650, filterQ: 3.4 });
      for (let i = 0; i < 6; i++) {
        this._tone({ type: "sine", freq: 240 + (i % 3) * 110, freqEnd: 540, start: now + 0.15 + i * 0.14, dur: 0.08, gain: 0.09, attack: 0.005 });
      }
    },

    _geoSynth: {
      // 1. 紫色地球事件（异星紫雾遮天 + 日蚀圣咏低震）
      "紫色地球事件"(now) {
        this._subImpact(now, 86, 30, 1.1, 0.42);
        // 诡异星云紫雾扫频铺底
        ["D3", "Ab3", "B3", "F4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.96, start: now + 0.05, dur: 1.75,
            gain: 0.095, attack: 0.22, filterType: "bandpass", filterFreq: 380 + i * 220, filterFreqEnd: 1350, filterQ: 3.2,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now, dur: 1.65, gain: 0.2, attack: 0.18, filterType: "bandpass", filterFreq: 950, filterFreqEnd: 280, filterQ: 2.0 });
      },

      // 2. 休伦冰河期（极地狂风呼啸 + 巨型冰川炸裂 + 碎冰晶铃）
      "休伦冰河期"(now) {
        // 极地暴风雪
        this._noise({ color: "pink", start: now, dur: 1.9, gain: 0.28, attack: 0.15, filterType: "bandpass", filterFreq: 680, filterFreqEnd: 2200, filterQ: 3.6 });
        this._noise({ color: "white", start: now + 0.1, dur: 1.75, gain: 0.16, attack: 0.2, filterType: "highpass", filterFreq: 3200 });
        // 冰川开裂深沉巨响
        this._subImpact(now + 0.12, 110, 32, 0.95, 0.44);
        // 晶莹冰晶炸裂高音
        ["C6", "F#6", "B6", "E6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.75, modIndex: 180, start: now + 0.16 + i * 0.11, dur: 0.85, gain: 0.09, pan: -0.5 + i * 0.25 });
        });
      },

      // 3. 古新世始新世极热事件（烈日耀斑热浪轰鸣 + 焦土爆裂火星）
      "古新世始新世极热事件"(now) {
        this._subImpact(now, 105, 38, 0.9, 0.38);
        // 酷热热浪失真扫频
        this._noise({ color: "brown", start: now, dur: 1.8, gain: 0.34, attack: 0.12, filterType: "bandpass", filterFreq: 340, filterFreqEnd: 1150, filterQ: 1.8, distort: "soft" });
        this._tone({ type: "sawtooth", freq: hz("E2"), freqEnd: hz("F2"), start: now + 0.06, dur: 1.65, gain: 0.16, attack: 0.18, distort: "soft", filterType: "lowpass", filterFreq: 850, filterFreqEnd: 320 });
        // 干裂野火火星噼啪爆响
        for (let i = 0; i < 9; i++) {
          this._noise({ color: "white", start: now + 0.12 + i * 0.15 + Math.random() * 0.05, dur: 0.03, gain: 0.16, attack: 0.001, filterType: "highpass", filterFreq: 3600, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      // 4. 寒武纪生命大爆发（史诗宏大黎明号角 + 生命绽放竖琴星瀑）
      "寒武纪生命大爆发"(now) {
        this._subImpact(now, 96, 40, 0.75, 0.36);
        this._subImpact(now + 0.52, 112, 44, 0.9, 0.38);
        // 宏大管弦大九和弦铜管弦乐齐鸣
        ["D3", "A3", "D4", "F#4", "A4", "E5"].forEach((n, i) => {
          this._tone({
            type: i < 3 ? "sawtooth" : "triangle", freq: hz(n), start: now + 0.04, dur: 1.9,
            gain: 0.1, attack: 0.16, filterType: "lowpass", filterFreq: 950, filterFreqEnd: 3200,
            pan: -0.45 + i * 0.18
          });
        });
        // 璀璨生命大爆发星瀑琶音
        ["D5", "F#5", "A5", "C#6", "D6", "F#6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 42, start: now + 0.25 + i * 0.085, dur: 1.15, gain: 0.095, pan: -0.5 + i * 0.16 });
        });
      },

      // 5. 卡尼期洪积事件（霹雳雷霆 + 百万年倾盆暴雨与洪峰）
      "卡尼期洪积事件"(now) {
        // 闪电撕裂尖峰
        this._noise({ color: "white", start: now, dur: 0.14, gain: 0.34, attack: 0.002, filterType: "highpass", filterFreq: 1800, distort: "soft" });
        // 滚雷轰鸣
        this._subImpact(now + 0.05, 118, 28, 1.1, 0.48);
        this._noise({ color: "brown", start: now + 0.06, dur: 1.45, gain: 0.38, attack: 0.04, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
        // 倾盆暴雨与洪水奔涌
        this._noise({ color: "pink", start: now + 0.12, dur: 1.85, gain: 0.28, attack: 0.18, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 980, filterQ: 0.9 });
      },

      // 6. 大氧化事件（行星大气狂飙 + 臭氧电离高频闪烁 + 宏大空灵氧化）
      "大氧化事件"(now) {
        this._noise({ color: "pink", start: now, dur: 1.8, gain: 0.3, attack: 0.15, filterType: "bandpass", filterFreq: 320, filterFreqEnd: 3400, filterQ: 1.8 });
        // 上升玻璃圣咏和声
        ["A3", "E4", "B4", "E5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), freqEnd: hz(n) * 1.06, start: now + 0.08, dur: 1.65, gain: 0.09, attack: 0.25, pan: -0.4 + i * 0.26 });
        });
        // 臭氧电离火花
        for (let i = 0; i < 8; i++) {
          this._fmBell({ freq: 1800 + i * 260, modRatio: 2.7, modIndex: 210, start: now + 0.15 + i * 0.12, dur: 0.28, gain: 0.065, pan: -0.5 + (i % 2) });
        }
      },

      // 7. 泥盆纪海洋富营养化事件（深海高压低吟 + 浓密窒息气泡 + 悲怆鲸鸣）
      "泥盆纪海洋富营养化事件"(now) {
        // 深海压迫低频
        this._noise({ color: "brown", start: now, dur: 1.85, gain: 0.34, attack: 0.2, filterType: "lowpass", filterFreq: 240, filterFreqEnd: 95 });
        // 悲怆深海长鸣
        this._tone({ type: "sine", freq: hz("G3"), freqEnd: hz("D3"), start: now + 0.12, dur: 1.45, gain: 0.2, attack: 0.22 });
        this._tone({ type: "triangle", freq: hz("Bb3"), freqEnd: hz("F3"), start: now + 0.25, dur: 1.35, gain: 0.11, attack: 0.25, filterType: "lowpass", filterFreq: 480 });
        // 浓密藻华窒息气泡
        for (let i = 0; i < 10; i++) {
          const f = 190 + (i % 4) * 95;
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.75, start: now + 0.1 + i * 0.13, dur: 0.09, gain: 0.095, attack: 0.008, pan: -0.5 + (i % 5) * 0.25 });
        }
      },

      // 8. 西伯利亚火山大爆发（超级火山地壳核爆 + 熔岩咆哮 + 碎石雨）
      "西伯利亚火山大爆发"(now) {
        // 双重超低频地壳引爆
        this._subImpact(now, 125, 24, 1.35, 0.56);
        this._subImpact(now + 0.22, 95, 26, 1.2, 0.48);
        // 火山碎屑流过载轰鸣
        this._noise({ color: "brown", start: now, dur: 2.1, gain: 0.45, attack: 0.02, filterType: "lowpass", filterFreq: 780, filterFreqEnd: 160, distort: "brutal" });
        this._noise({ color: "white", start: now + 0.04, dur: 0.65, gain: 0.3, attack: 0.005, filterType: "bandpass", filterFreq: 1350, filterFreqEnd: 320, filterQ: 1.1, distort: "harsh" });
        // 熔岩与火山石坠落余响
        for (let i = 0; i < 7; i++) {
          this._noise({ color: "white", start: now + 0.45 + i * 0.18, dur: 0.07, gain: 0.17, attack: 0.002, filterType: "bandpass", filterFreq: 950 + i * 180, filterQ: 2.2, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      // 9. 小行星坠落（超音速大气尖啸俯冲 → 灭世级撞击核爆冲击波）
      "小行星坠落"(now) {
        // 0.0–0.46s: 超音速大气层撕裂尖啸（多普勒急剧下坠）
        this._tone({ type: "sawtooth", freq: 2400, freqEnd: 130, start: now, dur: 0.46, gain: 0.19, attack: 0.04, filterType: "bandpass", filterFreq: 2600, filterFreqEnd: 360, filterQ: 2.6 });
        this._noise({ color: "pink", start: now, dur: 0.48, gain: 0.26, attack: 0.05, filterType: "bandpass", filterFreq: 2200, filterFreqEnd: 420, filterQ: 2.0 });
        // 0.46s: 灭世级撞击冲击波核爆！
        const boom = now + 0.46;
        this._subImpact(boom, 165, 22, 1.55, 0.6);
        this._noise({ color: "white", start: boom, dur: 1.1, gain: 0.46, attack: 0.002, filterType: "lowpass", filterFreq: 2800, filterFreqEnd: 180, distort: "harsh" });
        this._noise({ color: "brown", start: boom + 0.05, dur: 1.65, gain: 0.42, attack: 0.02, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 95 });
        this._fmBell({ freq: 260, modRatio: 1.414, modIndex: 280, start: boom, dur: 1.25, gain: 0.16, attack: 0.002 });
      },

      // 10. 白垩纪末大灭绝（末日巨兽铜管 BRAAAM + 震荡余烬寒风）
      "白垩纪末大灭绝"(now) {
        this._subImpact(now, 130, 26, 1.3, 0.52);
        // 电影级末日铜管 BRAAAM（三全音/小二度叠加）
        ["D2", "A2", "Eb3", "D3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.97, start: now + 0.03, dur: 1.75,
            gain: 0.15, attack: 0.06, distort: "brutal",
            filterType: "lowpass", filterFreq: 1350, filterFreqEnd: 260, pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "brown", start: now + 0.15, dur: 1.85, gain: 0.32, attack: 0.15, filterType: "bandpass", filterFreq: 520, filterFreqEnd: 160, filterQ: 1.4 });
      },

      // 11. 盘古大陆分裂（超级大陆板块撕裂碾压 + 共生锁链崩断 + 大洋奔涌）
      "盘古大陆分裂"(now) {
        // 地壳板块剧烈摩擦撕裂
        this._subImpact(now, 95, 25, 1.4, 0.5);
        this._noise({ color: "brown", start: now, dur: 1.75, gain: 0.42, attack: 0.05, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 140, distort: "brutal" });
        // 板块崩裂金属/岩石断裂声（左右声道分离象征大陆裂开）
        [0.18, 0.36, 0.56].forEach((dt, i) => {
          this._fmBell({ freq: 310 + i * 140, modRatio: 2.8, modIndex: 260, start: now + dt, dur: 0.42, gain: 0.16, attack: 0.002, pan: i % 2 === 0 ? -0.75 : 0.75 });
          this._noise({ color: "white", start: now + dt, dur: 0.11, gain: 0.25, attack: 0.002, filterType: "bandpass", filterFreq: 1800, filterQ: 2.2, pan: i % 2 === 0 ? -0.75 : 0.75 });
        });
        // 大洋海水灌入裂谷
        this._noise({ color: "pink", start: now + 0.65, dur: 1.25, gain: 0.26, attack: 0.15, filterType: "bandpass", filterFreq: 850, filterFreqEnd: 1850, filterQ: 1.2 });
      },

      // 12. 二叠纪末大灭绝（史上最大灭绝 · 双重地壳震爆 + 末日丧钟铜管 + 死寂虚空）
      "二叠纪末大灭绝"(now) {
        this._subImpact(now, 140, 22, 1.4, 0.58);
        this._subImpact(now + 0.45, 115, 22, 1.3, 0.5);
        // 巨型末日金属丧钟
        this._fmBell({ freq: hz("C2"), modRatio: 1.414, modIndex: 220, start: now, dur: 2.1, gain: 0.24, attack: 0.008 });
        this._fmBell({ freq: hz("F#2"), modRatio: 1.618, modIndex: 180, start: now + 0.45, dur: 1.8, gain: 0.2, attack: 0.01 });
        // 黑暗管弦葬礼不协和低音簇
        ["C2", "Db2", "G2", "C3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), start: now + 0.1, dur: 1.9, gain: 0.13,
            attack: 0.12, distort: "soft", filterType: "lowpass", filterFreq: 980, filterFreqEnd: 180,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now + 0.2, dur: 1.9, gain: 0.24, attack: 0.2, filterType: "bandpass", filterFreq: 640, filterFreqEnd: 220, filterQ: 2.4 });
      },

      // 13. 埃迪卡拉纪（太古海洋清澈光晕 + 透明水下竖琴泛音）
      "埃迪卡拉纪"(now) {
        // 温柔太古海浪呼吸
        this._noise({ color: "pink", start: now, dur: 1.6, gain: 0.15, attack: 0.25, filterType: "lowpass", filterFreq: 720, filterFreqEnd: 320 });
        // 透明水下和弦与竖琴泛音
        ["F3", "C4", "G4", "A4"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + 0.05, dur: 1.65, gain: 0.09, attack: 0.2, pan: -0.35 + i * 0.23 });
        });
        ["C5", "E5", "G5", "A5", "C6", "E6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 32, start: now + 0.15 + i * 0.1, dur: 1.1, gain: 0.085, pan: -0.5 + i * 0.2 });
        });
      },

      // 14. 志留纪生物多样性事件（远古森林苏醒 · 木琴/长笛琶音 + 翡翠利底亚光辉）
      "志留纪生物多样性事件"(now) {
        // 林海微风
        this._noise({ color: "pink", start: now, dur: 1.5, gain: 0.16, attack: 0.2, filterType: "bandpass", filterFreq: 1250, filterFreqEnd: 2400, filterQ: 1.4 });
        // 翡翠利底亚大调弦乐铺底 (G Lydian: G-B-D-F#-A-C#)
        ["G3", "D4", "B4", "F#5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), start: now, dur: 1.75, gain: 0.085, attack: 0.18, pan: -0.4 + i * 0.26 });
        });
        // 生机勃勃的木琴与竖琴跃动琶音
        ["G4", "B4", "D5", "F#5", "A5", "B5", "D6"].forEach((n, i) => {
          const t = now + 0.12 + i * 0.085;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.42, gain: 0.11, attack: 0.005, pan: -0.45 + i * 0.15 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 24, start: t, dur: 0.48, gain: 0.055 });
        });
      }
    },

    // ========================================================================
    // 4. 《进化史诗》16 小节无缝循环多乐器管弦乐背景音乐引擎
    //    调性：D 多利亚 / D 小调 → F 大调 → Bb 大调 → C 大调（92 BPM）
    //    编制：温暖弦乐铺底 + 史诗圆号主旋律 + 立体声竖琴/马林巴分解和弦
    //         + 深沉低音提琴 + 晶莹钢片琴副旋律 + 史诗定音鼓/太鼓与沙锤节奏
    // ========================================================================
    startBgm() {
      if (!prefs.bgmEnabled) return;
      if (!this.init()) return;
      if (this.ctx.state === "suspended") {
        this._bgmPendingStart = true;
        return;
      }
      if (this._bgmRunning) return;

      this._bgmRunning = true;
      this._bgmPendingStart = false;
      this._bgmStep = 0;
      this._bgmNextNoteTime = this.ctx.currentTime + 0.08;

      const now = this.ctx.currentTime;
      this.bgmBus.gain.cancelScheduledValues(now);
      this.bgmBus.gain.setValueAtTime(0.0001, now);
      this.bgmBus.gain.linearRampToValueAtTime(prefs.bgmVolume * 0.62, now + 1.2);

      // 35ms 高精度前瞻调度器（抗卡顿、节拍零漂移）
      this._bgmTimer = setInterval(() => this._scheduleBgm(), 35);
      this._notify();
    },

    stopBgm() {
      this._bgmPendingStart = false;
      if (this._bgmTimer) {
        clearInterval(this._bgmTimer);
        this._bgmTimer = null;
      }
      this._bgmRunning = false;
      if (this.bgmBus && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmBus.gain.cancelScheduledValues(now);
        this.bgmBus.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      this._notify();
    },

    _scheduleBgm() {
      if (!this._bgmRunning || !this.ctx || this.ctx.state !== "running") return;
      const stepDur = 60 / 92 / 2; // 八分音符网格（每小节 8 拍，16 小节共 128 步）
      const lookahead = 0.18;

      while (this._bgmNextNoteTime < this.ctx.currentTime + lookahead) {
        this._renderBgmStep(this._bgmStep, this._bgmNextNoteTime, stepDur);
        this._bgmNextNoteTime += stepDur;
        this._bgmStep = (this._bgmStep + 1) % 128;
      }
    },

    _renderBgmStep(step, t, stepDur) {
      const bar = Math.floor(step / 8); // 0..15
      const beat8 = step % 8;           // 0..7 (8th notes within bar)
      const phrase = Math.floor(bar / 4); // 0: 初萌, 1: 适应辐射, 2: 纪元崛起, 3: 演化长河

      // 16 小节史诗和弦进行（每小节一个和弦）
      const PROGRESSION = [
        // Phrase A (Bars 0–3): Primordial Dawn
        { bass: "D2", pad: ["D3", "A3", "E4", "F4"], arp: ["D4", "A4", "E5", "F5", "A4", "E5", "D5", "A4"] },
        { bass: "Bb1", pad: ["Bb2", "F3", "A3", "D4"], arp: ["Bb3", "F4", "A4", "D5", "F4", "A4", "C5", "F4"] },
        { bass: "F2", pad: ["F3", "C4", "E4", "A4"], arp: ["F4", "C5", "E5", "A5", "C5", "G5", "E5", "C5"] },
        { bass: "C2", pad: ["C3", "G3", "D4", "E4"], arp: ["C4", "G4", "D5", "E5", "G4", "D5", "C5", "G4"] },
        // Phrase B (Bars 4–7): Adaptive Radiation
        { bass: "D2", pad: ["D3", "A3", "C4", "F4"], arp: ["D4", "F4", "A4", "C5", "F5", "C5", "A4", "F4"] },
        { bass: "E2", pad: ["E3", "G3", "C4", "G4"], arp: ["E4", "G4", "C5", "E5", "G5", "E5", "C5", "G4"] },
        { bass: "F2", pad: ["F3", "A3", "C4", "E4"], arp: ["F4", "A4", "C5", "E5", "A5", "E5", "C5", "A4"] },
        { bass: "A1", pad: ["A2", "E3", "G3", "C#4"], arp: ["A3", "E4", "A4", "D5", "C#5", "A4", "E4", "G4"] },
        // Phrase C (Bars 8–11): Epochal Ascent (高潮乐段)
        { bass: "Bb1", pad: ["Bb2", "F3", "A3", "D4", "F4"], arp: ["Bb3", "F4", "A4", "D5", "F5", "D5", "A4", "F4"] },
        { bass: "C2", pad: ["C3", "G3", "B3", "E4", "G4"], arp: ["C4", "G4", "B4", "E5", "G5", "E5", "B4", "G4"] },
        { bass: "D2", pad: ["D3", "A3", "E4", "F4", "A4"], arp: ["D4", "A4", "E5", "F5", "A5", "F5", "E5", "A4"] },
        { bass: "A1", pad: ["A2", "F3", "C4", "F4", "A4"], arp: ["A3", "F4", "C5", "F5", "A5", "F5", "C5", "A4"] },
        // Phrase D (Bars 12–15): Eternal Cycle (辉煌回环)
        { bass: "G1", pad: ["G2", "D3", "F3", "A3", "Bb3"], arp: ["G3", "D4", "F4", "A4", "Bb4", "A4", "F4", "D4"] },
        { bass: "F2", pad: ["F3", "A3", "D4", "F4"], arp: ["F4", "A4", "D5", "F5", "A5", "F5", "D5", "A4"] },
        { bass: "Bb1", pad: ["Bb2", "F3", "A3", "D4"], arp: ["Bb3", "F4", "A4", "D5", "F5", "D5", "C5", "A4"] },
        { bass: "A1", pad: ["A2", "E3", "A3", "D4", "C#4"], arp: ["A3", "E4", "A4", "D5", "C#5", "E5", "A4", "E4"] }
      ];

      const ch = PROGRESSION[bar];
      const barDur = stepDur * 8;

      // 1) 温暖管弦弦乐和弦铺底（每小节首拍触发，平滑呼吸）
      if (beat8 === 0) {
        const padGain = phrase === 2 ? 0.058 : (phrase === 0 ? 0.042 : 0.05);
        ch.pad.forEach((note, idx) => {
          const pan = -0.55 + (idx / Math.max(1, ch.pad.length - 1)) * 1.1;
          this._tone({
            type: idx === 0 ? "triangle" : "sawtooth",
            freq: hz(note), detune: idx % 2 === 0 ? -5 : 5,
            start: t, dur: barDur * 1.06, gain: padGain,
            attack: 0.42, filterType: "lowpass",
            filterFreq: phrase === 2 ? 1450 : 980, filterFreqEnd: 650,
            pan, dest: this.bgmBus
          });
        });
      }

      // 2) 深沉低音提琴 / 大提琴根音律动（第 0、3、6 八分音符营造史诗推进感）
      if (beat8 === 0 || (phrase >= 1 && beat8 === 3) || (phrase >= 2 && beat8 === 6)) {
        const bDur = beat8 === 0 ? stepDur * 3.1 : stepDur * 2.1;
        const bGain = beat8 === 0 ? 0.14 : 0.095;
        this._tone({
          type: "triangle", freq: hz(ch.bass), start: t, dur: bDur,
          gain: bGain, attack: 0.03, filterType: "lowpass", filterFreq: 320,
          dest: this.bgmBus
        });
        this._tone({
          type: "sawtooth", freq: hz(ch.bass) * 2, start: t, dur: bDur * 0.9,
          gain: bGain * 0.38, attack: 0.04, filterType: "lowpass", filterFreq: 480,
          dest: this.bgmBus
        });
      }

      // 3) 立体声竖琴 / 马林巴分解和弦织体（全曲灵动演化韵律）
      const arpNote = ch.arp[beat8];
      if (arpNote) {
        const accent = (beat8 === 0 || beat8 === 3 || beat8 === 6) ? 1.15 : 0.78;
        const pan = ((beat8 % 4) - 1.5) * 0.32;
        this._tone({
          type: "triangle", freq: hz(arpNote), start: t, dur: stepDur * 1.75,
          gain: 0.055 * accent, attack: 0.008,
          filterType: "lowpass", filterFreq: 2600, filterFreqEnd: 900,
          pan, dest: this.bgmBus
        });
      }

      // 4) 史诗圆号主旋律（在 Phrase B、C、D 昂扬奏响，Phrase A 轻柔木管呼应）
      const MELODY = {
        // Phrase A: 轻柔木管引子
        8:  { n: "A4", d: 3, inst: "flute" },
        12: { n: "F4", d: 2, inst: "flute" },
        14: { n: "G4", d: 2, inst: "flute" },
        16: { n: "A4", d: 4, inst: "flute" },
        24: { n: "G4", d: 4, inst: "flute" },
        // Phrase B: 史诗圆号主题
        32: { n: "D4", d: 3, inst: "horn" },
        35: { n: "F4", d: 2, inst: "horn" },
        37: { n: "A4", d: 3, inst: "horn" },
        40: { n: "G4", d: 4, inst: "horn" },
        44: { n: "E4", d: 2, inst: "horn" },
        46: { n: "G4", d: 2, inst: "horn" },
        48: { n: "A4", d: 4, inst: "horn" },
        52: { n: "C5", d: 2, inst: "horn" },
        54: { n: "A4", d: 2, inst: "horn" },
        56: { n: "A4", d: 4, inst: "horn" },
        60: { n: "G4", d: 2, inst: "horn" },
        62: { n: "E4", d: 2, inst: "horn" },
        // Phrase C: 纪元崛起高潮圆号
        64: { n: "F4", d: 3, inst: "horn", boost: 1.25 },
        67: { n: "A4", d: 2, inst: "horn", boost: 1.25 },
        69: { n: "D5", d: 3, inst: "horn", boost: 1.3 },
        72: { n: "C5", d: 4, inst: "horn", boost: 1.25 },
        76: { n: "B4", d: 2, inst: "horn", boost: 1.2 },
        78: { n: "C5", d: 2, inst: "horn", boost: 1.2 },
        80: { n: "D5", d: 5, inst: "horn", boost: 1.35 },
        85: { n: "E5", d: 3, inst: "horn", boost: 1.3 },
        88: { n: "F5", d: 4, inst: "horn", boost: 1.35 },
        92: { n: "E5", d: 2, inst: "horn", boost: 1.25 },
        94: { n: "C5", d: 2, inst: "horn", boost: 1.2 },
        // Phrase D: 演化长河归宿与升华
        96:  { n: "D5", d: 4, inst: "horn", boost: 1.2 },
        100: { n: "Bb4", d: 2, inst: "horn", boost: 1.15 },
        102: { n: "A4", d: 2, inst: "horn", boost: 1.15 },
        104: { n: "A4", d: 4, inst: "horn", boost: 1.15 },
        108: { n: "F4", d: 4, inst: "horn", boost: 1.1 },
        112: { n: "F4", d: 3, inst: "horn", boost: 1.1 },
        115: { n: "G4", d: 2, inst: "horn", boost: 1.1 },
        117: { n: "A4", d: 3, inst: "horn", boost: 1.15 },
        120: { n: "A4", d: 4, inst: "horn", boost: 1.1 },
        124: { n: "G4", d: 2, inst: "flute" },
        126: { n: "E4", d: 2, inst: "flute" }
      };

      const m = MELODY[step];
      if (m) {
        const dur = stepDur * m.d * 1.04;
        const boost = m.boost || 1.0;
        if (m.inst === "horn") {
          // 史诗圆号：锯齿+三角双层，滤波器随起音温暖张开
          this._tone({
            type: "sawtooth", freq: hz(m.n), start: t, dur,
            gain: 0.082 * boost, attack: 0.085,
            filterType: "lowpass", filterFreq: 520, filterFreqEnd: 1650 * boost, filterQ: 1.2,
            pan: -0.12, dest: this.bgmBus
          });
          this._tone({
            type: "triangle", freq: hz(m.n) * 2, start: t, dur: dur * 0.9,
            gain: 0.025 * boost, attack: 0.1, pan: 0.12, dest: this.bgmBus
          });
        } else {
          // 博物学自然长笛
          this._tone({
            type: "sine", freq: hz(m.n), start: t, dur,
            gain: 0.068, attack: 0.075, pan: 0.2, dest: this.bgmBus
          });
          this._tone({
            type: "triangle", freq: hz(m.n) * 2, start: t, dur: dur * 0.75,
            gain: 0.018, attack: 0.09, pan: 0.2, dest: this.bgmBus
          });
        }
      }

      // 5) 晶莹钢片琴副旋律点缀（Phrase C 高潮段）
      if (phrase === 2 && (beat8 === 0 || beat8 === 4 || beat8 === 6)) {
        const celNote = ch.arp[(beat8 + 2) % ch.arp.length];
        if (celNote) {
          this._fmBell({
            freq: hz(celNote) * 2, modRatio: 2, modIndex: 25,
            start: t, dur: stepDur * 2.5, gain: 0.032,
            pan: beat8 === 0 ? -0.45 : 0.45, dest: this.bgmBus
          });
        }
      }

      // 6) 史诗定音鼓 / 太鼓与自然沙锤打击乐韵律
      // 轻柔沙锤推进
      if (beat8 % 2 === 1 || (phrase >= 2 && beat8 === 6)) {
        this._noise({
          color: "white", start: t, dur: 0.045, gain: phrase === 0 ? 0.018 : 0.032,
          attack: 0.004, filterType: "highpass", filterFreq: 5600,
          pan: beat8 % 4 === 1 ? -0.35 : 0.35, dest: this.bgmBus
        });
      }
      // 史诗太鼓/定音鼓（Phrase B/C/D 节奏渐强）
      if (phrase >= 1) {
        const isHeavy = beat8 === 0 || (phrase >= 2 && beat8 === 3) || (bar % 2 === 1 && beat8 === 6);
        const isFill = (bar === 7 || bar === 11 || bar === 15) && beat8 >= 5;
        if (isHeavy || isFill) {
          const drumGain = beat8 === 0 ? (phrase === 2 ? 0.19 : 0.14) : 0.105;
          this._tone({
            type: "sine", freq: beat8 === 0 ? 96 : 112, freqEnd: 40,
            start: t, dur: 0.28, gain: drumGain, attack: 0.004, dest: this.bgmBus
          });
          this._noise({
            color: "brown", start: t, dur: 0.11, gain: drumGain * 0.5,
            attack: 0.003, filterType: "lowpass", filterFreq: 320, dest: this.bgmBus
          });
        }
      }
    }
  };

  global.Sound = SoundEngine;
})(window);
