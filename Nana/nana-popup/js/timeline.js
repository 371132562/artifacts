// nana-popup / js / timeline.js
// 51.0s 连续螺旋路线、真实弧长步态距离、4 次翻卡换装、动作状态机与 60fps 零跳变运镜曲线
(() => {
const { smootherstep, polarCameraPos } = window.Papercraft.Motion;
const { SCENE_DURATION: FILM_DURATION, TILE_TOP_Y, TIMING } = window.NanaApp;

// 关键时间路标: [t, x, z] (格 ② 无影手精确 1.80s: 5.80s -> 7.60s, 全程 3D 包围盒防穿模校验!)
const ROUTE_KEYS = [
  // 格 1 中心小舞台 (0.0 - 4.5s)
  [0.0, 0.0, 1.4],
  [1.85, 0.0, 1.4],
  [3.2, 4.6, 1.3],
  [4.5, 9.0, 1.2],
  // 格 2 运营与 KPI (4.5 - 10.0s: 绕过左屏 -> 粉椅左侧入座 5.45-5.80 -> 无影手 5.80-7.60(1.80s) -> 右侧起身 7.60-7.98)
  [4.95, 11.2, -3.5],
  [5.45, 13.7, -3.50],
  [5.80, 15.65, -3.55],
  [7.60, 15.65, -3.55],
  [7.98, 18.05, -4.15],
  [8.98, 18.8, -6.2],
  [10.0, 19.0, -9.0],
  // 格 3 难缠同事正面争吵 (10.0 - 14.5s: 走至中央停步 10.90-12.85 与甩锅同事面对面互怼 -> 气鼓鼓离场!)
  [10.55, 17.8, -13.2],
  [10.90, 16.5, -16.6],
  [12.85, 16.5, -16.6],
  [13.65, 13.2, -17.4],
  [14.5, 9.0, -18.0],
  // 格 4 加班到 21:00 (14.5 - 19.0s)
  [16.4, 1.4, -15.8],
  [17.2, 0.6, -15.9],
  [19.0, -9.0, -17.5],
  // 格 5 感冒纸巾山 (19.0 - 23.5s: 21.1s 轻打喷嚏)
  [20.8, -16.8, -16.5],
  [21.6, -17.2, -16.2],
  [23.5, -18.5, -9.0],
  // 格 6 沸腾火锅满血复活 (23.5 - 28.0s)
  [25.2, -14.4, -2.5],
  [26.6, -14.6, 3.2],
  [28.0, -19.4, 9.0],
  // 格 7 女仆店正门绕行拜访 + 次日光速倒闭 (28.0 - 33.8s: 沿左侧花径绕至正门前, 绝不穿后墙!)
  [28.7, -22.8, 12.2],
  [29.25, -22.8, 17.6],
  [29.65, -20.4, 18.8],
  [29.95, -17.7, 17.8],
  [30.55, -17.7, 17.8],
  [31.15, -15.6, 19.8],
  [32.5, -12.2, 20.2],
  [33.8, -9.0, 20.4],
  // 格 8 开门上车自驾 + 开门下车 (33.8 - 39.8s)
  [34.28, -6.92, 21.10],
  [34.92, -6.5, 18.2],
  [35.8, -3.5, 17.5],
  [36.7, -0.4, 16.6],
  [37.6, 3.1, 19.8],
  [38.52, 6.4, 18.4],
  [39.20, 5.88, 21.42],
  [39.8, 9.0, 21.10],
  // 格 9 压轴暖光直播间 (39.8 - 51.0s: 绕至直播桌左后 -> 40.82-41.22 从左侧自然坐上电竞椅 -> 坐着面对电脑欢唱直播!)
  [40.42, 14.2, 17.5],
  [40.82, 16.35, 16.85],
  [41.22, 18.4, 16.82],
  [51.0, 18.4, 16.82],
];

// Catmull-Rom 位置采样 (保证 C1 平滑拐弯与静止点零过冲)
function samplePos(t) {
  const tc = Math.max(0, Math.min(FILM_DURATION, t));
  let i = 0;
  while (i < ROUTE_KEYS.length - 2 && tc > ROUTE_KEYS[i + 1][0]) i++;
  const k0 = ROUTE_KEYS[Math.max(0, i - 1)];
  const k1 = ROUTE_KEYS[i];
  const k2 = ROUTE_KEYS[i + 1];
  const k3 = ROUTE_KEYS[Math.min(ROUTE_KEYS.length - 1, i + 2)];
  const span = Math.max(1e-5, k2[0] - k1[0]);
  const u = (tc - k1[0]) / span;

  if (Math.hypot(k2[1] - k1[1], k2[2] - k1[2]) < 1e-4) {
    return [k1[1], k1[2]];
  }
  const u2 = u * u, u3 = u2 * u;
  const cr = (p0, p1, p2, p3) => 0.5 * (
    2 * p1
    + (-p0 + p2) * u
    + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2
    + (-p0 + 3 * p1 - 3 * p2 + p3) * u3
  );
  return [cr(k0[1], k1[1], k2[1], k3[1]), cr(k0[2], k1[2], k2[2], k3[2])];
}

// 预计算精确弧长表 (供步态与车轮按真实移动距离推进, 绝不滑步!)
const ARC_STEPS = 960;
const arcDist = new Float32Array(ARC_STEPS + 1);
{
  let prev = samplePos(0);
  for (let i = 1; i <= ARC_STEPS; i++) {
    const cur = samplePos((i / ARC_STEPS) * FILM_DURATION);
    arcDist[i] = arcDist[i - 1] + Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
    prev = cur;
  }
}

function distanceAt(t) {
  const f = Math.max(0, Math.min(1, t / FILM_DURATION)) * ARC_STEPS;
  const i = Math.min(ARC_STEPS - 1, Math.floor(f));
  return arcDist[i] + (arcDist[i + 1] - arcDist[i]) * (f - i);
}

// 4 次纸卡翻转微换装时间节点
const OUTFIT_FLIPS = [
  { t: 4.55,  half: 0.18, to: 'work' },     // 进格 2: 立绘 -> 白衬衣+西装裙+黑丝+圆框银丝眼镜
  { t: 19.05, half: 0.18, to: 'cold' },     // 进格 5: 职场 -> 感冒暖绒毛毯
  { t: 23.55, half: 0.18, to: 'casual' },   // 进格 6: 感冒 -> 轻便樱粉休闲装
  { t: 40.70, half: 0.22, to: 'portrait' }, // 进格 9 入座前: 休闲 -> 华丽切回立绘完整中华洛丽塔装!
];

function outfitAndFlipAt(t) {
  let id = 'portrait';
  let flipSpin = 0;
  for (const fl of OUTFIT_FLIPS) {
    if (t >= fl.t) id = fl.to;
    const d = t - fl.t;
    if (Math.abs(d) < fl.half) {
      const u = (d + fl.half) / (2 * fl.half);
      flipSpin = smootherstep(0, 1, u) * Math.PI * 2;
    }
  }
  return { id, flipSpin };
}

function actionAt(t) {
  if (t < TIMING.introWaveEnd) return 'wave';
  if (t >= TIMING.kpiTypeAction[0] && t < TIMING.kpiTypeAction[1]) return 'typing';
  if (t >= TIMING.argueAction[0] && t < TIMING.argueAction[1]) return 'argue';
  if (t >= TIMING.facepalm[0] && t < TIMING.facepalm[1]) return 'facepalm';
  if (t >= TIMING.tired[0] && t < TIMING.tired[1]) return 'tired';
  if (t >= TIMING.sneezeAction[0] && t < TIMING.sneezeAction[1]) return 'sneeze';
  if (t >= TIMING.maidWave[0] && t < TIMING.maidWave[1]) return 'wave';
  if (t >= TIMING.glanceBack[0] && t < TIMING.glanceBack[1]) return 'glanceBack';
  if (t >= TIMING.singAt) return 'sing';
  return 'walk';
}

// 对称高斯窗口平滑相机目标, 彻底消除拐弯时的相机急转或顿挫
function smoothTargetAt(t) {
  let sx = 0, sz = 0, sw = 0;
  for (let k = -4; k <= 4; k++) {
    const dt = k * 0.22;
    const w = Math.exp(-0.5 * (k / 2.1) ** 2);
    const [px, pz] = samplePos(t + dt);
    sx += px * w;
    sz += pz * w;
    sw += w;
  }
  return [sx / sw, sz / sw];
}

function camEval(t) {
  const tc = Math.max(0, Math.min(FILM_DURATION, t));
  const [tx0, tz0] = smoothTargetAt(tc);
  const [pxA, pzA] = samplePos(Math.max(0, tc - 0.15));
  const [pxB, pzB] = samplePos(Math.min(FILM_DURATION, tc + 0.35));
  const vx = pxB - pxA, vz = pzB - pzA;
  const vl = Math.hypot(vx, vz);
  const lead = Math.min(1, vl / 2.2) * 1.45;
  const lx = vl > 1e-3 ? (vx / vl) * lead : 0;
  const lz = vl > 1e-3 ? (vz / vl) * lead : 0;

  // 随节奏柔和呼吸的跟踪距离与侧前微角 (格 2 敲键盘、格 3 正面争吵、格 4 加班黑线、格 5 感冒喷嚏、格 7 女仆店、格 8 自驾、格 9 直播间)
  const kKpi = smootherstep(5.20, 6.05, tc) * (1 - smootherstep(7.35, 8.20, tc));
  const kArgue = smootherstep(10.45, 11.15, tc) * (1 - smootherstep(12.60, 13.30, tc));
  const kOt = smootherstep(15.2, 16.0, tc) * (1 - smootherstep(17.6, 18.4, tc));
  const kCold = smootherstep(19.9, 20.6, tc) * (1 - smootherstep(22.0, 22.8, tc));
  const kMaid = smootherstep(28.4, 29.8, tc) * (1 - smootherstep(33.0, 34.0, tc));
  const kDrive = smootherstep(34.0, 35.0, tc) * (1 - smootherstep(39.0, 40.0, tc));
  const kLive = smootherstep(40.4, 41.6, tc) * (1 - smootherstep(45.2, 46.2, tc));

  const trackTgt = [tx0 + lx + kKpi * 1.15 + kArgue * 1.65, TILE_TOP_Y + 1.85 + kKpi * 0.15 + kArgue * 0.25 + kOt * 0.35 + kCold * 0.15, tz0 + lz + kKpi * 0.55 - kArgue * 0.55 - kCold * 0.45 - kMaid * 1.6];
  const trackDist = 37.5 - kKpi * 7.2 - kArgue * 4.8 - kOt * 4.2 - kCold * 6.0 + kMaid * 4.5 + kDrive * 5.2 - kLive * 3.8;
  const trackPitch = 44.5 - kKpi * 5.2 - kArgue * 3.2 - kOt * 3.0 - kCold * 4.2 + kDrive * 1.5 - kLive * 2.5;
  const trackAzim = 0.22 + Math.sin(tc * 0.24) * 0.10 - kKpi * 0.04 - kLive * 0.08;

  // 结尾 44.6s -> 50.0s 丝滑升空拉远至 3×3 正中心高空俯拍, 50.0-51.0s 宁静定格
  const pull = smootherstep(TIMING.pullWindow[0], TIMING.pullWindow[1], tc);
  const finalTgt = [0.0, 0.45, 0.6];
  const tgt = [
    trackTgt[0] + (finalTgt[0] - trackTgt[0]) * pull,
    trackTgt[1] + (finalTgt[1] - trackTgt[1]) * pull,
    trackTgt[2] + (finalTgt[2] - trackTgt[2]) * pull,
  ];
  const dist = trackDist + (114.0 - trackDist) * pull;
  const pitchDeg = trackPitch + (52.5 - trackPitch) * pull;
  const azim = trackAzim * (1 - pull);
  const pos = polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: tc, drift: 0.05 * (1 - pull) });
  return { tgt, yaw: azim, dist, pitchDeg, pos, pull };
}

window.NanaApp = Object.assign(window.NanaApp || {}, {
  ROUTE_KEYS,
  samplePos,
  distanceAt,
  outfitAndFlipAt,
  actionAt,
  camEval,
});
})();
