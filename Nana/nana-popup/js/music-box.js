// nana-popup / js / music-box.js
// 纯木质八音盒（零纸张拟音）：清脆柔和钢齿拨片 + 木质共鸣腔体 + 温暖木盒短混响 + 温和柔限幅
// 精确适配 51.0s 九宫格定稿剧情与全部戏剧卡点 (离线渲染 + 浏览器实时拖动精准同步)
(() => {
const { midiToHz, makeHallIR } = window.Papercraft.Music;
const MUSIC_DURATION = window.NanaApp?.SCENE_DURATION || 51.0;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 合成单枚木质八音盒音齿拨音 (钢齿基频 + 真实音梳非谐波泛音 + 极轻木腔拨针起音)
 */
function scheduleMusicBoxTine(ctx, dest, clickBuf, midi, when, { vel = 0.24, pan = 0, dur = 2.1 } = {}) {
  const f0 = midiToHz(midi);
  const t0 = Math.max(0, when);
  const v0 = Math.max(0.0004, vel);
  const d0 = Math.max(0.22, dur);

  const voice = ctx.createGain();
  voice.gain.value = 1;
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    voice.connect(p);
    p.connect(dest);
  } else {
    voice.connect(dest);
  }

  const partials = [
    [1.0, 1.0, 1.0],
    [2.0, 0.22, 0.48],
    [2.756, 0.135, 0.23],
    [5.404, 0.032, 0.08],
  ];
  for (const [mult, amp, decayFrac] of partials) {
    if (f0 * mult > 11500) continue;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0 * mult, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v0 * amp, t0 + 0.0045);
    g.gain.exponentialRampToValueAtTime(0.00025, t0 + d0 * decayFrac);
    osc.connect(g);
    g.connect(voice);
    osc.start(t0);
    osc.stop(t0 + d0 * decayFrac + 0.04);
  }

  if (clickBuf) {
    const src = ctx.createBufferSource();
    src.buffer = clickBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(2800, 680 + f0 * 0.65), t0);
    bp.Q.value = 1.8;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(v0 * 0.15, t0);
    cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.014);
    src.connect(bp);
    bp.connect(cg);
    cg.connect(voice);
    src.start(t0);
    src.stop(t0 + 0.02);
  }
}

function makePluckNoiseBuffer(ctx, seed = 42) {
  const n = Math.ceil(ctx.sampleRate * 0.02);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const env = Math.exp(-i / (ctx.sampleRate * 0.003));
    d[i] = (r() * 2 - 1) * env;
  }
  return buf;
}

/**
 * 编排 51.0s 剧情化纯木质八音盒华尔兹乐谱 (3/4 拍, BPM 100 -> 1 拍 0.60s, 1 小节 1.80s, 27 小节 + 渐慢尾声)
 * 严格卡点全部 9 个定稿场景:
 *   0.0–4.5s   格 ① 萝娜火辣辣·蜀韵初登场 (国风五声 F 宫迎宾圆舞曲 + 0.42s 弹立琶音)
 *   4.5–10.0s  格 ② 运营 KPI (D 小调俏皮忙乱 + 5.80–7.60s 1.80s 无影手急板高音飞指音串!)
 *   10.0–14.5s 格 ③ 难缠同事正面争吵 (10.88–12.90s 左右声道你来我往互怼对答!)
 *   14.5–19.0s 格 ④ 加班 21:00 头顶黑线 (稀疏深沉叹息下行 + 16.95s 21:00 整点三声木钟鸣!)
 *   19.0–23.5s 格 ⑤ 感冒 39°C 流鼻涕 (温柔摇篮安抚 + 20.65s 蓄力吸气 + 21.10s 喷嚏爆裂下行滑音!)
 *   23.5–28.0s 格 ⑥ 沸腾鸳鸯火锅 (重燃阳光 F 大调满血复活!)
 *   28.0–33.8s 格 ⑦ 女仆店打卡+光速倒闭 (甜美华尔兹 -> 31.05s 日月旋转 -> 32.0s 滑稽反转下坠与封条轻敲!)
 *   33.8–39.8s 格 ⑧ 开门自驾海滨兜风 (开阔舒展海风分解和弦!)
 *   39.8–51.0s 格 ⑨ 坐姿暖光直播间+全景定格 (40.70s 换装星光琶音 -> 璀璨五声主题回归大合唱 -> 48.85s 渐慢余韵至 51.0s!)
 */
