"use strict";

// ============================================================================
// 《生物进化》升级版 Web Audio 声音引擎 (v2.1)
// - 24 项核心技能 + 衍生天赋专属精细合成音效（捕食竞争残酷感 / 回血光明感）
// - 14 项地质事件 + 地质年代 + 瘟疫高冲击力宏大电影级音效
// - 四首原创管弦乐 MP3 场景动态配乐 + 平滑交叉淡化（Crossfade）+ 自动闪避（Ducking）
//   1. The River of Life : 主界面 / 等待区（循环）
//   2. Natural Selection : 对局进行中（循环）
//   3. Predatory Pulse   : 场上存活 ≤4 人或发生食物链崩溃（循环）
//   4. Echoes of Life    : 结算界面专属（仅播放一次）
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

  // 原创场景背景音乐目录（优先使用 faststart AAC .m4a 秒开流式音频，旧内核自动回退 .mp3）
  const BGM_TRACKS = {
    river: {
      key: "river",
      title: "The River of Life",
      scene: "主界面 / 等待区",
      fastUrl: "/assets/audio/" + encodeURIComponent("The River of Life.m4a"),
      url: "/assets/audio/" + encodeURIComponent("The River of Life.mp3"),
      loop: true
    },
    natural: {
      key: "natural",
      title: "Natural Selection",
      scene: "游戏开始后常规阶段",
      fastUrl: "/assets/audio/" + encodeURIComponent("Natural Selection.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Natural Selection.mp3"),
      loop: true
    },
    predatory: {
      key: "predatory",
      title: "Predatory Pulse",
      scene: "存活 ≤4 人或食物链崩溃",
      fastUrl: "/assets/audio/" + encodeURIComponent("Predatory Pulse.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Predatory Pulse.mp3"),
      loop: true
    },
    cambrian: {
      key: "cambrian",
      title: "Dawn of the Animal Kingdom",
      scene: "寒武纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Dawn of the Animal Kingdom.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Dawn of the Animal Kingdom.mp3") + "?v=1",
      loop: true
    },
    ordovician: {
      key: "ordovician",
      title: "Reefs of Memory",
      scene: "奥陶纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Reefs of Memory.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Reefs of Memory.mp3") + "?v=1",
      loop: true
    },
    silurian: {
      key: "silurian",
      title: "The Journey Begins",
      scene: "志留纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("The Journey Begins.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("The Journey Begins.mp3") + "?v=1",
      loop: true
    },
    devonian: {
      key: "devonian",
      title: "A World Untouched",
      scene: "泥盆纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("A World Untouched.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("A World Untouched.mp3") + "?v=1",
      loop: true
    },
    carboniferous: {
      key: "carboniferous",
      title: "The Emerald Age",
      scene: "石炭纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("The Emerald Age.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("The Emerald Age.mp3") + "?v=1",
      loop: true
    },
    permian: {
      key: "permian",
      title: "Crown of Pangaea",
      scene: "二叠纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Crown of Pangaea.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Crown of Pangaea.mp3") + "?v=1",
      loop: true
    },
    triassic: {
      key: "triassic",
      title: "First Light of the Dawn",
      scene: "三叠纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("First Light of the Dawn.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("First Light of the Dawn.mp3") + "?v=1",
      loop: true
    },
    jurassic: {
      key: "jurassic",
      title: "Age of Wonder",
      scene: "侏罗纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("Age of Wonder.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("Age of Wonder.mp3") + "?v=1",
      loop: true
    },
    cretaceous: {
      key: "cretaceous",
      title: "The Illusion of Eternity",
      scene: "白垩纪剧情战役",
      fastUrl: "/assets/audio/" + encodeURIComponent("The Illusion of Eternity.m4a") + "?v=1",
      url: "/assets/audio/" + encodeURIComponent("The Illusion of Eternity.mp3") + "?v=1",
      loop: true
    },
    echoes: {
      key: "echoes",
      title: "Echoes of Life",
      scene: "结算界面专属",
      fastUrl: "/assets/audio/" + encodeURIComponent("Echoes of Life.m4a"),
      url: "/assets/audio/" + encodeURIComponent("Echoes of Life.mp3"),
      loop: false
    }
  };
  let _canPlayM4aCached = null;
  function pickTrackUrl(meta) {
    if (!meta) return "";
    if (_canPlayM4aCached === null) {
      try {
        const probe = global.Audio ? new global.Audio() : null;
        _canPlayM4aCached = Boolean(probe && typeof probe.canPlayType === "function" && probe.canPlayType('audio/mp4; codecs="mp4a.40.2"'));
      } catch (e) {
        _canPlayM4aCached = false;
      }
    }
    return (_canPlayM4aCached && meta.fastUrl) ? meta.fastUrl : meta.url;
  }
  const BGM_ORDER = ["river", "natural", "predatory", "echoes", "cambrian", "ordovician", "silurian", "devonian", "carboniferous", "permian", "triassic", "jurassic", "cretaceous"];
  const DEFAULT_CROSSFADE_SEC = 1.6;

  // 24 项技能完整目录（供程序路由与前端试听室使用）
  const SKILL_CATALOG = [
    { key: "photosynthesis", num: 1, name: "光合作用", category: "heal", desc: "温暖阳光竖琴琶音 + 晶体泛音（光明感）" },
    { key: "predation", num: 2, name: "捕食", category: "brutal", desc: "猛兽咆哮低吼 + 骨骼撕咬爆裂重击（残酷感）" },
    { key: "defend", num: 3, name: "防御", category: "defense", desc: "重甲角质格挡铿锵 + 沉稳震地反震" },
    { key: "competition", num: 4, name: "种间竞争", category: "brutal", desc: "骨骰急促翻滚 + 犄角金属残酷撞击 + 紧张铜管" },
    { key: "brood_parasitism", num: 5, name: "育幼寄生", category: "parasite", desc: "虫翼高频颤振 + 尖刺穿刺 + 阴森潜伏低震" },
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
    { key: "host_switch", num: 23, name: "宿主转换", category: "parasite", desc: "阴湿触须剥离滑行 + 诡异相位转移 + 骤然吸附锁定" },
    { key: "stealth_ambush", num: 24, name: "潜行伏击", category: "brutal", desc: "暗影潜伏低频心跳 + 利爪寒光锐鸣 + 致命突袭切风" }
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
    { key: "志留纪生物多样性事件", category: "blessing", desc: "远古森林苏醒木琴与长笛琶音 + 林海清风 + 翡翠利底亚和弦（光明）" },
    { key: "石炭纪雨林崩溃事件", category: "disaster", desc: "枯林断木低沉震响 + 干热疾风呼啸 + 沼泽干涸龟裂" },
    { key: "早三叠世生物复苏事件", category: "blessing", desc: "劫后荒原微风转暖 + 灵动快速拨弦脉冲 + 新生号角（光明）" },
    { key: "大奥陶纪生物辐射事件", category: "blessing", desc: "深海宏大弦乐铺底 + 珊瑚礁清透钟琴泛音 + 生态繁盛共鸣（光明）" }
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
          bgmVolume: typeof p.bgmVolume === "number" ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.65
        };
      }
    } catch (e) {}
    return { sfxEnabled: true, bgmEnabled: true, sfxVolume: 0.85, bgmVolume: 0.65 };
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
    const len = Math.floor(sr * 1.2);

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

  function createHallReverbBuffer(ctx, duration = 1.6, decay = 2.8) {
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
    BGM_TRACKS,
    BGM_ORDER,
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
    noise: null,
    curves: null,

    // 平台检测：iOS / iPadOS 原生 <audio>.volume 只读，使用 Web Audio AudioBufferSourceNode；
    // 鸿蒙 / Android / 桌面端使用原生 <audio> 流式播放（不接 createMediaElementSource），秒开且兼容所有内核
    _isIosLike() {
      try {
        const nav = global.navigator || {};
        const ua = String(nav.userAgent || "");
        return /iPad|iPhone|iPod/i.test(ua) || (nav.platform === "MacIntel" && Number(nav.maxTouchPoints) > 1);
      } catch (e) {
        return false;
      }
    },

    _isMobileLike() {
      try {
        if (this._isIosLike()) return true;
        const nav = global.navigator || {};
        const ua = String(nav.userAgent || "");
        if (/Android|HarmonyOS|Mobile|Tablet|MicroMessenger|QQ\//i.test(ua)) return true;
        return typeof global.matchMedia === "function" && global.matchMedia("(pointer: coarse)").matches;
      } catch (e) {
        return false;
      }
    },

    _rawArrayBuffers: {},
    _rawFetchPromises: {},
    _buffers: {},
    _decodePromises: {},
    _voices: [],
    _currentVoice: null,
    _streamDecks: {},
    _preloadedStreamAudio: {},
    _duckMultiplier: 1.0,
    _iosUnlocked: false,
    _iosFallbackAudio: null,
    _iosFallbackTrackKey: null,
    _sfxNodesReady: false,
    _reverbReady: false,
    _reverbWarming: false,
    _noiseReady: false,
    _stagedWarmupTimer: null,
    _desiredTrackKey: "river",
    _activeTrackKey: null,
    _bgmRunning: false,
    _bgmLoading: false,
    _bgmPendingStart: false,
    _transitionSeq: 0,
    _duckReleaseTimer: null,
    _onStateChange: [],

    get enabled() { return prefs.sfxEnabled; },
    set enabled(v) { this.setSfxEnabled(Boolean(v)); },

    get bgmEnabled() { return prefs.bgmEnabled; },
    set bgmEnabled(v) { this.setBgmEnabled(Boolean(v)); },

    get sfxVolume() { return prefs.sfxVolume; },
    get bgmVolume() { return prefs.bgmVolume; },
    get currentTrackKey() { return this._activeTrackKey || this._desiredTrackKey; },

    onChange(cb) {
      if (typeof cb === "function") this._onStateChange.push(cb);
    },

    _notify() {
      this._onStateChange.forEach(fn => { try { fn(this); } catch (e) {} });
    },

    _unlockIosAudioContext() {
      if (this._iosUnlocked || !this.ctx) return;
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        this._iosUnlocked = true;
      } catch (e) {}
    },

    _decodeAudioCompat(arrayBuffer) {
      const ctx = this.ctx;
      const copy = arrayBuffer.slice(0);
      return new Promise((resolve, reject) => {
        let settled = false;
        const ok = (buf) => { if (!settled) { settled = true; resolve(buf); } };
        const fail = (err) => { if (!settled) { settled = true; reject(err); } };
        try {
          const ret = ctx.decodeAudioData(copy, ok, fail);
          if (ret && typeof ret.then === "function") {
            ret.then(ok, fail);
          }
        } catch (err) {
          fail(err);
        }
      });
    },

    init() {
      if (!this.ctx && (global.AudioContext || global.webkitAudioContext)) {
        try {
          const AudioCtx = global.AudioContext || global.webkitAudioContext;
          this.ctx = new AudioCtx();

          this.masterComp = this.ctx.createDynamicsCompressor();
          this.masterComp.threshold.setValueAtTime(-12, this.ctx.currentTime);
          this.masterComp.knee.setValueAtTime(18, this.ctx.currentTime);
          this.masterComp.ratio.setValueAtTime(3.5, this.ctx.currentTime);
          this.masterComp.attack.setValueAtTime(0.004, this.ctx.currentTime);
          this.masterComp.release.setValueAtTime(0.18, this.ctx.currentTime);
          this.masterComp.connect(this.ctx.destination);

          this.sfxBus = this.ctx.createGain();
          this.sfxBus.gain.value = prefs.sfxEnabled ? prefs.sfxVolume : 0;
          this.sfxBus.connect(this.masterComp);

          // BGM 独立总线（iOS/iPadOS Web Audio 模式使用）
          this.bgmBus = this.ctx.createGain();
          this.bgmBus.gain.value = prefs.bgmEnabled ? prefs.bgmVolume : 0;
          this.bgmDuckGain = this.ctx.createGain();
          this.bgmDuckGain.gain.value = 1.0;

          this.bgmBus.connect(this.bgmDuckGain);
          this.bgmDuckGain.connect(this.masterComp);

          // 混响与噪声缓冲区延迟到空闲时分片异步生成，彻底避免移动端首回合点击卡顿
          this.ready = true;
          this._scheduleSfxWarmup();
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state !== "running") {
        this._unlockIosAudioContext();
        try {
          this.ctx.resume().then(() => {
            if (this._isIosLike() && prefs.bgmEnabled && (this._bgmPendingStart || (!this._bgmRunning && !this._activeTrackKey))) {
              this.setBgmTrack(this._desiredTrackKey, { fadeSec: 0.35 });
            }
          }).catch(() => {});
        } catch (e) {}
      }
      return Boolean(this.ctx);
    },

    _scheduleSfxWarmup() {
      if (this._reverbWarming || !this.ctx) return;
      this._reverbWarming = true;
      const runStep = (fn, delay) => {
        if (typeof global.requestIdleCallback === "function") {
          global.requestIdleCallback(() => fn(), { timeout: delay });
        } else {
          setTimeout(fn, delay);
        }
      };
      runStep(() => {
        this._ensureCurves();
        runStep(() => {
          this._ensureNoise();
          runStep(() => {
            this._ensureReverb();
          }, 90);
        }, 70);
      }, 180);
    },

    _ensureCurves() {
      if (this.curves || !this.ctx) return;
      try {
        this.curves = {
          soft: makeDistortionCurve(18),
          brutal: makeDistortionCurve(85),
          harsh: makeDistortionCurve(150)
        };
      } catch (e) {}
    },

    _ensureNoise() {
      if (this._noiseReady || !this.ctx) return;
      this._noiseReady = true;
      try {
        this.noise = createNoiseBuffers(this.ctx);
      } catch (e) {
        this._noiseReady = false;
      }
    },

    _ensureReverb() {
      if (this._reverbReady || !this.ctx || !this.sfxBus || !this.masterComp) return;
      this._reverbReady = true;
      try {
        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = createHallReverbBuffer(this.ctx, 1.6, 2.7);
        const reverbReturn = this.ctx.createGain();
        reverbReturn.gain.value = 0.42;
        this.convolver.connect(reverbReturn);
        reverbReturn.connect(this.masterComp);

        this.sfxReverbSend = this.ctx.createGain();
        this.sfxReverbSend.gain.value = 0.28;
        this.sfxBus.connect(this.sfxReverbSend);
        this.sfxReverbSend.connect(this.convolver);
        this._sfxNodesReady = true;
      } catch (e) {
        this._reverbReady = false;
      }
    },

    _ensureSfxNodes(needNoise = false) {
      if (!this.ctx || !this.sfxBus || !this.masterComp) return;
      this._ensureCurves();
      if (needNoise) this._ensureNoise();
      if (!this._reverbWarming) this._scheduleSfxWarmup();
    },

    // ------------------------------------------------------------------------
    // 流式 HTMLAudioElement 引擎（鸿蒙 / Android / 桌面端：秒开、硬件解码、无 CORS/MediaElementSource 坑）
    // ------------------------------------------------------------------------
    _createStreamAudio(meta, preloadMode = "auto") {
      const audio = new global.Audio();
      audio.preload = preloadMode;
      audio.loop = Boolean(meta.loop);
      try {
        audio.playsInline = true;
        if (typeof audio.setAttribute === "function") {
          audio.setAttribute("playsinline", "");
          audio.setAttribute("webkit-playsinline", "");
        }
      } catch (e) {}
      const preferredUrl = pickTrackUrl(meta);
      audio.src = preferredUrl;
      if (preferredUrl !== meta.url) {
        audio.addEventListener("error", () => {
          if (audio.dataset && audio.dataset.fallbackTried) return;
          if (audio.dataset) audio.dataset.fallbackTried = "1";
          audio.src = meta.url;
          try { audio.load(); } catch (e) {}
        }, { once: true });
      }
      return audio;
    },

    _ensureStreamDeck(trackKey) {
      if (this._streamDecks[trackKey]) return this._streamDecks[trackKey];
      const meta = BGM_TRACKS[trackKey];
      if (!meta || !global.Audio) return null;

      const audio = this._preloadedStreamAudio[trackKey] || this._createStreamAudio(meta);
      delete this._preloadedStreamAudio[trackKey];
      audio.loop = Boolean(meta.loop);
      audio.preload = "auto";

      const deck = {
        key: trackKey,
        meta,
        audio,
        fadeInterval: null,
        fadeRaf: 0,
        fadeLevel: 0,
        lastVolume: -1,
        stallTimer: null,
        stallRetries: 0
      };

      const clearStallWatch = () => {
        if (deck.stallTimer) {
          clearTimeout(deck.stallTimer);
          deck.stallTimer = null;
        }
      };

      const armStallRecovery = () => {
        clearStallWatch();
        if (this._activeTrackKey !== trackKey || audio.paused || !prefs.bgmEnabled) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        if (deck.stallRetries >= 3) return;
        deck.stallTimer = setTimeout(() => {
          deck.stallTimer = null;
          if (this._activeTrackKey !== trackKey || audio.paused || !prefs.bgmEnabled) return;
          if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
          if (audio.readyState >= 3) return;
          deck.stallRetries += 1;
          try {
            if (audio.readyState < 2 && Number.isFinite(audio.currentTime) && audio.currentTime > 0) {
              audio.currentTime = audio.currentTime;
            }
            const p = audio.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (e) {}
        }, 2200);
      };

      audio.addEventListener("waiting", () => {
        if (this._activeTrackKey === trackKey && !audio.paused) {
          this._bgmLoading = true;
          this._notify();
          armStallRecovery();
        }
      });
      audio.addEventListener("stalled", () => {
        if (this._activeTrackKey === trackKey && !audio.paused) {
          armStallRecovery();
        }
      });
      audio.addEventListener("playing", () => {
        clearStallWatch();
        deck.stallRetries = 0;
        if (this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._bgmPendingStart = false;
          this._notify();
        }
      });
      audio.addEventListener("pause", clearStallWatch);
      audio.addEventListener("error", () => {
        clearStallWatch();
        if (this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = false;
          this._bgmPendingStart = true;
          this._notify();
        }
      });
      audio.addEventListener("ended", () => {
        clearStallWatch();
        if (!meta.loop && this._activeTrackKey === trackKey) {
          this._bgmLoading = false;
          this._bgmRunning = false;
          this._notify();
        }
      });

      this._streamDecks[trackKey] = deck;
      return deck;
    },

    _applyStreamDeckVolume(deck, force = false) {
      if (!deck || !deck.audio) return;
      const target = prefs.bgmEnabled
        ? Math.max(0, Math.min(1, prefs.bgmVolume * this._duckMultiplier * deck.fadeLevel))
        : 0;
      if (!force && typeof deck.lastVolume === "number" && Math.abs(deck.lastVolume - target) < 0.004 && target !== 0 && target !== 1) {
        return;
      }
      deck.lastVolume = target;
      try { deck.audio.volume = target; } catch (e) {}
    },

    _cancelStreamRamp(deck) {
      if (!deck) return;
      if (deck.fadeInterval) {
        clearInterval(deck.fadeInterval);
        deck.fadeInterval = null;
      }
      if (deck.fadeRaf && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(deck.fadeRaf);
        deck.fadeRaf = 0;
      }
    },

    _rampStreamDeck(deck, toLevel, durationSec, onDone) {
      if (!deck) return;
      this._cancelStreamRamp(deck);
      const fromLevel = deck.fadeLevel;
      const durationMs = Math.max(0, durationSec * 1000);
      if (durationMs <= 35 || Math.abs(toLevel - fromLevel) < 0.002) {
        deck.fadeLevel = toLevel;
        this._applyStreamDeckVolume(deck, true);
        if (typeof onDone === "function") onDone();
        return;
      }
      const nowFn = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
      const startTime = nowFn();
      let lastStepAt = startTime;

      const finish = () => {
        this._cancelStreamRamp(deck);
        deck.fadeLevel = toLevel;
        this._applyStreamDeckVolume(deck, true);
        if (typeof onDone === "function") onDone();
      };

      const useRaf = typeof requestAnimationFrame === "function" && (typeof document === "undefined" || document.visibilityState !== "hidden");
      if (useRaf) {
        const tick = () => {
          const now = nowFn();
          const ratio = Math.min(1, (now - startTime) / durationMs);
          if (ratio >= 1) {
            finish();
            return;
          }
          if (now - lastStepAt >= 40) {
            lastStepAt = now;
            deck.fadeLevel = fromLevel + (toLevel - fromLevel) * ratio;
            this._applyStreamDeckVolume(deck);
          }
          deck.fadeRaf = requestAnimationFrame(tick);
        };
        deck.fadeRaf = requestAnimationFrame(tick);
      } else {
        deck.fadeInterval = setInterval(() => {
          const ratio = Math.min(1, (nowFn() - startTime) / durationMs);
          if (ratio >= 1) {
            finish();
            return;
          }
          deck.fadeLevel = fromLevel + (toLevel - fromLevel) * ratio;
          this._applyStreamDeckVolume(deck);
        }, 45);
      }
    },

    _setBgmTrackStreaming(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta || !global.Audio) return;
      const forceRestart = Boolean(opts.forceRestart);
      const shouldLoop = typeof opts.loop === "boolean" ? opts.loop : Boolean(meta.loop);
      const fadeSec = typeof opts.fadeSec === "number" ? Math.max(0.05, opts.fadeSec) : DEFAULT_CROSSFADE_SEC;

      // 已经在当前曲目上且正在播放
      if (this._activeTrackKey === trackKey && !forceRestart) {
        const existing = this._streamDecks[trackKey];
        if (!shouldLoop) return;
        if (existing && !existing.audio.paused) return;
      }

      const seq = ++this._transitionSeq;
      const prevActive = this._activeTrackKey;
      this._activeTrackKey = trackKey;
      this._bgmPendingStart = false;
      this._bgmLoading = true;
      this._bgmRunning = false;

      // 1. 平滑淡出并暂停其它音轨
      for (const k of Object.keys(this._streamDecks)) {
        if (k === trackKey) continue;
        const other = this._streamDecks[k];
        if (!other) continue;
        if (!other.audio.paused) {
          this._rampStreamDeck(other, 0, fadeSec, () => {
            if (this._activeTrackKey !== k) {
              try {
                other.audio.pause();
                other.audio.currentTime = 0;
              } catch (e) {}
            }
          });
        } else {
          other.fadeLevel = 0;
          try { other.audio.currentTime = 0; } catch (e) {}
        }
      }

      // 2. 启动目标音轨（同步调用 play() 以严格满足鸿蒙/Android/微信手势授权）
      const target = this._ensureStreamDeck(trackKey);
      if (!target) return;

      target.audio.loop = shouldLoop;
      if (forceRestart || target.audio.ended || prevActive !== trackKey) {
        try { target.audio.currentTime = 0; } catch (e) {}
      }

      const inFade = prevActive ? fadeSec : Math.min(fadeSec, 0.35);
      target.fadeLevel = prevActive ? 0.02 : 0.25;
      this._applyStreamDeckVolume(target);

      try {
        const playPromise = target.audio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.then(() => {
            if (this._transitionSeq === seq && prefs.bgmEnabled) {
              this._bgmLoading = false;
              this._bgmRunning = true;
              this._bgmPendingStart = false;
              this._rampStreamDeck(target, 1.0, inFade);
              this._scheduleNextTrackPreload(trackKey);
              this._notify();
            } else {
              // 竞态兜底：若切歌期间上一首异步 play() 才完成，立即静音并暂停，防止串音盖过当前章节音乐
              target.fadeLevel = 0;
              this._applyStreamDeckVolume(target, true);
              try {
                target.audio.pause();
                target.audio.currentTime = 0;
              } catch (e) {}
            }
          }).catch(() => {
            if (this._transitionSeq === seq) {
              this._bgmLoading = false;
              this._bgmRunning = false;
              this._bgmPendingStart = true;
              this._activeTrackKey = null;
              target.fadeLevel = 0;
              this._notify();
            }
          });
        } else {
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._bgmPendingStart = false;
          this._rampStreamDeck(target, 1.0, inFade);
        }
      } catch (e) {
        this._bgmLoading = false;
        this._bgmRunning = false;
        this._bgmPendingStart = true;
        this._activeTrackKey = null;
      }

      this._notify();
    },

    // ------------------------------------------------------------------------
    // Web Audio AudioBufferSourceNode 引擎（专用于 iOS / iPadOS）
    // ------------------------------------------------------------------------
    _fetchRawBgm(trackKey) {
      if (this._rawArrayBuffers[trackKey]) {
        return Promise.resolve(this._rawArrayBuffers[trackKey]);
      }
      if (this._rawFetchPromises[trackKey]) {
        return this._rawFetchPromises[trackKey];
      }
      const meta = BGM_TRACKS[trackKey];
      if (!meta || typeof global.fetch !== "function") {
        return Promise.reject(new Error("fetch unavailable"));
      }
      const primaryUrl = pickTrackUrl(meta);
      const p = global.fetch(primaryUrl, { cache: "force-cache" })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .catch(err => {
          if (primaryUrl === meta.url) throw err;
          return global.fetch(meta.url, { cache: "force-cache" }).then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.arrayBuffer();
          });
        })
        .then(ab => {
          this._rawArrayBuffers[trackKey] = ab;
          delete this._rawFetchPromises[trackKey];
          return ab;
        })
        .catch(err => {
          delete this._rawFetchPromises[trackKey];
          throw err;
        });
      this._rawFetchPromises[trackKey] = p;
      return p;
    },

    _touchBufferLru(trackKey) {
      if (!this._bufferLru) this._bufferLru = [];
      this._bufferLru = this._bufferLru.filter(k => k !== trackKey);
      this._bufferLru.push(trackKey);
      const MAX_CACHED_BUFFERS = 3;
      while (this._bufferLru.length > MAX_CACHED_BUFFERS) {
        const evictIdx = this._bufferLru.findIndex(k => k !== this._activeTrackKey && k !== trackKey);
        if (evictIdx === -1) break;
        const evictKey = this._bufferLru.splice(evictIdx, 1)[0];
        delete this._buffers[evictKey];
      }
    },

    _getBgmBuffer(trackKey) {
      if (this._buffers[trackKey]) {
        this._touchBufferLru(trackKey);
        return Promise.resolve(this._buffers[trackKey]);
      }
      if (this._decodePromises[trackKey]) {
        return this._decodePromises[trackKey];
      }
      if (!this.ctx) {
        return Promise.reject(new Error("AudioContext not ready"));
      }
      const p = this._fetchRawBgm(trackKey)
        .then(ab => this._decodeAudioCompat(ab))
        .then(buf => {
          this._buffers[trackKey] = buf;
          this._touchBufferLru(trackKey);
          delete this._rawArrayBuffers[trackKey];
          delete this._decodePromises[trackKey];
          return buf;
        })
        .catch(err => {
          delete this._decodePromises[trackKey];
          throw err;
        });
      this._decodePromises[trackKey] = p;
      return p;
    },

    preloadBgm(trackKey = "river") {
      if (!prefs.bgmEnabled) return;
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;
      const mobile = this._isMobileLike();
      if (this._isIosLike()) {
        // iOS 避免 fetch + <audio> 双份重复下载抢带宽：预热阶段仅准备轻量化流式元数据，点击时 200ms 秒开，播放后再后台解码接管
        if (global.Audio && !this._preloadedStreamAudio[trackKey]) {
          try {
            const audio = this._createStreamAudio(meta, "metadata");
            this._preloadedStreamAudio[trackKey] = audio;
          } catch (e) {}
        }
      } else if (global.Audio && !this._streamDecks[trackKey] && !this._preloadedStreamAudio[trackKey]) {
        try {
          // 移动端仅预热 metadata（几十 KB），避免后台全量下载挤占图片并发连接；桌面端保持 auto
          const mode = mobile ? "metadata" : "auto";
          const audio = this._createStreamAudio(meta, mode);
          if (!mobile) audio.load();
          this._preloadedStreamAudio[trackKey] = audio;
        } catch (e) {}
      }
    },

    _scheduleNextTrackPreload(activeKey) {
      if (!prefs.bgmEnabled) return;
      clearTimeout(this._stagedWarmupTimer);
      const mobile = this._isMobileLike();
      if (activeKey === "river") {
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("natural");
          setTimeout(() => this.preloadBgm("cambrian"), mobile ? 4500 : 2400);
        }, mobile ? 5000 : 1800);
      } else if (activeKey === "natural") {
        // 等首回合首玩家完成操作后再静默预热中后期曲目，绝不与首回合抢带宽
        this._stagedWarmupTimer = setTimeout(() => {
          this.preloadBgm("predatory");
          setTimeout(() => this.preloadBgm("echoes"), mobile ? 5000 : 2500);
        }, mobile ? 9000 : 6000);
      }
    },

    _stopIosFallbackAudio() {
      if (!this._iosFallbackAudio) return;
      try {
        this._iosFallbackAudio.pause();
        this._iosFallbackAudio.currentTime = 0;
      } catch (e) {}
      this._iosFallbackAudio = null;
      this._iosFallbackTrackKey = null;
    },

    _stopVoiceImmediate(voice) {
      if (!voice) return;
      if (voice.fadeTimer) {
        clearTimeout(voice.fadeTimer);
        voice.fadeTimer = null;
      }
      if (voice.stopped) return;
      voice.stopped = true;
      try { voice.source.onended = null; } catch (e) {}
      try { voice.source.stop(0); } catch (e) {}
      try { voice.source.disconnect(); } catch (e) {}
      try { voice.gain.disconnect(); } catch (e) {}
    },

    _fadeOutVoices(fadeSec, now) {
      const remaining = [];
      for (const v of this._voices) {
        if (!v || v.stopped) continue;
        if (v.fadeTimer) {
          clearTimeout(v.fadeTimer);
          v.fadeTimer = null;
        }
        try {
          const cur = Math.max(0.0001, v.gain.gain.value);
          v.gain.gain.cancelScheduledValues(now);
          v.gain.gain.setValueAtTime(cur, now);
          v.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        } catch (e) {}
        v.fadeTimer = setTimeout(() => {
          this._stopVoiceImmediate(v);
          this._voices = this._voices.filter(x => x !== v);
        }, Math.round((fadeSec + 0.08) * 1000));
        remaining.push(v);
      }
      this._voices = remaining;
    },

    _setBgmTrackIosWebAudio(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;
      const forceRestart = Boolean(opts.forceRestart);
      const shouldLoop = typeof opts.loop === "boolean" ? opts.loop : Boolean(meta.loop);
      const fadeSec = typeof opts.fadeSec === "number" ? Math.max(0.05, opts.fadeSec) : DEFAULT_CROSSFADE_SEC;

      if (!this.init()) return;

      if (this._activeTrackKey === trackKey && !forceRestart) {
        if (!shouldLoop) return;
        if (this._bgmRunning && this._currentVoice && !this._currentVoice.stopped) return;
      }

      const seq = ++this._transitionSeq;
      const prevActive = this._activeTrackKey;

      const startDecodedTrack = () => {
        if (this._transitionSeq !== seq || !prefs.bgmEnabled) return;
        if (!this.ctx || this.ctx.state !== "running") {
          this._bgmPendingStart = true;
          this._bgmRunning = false;
          this._notify();
          return;
        }

        if (this.bgmBus) {
          this.bgmBus.gain.cancelScheduledValues(this.ctx.currentTime);
          this.bgmBus.gain.setValueAtTime(prefs.bgmVolume, this.ctx.currentTime);
        }

        this._bgmLoading = !this._buffers[trackKey];
        this._notify();

        // iOS 秒开混合引擎：若尚未解码完成且处于用户手势内，立即用原生 <audio> 流式起播（~200ms出声），
        // 后台完成 decodeAudioData 后在相同播放进度无缝接管至 Web Audio（保留音量调节与交叉淡化）
        let fallbackStarted = false;
        if (!this._buffers[trackKey] && opts.fromGesture && global.Audio) {
          this._stopIosFallbackAudio();
          try {
            const streamAudio = this._preloadedStreamAudio[trackKey] || this._createStreamAudio(meta);
            delete this._preloadedStreamAudio[trackKey];
            streamAudio.loop = shouldLoop;
            try { streamAudio.currentTime = 0; } catch (e) {}
            const playP = streamAudio.play();
            this._iosFallbackAudio = streamAudio;
            this._iosFallbackTrackKey = trackKey;
            this._activeTrackKey = trackKey;
            fallbackStarted = true;
            if (playP && typeof playP.then === "function") {
              playP.then(() => {
                if (this._transitionSeq === seq && this._iosFallbackAudio === streamAudio) {
                  this._bgmLoading = false;
                  this._bgmRunning = true;
                  this._bgmPendingStart = false;
                  this._notify();
                }
              }).catch(() => {});
            }
          } catch (e) {}
        }

        this._getBgmBuffer(trackKey).then(buffer => {
          if (this._transitionSeq !== seq || !prefs.bgmEnabled) {
            if (this._iosFallbackTrackKey === trackKey) this._stopIosFallbackAudio();
            return;
          }
          if (!this.ctx || this.ctx.state !== "running") {
            this._bgmPendingStart = true;
            this._bgmRunning = false;
            this._notify();
            return;
          }

          let startOffset = 0;
          if (this._iosFallbackAudio && this._iosFallbackTrackKey === trackKey) {
            try {
              const curT = Number(this._iosFallbackAudio.currentTime) || 0;
              if (curT > 0.05 && buffer.duration > 0) {
                startOffset = shouldLoop ? (curT % buffer.duration) : Math.min(curT, Math.max(0, buffer.duration - 0.1));
              }
            } catch (e) {}
            this._stopIosFallbackAudio();
          }

          const now = this.ctx.currentTime;
          this._fadeOutVoices(fadeSec, now);

          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          source.loop = shouldLoop;

          const gain = this.ctx.createGain();
          const inFade = fallbackStarted ? 0.24 : (prevActive ? fadeSec : Math.min(fadeSec, 0.35));
          gain.gain.setValueAtTime(fallbackStarted ? 0.2 : 0.0001, now);
          gain.gain.linearRampToValueAtTime(1.0, now + inFade);

          source.connect(gain);
          gain.connect(this.bgmBus);

          const voice = { key: trackKey, meta, source, gain, fadeTimer: null, stopped: false };
          source.onended = () => {
            if (!voice.stopped) {
              voice.stopped = true;
              this._voices = this._voices.filter(v => v !== voice);
              if (!meta.loop && this._activeTrackKey === trackKey && this._currentVoice === voice) {
                this._bgmRunning = false;
                this._notify();
              }
            }
          };

          source.start(0, startOffset);
          this._voices.push(voice);
          this._currentVoice = voice;
          this._activeTrackKey = trackKey;
          this._bgmPendingStart = false;
          this._bgmLoading = false;
          this._bgmRunning = true;
          this._scheduleNextTrackPreload(trackKey);
          this._notify();
        }).catch(() => {
          if (this._transitionSeq === seq && prefs.bgmEnabled) {
            this._bgmLoading = false;
            this._bgmRunning = false;
            this._bgmPendingStart = true;
            this._notify();
          }
        });
      };

      if (this.ctx.state !== "running") {
        this._bgmPendingStart = true;
        this._notify();
        if (opts.fromGesture) {
          this._unlockIosAudioContext();
          try {
            this.ctx.resume().then(() => {
              if (this.ctx && this.ctx.state === "running") {
                startDecodedTrack();
              }
            }).catch(() => {});
          } catch (e) {}
        }
        return;
      }

      startDecodedTrack();
    },

    unlockAndAutoStartBgm() {
      this.init();
      this._unlockIosAudioContext();
      if (!prefs.bgmEnabled) return;
      if (!this._activeTrackKey || this._bgmPendingStart || !this._bgmRunning) {
        this.setBgmTrack(this._desiredTrackKey, { fadeSec: 0.35, fromGesture: true });
      }
    },

    /**
     * 核心切歌方法：严格单曲激活 + 平滑交叉淡化（Crossfade）
     */
    setBgmTrack(trackKey, opts = {}) {
      const meta = BGM_TRACKS[trackKey];
      if (!meta) return;

      this._desiredTrackKey = trackKey;

      if (!prefs.bgmEnabled) {
        this._pauseAllDecksImmediate();
        this._activeTrackKey = null;
        this._bgmRunning = false;
        this._bgmPendingStart = false;
        this._notify();
        return;
      }

      if (this._isIosLike()) {
        this._setBgmTrackIosWebAudio(trackKey, opts);
      } else {
        this._setBgmTrackStreaming(trackKey, opts);
      }
    },

    /**
     * 权威场景音乐判定器（严格优先级）：
     * 剧情战役 → Cambian Depths（循环，包含剧情结局）
     * 1) 结算条件 / 结算界面 → Echoes of Life（单次）
     * 2) 主界面 / 等待区 → The River of Life（循环）
     * 3) 对局进行中：存活 ≤ 4 或食物链崩溃 → Predatory Pulse（循环），否则 → Natural Selection（循环）
     */
    resolveTrackForState(snap, viewName = "lobby") {
      const inStoryCampaign = snap?.code === "CAMPAIGN"
        || (global.StoryCampaign && typeof global.StoryCampaign.isActive === "function" && global.StoryCampaign.isActive());
      if (inStoryCampaign) {
        if (global.StoryCampaign && typeof global.StoryCampaign.getActiveBgmTrack === "function") {
          return global.StoryCampaign.getActiveBgmTrack();
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isDevonian === "function" && global.StoryCampaign.isDevonian()) {
          return "devonian";
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isSilurian === "function" && global.StoryCampaign.isSilurian()) {
          return "silurian";
        }
        if (global.StoryCampaign && typeof global.StoryCampaign.isOrdovician === "function" && global.StoryCampaign.isOrdovician()) {
          return "ordovician";
        }
        return "cambrian";
      }
      if (viewName === "gameover" || snap?.status === "ended" || snap?.game?.winType) {
        return "echoes";
      }
      if (!snap || viewName === "lobby" || viewName === "waiting" || snap.status === "waiting") {
        return "river";
      }
      if (snap.status === "playing" && snap.game) {
        const players = Array.isArray(snap.game.players) ? snap.game.players : [];
        const aliveCount = players.filter(p => p.alive).length;
        const hasCollapse = (snap.game.carnivoreCollapseRound !== null && snap.game.carnivoreCollapseRound !== undefined)
          || (snap.game.herbivoreCollapseRound !== null && snap.game.herbivoreCollapseRound !== undefined);
        if ((players.length > 0 && aliveCount <= 4) || hasCollapse) {
          return "predatory";
        }
        return "natural";
      }
      return "river";
    },

    syncBgmForGameState(snap, viewName = "lobby") {
      const nextTrack = this.resolveTrackForState(snap, viewName);
      // 接收新回合快照时，保留正在加载的同一首曲目。
      if (this._desiredTrackKey === nextTrack && (this._bgmLoading || this._decodePromises[nextTrack])) {
        return nextTrack;
      }
      const enteringGameOver = (nextTrack === "echoes" && this._activeTrackKey !== "echoes");
      this.setBgmTrack(nextTrack, { forceRestart: enteringGameOver });
      return nextTrack;
    },

    _pauseAllDecksImmediate() {
      this._stopIosFallbackAudio();
      for (const v of this._voices) {
        this._stopVoiceImmediate(v);
      }
      this._voices = [];
      this._currentVoice = null;

      for (const k of Object.keys(this._streamDecks)) {
        const d = this._streamDecks[k];
        if (!d) continue;
        this._cancelStreamRamp(d);
        if (d.stallTimer) { clearTimeout(d.stallTimer); d.stallTimer = null; }
        d.fadeLevel = 0;
        d.lastVolume = -1;
        try { d.audio.pause(); } catch (e) {}
      }
    },

    startBgm() {
      if (!prefs.bgmEnabled) return;
      this.setBgmTrack(this._desiredTrackKey || "river", { fadeSec: 1.0, fromGesture: true });
    },

    stopBgm() {
      this._stopIosFallbackAudio();
      this._bgmPendingStart = false;
      this._bgmLoading = false;
      this._bgmRunning = false;
      this._activeTrackKey = null;
      this._currentVoice = null;
      this._transitionSeq++;
      const fadeOutSec = 0.45;
      if (this.ctx && this.ctx.state === "running") {
        this._fadeOutVoices(fadeOutSec, this.ctx.currentTime);
      } else {
        for (const v of this._voices) this._stopVoiceImmediate(v);
        this._voices = [];
      }
      for (const k of Object.keys(this._streamDecks)) {
        const d = this._streamDecks[k];
        if (!d) continue;
        if (!d.audio.paused) {
          this._rampStreamDeck(d, 0, fadeOutSec, () => {
            if (!prefs.bgmEnabled || this._activeTrackKey !== k) {
              try { d.audio.pause(); } catch (e) {}
            }
          });
        }
      }
      this._notify();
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
        if (this.bgmBus && this.ctx) {
          this.bgmBus.gain.cancelScheduledValues(this.ctx.currentTime);
          this.bgmBus.gain.setTargetAtTime(prefs.bgmVolume, this.ctx.currentTime, 0.04);
        }
        this.setBgmTrack(this._desiredTrackKey || "river", { fadeSec: 0.9, fromGesture: true });
      } else {
        this.stopBgm();
      }
      this._notify();
    },

    setBgmVolume(vol) {
      prefs.bgmVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      savePrefs(prefs);
      if (this.bgmBus && this.ctx && prefs.bgmEnabled) {
        this.bgmBus.gain.setTargetAtTime(prefs.bgmVolume, this.ctx.currentTime, 0.05);
      }
      for (const k of Object.keys(this._streamDecks)) {
        this._applyStreamDeckVolume(this._streamDecks[k]);
      }
      this._notify();
    },

    _rampStreamDuck(targetMult, durationMs = 140) {
      if (this._duckRaf && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this._duckRaf);
        this._duckRaf = 0;
      }
      const fromMult = this._duckMultiplier;
      const applyAll = (force = false) => {
        for (const k of Object.keys(this._streamDecks)) {
          const d = this._streamDecks[k];
          if (d && !d.audio.paused) this._applyStreamDeckVolume(d, force);
        }
      };
      if (Math.abs(targetMult - fromMult) < 0.005 || durationMs <= 30 || typeof requestAnimationFrame !== "function") {
        this._duckMultiplier = targetMult;
        applyAll(true);
        return;
      }
      const nowFn = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
      const startTime = nowFn();
      let lastStep = startTime;
      const step = () => {
        const now = nowFn();
        const ratio = Math.min(1, (now - startTime) / durationMs);
        if (ratio >= 1) {
          this._duckRaf = 0;
          this._duckMultiplier = targetMult;
          applyAll(true);
          return;
        }
        if (now - lastStep >= 40) {
          lastStep = now;
          this._duckMultiplier = fromMult + (targetMult - fromMult) * ratio;
          applyAll(false);
        }
        this._duckRaf = requestAnimationFrame(step);
      };
      this._duckRaf = requestAnimationFrame(step);
    },

    // 从后台切回前台时自动恢复被移动端系统暂停/卡住的音频上下文与流式 BGM
    resumeIfInterrupted() {
      if (this.ctx && this.ctx.state !== "running") {
        try { this.ctx.resume().catch(() => {}); } catch (e) {}
      }
      if (!prefs.bgmEnabled || !this._activeTrackKey) return;
      if (!this._isIosLike()) {
        const deck = this._streamDecks[this._activeTrackKey];
        if (deck && deck.audio && deck.audio.paused && !deck.audio.ended) {
          try {
            const p = deck.audio.play();
            if (p && typeof p.catch === "function") {
              p.catch(() => {
                this._bgmPendingStart = true;
                this._notify();
              });
            }
          } catch (e) {}
        }
      }
    },

    // 大型事件/技能发生时平滑压低背景音乐，突出冲击力
    duckBgm(amount = 0.45, holdSec = 1.1) {
      if (!this._bgmRunning) return;
      const duckTarget = Math.max(0.22, 1 - amount);

      if (this.bgmDuckGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmDuckGain.gain.cancelScheduledValues(now);
        this.bgmDuckGain.gain.setTargetAtTime(duckTarget, now, 0.04);
      }

      this._rampStreamDuck(duckTarget, 110);

      clearTimeout(this._duckReleaseTimer);
      this._duckReleaseTimer = setTimeout(() => {
        if (this.bgmDuckGain && this.ctx) {
          this.bgmDuckGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.35);
        }
        this._rampStreamDuck(1.0, 420);
      }, Math.max(200, holdSec * 1000));
    },

    // ========================================================================
    // 底层合成原语（供 24 技能与 14 地质事件音效共享）
    // ========================================================================
    _tone({
      type = "sine", freq = 440, freqEnd = null, start = 0, dur = 0.25,
      gain = 0.18, attack = 0.008, decay = null, detune = 0,
      filterType = null, filterFreq = 2400, filterFreqEnd = null, filterQ = 1.0,
      pan = 0, distort = null, dest = null
    }) {
      this._ensureSfxNodes();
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
      if (distort && this.curves && this.curves[distort]) {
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

      osc.onended = () => {
        try { osc.disconnect(); } catch (e) {}
        try { out.disconnect(); } catch (e) {}
      };
      osc.start(t0);
      osc.stop(Math.max(t0 + dur, relTime) + 0.03);
    },

    _noise({
      color = "white", start = 0, dur = 0.25, gain = 0.2,
      attack = 0.005, filterType = "bandpass", filterFreq = 1200,
      filterFreqEnd = null, filterQ = 1.2, pan = 0, distort = null, dest = null
    }) {
      this._ensureSfxNodes(true);
      if (!this.noise) return;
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

      src.onended = () => {
        try { src.disconnect(); } catch (e) {}
        try { out.disconnect(); } catch (e) {}
      };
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
        this._tone({ type: "sawtooth", freq: hz("D2"), freqEnd: hz("C#2"), start: now, dur: 1.35, gain: 0.22, attack: 0.04, filterType: "lowpass", filterFreq: 380, filterFreqEnd: 140 });
        this._fmBell({ freq: hz("A2"), modRatio: 1.414, modIndex: 130, start: now, dur: 1.5, gain: 0.16, attack: 0.01 });
        this._noise({ color: "brown", start: now + 0.08, dur: 1.2, gain: 0.16, attack: 0.15, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
      } else if (type === "win") {
        this.duckBgm(0.45, 2.0);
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
    // 2. 24 项核心技能 + 衍生机制专属音效合成库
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
      if (lbl.includes("潜行伏击")) return this.playSkill("stealth_ambush");
      if (lbl.includes("贝壳")) return this.playSkill("shell_block");
      if (lbl.includes("天然驱虫剂")) return this.playSkill("natural_repellent");
      if (lbl.includes("毒素")) return this.playSkill("release_toxin");
      if (lbl.includes("似然竞争")) return this.playSkill("apparent_competition");
      if (lbl.includes("宿主继任")) return this.playSkill("host_succession");
      if (lbl.includes("宿主转换")) return this.playSkill("host_switch");
      if (lbl.includes("锁定终宿主")) return this.playSkill("host_lock");
      if (lbl.includes("育幼寄生")) return this.playSkill("brood_parasitism");
      if (lbl.includes("寄生特化")) return this.playSkill("parasitic_spec");
      if (lbl.includes("捕食宿主")) return this.playSkill("parasite_feed");
      if (lbl.includes("专性")) return this.playSkill("symbiosis_obligate");
      if (lbl.includes("兼性") || act.symbol === "bond") return this.playSkill("symbiosis_facultative");
      if (lbl.includes("25%免伤")) return this.playSkill("angiosperm_evade");
      if (lbl.includes("闪避成功")) return this.playSkill("annelid_evade");
      if (lbl.includes("防御")) return this.playSkill("defend");
      if (lbl.includes("捕食")) {
        const actor = game?.players?.find(p => p.pid === act.actorPid);
        return this.playSkill(global.GameIds?.isPlant(actor) ? "carnivore_plant" : "predation");
      }
      if (act.kind === "attack" || act.kind === "compete") return this.playSkill("predation");
      if (act.kind === "heal") return this.playSkill("photosynthesis");
      this.play("alert");
    },

    _skillSynth: {
      photosynthesis(now) {
        const notes = ["D5", "F#5", "A5", "C#6", "E6", "A6"];
        notes.forEach((n, i) => {
          const t = now + i * 0.055;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.65, gain: 0.11, attack: 0.006, pan: -0.45 + i * 0.18 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 35, start: t, dur: 0.55, gain: 0.06, pan: 0.45 - i * 0.18 });
        });
        ["D4", "A4", "F#5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: now, dur: 0.95, gain: 0.065, attack: 0.14 });
        });
      },

      predation(now) {
        this.duckBgm(0.32, 0.7);
        this._tone({
          type: "sawtooth", freq: 155, freqEnd: 58, start: now, dur: 0.26,
          gain: 0.24, attack: 0.012, distort: "brutal",
          filterType: "bandpass", filterFreq: 680, filterFreqEnd: 210, filterQ: 2.2
        });
        this._subImpact(now + 0.04, 130, 34, 0.34, 0.42);
        this._noise({
          color: "white", start: now + 0.045, dur: 0.16, gain: 0.3,
          attack: 0.002, filterType: "bandpass", filterFreq: 1950, filterFreqEnd: 520, filterQ: 1.4, distort: "brutal"
        });
        this._noise({
          color: "white", start: now + 0.14, dur: 0.09, gain: 0.24,
          attack: 0.002, filterType: "highpass", filterFreq: 1600, filterQ: 1.8
        });
        this._tone({ type: "square", freq: 310, freqEnd: 92, start: now + 0.13, dur: 0.11, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 950 });
      },

      parasite_feed(now) {
        this._tone({ type: "sawtooth", freq: 240, freqEnd: 98, start: now, dur: 0.38, gain: 0.15, attack: 0.02, filterType: "bandpass", filterFreq: 900, filterFreqEnd: 260, filterQ: 4.5 });
        this._noise({ color: "pink", start: now + 0.04, dur: 0.32, gain: 0.2, attack: 0.02, filterType: "bandpass", filterFreq: 1400, filterFreqEnd: 480, filterQ: 3.8 });
        for (let i = 0; i < 3; i++) {
          this._tone({ type: "sine", freq: 110 + i * 28, freqEnd: 75, start: now + i * 0.11, dur: 0.12, gain: 0.16, attack: 0.01 });
        }
      },

      defend(now) {
        this._subImpact(now, 140, 58, 0.22, 0.28);
        this._fmBell({ freq: 420, modRatio: 2.76, modIndex: 220, start: now, dur: 0.42, gain: 0.19, attack: 0.003 });
        this._fmBell({ freq: 635, modRatio: 1.82, modIndex: 140, start: now + 0.02, dur: 0.38, gain: 0.12, attack: 0.004 });
        this._noise({ color: "white", start: now, dur: 0.07, gain: 0.18, attack: 0.002, filterType: "bandpass", filterFreq: 2800, filterQ: 2.0 });
      },

      competition(now) {
        this.duckBgm(0.3, 0.85);
        const clicks = [0, 0.055, 0.105, 0.15, 0.195];
        clicks.forEach((dt, i) => {
          const f = 980 + (i % 3) * 260 + Math.random() * 140;
          this._tone({ type: "triangle", freq: f, freqEnd: f * 0.65, start: now + dt, dur: 0.04, gain: 0.13, attack: 0.002, pan: (i % 2 ? 0.35 : -0.35) });
          this._noise({ color: "white", start: now + dt, dur: 0.028, gain: 0.09, filterType: "bandpass", filterFreq: 2400 + i * 250, filterQ: 3 });
        });
        const hit = now + 0.27;
        this._subImpact(hit, 125, 36, 0.42, 0.4);
        this._noise({ color: "white", start: hit, dur: 0.2, gain: 0.28, attack: 0.002, filterType: "bandpass", filterFreq: 1450, filterFreqEnd: 380, filterQ: 1.5, distort: "brutal" });
        this._tone({ type: "sawtooth", freq: hz("D3"), start: hit, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("Eb3"), start: hit + 0.01, dur: 0.42, gain: 0.14, attack: 0.015, filterType: "lowpass", filterFreq: 1600, filterFreqEnd: 420, pan: 0.3 });
      },

      brood_parasitism(now) {
        for (let i = 0; i < 6; i++) {
          this._tone({ type: "sawtooth", freq: 720 + (i % 2) * 110, start: now + i * 0.032, dur: 0.04, gain: 0.075, attack: 0.003, filterType: "bandpass", filterFreq: 1900, filterQ: 3.5 });
        }
        const sting = now + 0.19;
        this._tone({ type: "sawtooth", freq: 1850, freqEnd: 290, start: sting, dur: 0.14, gain: 0.2, attack: 0.002, distort: "soft" });
        this._noise({ color: "white", start: sting, dur: 0.06, gain: 0.18, filterType: "highpass", filterFreq: 3200 });
        this._tone({ type: "triangle", freq: 92, freqEnd: 64, start: sting + 0.04, dur: 0.48, gain: 0.18, attack: 0.03, filterType: "lowpass", filterFreq: 320 });
      },

      competitive_release(now) {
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

      hatch_egg(now) {
        this.duckBgm(0.25, 0.9);
        [0, 0.11, 0.21].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.032, gain: 0.22 + i * 0.04, attack: 0.001, filterType: "bandpass", filterFreq: 2600 + i * 500, filterQ: 2.8 });
          this._tone({ type: "triangle", freq: 900 + i * 240, freqEnd: 320, start: now + dt, dur: 0.035, gain: 0.12, attack: 0.001 });
        });
        const bloom = now + 0.30;
        const chord = ["C5", "E5", "G5", "B5", "D6", "G6"];
        chord.forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 45, start: bloom + i * 0.055, dur: 0.95, gain: 0.1, pan: -0.4 + i * 0.16 });
        });
        ["C4", "G4", "E5"].forEach(n => {
          this._tone({ type: "sine", freq: hz(n), start: bloom, dur: 1.05, gain: 0.08, attack: 0.08 });
        });
      },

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

      symbiosis_obligate(now) {
        this.duckBgm(0.32, 1.1);
        this._fmBell({ freq: hz("D4"), modRatio: 2.0, modIndex: 110, start: now, dur: 1.45, gain: 0.18, pan: -0.25 });
        this._fmBell({ freq: hz("A4"), modRatio: 2.0, modIndex: 95, start: now + 0.06, dur: 1.4, gain: 0.16, pan: 0.25 });
        this._fmBell({ freq: hz("D5"), modRatio: 3.0, modIndex: 65, start: now + 0.14, dur: 1.35, gain: 0.12 });
        ["D3", "A3", "F#4", "D5"].forEach((n, i) => {
          this._tone({
            type: "triangle", freq: hz(n), start: now + 0.1, dur: 1.35, gain: 0.09,
            attack: 0.18, filterType: "lowpass", filterFreq: 1900, pan: -0.35 + i * 0.23
          });
        });
      },

      apparent_competition(now) {
        this._tone({ type: "sawtooth", freq: 380, freqEnd: 1450, start: now, dur: 0.11, gain: 0.15, attack: 0.004, filterType: "bandpass", filterFreq: 1400, filterQ: 2.4 });
        this._noise({ color: "white", start: now + 0.09, dur: 0.09, gain: 0.25, attack: 0.002, filterType: "highpass", filterFreq: 2200, distort: "soft" });
        const hit = now + 0.16;
        this._subImpact(hit, 118, 40, 0.28, 0.34);
        this._tone({ type: "sawtooth", freq: hz("F#3"), freqEnd: hz("F3"), start: hit, dur: 0.26, gain: 0.18, attack: 0.005, distort: "brutal", filterType: "lowpass", filterFreq: 1300 });
        this._tone({ type: "sawtooth", freq: hz("G3"), freqEnd: hz("F#3"), start: hit + 0.01, dur: 0.25, gain: 0.14, attack: 0.005, filterType: "lowpass", filterFreq: 1500 });
      },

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

      reproduce(now) {
        this._subImpact(now, 88, 42, 0.18, 0.32);
        this._subImpact(now + 0.17, 98, 44, 0.22, 0.28);
        const notes = ["G4", "A4", "B4", "D5", "E5", "G5", "B5"];
        notes.forEach((n, i) => {
          const t = now + 0.24 + i * 0.058;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.58, gain: 0.1, attack: 0.008, pan: -0.45 + i * 0.15 });
          if (i >= 3) this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 30, start: t, dur: 0.5, gain: 0.065 });
        });
      },

      migrate(now) {
        this._noise({
          color: "pink", start: now, dur: 0.85, gain: 0.22, attack: 0.12,
          filterType: "bandpass", filterFreq: 380, filterFreqEnd: 1450, filterQ: 1.6
        });
        this._tone({ type: "sawtooth", freq: hz("D4"), start: now + 0.08, dur: 0.34, gain: 0.12, attack: 0.05, filterType: "lowpass", filterFreq: 1100, filterFreqEnd: 1700, pan: -0.25 });
        this._tone({ type: "sawtooth", freq: hz("A4"), start: now + 0.32, dur: 0.58, gain: 0.13, attack: 0.06, filterType: "lowpass", filterFreq: 1300, filterFreqEnd: 1950, pan: 0.25 });
        this._tone({ type: "triangle", freq: hz("D5"), start: now + 0.45, dur: 0.5, gain: 0.08, attack: 0.08 });
      },

      root_expansion(now) {
        this._noise({ color: "brown", start: now, dur: 0.45, gain: 0.3, attack: 0.03, filterType: "lowpass", filterFreq: 260, filterFreqEnd: 95 });
        [0.08, 0.16, 0.23].forEach((dt, i) => {
          this._noise({ color: "white", start: now + dt, dur: 0.055, gain: 0.2, attack: 0.002, filterType: "bandpass", filterFreq: 780 + i * 320, filterQ: 3.2, distort: "soft" });
          this._tone({ type: "sawtooth", freq: 180 + i * 55, freqEnd: 82, start: now + dt, dur: 0.09, gain: 0.14, attack: 0.003, filterType: "lowpass", filterFreq: 680 });
        });
        this._tone({ type: "triangle", freq: 240, freqEnd: 587, start: now + 0.28, dur: 0.38, gain: 0.12, attack: 0.04, filterType: "bandpass", filterFreq: 900, filterQ: 1.5 });
      },

      release_toxin(now) {
        this._noise({
          color: "white", start: now, dur: 0.52, gain: 0.24, attack: 0.015,
          filterType: "bandpass", filterFreq: 3400, filterFreqEnd: 920, filterQ: 2.8
        });
        for (let i = 0; i < 6; i++) {
          const t = now + 0.05 + i * 0.065;
          const base = 280 + (i % 3) * 140;
          this._tone({ type: "sine", freq: base, freqEnd: base * 1.85, start: t, dur: 0.06, gain: 0.11, attack: 0.005, pan: -0.4 + i * 0.16 });
        }
        this._tone({ type: "sawtooth", freq: hz("F#4"), freqEnd: hz("C4"), start: now + 0.04, dur: 0.36, gain: 0.13, attack: 0.01, filterType: "bandpass", filterFreq: 1200, filterQ: 2.5 });
      },

      parasitic_spec(now) {
        this.duckBgm(0.4, 1.2);
        ["D4", "F#4", "A4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.58, start: now, dur: 0.95,
            gain: 0.12, attack: 0.03, distort: "soft",
            filterType: "lowpass", filterFreq: 2200, filterFreqEnd: 280, pan: -0.35 + i * 0.35
          });
        });
        this._subImpact(now + 0.25, 95, 32, 0.75, 0.36);
        this._noise({ color: "pink", start: now + 0.15, dur: 0.8, gain: 0.2, attack: 0.08, filterType: "bandpass", filterFreq: 1800, filterFreqEnd: 420, filterQ: 4.5 });
      },

      carnivore_plant(now) {
        this.duckBgm(0.32, 0.75);
        this._noise({ color: "pink", start: now, dur: 0.11, gain: 0.18, attack: 0.01, filterType: "bandpass", filterFreq: 700, filterFreqEnd: 2400, filterQ: 2 });
        const snap = now + 0.1;
        this._subImpact(snap, 145, 36, 0.32, 0.4);
        this._noise({ color: "white", start: snap, dur: 0.14, gain: 0.32, attack: 0.002, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 450, filterQ: 1.6, distort: "harsh" });
        this._tone({ type: "sawtooth", freq: 220, freqEnd: 62, start: snap, dur: 0.24, gain: 0.22, attack: 0.003, distort: "brutal", filterType: "lowpass", filterFreq: 920 });
        this._noise({ color: "white", start: snap + 0.12, dur: 0.34, gain: 0.14, attack: 0.02, filterType: "highpass", filterFreq: 2600 });
      },

      desperate_counter(now) {
        this.duckBgm(0.42, 0.95);
        this._subImpact(now, 150, 34, 0.42, 0.46);
        this._noise({ color: "white", start: now, dur: 0.22, gain: 0.34, attack: 0.002, filterType: "bandpass", filterFreq: 1900, filterFreqEnd: 420, filterQ: 1.3, distort: "harsh" });
        this._fmBell({ freq: 520, modRatio: 2.38, modIndex: 320, start: now, dur: 0.48, gain: 0.18, attack: 0.002 });
        this._tone({ type: "sawtooth", freq: hz("A3"), start: now + 0.05, dur: 0.55, gain: 0.17, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 1850, filterFreqEnd: 650, pan: -0.3 });
        this._tone({ type: "sawtooth", freq: hz("E4"), start: now + 0.07, dur: 0.55, gain: 0.16, attack: 0.02, distort: "soft", filterType: "lowpass", filterFreq: 2100, filterFreqEnd: 750, pan: 0.3 });
        this._subImpact(now + 0.2, 110, 30, 0.38, 0.38);
      },

      psych_war(now) {
        this.duckBgm(0.3, 0.9);
        this._tone({ type: "sine", freq: 392, freqEnd: 370, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: -0.6 });
        this._tone({ type: "sine", freq: 400, freqEnd: 379, start: now, dur: 0.85, gain: 0.16, attack: 0.04, pan: 0.6 });
        this._fmBell({ freq: 784, modRatio: 1.5, modIndex: 90, start: now + 0.06, dur: 0.75, gain: 0.11 });
        this._tone({ type: "triangle", freq: 72, freqEnd: 46, start: now, dur: 0.78, gain: 0.24, attack: 0.05, filterType: "lowpass", filterFreq: 220 });
      },

      natural_repellent(now) {
        this._noise({
          color: "white", start: now, dur: 0.32, gain: 0.24, attack: 0.008,
          filterType: "bandpass", filterFreq: 4200, filterFreqEnd: 1800, filterQ: 2.2
        });
        ["E5", "B5", "F#6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.5, modIndex: 65, start: now + i * 0.045, dur: 0.36, gain: 0.09, pan: -0.3 + i * 0.3 });
        });
      },

      self_clean(now) {
        this._noise({ color: "pink", start: now, dur: 0.26, gain: 0.16, attack: 0.015, filterType: "bandpass", filterFreq: 1600, filterFreqEnd: 3600, filterQ: 2.5 });
        [520, 680, 860, 1080, 1340].forEach((f, i) => {
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.48, start: now + 0.03 + i * 0.055, dur: 0.085, gain: 0.1, attack: 0.004, pan: -0.4 + i * 0.2 });
        });
        this._fmBell({ freq: hz("A5"), modRatio: 2, modIndex: 25, start: now + 0.24, dur: 0.55, gain: 0.085 });
        this._fmBell({ freq: hz("E6"), modRatio: 2, modIndex: 20, start: now + 0.30, dur: 0.55, gain: 0.075 });
      },

      immune_clear(now) {
        this.duckBgm(0.32, 0.95);
        this._noise({ color: "pink", start: now, dur: 0.55, gain: 0.18, attack: 0.03, filterType: "bandpass", filterFreq: 480, filterFreqEnd: 4600, filterQ: 2.6 });
        ["D5", "F#5", "A5", "D6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 40, start: now + 0.08 + i * 0.055, dur: 0.95, gain: 0.11, pan: -0.4 + i * 0.2 });
        });
        ["D4", "A4"].forEach(n => {
          this._tone({ type: "triangle", freq: hz(n), start: now + 0.05, dur: 0.9, gain: 0.11, attack: 0.06 });
        });
      },

      host_switch(now) {
        this._tone({ type: "sine", freq: 420, freqEnd: 160, start: now, dur: 0.22, gain: 0.15, attack: 0.015, pan: -0.5 });
        this._tone({ type: "sine", freq: 170, freqEnd: 510, start: now + 0.2, dur: 0.24, gain: 0.15, attack: 0.015, pan: 0.5 });
        this._noise({ color: "pink", start: now + 0.05, dur: 0.36, gain: 0.16, attack: 0.03, filterType: "bandpass", filterFreq: 750, filterFreqEnd: 2100, filterQ: 3.5 });
        this._subImpact(now + 0.42, 130, 52, 0.16, 0.24);
      },

      host_succession(now) {
        ["D3", "Ab3", "D4"].forEach((n, i) => {
          this._tone({ type: "sawtooth", freq: hz(n), start: now + i * 0.08, dur: 0.65, gain: 0.11, attack: 0.03, filterType: "lowpass", filterFreq: 1100 });
        });
        this._fmBell({ freq: hz("A4"), modRatio: 1.414, modIndex: 110, start: now + 0.22, dur: 0.7, gain: 0.12 });
      },

      host_lock(now) {
        this._fmBell({ freq: 660, modRatio: 1.5, modIndex: 80, start: now, dur: 0.25, gain: 0.1 });
        this._fmBell({ freq: 495, modRatio: 1.5, modIndex: 90, start: now + 0.16, dur: 0.35, gain: 0.12 });
        this._subImpact(now + 0.16, 100, 48, 0.22, 0.22);
      },

      shell_block(now) {
        this._fmBell({ freq: 880, modRatio: 2.15, modIndex: 95, start: now, dur: 0.36, gain: 0.15, attack: 0.002 });
        this._fmBell({ freq: 1320, modRatio: 1.5, modIndex: 45, start: now + 0.02, dur: 0.32, gain: 0.1 });
        this._subImpact(now, 150, 72, 0.15, 0.2);
      },

      angiosperm_evade(now) {
        this._noise({ color: "pink", start: now, dur: 0.24, gain: 0.14, attack: 0.01, filterType: "highpass", filterFreq: 2200 });
        ["E5", "G#5", "B5"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + i * 0.045, dur: 0.32, gain: 0.085, attack: 0.005 });
        });
      },

      annelid_evade(now) {
        this._noise({ color: "brown", start: now, dur: 0.24, gain: 0.22, attack: 0.01, filterType: "bandpass", filterFreq: 420, filterFreqEnd: 150, filterQ: 1.8 });
        this._tone({ type: "triangle", freq: 290, freqEnd: 110, start: now, dur: 0.18, gain: 0.12, attack: 0.005 });
      },

      stealth_ambush(now) {
        this.duckBgm(0.28, 0.85);
        this._noise({
          color: "pink", start: now, dur: 0.34, gain: 0.17, attack: 0.03,
          filterType: "bandpass", filterFreq: 1850, filterFreqEnd: 420, filterQ: 3.2, pan: -0.35
        });
        this._subImpact(now + 0.06, 92, 38, 0.36, 0.34);
        this._tone({
          type: "triangle", freq: hz("F#3"), freqEnd: hz("F3"), start: now + 0.12, dur: 0.52,
          gain: 0.14, attack: 0.04, filterType: "lowpass", filterFreq: 640
        });
        this._fmBell({
          freq: 1180, modRatio: 2.71, modIndex: 135, start: now + 0.16, dur: 0.28,
          gain: 0.11, attack: 0.004, pan: 0.35
        });
        this._noise({
          color: "white", start: now + 0.24, dur: 0.075, gain: 0.22,
          attack: 0.002, filterType: "highpass", filterFreq: 2400, distort: "soft"
        });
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
      this._subImpact(now, 96, 36, 0.6, 0.35);
      this._tone({ type: "sawtooth", freq: hz("Eb3"), freqEnd: hz("D3"), start: now, dur: 1.25, gain: 0.16, attack: 0.05, distort: "soft", filterType: "bandpass", filterFreq: 720, filterFreqEnd: 290, filterQ: 2.2, pan: -0.35 });
      this._tone({ type: "sawtooth", freq: hz("E3"), freqEnd: hz("Eb3"), start: now + 0.04, dur: 1.25, gain: 0.15, attack: 0.05, filterType: "bandpass", filterFreq: 860, filterFreqEnd: 340, filterQ: 2.2, pan: 0.35 });
      this._noise({ color: "pink", start: now + 0.1, dur: 1.1, gain: 0.22, attack: 0.08, filterType: "bandpass", filterFreq: 1850, filterFreqEnd: 650, filterQ: 3.4 });
      for (let i = 0; i < 6; i++) {
        this._tone({ type: "sine", freq: 240 + (i % 3) * 110, freqEnd: 540, start: now + 0.15 + i * 0.14, dur: 0.08, gain: 0.09, attack: 0.005 });
      }
    },

    _geoSynth: {
      "紫色地球事件"(now) {
        this._subImpact(now, 86, 30, 1.1, 0.42);
        ["D3", "Ab3", "B3", "F4"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.96, start: now + 0.05, dur: 1.75,
            gain: 0.095, attack: 0.22, filterType: "bandpass", filterFreq: 380 + i * 220, filterFreqEnd: 1350, filterQ: 3.2,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now, dur: 1.65, gain: 0.2, attack: 0.18, filterType: "bandpass", filterFreq: 950, filterFreqEnd: 280, filterQ: 2.0 });
      },

      "休伦冰河期"(now) {
        this._noise({ color: "pink", start: now, dur: 1.9, gain: 0.28, attack: 0.15, filterType: "bandpass", filterFreq: 680, filterFreqEnd: 2200, filterQ: 3.6 });
        this._noise({ color: "white", start: now + 0.1, dur: 1.75, gain: 0.16, attack: 0.2, filterType: "highpass", filterFreq: 3200 });
        this._subImpact(now + 0.12, 110, 32, 0.95, 0.44);
        ["C6", "F#6", "B6", "E6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2.75, modIndex: 180, start: now + 0.16 + i * 0.11, dur: 0.85, gain: 0.09, pan: -0.5 + i * 0.25 });
        });
      },

      "古新世始新世极热事件"(now) {
        this._subImpact(now, 105, 38, 0.9, 0.38);
        this._noise({ color: "brown", start: now, dur: 1.8, gain: 0.34, attack: 0.12, filterType: "bandpass", filterFreq: 340, filterFreqEnd: 1150, filterQ: 1.8, distort: "soft" });
        this._tone({ type: "sawtooth", freq: hz("E2"), freqEnd: hz("F2"), start: now + 0.06, dur: 1.65, gain: 0.16, attack: 0.18, distort: "soft", filterType: "lowpass", filterFreq: 850, filterFreqEnd: 320 });
        for (let i = 0; i < 9; i++) {
          this._noise({ color: "white", start: now + 0.12 + i * 0.15 + Math.random() * 0.05, dur: 0.03, gain: 0.16, attack: 0.001, filterType: "highpass", filterFreq: 3600, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      "寒武纪生命大爆发"(now) {
        this._subImpact(now, 96, 40, 0.75, 0.36);
        this._subImpact(now + 0.52, 112, 44, 0.9, 0.38);
        ["D3", "A3", "D4", "F#4", "A4", "E5"].forEach((n, i) => {
          this._tone({
            type: i < 3 ? "sawtooth" : "triangle", freq: hz(n), start: now + 0.04, dur: 1.9,
            gain: 0.1, attack: 0.16, filterType: "lowpass", filterFreq: 950, filterFreqEnd: 3200,
            pan: -0.45 + i * 0.18
          });
        });
        ["D5", "F#5", "A5", "C#6", "D6", "F#6", "A6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 42, start: now + 0.25 + i * 0.085, dur: 1.15, gain: 0.095, pan: -0.5 + i * 0.16 });
        });
      },

      "卡尼期洪积事件"(now) {
        this._noise({ color: "white", start: now, dur: 0.14, gain: 0.34, attack: 0.002, filterType: "highpass", filterFreq: 1800, distort: "soft" });
        this._subImpact(now + 0.05, 118, 28, 1.1, 0.48);
        this._noise({ color: "brown", start: now + 0.06, dur: 1.45, gain: 0.38, attack: 0.04, filterType: "lowpass", filterFreq: 420, filterFreqEnd: 110 });
        this._noise({ color: "pink", start: now + 0.12, dur: 1.85, gain: 0.28, attack: 0.18, filterType: "bandpass", filterFreq: 1650, filterFreqEnd: 980, filterQ: 0.9 });
      },

      "大氧化事件"(now) {
        this._noise({ color: "pink", start: now, dur: 1.8, gain: 0.3, attack: 0.15, filterType: "bandpass", filterFreq: 320, filterFreqEnd: 3400, filterQ: 1.8 });
        ["A3", "E4", "B4", "E5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), freqEnd: hz(n) * 1.06, start: now + 0.08, dur: 1.65, gain: 0.09, attack: 0.25, pan: -0.4 + i * 0.26 });
        });
        for (let i = 0; i < 8; i++) {
          this._fmBell({ freq: 1800 + i * 260, modRatio: 2.7, modIndex: 210, start: now + 0.15 + i * 0.12, dur: 0.28, gain: 0.065, pan: -0.5 + (i % 2) });
        }
      },

      "泥盆纪海洋富营养化事件"(now) {
        this._noise({ color: "brown", start: now, dur: 1.85, gain: 0.34, attack: 0.2, filterType: "lowpass", filterFreq: 240, filterFreqEnd: 95 });
        this._tone({ type: "sine", freq: hz("G3"), freqEnd: hz("D3"), start: now + 0.12, dur: 1.45, gain: 0.2, attack: 0.22 });
        this._tone({ type: "triangle", freq: hz("Bb3"), freqEnd: hz("F3"), start: now + 0.25, dur: 1.35, gain: 0.11, attack: 0.25, filterType: "lowpass", filterFreq: 480 });
        for (let i = 0; i < 10; i++) {
          const f = 190 + (i % 4) * 95;
          this._tone({ type: "sine", freq: f, freqEnd: f * 1.75, start: now + 0.1 + i * 0.13, dur: 0.09, gain: 0.095, attack: 0.008, pan: -0.5 + (i % 5) * 0.25 });
        }
      },

      "西伯利亚火山大爆发"(now) {
        this._subImpact(now, 125, 24, 1.35, 0.56);
        this._subImpact(now + 0.22, 95, 26, 1.2, 0.48);
        this._noise({ color: "brown", start: now, dur: 2.1, gain: 0.45, attack: 0.02, filterType: "lowpass", filterFreq: 780, filterFreqEnd: 160, distort: "brutal" });
        this._noise({ color: "white", start: now + 0.04, dur: 0.65, gain: 0.3, attack: 0.005, filterType: "bandpass", filterFreq: 1350, filterFreqEnd: 320, filterQ: 1.1, distort: "harsh" });
        for (let i = 0; i < 7; i++) {
          this._noise({ color: "white", start: now + 0.45 + i * 0.18, dur: 0.07, gain: 0.17, attack: 0.002, filterType: "bandpass", filterFreq: 950 + i * 180, filterQ: 2.2, pan: (Math.random() * 1.4 - 0.7) });
        }
      },

      "小行星坠落"(now) {
        this._tone({ type: "sawtooth", freq: 2400, freqEnd: 130, start: now, dur: 0.46, gain: 0.19, attack: 0.04, filterType: "bandpass", filterFreq: 2600, filterFreqEnd: 360, filterQ: 2.6 });
        this._noise({ color: "pink", start: now, dur: 0.48, gain: 0.26, attack: 0.05, filterType: "bandpass", filterFreq: 2200, filterFreqEnd: 420, filterQ: 2.0 });
        const boom = now + 0.46;
        this._subImpact(boom, 165, 22, 1.55, 0.6);
        this._noise({ color: "white", start: boom, dur: 1.1, gain: 0.46, attack: 0.002, filterType: "lowpass", filterFreq: 2800, filterFreqEnd: 180, distort: "harsh" });
        this._noise({ color: "brown", start: boom + 0.05, dur: 1.65, gain: 0.42, attack: 0.02, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 95 });
        this._fmBell({ freq: 260, modRatio: 1.414, modIndex: 280, start: boom, dur: 1.25, gain: 0.16, attack: 0.002 });
      },

      "白垩纪末大灭绝"(now) {
        this._subImpact(now, 130, 26, 1.3, 0.52);
        ["D2", "A2", "Eb3", "D3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), freqEnd: hz(n) * 0.97, start: now + 0.03, dur: 1.75,
            gain: 0.15, attack: 0.06, distort: "brutal",
            filterType: "lowpass", filterFreq: 1350, filterFreqEnd: 260, pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "brown", start: now + 0.15, dur: 1.85, gain: 0.32, attack: 0.15, filterType: "bandpass", filterFreq: 520, filterFreqEnd: 160, filterQ: 1.4 });
      },

      "盘古大陆分裂"(now) {
        this._subImpact(now, 95, 25, 1.4, 0.5);
        this._noise({ color: "brown", start: now, dur: 1.75, gain: 0.42, attack: 0.05, filterType: "lowpass", filterFreq: 480, filterFreqEnd: 140, distort: "brutal" });
        [0.18, 0.36, 0.56].forEach((dt, i) => {
          this._fmBell({ freq: 310 + i * 140, modRatio: 2.8, modIndex: 260, start: now + dt, dur: 0.42, gain: 0.16, attack: 0.002, pan: i % 2 === 0 ? -0.75 : 0.75 });
          this._noise({ color: "white", start: now + dt, dur: 0.11, gain: 0.25, attack: 0.002, filterType: "bandpass", filterFreq: 1800, filterQ: 2.2, pan: i % 2 === 0 ? -0.75 : 0.75 });
        });
        this._noise({ color: "pink", start: now + 0.65, dur: 1.25, gain: 0.26, attack: 0.15, filterType: "bandpass", filterFreq: 850, filterFreqEnd: 1850, filterQ: 1.2 });
      },

      "二叠纪末大灭绝"(now) {
        this._subImpact(now, 140, 22, 1.4, 0.58);
        this._subImpact(now + 0.45, 115, 22, 1.3, 0.5);
        this._fmBell({ freq: hz("C2"), modRatio: 1.414, modIndex: 220, start: now, dur: 2.1, gain: 0.24, attack: 0.008 });
        this._fmBell({ freq: hz("F#2"), modRatio: 1.618, modIndex: 180, start: now + 0.45, dur: 1.8, gain: 0.2, attack: 0.01 });
        ["C2", "Db2", "G2", "C3"].forEach((n, i) => {
          this._tone({
            type: "sawtooth", freq: hz(n), start: now + 0.1, dur: 1.9, gain: 0.13,
            attack: 0.12, distort: "soft", filterType: "lowpass", filterFreq: 980, filterFreqEnd: 180,
            pan: -0.45 + i * 0.3
          });
        });
        this._noise({ color: "pink", start: now + 0.2, dur: 1.9, gain: 0.24, attack: 0.2, filterType: "bandpass", filterFreq: 640, filterFreqEnd: 220, filterQ: 2.4 });
      },

      "埃迪卡拉纪"(now) {
        this._noise({ color: "pink", start: now, dur: 1.6, gain: 0.15, attack: 0.25, filterType: "lowpass", filterFreq: 720, filterFreqEnd: 320 });
        ["F3", "C4", "G4", "A4"].forEach((n, i) => {
          this._tone({ type: "sine", freq: hz(n), start: now + 0.05, dur: 1.65, gain: 0.09, attack: 0.2, pan: -0.35 + i * 0.23 });
        });
        ["C5", "E5", "G5", "A5", "C6", "E6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 32, start: now + 0.15 + i * 0.1, dur: 1.1, gain: 0.085, pan: -0.5 + i * 0.2 });
        });
      },

      "石炭纪雨林崩溃事件"(now) {
        this._subImpact(now, 92, 26, 0.95, 0.42);
        this._noise({ color: "brown", start: now + 0.04, dur: 1.5, gain: 0.32, attack: 0.08, filterType: "bandpass", filterFreq: 520, filterFreqEnd: 220, filterQ: 1.4 });
        this._noise({ color: "pink", start: now + 0.14, dur: 1.2, gain: 0.2, attack: 0.1, filterType: "highpass", filterFreq: 1400 });
      },

      "早三叠世生物复苏事件"(now) {
        ["C4", "G4", "D5", "E5", "G5", "C6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 2, modIndex: 28, start: now + i * 0.09, dur: 0.85, gain: 0.09, pan: -0.4 + i * 0.16 });
        });
      },

      "大奥陶纪生物辐射事件"(now) {
        ["D4", "A4", "F#5", "A5", "D6"].forEach((n, i) => {
          this._fmBell({ freq: hz(n), modRatio: 1.5, modIndex: 32, start: now + 0.06 + i * 0.13, dur: 1.25, gain: 0.095, pan: -0.45 + i * 0.22 });
        });
      },

      "志留纪生物多样性事件"(now) {
        this._noise({ color: "pink", start: now, dur: 1.5, gain: 0.16, attack: 0.2, filterType: "bandpass", filterFreq: 1250, filterFreqEnd: 2400, filterQ: 1.4 });
        ["G3", "D4", "B4", "F#5"].forEach((n, i) => {
          this._tone({ type: "triangle", freq: hz(n), start: now, dur: 1.75, gain: 0.085, attack: 0.18, pan: -0.4 + i * 0.26 });
        });
        ["G4", "B4", "D5", "F#5", "A5", "B5", "D6"].forEach((n, i) => {
          const t = now + 0.12 + i * 0.085;
          this._tone({ type: "triangle", freq: hz(n), start: t, dur: 0.42, gain: 0.11, attack: 0.005, pan: -0.45 + i * 0.15 });
          this._fmBell({ freq: hz(n), modRatio: 3, modIndex: 24, start: t, dur: 0.48, gain: 0.055 });
        });
      }
    }
  };

  global.Sound = SoundEngine;
})(window);
