// nana-popup / js / scene.js
// 主舞台组装与固定时钟编排入口 (51.0s 一镜到底 3×3 立体书纸艺动画, 100% 离线 file:// 原生运行)
(() => {
const THREE = window.THREE;
const { P3, Motion, Life, createHarness } = window.Papercraft;
const { hinge } = P3;
const { smootherstep, checkContinuity } = Motion;
const { createLife } = Life;
const {
  SCENE_DURATION: FILM_DURATION, TILE_SPECS, TILE_TOP_Y, TIMING,
  buildNanaDoll, buildNanaCar, buildNineWorlds,
  samplePos, distanceAt, outfitAndFlipAt, actionAt, camEval,
  renderMusicBoxOffline, initPreviewUI,
} = window.NanaApp;

const Q = new URLSearchParams(location.search);
const IS_CAPTURE = Q.has('capture');
if (IS_CAPTURE) document.getElementById('preview-ui')?.remove();

// ---- 1. 初始化固定 Harness (统一暖纸影调 + 暖琥珀软阴影 + 移轴镜头) ----
const H = createHarness({
  bounds: { x0: -96, x1: 96, z0: -96, z1: 96 },
  ground: '#efe6d5',
  stock: '#f8f2e6',
  heroHeight: 3.6,
  autoOpen: false,
  roam: true,
  crossTurn: 40,
  view: { pitch: 44, dist: 38, fov: 26, target: [0, 2.0, 1.0] },
  light: {
    key: '#ffdcb2',
    keyIntensity: 3.05,
    keyDir: [-0.8, 0.95, 0.55],
    fill: '#f2dcc2',
    fillIntensity: 0.86,
    sky: '#fff2de',
    ground: '#c7b08e',
    skyIntensity: 0.44,
    leak: '#9b6236',
    shadowExtent: 34,
    distance: 120,
    mapSize: 4096,
    softness: 0.26,
    maxPenumbra: 1.35,
  },
  lens: {
    haze: '#ebd9be',
    hazeStart: 42,
    hazeEnd: 120,
    hazeAmount: 0.16,
    focusBand: 0.34,
    ramp: 0.30,
    maxBlur: 14,
    tint: [1.025, 0.99, 0.98],
    saturation: 0.98,
    greenDesat: 0.14,
    exposure: 0.84,
    contrast: 1.15,
    vignette: 0.03,
  },
});

// ---- 2. 暖米白手工纸桌底面 ----
H.printGround(({ g, W, H: HH, washes, rnd }) => {
  g.fillStyle = '#efe6d5';
  g.fillRect(0, 0, W, HH);
  washes(['#e9dec9', '#f4ecdc', '#e5d8c2'], {
    scales: [[45, 220, 520, 0.22], [140, 60, 180, 0.14], [420, 14, 42, 0.08]],
  });
  g.fillStyle = 'rgba(130, 102, 72, 0.07)';
  for (let i = 0; i < 650; i++) {
    g.beginPath();
    g.arc(rnd() * W, rnd() * HH, 1.2 + rnd() * 2.4, 0, Math.PI * 2);
    g.fill();
  }
}, { ppu: 10, seed: 42 });

// ---- 3. 搭建 3×3 九宫格世界、圆润折纸 3D 萝娜与小轿车 ----
const worlds = buildNineWorlds(H);
const nana = buildNanaDoll(H.paper);
nana.root.scale.setScalar(1.34);

const nanaHinge = hinge(nana.root, {
  at: new THREE.Vector3(0, TILE_TOP_Y + 0.02, 1.4),
  yaw: 0.25,
  open: 0,
  size: 0.38,
  flat: -Math.PI / 2 + 0.015,
  rest: 0,
});
H.scene.add(nanaHinge.group);

const car = buildNanaCar(H.paper);
const carHinge = hinge(car.group, {
  at: new THREE.Vector3(-6.5, TILE_TOP_Y + 0.02, 18.2),
  yaw: Math.PI / 2,
  open: 0,
  size: 0.45,
  flat: -Math.PI / 2 + 0.015,
  rest: 0,
});
carHinge.group.visible = false;
H.scene.add(carHinge.group);

const initialClips = nana.verifyAllClips();
if (initialClips.length) {
  console.warn(`nana-popup: card clip warning (${initialClips.length}):`, initialClips);
} else {
  console.info('nana-popup: zero card clips verified across all 4 outfits & poses');
}

const camCheck = checkContinuity(camEval, { duration: FILM_DURATION, fps: 60 });
if (!camCheck.ok) console.warn('nana-popup: camera continuity warning:', camCheck.issues);
else console.info(`nana-popup: ${FILM_DURATION}s camera path verified continuous (0 jumps at 60 fps)`);

// ---- 4. 稀疏柔和落樱纸瓣 ----
const life = createLife({
  scene: H.scene,
  camera: H.camera,
  heroHeight: H.heroHeight,
  seed: 88,
  wind: [0.85, 0.4],
  box: { w: 44, d: 38, h: 9.0 },
  groundY: () => TILE_TOP_Y,
});
life.fallers({
  count: 26,
  cut: 'petal',
  colors: ['#f6c3ce', '#fbe2e7', '#f0a6b7'],
  size: [0.14, 0.21],
  fall: [0.55, 0.95],
  sway: 0.55,
  land: 4.0,
});

// ---- 5. 固定时钟更新逻辑 ----
let nanaRisen = false;
let carRisen = false;
let curHeading = 0.28;
let prevShadowExt = 34;

function updateFilm(time, dt) {
  const tc = Math.min(FILM_DURATION, Math.max(0, time));

  worlds.update(tc, dt);

  // 格 1 萝娜弹立
  if (!nanaRisen && tc >= 0.55) {
    nanaRisen = true;
    nanaHinge.set(1, 0);
  }
  nanaHinge.update(dt);
  const popP = THREE.MathUtils.clamp(nanaHinge.p, 0, 1);
  const plumpZ = 0.06 + 0.94 * smootherstep(0.04, 0.74, popP);

  // 格 8 小轿车仅在完全滑离格 7 后现身弹立
  const tile8 = worlds.tiles[7];
  if (tc < tile8.spec.slideStart + 0.72) {
    carHinge.group.visible = false;
  } else {
    carHinge.group.visible = true;
    if (!carRisen && tc >= tile8.spec.riseAt) {
      carRisen = true;
      carHinge.set(1, 0.10);
    }
    carHinge.update(dt);
  }

  // 主角速度、车门开关、入座离座与驾驶分段
  const [nx, nz] = samplePos(tc);
  const [pxA, pzA] = samplePos(Math.max(0, tc - 0.06));
  const [pxB, pzB] = samplePos(Math.min(FILM_DURATION, tc + 0.06));
  const vx = (pxB - pxA) / 0.12;
  const vz = (pzB - pzA) / 0.12;
  const speed = Math.hypot(vx, vz);

  const [cb0, cb1] = TIMING.carBoard;
  const [cd0, cd1] = TIMING.carDrive;
  const [ca0, ca1] = TIMING.carAlight;
  const [di0, di1, di2, di3] = TIMING.carDoorIn;
  const [do0, do1, do2, do3] = TIMING.carDoorOut;

  const boarding = tc >= cb0 && tc < cb1;
  const driving = tc >= cd0 && tc <= cd1;
  const alighting = tc > ca0 && tc <= ca1;
  const doorOpenIn = smootherstep(di0, di1, tc) * (1 - smootherstep(di2, di3, tc));
  const doorOpenOut = smootherstep(do0, do1, tc) * (1 - smootherstep(do2, do3, tc));
  const doorOpen = Math.max(doorOpenIn, doorOpenOut);

  const [khIn0, khIn1] = TIMING.kpiHopIn;
  const [khOut0, khOut1] = TIMING.kpiHopOut;
  const [ks0, ks1, ks2, ks3] = TIMING.kpiSitBlend;
  const [kt0, kt1] = TIMING.kpiTypeAction;

  const chairSitBlend = smootherstep(ks0, ks1, tc) * (1 - smootherstep(ks2, ks3, tc));
  const chairHopIn = (tc >= khIn0 && tc <= khIn1) ? Math.sin(((tc - khIn0) / (khIn1 - khIn0)) * Math.PI) * 0.36 : 0;
  const chairHopOut = (tc >= khOut0 && tc <= khOut1) ? Math.sin(((tc - khOut0) / (khOut1 - khOut0)) * Math.PI) * 0.56 : 0;
  const typing = tc >= kt0 && tc < kt1;
  const arguing = tc >= TIMING.argueAction[0] && tc < TIMING.argueAction[1];
  const [lh0, lh1] = TIMING.liveHopIn;
  const [ls0, ls1] = TIMING.liveSitBlend;
  const liveSitBlend = smootherstep(ls0, ls1, tc);
  const liveHopIn = (tc >= lh0 && tc <= lh1) ? Math.sin(((tc - lh0) / (lh1 - lh0)) * Math.PI) * 0.38 : 0;
  const liveSitting = tc >= lh0;

  let wantHeading = curHeading;
  if (tc < TIMING.introWaveEnd) {
    wantHeading = 0.25;
  } else if (typing) {
    wantHeading = 0.22;
  } else if (arguing) {
    wantHeading = 1.32; // 格 3 停步转向右侧甩锅同事据理力争, 同时清晰露出大半张正侧脸与眼镜!
  } else if (tc >= 15.9 && tc < 17.55) {
    wantHeading = -0.22; // 格 4 21:00 加班桌前绝望微转向镜头, 正面清晰露出半睁无语眼与头顶垂落动漫黑线!
  } else if (tc >= TIMING.sneezeAction[0] - 0.15 && tc < TIMING.sneezeAction[1]) {
    wantHeading = 0.24; // 格 5 感冒打喷嚏面向镜头, 清晰展示额头退热贴、晶莹鼻涕泡爆裂与喷嚏水花!
  } else if (tc >= TIMING.maidWave[0] && tc < TIMING.maidWave[1]) {
    wantHeading = -2.65;
  } else if (boarding) {
    const bu = smootherstep(cb0, cb1, tc);
    wantHeading = Math.PI - bu * (Math.PI / 2);
  } else if (alighting) {
    const au = smootherstep(ca0, ca1, tc);
    wantHeading = (Math.PI / 2) * (1 - au);
  } else if (tc >= TIMING.liveHeadingAt) {
    wantHeading = 0.14; // 格 9 坐定樱粉电竞椅面对电脑桌面与镜头开心直播!
  } else if (speed > 0.25) {
    const raw = Math.atan2(vx, vz);
    wantHeading = driving ? raw : Math.atan2(Math.sin(raw) * 0.86, Math.cos(raw) * 0.86 + 0.28);
  }
  const dAng = Math.atan2(Math.sin(wantHeading - curHeading), Math.cos(wantHeading - curHeading));
  curHeading += dAng * (dt > 0 ? 1 - Math.exp(-dt * 12) : 1);

  const { id: outfitId, flipSpin } = outfitAndFlipAt(tc);
  if (nana.getOutfit() !== outfitId) nana.setOutfit(outfitId);

  const walked = distanceAt(tc);
  const gait = (driving || boarding || alighting || typing || arguing || liveSitting) ? 0 : Math.min(1, speed / 3.2);
  const action = actionAt(tc);

  if (driving) {
    const driveDist = Math.max(0, walked - distanceAt(cd0));
    const steer = THREE.MathUtils.clamp(dAng * 2.2, -0.45, 0.45);
    carHinge.group.position.set(nx, TILE_TOP_Y + 0.02, nz);
    carHinge.group.rotation.y = curHeading;
    car.driveUpdate(driveDist, steer, tc, speed > 0.2, doorOpen);

    nana.root.scale.set(1.12, 1.12, 1.12);
    car.group.updateMatrixWorld(true);
    const seatW = new THREE.Vector3();
    car.seatAnchor.getWorldPosition(seatW);
    nanaHinge.group.position.copy(seatW);
    nanaHinge.group.rotation.y = curHeading;
    nana.pose({ time: tc, walked, gait: 0, action: 'drive', flipSpin, seated: true, sitBlend: 1 });
  } else if (boarding || alighting) {
    const isIn = boarding;
    const u = isIn ? smootherstep(cb0, cb1, tc) : smootherstep(ca0, ca1, tc);
    const carX = isIn ? -6.5 : 6.4;
    const carZ = isIn ? 18.2 : 18.4;
    const driveTotal = isIn ? 0 : (distanceAt(cd1) - distanceAt(cd0));
    carHinge.group.position.set(carX, TILE_TOP_Y + 0.02, carZ);
    carHinge.group.rotation.y = Math.PI / 2;
    car.driveUpdate(driveTotal, 0, tc, false, doorOpen);
    car.group.updateMatrixWorld(true);

    const seatW = new THREE.Vector3();
    car.seatAnchor.getWorldPosition(seatW);
    const outX = isIn ? -6.92 : 5.88;
    const outZ = isIn ? 21.10 : 21.42;
    const outY = TILE_TOP_Y + 0.02;

    const p = isIn ? u : (1 - u);
    const hopY = Math.sin(u * Math.PI) * 0.78;
    const sc = 1.34 + (1.12 - 1.34) * p;

    nana.root.scale.set(sc, sc, sc);
    nanaHinge.group.position.set(
      outX + (seatW.x - outX) * p,
      outY + (seatW.y - outY) * p + hopY,
      outZ + (seatW.z - outZ) * p,
    );
    nanaHinge.group.rotation.y = curHeading;
    nana.pose({ time: tc, walked, gait: 0, action: 'drive', flipSpin, seated: true, sitBlend: p });
  } else {
    nana.root.scale.set(1.34, 1.34, 1.34 * plumpZ);
    if (tc < cb0) {
      carHinge.group.position.set(
        tile8.group.position.x - 6.5,
        tile8.group.position.y + 0.02,
        tile8.group.position.z + 0.2,
      );
      carHinge.group.rotation.y = Math.PI / 2;
      car.driveUpdate(0, 0, tc, false, doorOpen);
    } else {
      carHinge.group.position.set(6.4, TILE_TOP_Y + 0.02, 18.4);
      carHinge.group.rotation.y = Math.PI / 2;
      car.driveUpdate(distanceAt(cd1) - distanceAt(cd0), 0, tc, false, doorOpen);
    }
    const sitLiftY = chairSitBlend * 0.14 + chairHopIn + chairHopOut + liveSitBlend * 0.14 + liveHopIn;
    nanaHinge.group.position.set(nx, TILE_TOP_Y + 0.02 + 0.04 * (1 - popP) + sitLiftY, nz);
    nanaHinge.group.rotation.y = curHeading;
    const activeSitBlend = typing ? chairSitBlend : (liveSitting ? liveSitBlend : 0);
    nana.pose({ time: tc, walked, gait, action, flipSpin, seated: false, sitBlend: activeSitBlend });
  }

  life.update(dt, H.target);
}

H.onStep((time, dt) => updateFilm(time, dt));
H.onRestart(() => {
  worlds.reset();
  nanaRisen = false;
  carRisen = false;
  curHeading = 0.28;
  nanaHinge.reset(0);
  nanaHinge.group.position.set(0, TILE_TOP_Y + 0.06, 1.4);
  nanaHinge.group.rotation.y = 0.28;
  nana.root.scale.set(1.34, 1.34, 1.34 * 0.06);
  nana.setOutfit('portrait');
  nana.pose({ time: 0, walked: 0, gait: 0, action: 'wave' });
  carHinge.reset(0);
  carHinge.group.visible = false;
  life.reset(H.target);
});

H.setCameraController((time, dt, ctx) => {
  const c = camEval(time);
  ctx.target.set(...c.tgt);
  ctx.camera.position.set(...c.pos);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.tgt[0], c.tgt[1], c.tgt[2]);

  const wantExt = 34 + 24 * c.pull;
  if (Math.abs(wantExt - prevShadowExt) > 0.25) {
    prevShadowExt = wantExt;
    const sc = ctx.lights.key.shadow.camera;
    sc.left = -wantExt;
    sc.right = wantExt;
    sc.top = wantExt;
    sc.bottom = -wantExt;
    sc.updateProjectionMatrix();
  }
  ctx.fitShadow(ctx.lights, ctx.target);

  ctx.post.o.focusBand = 0.34 + 0.30 * c.pull;
  ctx.post.o.maxBlur = 14.0 - 8.5 * c.pull;
  ctx.post.o.hazeStart = 42 + 78 * c.pull;
  ctx.post.o.hazeEnd = 120 + 160 * c.pull;
  ctx.post.o.hazeAmount = 0.16 - 0.10 * c.pull;
  ctx.post.apply();
});

H.setMusicRenderer((seconds, sampleRate, from) => renderMusicBoxOffline(seconds, { sampleRate, from }));

for (const sp of TILE_SPECS) {
  H.spots[`tile${sp.id + 1}`] = [sp.grid[0] * 18, sp.grid[1] * 18];
}

H.start();

if (window.__papercraft) {
  window.__papercraft.hasHero = true;
  window.__papercraft.clips = () => nana.verifyAllClips();
  window.__papercraft.duration = FILM_DURATION;
  window.__papercraft.checkCamera = () => camCheck;
}

if (!IS_CAPTURE) initPreviewUI();
})();