function buildNanaScoreEvents() {
  const events = []; // { t, midi, vel, pan, dur }
  const beat = 0.60; // BPM 100
  const barSec = beat * 3; // 1.80s per bar
  const r = mulberry32(20261206);
  const j = () => (r() - 0.5) * 0.011;

  // 27 个 3/4 拍主干小节 (tStart = 0.15s -> 48.75s)
  const bars = [
    // --- 格 ① 萝娜火辣辣 · 蜀韵竹林初登场 (Bars 0–2: 0.15 - 5.55s, 国风五声 F 大调) ---
    { bass: 65, chord: [69, 72], mel: [[0, 77, 0.25], [1, 79, 0.21], [1.5, 81, 0.22], [2, 84, 0.25]] }, // 0: F (五声上扬)
    { bass: 60, chord: [67, 72], mel: [[0, 86, 0.26], [1, 84, 0.22], [2, 81, 0.23]] },                   // 1: C6
    { bass: 70, chord: [74, 77], mel: [[0, 81, 0.24], [1, 79, 0.22], [2, 77, 0.22]] },                   // 2: Bb -> 转入职场

    // --- 格 ② 运营 KPI & 1.80s 无影手 (Bars 3–5: 5.55 - 10.95s, D 小调俏皮快节奏) ---
    { bass: 62, chord: [69, 74], mel: [[0, 77, 0.23], [1, 81, 0.24], [2, 82, 0.24]], bVel: 0.17 },       // 3: Dm (5.55-7.35 覆盖无影手!)
    { bass: 67, chord: [70, 74], mel: [[0, 79, 0.23], [1, 82, 0.24], [1.5, 81, 0.19], [2, 79, 0.21]] },  // 4: Gm (起身离座!)
    { bass: 64, chord: [69, 73], mel: [[0, 81, 0.23], [1, 79, 0.20], [2, 76, 0.21]] },                   // 5: A7 (奔赴格 3!)

    // --- 格 ③ 难缠同事正面争吵 (Bars 6–7: 10.95 - 14.55s, 紧张俏皮对峙) ---
    { bass: 62, chord: [69, 74], mel: [[0, 77, 0.21], [1.5, 76, 0.19]], bVel: 0.15, cVel: 0.085 },       // 6: Dm (10.95-12.75 留出声场给左右对骂声部!)
    { bass: 67, chord: [70, 73], mel: [[0, 79, 0.22], [1, 77, 0.20], [2, 74, 0.21]] },                   // 7: Gm/A7 (吵完气鼓鼓扶额离场)

    // --- 格 ④ 加班 21:00 头顶黑线失落 (Bars 8–10: 14.55 - 19.95s, 稀疏深沉微忧下行) ---
    { bass: 62, chord: [69, 74], mel: [[0, 77, 0.19], [1.5, 74, 0.17]], bVel: 0.13, cVel: 0.075 },       // 8: Dm (疲惫叹息)
    { bass: 70, chord: [74, 77], mel: [[0, 76, 0.18], [1.5, 74, 0.16], [2.5, 72, 0.15]], bVel: 0.12, cVel: 0.07 }, // 9: Bbmaj7 (16.35-18.15 21:00 失落无语!)
    { bass: 60, chord: [67, 70], mel: [[0, 74, 0.18], [1.5, 72, 0.16]], bVel: 0.12, cVel: 0.07 },        // 10: Csus/C7 (步入格 5 感冒)

    // --- 格 ⑤ 感冒 39°C 流鼻涕大喷嚏 (Bars 11–12: 19.95 - 23.55s, 温柔摇篮曲安抚) ---
    { bass: 67, chord: [70, 74], mel: [[0, 74, 0.19], [1, 77, 0.19]], bVel: 0.12, cVel: 0.075 },         // 11: Gm7 (19.95-21.75 蓄力+21.10大喷嚏!)
    { bass: 60, chord: [67, 70], mel: [[0, 76, 0.20], [1, 79, 0.21], [2, 81, 0.23]], bVel: 0.13 },       // 12: C7 (揉鼻子走向火锅回暖!)

    // --- 格 ⑥ 沸腾鸳鸯火锅满血复活 (Bars 13–15: 23.55 - 28.95s, 明亮暖意 F 大调重燃!) ---
    { bass: 65, chord: [69, 72], mel: [[0, 81, 0.26], [1, 84, 0.24], [2, 86, 0.26]] },                   // 13: F
    { bass: 70, chord: [74, 77], mel: [[0, 89, 0.27], [0.5, 86, 0.21], [1, 84, 0.24], [2, 86, 0.25]] },  // 14: Bb
    { bass: 60, chord: [67, 72], mel: [[0, 84, 0.25], [1, 81, 0.23], [2, 79, 0.22]] },                   // 15: C

    // --- 格 ⑦ 女仆店正门打卡 + 次日光速倒闭 (Bars 16–18: 28.95 - 34.35s, 甜美粉红 -> 滑稽反转!) ---
    { bass: 65, chord: [69, 72], mel: [[0, 81, 0.25], [0.5, 84, 0.22], [1, 86, 0.25], [2, 89, 0.26]] },  // 16: F (28.95-30.75 开门开心打卡!)
    { bass: 69, chord: [72, 76], mel: [[0, 88, 0.24], [1, 84, 0.22], [2, 81, 0.21]] },                   // 17: Am (30.75-32.55 日月旋转->翻牌倒闭!)
    { bass: 67, chord: [70, 74], mel: [[0, 79, 0.22], [1, 82, 0.23], [2, 81, 0.21]] },                   // 18: Gm7 (32.55-34.35 回头望一眼->走向小轿车)

    // --- 格 ⑧ 开门自驾海滨兜风 (Bars 19–21: 34.35 - 39.75s, 舒展自由海风圆舞曲) ---
    { bass: 60, chord: [67, 72], mel: [[0, 79, 0.24], [1, 84, 0.25], [2, 88, 0.26]] },                   // 19: C (上车出发!)
    { bass: 65, chord: [69, 72], mel: [[0, 86, 0.26], [0.5, 88, 0.21], [1, 86, 0.24], [2, 84, 0.24]] },  // 20: F (沿海盘山兜风)
    { bass: 70, chord: [74, 77], mel: [[0, 82, 0.25], [1, 86, 0.26], [2, 89, 0.27]] },                   // 21: Bb (停车开门下车走向直播间)

    // --- 格 ⑨ 压轴坐姿暖光直播间 (Bars 22–24: 39.75 - 45.15s, 璀璨华美五声大合唱回归!) ---
    { bass: 65, chord: [69, 72], mel: [[0, 89, 0.28], [0.5, 86, 0.22], [1, 84, 0.25], [2, 86, 0.26]] },  // 22: F (39.75-41.55 换装+入座开唱!)
    { bass: 69, chord: [72, 76], mel: [[0, 88, 0.27], [1, 84, 0.25], [2, 81, 0.25]], sparkle: true },    // 23: Am (坐姿直播暖光互动!)
    { bass: 70, chord: [74, 77], mel: [[0, 86, 0.27], [1, 89, 0.28], [2, 91, 0.28]], sparkle: true },    // 24: Bb (情感最高潮!)

    // --- 结尾升空拉远定格 3×3 九宫格全景 (Bars 25–26: 45.15 - 48.75s, 温柔渐缓收束) ---
    { bass: 60, chord: [67, 72], mel: [[0, 88, 0.25], [1, 86, 0.23], [2, 84, 0.22]], bVel: 0.14, cVel: 0.09 }, // 25: C (升空拉远)
    { bass: 65, chord: [69, 72], mel: [[0, 81, 0.23], [1.25, 84, 0.21]], bVel: 0.13, cVel: 0.08 },             // 26: F (温柔渐慢)
  ];

  const tStart = 0.15;
  bars.forEach((b, idx) => {
    const bt = tStart + idx * barSec;
    const bv = b.bVel ?? 0.16;
    const cv = b.cVel ?? 0.105;
    events.push({ t: bt + j(), midi: b.bass, vel: bv, pan: -0.22, dur: 2.35 });
    b.chord.forEach((cm, ci) => {
      events.push({ t: bt + beat + ci * 0.025 + j(), midi: cm, vel: cv, pan: -0.08 + ci * 0.18, dur: 1.75 });
      events.push({ t: bt + beat * 2 + ci * 0.025 + j(), midi: cm, vel: cv * 0.88, pan: -0.05 + ci * 0.18, dur: 1.65 });
    });
    for (const [bo, midi, vel] of b.mel) {
      events.push({
        t: bt + bo * beat + j(),
        midi,
        vel,
        pan: 0.14 + ((midi - 78) / 24) * 0.34,
        dur: 2.45,
      });
      if (b.sparkle && bo === 0) {
        // 格 ⑨ 直播高潮高八度微光和声
        events.push({ t: bt + 0.04 + j(), midi: midi + 12 <= 101 ? midi + 12 : midi, vel: vel * 0.42, pan: -0.26, dur: 2.2 });
      }
    }
  });

  // =========================================================================
  // 剧情精准卡点华彩与戏剧小音型 (100% 纯木质八音盒音齿实现, 零电子/纸张拟音!)
  // =========================================================================

  // 1) 格 ① 弹立亮相: 巴蜀国风五声迎宾琶音 (t = 0.42s)
  [77, 79, 81, 84, 89].forEach((m, i) => {
    events.push({ t: 0.42 + i * 0.075, midi: m, vel: 0.155, pan: -0.22 + i * 0.12, dur: 2.1 });
  });

  // 2) 格 ② 1.80s 无影手敲键盘 (5.80s - 7.60s): 轻巧高速飞指十六分音符音串!
  const typeScale = [81, 82, 84, 86, 88, 89, 86, 84, 82, 81, 84, 86, 89, 91, 89, 86, 84, 81];
  for (let i = 0; i < 18; i++) {
    const t = 5.80 + i * 0.098; // 5.80 -> 7.47s 精准贴合 1.80s 无影手!
    const m = typeScale[i % typeScale.length];
    events.push({
      t: t + j() * 0.4,
      midi: m,
      vel: 0.13 + (i % 3 === 0 ? 0.035 : 0),
      pan: (i % 2 === 0 ? -0.28 : 0.32),
      dur: 0.55,
    });
  }
  // 7.56s 无影手敲完干脆回车定音
  events.push({ t: 7.56, midi: 89, vel: 0.21, pan: 0.15, dur: 1.4 });

  // 3) 格 ③ 同事正面争吵 (10.95s - 12.80s): 左右声道交替对骂乐句 (左萝娜反驳 vs 右同事甩锅!)
  const arguePairs = [
    { t: 10.98, side: 1,  notes: [74, 77, 76] }, // 右: 同事甩锅
    { t: 11.42, side: -1, notes: [84, 86, 88] }, // 左: 萝娜「凭什么?!」高音反驳
    { t: 11.88, side: 1,  notes: [75, 78, 77] }, // 右: 同事不依不饶半音逼近
    { t: 12.32, side: -1, notes: [86, 89, 88] }, // 左: 萝娜强硬顶回!
  ];
  for (const ap of arguePairs) {
    ap.notes.forEach((m, k) => {
      events.push({
        t: ap.t + k * 0.105,
        midi: m,
        vel: 0.175 + k * 0.015,
        pan: ap.side * 0.52,
        dur: 0.72,
      });
    });
  }

  // 4) 格 ④ 加班 21:00 整点 (t = 16.90s): 3 声深夜温润八音盒钟鸣泛音
  [69, 69, 65].forEach((m, i) => {
    events.push({ t: 16.90 + i * 0.44, midi: m, vel: 0.145, pan: -0.35, dur: 2.6 });
  });

  // 5) 格 ⑤ 感冒 39°C 打喷嚏 (20.65s 蓄力上行 -> 21.10s「阿嚏!」爆裂下行滑音!)
  [79, 81, 83].forEach((m, i) => {
    events.push({ t: 20.65 + i * 0.13, midi: m, vel: 0.135 + i * 0.02, pan: 0.0, dur: 0.42 });
  });
  [93, 91, 88, 84, 79].forEach((m, i) => {
    events.push({ t: 21.10 + i * 0.055, midi: m, vel: 0.21 - i * 0.018, pan: -0.15 + i * 0.12, dur: 0.95 });
  });

  // 6) 格 ⑦ 女仆店日月快转 (31.05s) + 翻牌「已倒闭」滑稽反转下坠 (32.00s)
  [81, 84, 88, 91, 88, 84].forEach((m, i) => {
    events.push({ t: 31.05 + i * 0.12, midi: m, vel: 0.14, pan: -0.25 + i * 0.10, dur: 0.75 });
  });
  // 翻牌倒闭滑稽半音下坠 (哇-哇-哇-哇!) + 封条双敲
  [86, 85, 84, 80].forEach((m, i) => {
    events.push({ t: 31.95 + i * 0.145, midi: m, vel: 0.22 - i * 0.01, pan: 0.12, dur: i === 3 ? 1.5 : 0.45 });
  });
  events.push({ t: 32.04, midi: 62, vel: 0.16, pan: -0.20, dur: 0.65 });
  events.push({ t: 32.20, midi: 60, vel: 0.16, pan: 0.20, dur: 0.75 });

  // 7) 格 ⑧ 关门启程沿海自驾清风琶音 (t = 34.92s)
  [72, 76, 79, 84, 88].forEach((m, i) => {
    events.push({ t: 34.92 + i * 0.075, midi: m, vel: 0.155, pan: -0.24 + i * 0.12, dur: 1.9 });
  });

  // 8) 格 ⑨ 换回立绘中华洛丽塔星光璀璨大琶音 (t = 40.70s)
  [72, 77, 81, 84, 89, 93].forEach((m, i) => {
    events.push({ t: 40.70 + i * 0.07, midi: m, vel: 0.19, pan: -0.30 + i * 0.12, dur: 2.8 });
  });

  // 9) 48.75s 温暖渐慢 Fmaj9 终结大琶音 (温柔余韵自然回荡至 51.0s!)
  [65, 72, 77, 81, 84, 88, 89].forEach((m, i) => {
    events.push({ t: 48.75 + i * 0.135, midi: m, vel: 0.175 + i * 0.008, pan: -0.28 + i * 0.095, dur: 3.4 });
  });

  return events;
}

