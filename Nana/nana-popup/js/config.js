// nana-popup / js / config.js
// 全片共享调色板、3×3 地砖几何常量与统一时间轴配置 (总时长 51.0s, 格 ② 无影手精确 1.80s)
(() => {
const SCENE_DURATION = 51.0; // 当前动画总时长 51.0s (格 ② 无影手 1.80s; 与 music-box.js 内部 FILM_DURATION 解耦)
const FILM_DURATION = SCENE_DURATION;

const TILE_SIZE = 18.0;
const TILE_BOARD = 17.86;
const TILE_THICK = 0.16;
const TILE_TOP_Y = 0.50;       // 落位后方纸顶面高度 (底面 0.34 悬于暖米白纸桌 0.00 上方, 给滑出格留足净空!)
const TILE_SLIDE_TOP_Y = 0.14; // 滑出阶段顶面 0.14 (平贴折盒卡片最高 <= 0.31 < 0.34, 零穿模!)

// 3×3 螺旋顺序: ①中心 → ②右(1.80s无影手) → ③上 → ④左 → ⑤左 → ⑥下 → ⑦下(正门打卡+倒闭) → ⑧右(开门上下车) → ⑨右
const TILE_SPECS = [
  { id: 0, label: '① 萝娜火辣辣 · 蜀韵初登场', grid: [0, 0],   parent: -1, slideStart: -1,    slideEnd: -1,    riseAt: 0.35,  reachAt: 0.0 },
  { id: 1, label: '② 运营与 KPI', grid: [1, 0],   parent: 0,  slideStart: 2.15,  slideEnd: 3.25,  riseAt: 3.15,  reachAt: 4.5 },
  { id: 2, label: '③ 难缠同事',   grid: [1, -1],  parent: 1,  slideStart: 7.75,  slideEnd: 8.85,  riseAt: 8.75,  reachAt: 10.0 },
  { id: 3, label: '④ 加班 21:00', grid: [0, -1],  parent: 2,  slideStart: 12.25, slideEnd: 13.35, riseAt: 13.25, reachAt: 14.5 },
  { id: 4, label: '⑤ 感冒纸巾山', grid: [-1, -1], parent: 3,  slideStart: 16.75, slideEnd: 17.85, riseAt: 17.75, reachAt: 19.0 },
  { id: 5, label: '⑥ 沸腾火锅',   grid: [-1, 0],  parent: 4,  slideStart: 21.25, slideEnd: 22.35, riseAt: 22.25, reachAt: 23.5 },
  { id: 6, label: '⑦ 女仆店倒闭', grid: [-1, 1],  parent: 5,  slideStart: 25.75, slideEnd: 26.85, riseAt: 26.75, reachAt: 28.0 },
  { id: 7, label: '⑧ 自驾看风景', grid: [0, 1],   parent: 6,  slideStart: 31.45, slideEnd: 32.55, riseAt: 32.45, reachAt: 33.8 },
  { id: 8, label: '⑨ 暖光直播间', grid: [1, 1],   parent: 7,  slideStart: 37.25, slideEnd: 38.35, riseAt: 38.25, reachAt: 39.8 },
];

// 关键事件单一时间轴配置 (后续单独调整任一场景时长只需同步此表!)
const TIMING = {
  // 格 ①
  introWaveEnd: 1.85,
  // 格 ② 运营 KPI (入座 5.45-5.80 -> 无影手 5.80-7.60 共 1.80s -> 离座 7.60-7.98)
  kpiHopIn: [5.45, 5.80],
  kpiSitBlend: [5.48, 5.80, 7.60, 7.96],
  kpiTypeAction: [5.55, 7.90],
  kpiHopOut: [7.60, 7.98],
  kpiBusyFx: [5.65, 5.95, 7.48, 7.78],
  // 格 ③ 难缠同事正面争吵 & 格 ④ 加班
  argueAction: [10.88, 12.90],
  facepalm: [12.90, 14.4],
  tired: [14.7, 18.8],
  clockSpin: [14.8, 17.0],
  overtimeLamp: [13.6, 14.8],
  // 格 ⑤ & ⑥
  sneezeAction: [20.6, 22.1],
  sneezeAt: 21.1,
  hotpotHappy: [23.8, 27.8],
  // 格 ⑦ 女仆店正门双门外开打卡 + 次日光速倒闭
  maidDoors: [29.55, 29.95, 30.55, 30.95],
  maidWave: [29.85, 30.65],
  maidDial: [31.05, 32.00],
  maidSign: [31.90, 32.34],
  maidSignBounceEnd: 33.6,
  maidTapeA: [32.00, 32.24],
  maidTapeB: [32.14, 32.38],
  maidStandee: [32.10, 32.50],
  glanceBack: [32.15, 33.15],
  // 格 ⑧ 开门上车自驾 + 开门下车
  carBoard: [34.28, 34.92],
  carDrive: [34.92, 38.52],
  carAlight: [38.52, 39.20],
  carDoorIn: [34.10, 34.38, 34.82, 35.05],
  carDoorOut: [38.42, 38.66, 39.08, 39.35],
  // 格 ⑨ 暖光直播间 (左侧自然入座电竞椅 40.82-41.22 -> 坐姿直播欢唱 + 3×3 全景拉远)
  streamLamp: [39.0, 41.2],
  liveHopIn: [40.82, 41.22],
  liveSitBlend: [40.84, 41.22],
  liveFloatersStart: 40.6,
  liveFloatersFadeEnd: 41.4,
  liveHeadingAt: 40.85,
  singAt: 41.15,
  pullWindow: [44.6, 50.0],
  finaleTagAt: 45.5,
};

// 世界场景统一手工纸艺调色板
const PAL = {
  ink: '#3a261c',
  cream: '#faf3e6',
  creamWarm: '#efe4cf',
  pink: '#f1a8b7',
  pinkDeep: '#da768c',
  coral: '#df5c5e',
  gold: '#e0b354',
  amber: '#ffc45a',
  sage: '#7d9868',
  sageDark: '#5b7549',
  bamboo: '#6f9458',
  slate: '#777c8a',
  slateLight: '#b8b8c0',
  indigo: '#253159',
  indigoLight: '#495a8f',
  kraft: '#c69a68',
  kraftDark: '#9a7144',
  wood: '#9d683e',
  woodLight: '#c49061',
  red: '#c84434',
  teal: '#4f9ea3',
  tealLight: '#7ac0be',
  lavender: '#d8b7ce',
  peach: '#f2cbb4',
  tissue: '#fcf9f2',
};

// 萝娜角色与专属小轿车调色板
const NANA_PAL = {
  hair: '#3d3646',
  hairDeep: '#2e2936',
  hairHi: '#6b607a',
  hairPink: '#f19bab',
  hairPinkDeep: '#d8768b',
  ribbon: '#e0585e',
  ribbonDark: '#b83d45',
  skin: '#fae9dc',
  skinWarm: '#f2d5c4',
  eyeTop: '#4e2e24',
  eyeMid: '#a8642b',
  eyeBot: '#eab042',
  blush: '#f39ba9',
  noseCold: '#e57b86',
  cream: '#fbf5ea',
  creamWarm: '#efe5d2',
  pink: '#f3b3c0',
  pinkDeep: '#df8c9e',
  gold: '#dfb96a',
  cape: '#3b3540',
  drape: '#463834',
  bowYellow: '#ebe1b4',
  ink: '#3a261c',
  workShirt: '#fcf8f0',
  workSkirt: '#383440',
  tightsBase: '#332b32',
  tightsSheer: '#5c4b4e',
  silverWire: '#e2e7ec',
  workShoe: '#2e2830',
  blanket: '#f5e4d7',
  blanketPink: '#eab4bf',
  casualSkirt: '#e2cba9',
  carBody: '#fbf4e7',
  carPink: '#f1a7b6',
  carTrim: '#d89b6a',
  tire: '#3c3430',
};

window.NanaApp = Object.assign(window.NanaApp || {}, {
  SCENE_DURATION,
  FILM_DURATION,
  TILE_SIZE,
  TILE_BOARD,
  TILE_THICK,
  TILE_TOP_Y,
  TILE_SLIDE_TOP_Y,
  TILE_SPECS,
  TIMING,
  PAL,
  NANA_PAL,
});
})();
