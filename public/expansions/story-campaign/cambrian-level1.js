// ============================================================================
// 《竞生岛》单机剧情扩展包 · 第一关：寒武纪（澄江浅海）剧本与美术数据
// 路径：public/expansions/story-campaign/cambrian-level1.js
// ============================================================================

(function (global) {
  "use strict";

  function svgToDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  }

  // 寒武纪 9 物种博物学风格内联矢量立绘（零网络请求、移动端秒开）
  const CAMBRIAN_PORTRAITS = {
    "昆明鱼": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="#0f5c78"/><stop offset="100%" stop-color="#041926"/></radialGradient>
          <linearGradient id="body" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#bae6fd"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <circle cx="38" cy="40" r="3" fill="#7dd3fc" opacity="0.5"/><circle cx="145" cy="34" r="2.5" fill="#bae6fd" opacity="0.45"/><circle cx="132" cy="142" r="4" fill="#38bdf8" opacity="0.25"/>
        <path d="M26 95 C46 66, 98 64, 134 86 C144 92, 152 94, 162 84 C157 95, 157 101, 164 111 C151 102, 143 102, 132 108 C96 125, 48 122, 26 95 Z" fill="url(#body)" stroke="#e0f2fe" stroke-width="2"/>
        <path d="M44 92 Q90 86 144 96" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round" opacity="0.92"/>
        <path d="M58 84 L64 96 L58 106 M74 82 L80 95 L74 106 M90 82 L96 95 L90 105 M106 84 L112 95 L106 103 M122 87 L127 95 L122 101" fill="none" stroke="#e0f2fe" stroke-width="1.6" opacity="0.65"/>
        <circle cx="44" cy="88" r="4.5" fill="#082f49" stroke="#fef08a" stroke-width="1.5"/><circle cx="43" cy="87" r="1.5" fill="#ffffff"/>
        <path d="M52 97 Q56 101 52 104 M57 96 Q61 100 57 104 M62 96 Q66 100 62 103" fill="none" stroke="#0c4a6e" stroke-width="1.6"/>
      </svg>
    `),
    "奇虾": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="#5c1d24"/><stop offset="100%" stop-color="#17080a"/></radialGradient>
          <linearGradient id="carapace" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f97316"/><stop offset="55%" stop-color="#b91c1c"/><stop offset="100%" stop-color="#450a0a"/></linearGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M36 96 C22 110, 18 126, 30 132 C38 124, 44 114, 52 104" fill="none" stroke="#fb923c" stroke-width="6" stroke-linecap="round"/>
        <path d="M46 104 C36 118, 36 134, 48 136 C54 126, 58 116, 62 108" fill="none" stroke="#ea580c" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M44 86 C68 62, 118 62, 148 86 L166 74 L156 92 L168 108 L146 98 C118 118, 68 116, 44 96 Z" fill="url(#carapace)" stroke="#fed7aa" stroke-width="2"/>
        <path d="M72 72 Q96 54 122 72 M78 108 Q102 124 126 104" fill="none" stroke="#fdba74" stroke-width="3" opacity="0.8"/>
        <circle cx="52" cy="74" r="7" fill="#fef08a" stroke="#7c2d12" stroke-width="2.2"/><circle cx="52" cy="74" r="3" fill="#450a0a"/>
        <circle cx="64" cy="71" r="6" fill="#fef08a" stroke="#7c2d12" stroke-width="2"/><circle cx="64" cy="71" r="2.5" fill="#450a0a"/>
      </svg>
    `),
    "全齿虫": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#4c1d3d"/><stop offset="100%" stop-color="#140712"/></radialGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M36 96 C58 66, 122 66, 152 94 C124 122, 60 124, 36 96 Z" fill="#881337" stroke="#fda4af" stroke-width="2"/>
        <circle cx="48" cy="95" r="20" fill="#4c0519" stroke="#fb7185" stroke-width="2.5"/>
        <circle cx="48" cy="95" r="11" fill="#1f030b" stroke="#fecdd3" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="M74 75 L78 115 M92 72 L96 118 M110 73 L114 116 M128 79 L131 110" stroke="#fda4af" stroke-width="2" opacity="0.6"/>
        <path d="M76 116 L70 132 M94 118 L90 134 M112 116 L110 131 M128 110 L128 124" stroke="#fb7185" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `),
    "太阳女神螺": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#3b3622"/><stop offset="100%" stop-color="#14120b"/></radialGradient>
          <linearGradient id="shell" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fde68a"/><stop offset="60%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M34 124 Q90 134 146 122 Q132 138 90 140 Q48 140 34 124 Z" fill="#a8a29e" opacity="0.8"/>
        <path d="M40 120 C42 74, 86 44, 122 58 C134 62, 134 80, 120 82 C136 90, 142 106, 138 120 Z" fill="url(#shell)" stroke="#fef3c7" stroke-width="2.4"/>
        <path d="M58 118 C64 88, 92 70, 118 74 M76 118 C82 96, 102 84, 124 90 M96 118 C102 104, 114 98, 132 104" fill="none" stroke="#fef3c7" stroke-width="2" opacity="0.7"/>
      </svg>
    `),
    "三叶虫": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#3f3424"/><stop offset="100%" stop-color="#15110a"/></radialGradient>
          <linearGradient id="exo" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d6b47e"/><stop offset="100%" stop-color="#6b4b24"/></linearGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M90 34 C56 34, 42 62, 46 96 C50 128, 68 146, 90 148 C112 146, 130 128, 134 96 C138 62, 124 34, 90 34 Z" fill="url(#exo)" stroke="#f5deb3" stroke-width="2.2"/>
        <path d="M74 44 L74 142 M106 44 L106 142" stroke="#422c14" stroke-width="2.5"/>
        <path d="M48 72 L132 72 M47 88 L133 88 M49 104 L131 104 M55 120 L125 120 M66 134 L114 134" stroke="#422c14" stroke-width="2.2"/>
        <ellipse cx="64" cy="56" rx="6" ry="9" fill="#291a0b" stroke="#fde68a" stroke-width="1.4"/>
        <ellipse cx="116" cy="56" rx="6" ry="9" fill="#291a0b" stroke="#fde68a" stroke-width="1.4"/>
      </svg>
    `),
    "原始寄生蠕虫": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#3b1d4a"/><stop offset="100%" stop-color="#110717"/></radialGradient>
        </defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M42 134 C38 96, 72 94, 84 74 C96 54, 128 50, 138 72 C146 92, 114 106, 112 128" fill="none" stroke="#c084fc" stroke-width="13" stroke-linecap="round"/>
        <path d="M42 134 C38 96, 72 94, 84 74 C96 54, 128 50, 138 72 C146 92, 114 106, 112 128" fill="none" stroke="#f3e8ff" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" opacity="0.8"/>
        <circle cx="138" cy="70" r="6" fill="#581c87" stroke="#f0abfc" stroke-width="2"/>
      </svg>
    `),
    "绿藻": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs><radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#022119"/></radialGradient></defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M56 154 C48 118, 66 86, 52 46 C72 68, 76 110, 68 154 Z" fill="#34d399" opacity="0.88"/>
        <path d="M88 156 C82 108, 108 78, 92 32 C116 62, 114 108, 102 156 Z" fill="#10b981"/>
        <path d="M118 154 C114 116, 134 92, 126 54 C144 82, 138 122, 128 154 Z" fill="#6ee7b7" opacity="0.82"/>
        <text x="148" y="36" text-anchor="middle" fill="#a7f3d0" font-size="22" font-weight="900">∞</text>
      </svg>
    `),
    "红藻": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs><radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#701a3c"/><stop offset="100%" stop-color="#1f0711"/></radialGradient></defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <path d="M90 156 C88 118, 70 96, 52 72 M90 156 C92 110, 94 76, 90 36 M90 156 C94 118, 114 96, 132 68 M74 102 L58 96 M108 100 L126 92 M88 74 L72 58 M92 70 L110 54" fill="none" stroke="#fb7185" stroke-width="6" stroke-linecap="round"/>
        <text x="148" y="36" text-anchor="middle" fill="#fecdd3" font-size="22" font-weight="900">∞</text>
      </svg>
    `),
    "蓝细菌": svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs><radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#115e59"/><stop offset="100%" stop-color="#041f1e"/></radialGradient></defs>
        <rect width="180" height="180" fill="url(#bg)"/>
        <g fill="#2dd4bf" stroke="#ccfbf1" stroke-width="1.6" opacity="0.92">
          <circle cx="52" cy="108" r="11"/><circle cx="70" cy="96" r="12"/><circle cx="88" cy="86" r="12"/><circle cx="107" cy="92" r="11"/><circle cx="126" cy="84" r="11"/>
          <circle cx="62" cy="126" r="9" opacity="0.72"/><circle cx="82" cy="120" r="10" opacity="0.78"/><circle cx="102" cy="124" r="9" opacity="0.72"/><circle cx="120" cy="116" r="10" opacity="0.76"/>
        </g>
        <text x="148" y="36" text-anchor="middle" fill="#99f6e4" font-size="22" font-weight="900">∞</text>
      </svg>
    `)
  };

  const CAMBRIAN_LEVEL_1 = {
    id: "cambrian_1",
    era: "寒武纪",
    eraEn: "CAMBRIAN · 518 Ma",
    title: "第一关 · 寒武纪浅海：脊索初生",
    maxRounds: 10,
    playerPid: 5,
    infinityHpValue: 999,

    // 9 角色初始配置（与本体固定行动顺位一致：寄生虫 → 食肉 → 食草 → 植物）
    roster: [
      {
        pid: 0, name: "原始寄生蠕虫", species: "原始寄生蠕虫", emoji: "🪱",
        role: "寄生虫", taxonomicGroup: "寄生虫", hp: 4,
        talent: "寒武纪早期寄生管虫；本关锁定寄生于非玩家宿主（三叶虫）",
        attributes: ["喜湿", "r策略"], finalHostId: 4
      },
      {
        pid: 1, name: "奇虾", species: "奇虾", emoji: "🦐",
        role: "食肉动物", taxonomicGroup: "无脊椎动物", hp: 4,
        talent: "寒武纪海洋霸主；擅长【潜行伏击】，对无硬壳目标具压倒性杀伤",
        attributes: ["耐热", "K策略"]
      },
      {
        pid: 2, name: "全齿虫", species: "全齿虫", emoji: "🐛",
        role: "食肉动物", taxonomicGroup: "无脊椎动物", hp: 4,
        talent: "巨型泛节肢掠食者；高频主动捕食浅海动物",
        attributes: ["喜湿", "K策略"]
      },
      {
        pid: 3, name: "太阳女神螺", species: "太阳女神螺", emoji: "🐚",
        role: "食草动物", taxonomicGroup: "无脊椎动物", hp: 4,
        talent: "早期软体动物；未受伤时造贝壳抵御一次伤害，硬壳免疫海底浊流",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 4, name: "三叶虫", species: "三叶虫", emoji: "🪲",
        role: "食草动物", taxonomicGroup: "无脊椎动物", hp: 4,
        talent: "寒武纪繁盛节肢动物；寒武纪每回合 +1，外骨骼免疫海底浊流",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 5, name: "你 · 昆明鱼", species: "昆明鱼", emoji: "🐟",
        role: "食草动物", taxonomicGroup: "脊椎动物", hp: 4, isSelf: true,
        talent: "早期脊索动物；体长不足 3cm，无硬壳防御，依靠进化特征【脊索】求生",
        attributes: ["适应高氧", "r策略"],
        traits: [
          {
            id: "notochord",
            name: "脊索",
            desc: "体内柔韧的弹性支撑轴。第 4 回合浊流危机中可点亮冲出泥流；此后作为常驻生理优势，略微降低潜行伏击冲击（-3 降至 -2），通关后将直接进化升级为【原始脊椎】。"
          }
        ]
      },
      {
        pid: 6, name: "绿藻", species: "绿藻", emoji: "🌿",
        role: "植物", taxonomicGroup: "植物", hp: 999, isInfiniteHp: true,
        talent: "永恒的海洋初级生产者；血量无穷大，永远无法被灭绝",
        attributes: ["喜湿", "r策略"]
      },
      {
        pid: 7, name: "红藻", species: "红藻", emoji: "🪸",
        role: "植物", taxonomicGroup: "植物", hp: 999, isInfiniteHp: true,
        talent: "深浅海广布藻类；血量无穷大，永远无法被灭绝",
        attributes: ["耐寒", "r策略"]
      },
      {
        pid: 8, name: "蓝细菌", species: "蓝细菌", emoji: "🦠",
        role: "植物", taxonomicGroup: "植物", hp: 999, isInfiniteHp: true,
        talent: "存在逾 30 亿年的地球生命基石；血量无穷大，永远无法被灭绝",
        attributes: ["适应高氧", "r策略"]
      }
    ],

    // 开场三屏故事动画台词
    introSlides: [
      {
        kicker: "寒武纪 · 5.18 亿年前 · 澄江浅海",
        title: "你在寒武纪生命大爆发中诞生",
        body: "你的身份是一条身长不足 3 厘米的【昆明鱼】。虽然你没有利爪、没有硬壳，甚至还没有真正的脊椎，但作为澄江生物群的代表生命之一，你却是现代所有脊椎动物的祖先之一。",
        scene: "birth",
        btnText: "继续"
      },
      {
        kicker: "弱肉强食的澄江海洋",
        title: "强敌环伺，亦步亦趋",
        body: "此时你还非常弱小，面对奇虾、全齿虫等寒武纪巨型掠食者时，你毫无反抗能力。\n\n不要以为其他食草动物是你的伙伴，它们会想尽各种办法与你争夺生存资源；幸运的是，你确实有办法在竞争中削弱甚至淘汰它们——这可能是机会，也可能是陷阱。",
        scene: "predators",
        btnText: "唤醒底牌"
      },
      {
        kicker: "进化特征觉醒",
        title: "然而，演化史最终选择了你",
        body: "你要利用好身上最重要的进化特征——【脊索】，在自然之力和凶猛捕食的连环冲击下，存活满 10 个回合。\n\n请记住：菌藻类植物是世界上最简单却最顽强的生命之一，你永远无法使它们真正灭绝，它们的血量是无穷大（∞）。此外，因实力弱小且生命原始，你无法发动防御、绝地反击与心理战，仅能使用捕食、繁殖、种间竞争、互利共生与似然竞争。",
        scene: "notochord_unlock",
        traitUnlock: { name: "脊索", subtitle: "已加入【进化特征】栏（与天赋、属性并列显示）" },
        btnText: "潜入寒武纪浅海"
      }
    ],

    // 关键剧情与提示文案
    copy: {
      infAlgaeTip: "菌藻类是地球上最简单、却最顽强的生命基石。你永远无法使它们真正灭绝，因此它们的生命值是无穷大（∞）。",
      earlySymbiosisRefuse: "寒武纪浅海的资源争夺极为残酷，其他食草动物绝不会与竞争对手结盟——对方警惕地游开了。",
      parasiteLockOn: "⚠ 【寄生锁定】你的种群持续繁盛（连续保持高血量），吸引了原始寄生蠕虫的注意！它执行宿主转换寄生到了你身上，此后每回合都将吸取你的生机（-0.5 血）！",
      r1Hint: "第 1 回合（自由选择）：点击「繁殖」或跳过进入主动操作（捕食菌藻 / 种间竞争 / 互利共生）。",
      r2AmbushHit: {
        kicker: "第 2 回合 · 奇虾潜行伏击命中！",
        title: "无甲之躯遭到降维打击（-4 血）",
        body: "暗处骤然扑出的奇虾以巨型前肢将你重创！你的身体剧烈震颤，本回合已无力繁殖——快趁机吞食菌藻稳住生机，或借「似然竞争」将压力引向邻居！",
        btnText: "强忍剧痛，继续求生"
      },
      r2ShellNote: "全齿虫扑向太阳女神螺，却被对方坚硬的碳酸钙贝壳硬生生弹回！没有硬壳的你显得格外脆弱。",
      r3CrisisWarning: {
        kicker: "第 3 回合末 · 演化危机警告",
        title: "你的种群已滑落至崩溃边缘！",
        body: "经过奇虾的重创与太阳女神螺的竞争挤压，你的血量已岌岌可危。请注意保持自己的血量——如果这支微小而珍贵的脊索血脉在此断绝，地球演化史将发生重大偏差，鱼类、两栖类、哺乳类乃至人类，或许都将永不会出现！",
        btnText: "进入第 4 回合"
      },
      r4TurbidityIntro: {
        kicker: "第 4 回合 · 突发自然灾变",
        title: "海底浊流倾泻而下！",
        body: "风暴掀起了遮天蔽日的海底浊流！太阳女神螺与三叶虫分别凭借硬壳与外骨骼硬扛冲击幸免于难；体型庞大、无硬壳保护的奇虾与全齿虫被泥流卷入重创（-2 血）。\n\n此刻，滚烫浑浊的高密度泥流正向你扑面而来——危急关头，你决定："
      },
      r4Choices: [
        {
          key: "A",
          label: "把自己埋在沙子里",
          sub: "躲进海底泥沙，等待浊流过去",
          outcome: "death",
          deathTitle: "你被沙子淹没在演化的长河中",
          deathBody: "你以为钻进沙子就能避开风浪，却只是提前为自己选好了墓碑。滚滚浊流瞬间将海底封死——5 亿年后，古生物学家在澄江页岩里发现了保存完好的你，但脊椎动物的故事也在此戛然而止。"
        },
        {
          key: "B",
          label: "为避免受伤而放松下来，顺着水流漂流",
          sub: "节省体力，随波逐流",
          outcome: "death",
          deathTitle: "你被狂暴的暗流彻底吞没",
          deathBody: "面对高密度海底浊流，放弃抵抗等于交出命运。你松弛的身体瞬间被混乱的暗流扯入深海泥潭，连一丝挣扎的波纹都没能留下。"
        },
        {
          key: "C",
          label: "奋力游泳，强硬对抗暗流",
          sub: "以不到 3 厘米的身躯正面迎击泥流",
          outcome: "awaken"
        },
        {
          key: "D",
          label: "浊流？听起来很有营养",
          sub: "张开嘴，准备大快朵颐",
          outcome: "death",
          deathTitle: "你自己变成了海里的营养",
          deathBody: "你的好奇心与好胃口令人敬佩，只可惜这次被『消化』的是你。滚滚泥沙裹挟着你沉入黑暗海底，经由分解者之手，你光荣地变成了寒武纪海洋的营养。"
        }
      ],
      r4AwakenPrompt: {
        kicker: "绝境逆转 · 脊索响应！",
        title: "区区 3 厘米，竟敢直面海底浊流？",
        body: "就在泥沙合拢的刹那，你体内那根独一无二的柔韧骨轴骤然亮起！\n请立刻点击下方（或顶部栏）发光的【脊索】图标，激发肌节高速摆尾！",
        btnLabel: "点亮【脊索】· 高速摆尾冲出浊流"
      },
      r4AfterDodge: {
        kicker: "脊索闪避成功！",
        title: "你在泥沙合拢前撕开了生路",
        body: "脊索像一张拉满的弹性长弓骤然回弹，带动全身肌节爆发出远超同代生物的冲刺推力，让你安然冲出浊流边缘！\n\n遭到重创的奇虾与全齿虫被迫停止追击，本回合双双选择了【繁殖】休整。趁现在喘一口气，准备迎接第 5–10 回合的自由生存博弈吧！",
        btnText: "开始第 4 回合行动"
      },
      r5FreePlayBanner: "第 5 回合 · 自由生存开启！捕食者休整完毕、邻居竞争加剧；若连续保持高血量还会招来寄生虫觊觎。依靠本体操作撑完第 10 回合即获胜！",
      deathReasons: {
        r2Trap: {
          kicker: "演化支系中断 · 第 2 回合",
          title: "开场就提醒过你——那可能是陷阱！",
          body: "你在第 1 回合没有先摄食菌藻或繁殖蓄血，反而过早消耗了自己。在寒武纪顶级掠食者的阴影下，哪怕一次轻率的出击都足以致命。自然选择从不同情毫无准备的弱者，回到第 1 回合重新抉择吧！"
        },
        r2Default: {
          kicker: "演化支系中断 · 第 2 回合",
          title: "顶级掠食者的突袭终结了这一支系",
          body: "没有硬壳保护的昆明鱼无法硬扛奇虾的潜行伏击。记住：菌藻是无穷尽的能量来源，开局先通过捕食菌藻或繁殖拉高种群韧性，才能熬过第一波致命冲击。"
        },
        r3Competition: {
          kicker: "演化支系中断 · 第 3 回合",
          title: "重创之后未及时止血，种群彻底溃散",
          body: "第 2 回合遭遇伏击重创后，如果你没有第一时间吞食菌藻稳住血线，就会在邻居的生态位挤压中黯然退场。活下来，才有资格谈竞争！"
        },
        freePlay: {
          kicker: "演化支系中断",
          title: "寒武纪的浪潮带走了这一支系",
          body: "寒武纪海洋里，绝大多数早期演化实验都悄无声息地落幕了。记住：你不是靠蛮力赢下这片海洋的——合理利用无穷尽的菌藻补给与繁殖节奏，并用似然竞争分担火力，再试一次！"
        }
      },
      victory: {
        kicker: "寒武纪通关 · 浅海存续",
        title: "祝贺！你挺过了自然灾变与超级捕食者的联合冲击",
        body: "在奇虾、全齿虫的围猎与海底浊流的双重考验下，你以不到 3 厘米的身躯守住了生命的火种，让脊椎动物的血脉成功延续。",
        upgradeFrom: "脊索",
        upgradeTo: "原始脊椎",
        upgradeNote: "历经数百万年的自然选择，你背部的软骨结构开始逐步包裹脊索与脆弱的神经索，【脊索】正式进化升级为【原始脊椎】！从此，你成为了真正的早期脊椎动物。",
        scienceTitle: "古生物科普 · 为什么「脊椎」改变了地球的命运？",
        scienceBody: "相比节肢动物受限于蜕壳与重量的外骨骼，内生骨骼（从柔韧的脊索演化为分节的脊椎）既严密保护了中枢神经系统，又为强健的肌肉提供了更高效的杠杆支点，使动物能够突破体型天花板、实现高速游动与敏捷转向。正是这根小小的骨轴，在未来五亿年里撑起了鱼类冲出海洋、爬行动物征服大陆、鸟类飞向蓝天，以及人类直立行走的壮阔史诗。"
      }
    }
  };

  global.CAMBRIAN_PORTRAITS = CAMBRIAN_PORTRAITS;
  global.CAMBRIAN_LEVEL_1 = CAMBRIAN_LEVEL_1;
})(window);