/**
 * 离线渲染 51.0s 纯木质八音盒立体声 AudioBuffer
 */
async function renderMusicBoxOffline(durationSec = MUSIC_DURATION, { sampleRate = 48000, from = 0 } = {}) {
  const start = Math.max(0, Number(from) || 0);
  const fullDur = Math.max(start + durationSec + 0.2, MUSIC_DURATION);
  const ctx = new OfflineAudioContext(2, Math.ceil(fullDur * sampleRate), sampleRate);

  const bus = ctx.createGain();
  bus.gain.value = 0.84;

  const woodWarm = ctx.createBiquadFilter();
  woodWarm.type = 'peaking';
  woodWarm.frequency.value = 460;
  woodWarm.Q.value = 0.9;
  woodWarm.gain.value = 3.2;

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 5400;
  lp.Q.value = 0.65;

  const dry = ctx.createGain();
  dry.gain.value = 0.82;
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  const conv = ctx.createConvolver();
  conv.normalize = false;
  conv.buffer = makeHallIR(ctx, { duration: 1.4, seed: 77, preDelay: 0.012, lpHz: 2400 });

  // 温和柔限幅器: 保护无影手密音串与大合唱高潮零削波失真
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.knee.value = 14;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.005;
  comp.release.value = 0.16;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, 0);
  master.gain.linearRampToValueAtTime(0.78, 0.20);
  master.gain.setValueAtTime(0.78, Math.max(0.5, fullDur - 1.25));
  master.gain.linearRampToValueAtTime(0.0001, fullDur);

  bus.connect(woodWarm);
  woodWarm.connect(lp);
  lp.connect(dry);
  lp.connect(conv);
  conv.connect(wet);
  dry.connect(comp);
  wet.connect(comp);
  comp.connect(master);
  master.connect(ctx.destination);

  const clickBuf = makePluckNoiseBuffer(ctx, 99);
  const events = buildNanaScoreEvents();
  for (const ev of events) {
    if (ev.t >= fullDur - 0.15) continue;
    scheduleMusicBoxTine(ctx, bus, clickBuf, ev.midi, ev.t, ev);
  }

  const rendered = await ctx.startRendering();
  if (start <= 1e-4 && Math.abs(durationSec - fullDur) < 0.05) return rendered;

  const s0 = Math.min(rendered.length, Math.floor(start * sampleRate));
  const len = Math.max(1, Math.ceil(durationSec * sampleRate));
  const out = new OfflineAudioContext(2, len, sampleRate).createBuffer(2, len, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const src = rendered.getChannelData(ch);
    const dst = out.getChannelData(ch);
    const avail = Math.min(len, Math.max(0, src.length - s0));
    if (avail > 0) dst.set(src.subarray(s0, s0 + avail), 0);
  }
  return out;
}

/**
 * 浏览器实时同步八音盒播放器 (预渲染 51.0s 完整立体声 AudioBuffer, 随时播放/暂停/拖动进度条精准同步!)
 */
function createLiveMusicBox() {
  let audioCtx = null;
  let buffer = null;
  let rendering = null;
  let source = null;
  let enabled = false;

  async function ensureReady() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    if (!buffer) {
      if (!rendering) rendering = renderMusicBoxOffline(MUSIC_DURATION, { sampleRate: audioCtx.sampleRate, from: 0 });
      buffer = await rendering;
    }
  }

  function stopSource() {
    if (source) {
      try { source.stop(); } catch {}
      try { source.disconnect(); } catch {}
      source = null;
    }
  }

  async function syncPlay(timeSec, isPlaying) {
    if (!enabled || !isPlaying || timeSec >= MUSIC_DURATION - 0.05) {
      stopSource();
      return;
    }
    await ensureReady();
    if (!enabled) return;
    stopSource();
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(audioCtx.destination);
    const offset = Math.max(0, Math.min(buffer.duration - 0.05, timeSec));
    src.start(0, offset);
    source = src;
  }

  return {
    get enabled() { return enabled; },
    async toggle(timeSec, isPlaying) {
      enabled = !enabled;
      if (enabled) await syncPlay(timeSec, isPlaying);
      else stopSource();
      return enabled;
    },
    sync(timeSec, isPlaying) {
      if (!enabled) { stopSource(); return; }
      syncPlay(timeSec, isPlaying);
    },
    stop: stopSource,
  };
}

window.NanaApp = Object.assign(window.NanaApp || {}, {
  renderMusicBoxOffline,
  createLiveMusicBox,
});
})();
