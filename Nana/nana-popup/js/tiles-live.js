// nana-popup / js / tiles-live.js
// 格 ⑨ 压轴暖光直播间 (坐姿直播: 樱粉猫耳主播电竞椅 + 前置电脑桌/双斜屏/机械键盘/桌面立麦 + ● LIVE 灯牌 + 音符爱心)
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { makeCard, boxFold } = P3;
const D = P2.draw2;
const { TILE_SPECS, PAL, drawLabel } = window.NanaApp;

function buildLiveTile(ctx) {
  const { paper, dynamicAnim, nextSeed, makeTile } = ctx;

  const T8 = makeTile(TILE_SPECS[8], ({ g, washes, tornDisc, pathStrip }) => {
    g.fillStyle = '#f5e6d8';
    g.fillRect(0, 0, 512, 512);
    washes(['#f8d8e0', '#e7d2e4', '#f6e4c4']);
    tornDisc(0.4, 0.2, 6.2, 5.6, '#ebd2de');
    tornDisc(0.4, 0.2, 4.4, 3.8, '#fff0d6', 'rgba(255,212,130,0.85)');
    // 动线: 西口进 -> 绕至主播桌左后方 -> 从樱粉电竞椅敞开左侧自然入座直播!
    pathStrip([[-9.0, 2.75], [-3.8, -0.5], [-1.65, -1.15], [0.4, -1.18]], 2.0, '#f8ecdc');
  });

  // 1) 温馨粉紫吸音墙 + 发光「● LIVE」灯牌 + 彩色小彩旗
  const wallPts = [[-5.6, 0], [5.6, 0], [5.6, 5.4], [-5.6, 5.4]];
  T8.addPiece(wallPts, (P) => {
    P.gradient('#f6dfe6', '#e6c8d8', 0.15); P.felt(0.95);
    P.layer((g) => {
      for (let i = -2; i <= 2; i++) {
        g.fillStyle = i % 2 ? '#e4a7bc' : '#f2c8d4';
        g.fillRect(i * 1.9 - 0.72, 0.6, 1.44, 2.5);
      }
    }, '#e4a7bc', { lip: 0.65 });
    P.layer((g) => g.fillRect(-1.75, 3.72, 3.5, 1.12), '#3c2b38', { lip: 0.7 });
    P.layer((g) => g.fillRect(-1.58, 3.86, 3.16, 0.84), '#cc3a52', { lip: 0.6 });
    P.draw((g) => {
      drawLabel(g, '● LIVE', 0, 4.28, 0.62, '#fff9ec');
      const cols = [PAL.gold, PAL.pinkDeep, PAL.tealLight, PAL.coral];
      for (let i = 0; i < 9; i++) {
        g.fillStyle = cols[i % 4];
        const x = -4.8 + i * 1.2;
        g.beginPath(); g.moveTo(x - 0.4, 5.28); g.lineTo(x + 0.4, 5.28); g.lineTo(x, 4.78); g.closePath(); g.fill();
      }
    });
    P.glow((g) => g.fillRect(-1.52, 3.92, 3.04, 0.72));
    P.innerShade('#754a5c', { alpha: 0.25, blurPx: 10 });
  }, { lx: 0.4, lz: -5.4, yaw: 0.0, glow: true, glowPower: 0.52 });

  // 2) 樱粉奶油大主播电竞椅 (座垫 + 熊猫耳高靠背, 居中于 lx=0.4, 左右敞开方便自然入座!)
  const liveChairSeat = boxFold({
    w: 1.42, d: 1.12, wallH: 0.72, roofH: 0.06, overhang: 0.05, thickness: 0.045,
    paper, seed: nextSeed(), print: { paper, thickness: 0.045, pxPerUnit: 38, effects: 1, seed: nextSeed() },
    paints: {
      front: (P) => { P.fill('#483c48'); P.felt(0.8); P.layer((g) => g.fillRect(-0.62, 0.46, 1.24, 0.22), PAL.pink, { lip: 0.5 }); },
      gable: (P) => { P.fill('#3c323c'); P.felt(0.8); P.layer((g) => g.fillRect(-0.48, 0.46, 0.96, 0.22), PAL.pinkDeep, { lip: 0.5 }); },
      roof: (P) => { P.fill('#f7cad4'); P.felt(0.85); P.innerShade('#a55b6c', { alpha: 0.22, blurPx: 6 }); },
    },
  });
  T8.addPiece(null, null, { node: liveChairSeat, height: 0.8, lx: 0.4, lz: -0.74, yaw: 0.10 });

  const liveChairBack = P2.drawnPiece((gg, ink) => {
    // 软萌樱粉电竞高靠背 + 顶部小熊猫双耳装饰!
    gg.fillStyle = ink('#3b333c');
    D.ell(gg, -0.52, 2.48, 0.24, 0.24);
    D.ell(gg, 0.52, 2.48, 0.24, 0.24);
    gg.fillStyle = ink(PAL.pinkDeep);
    D.rect(gg, -0.82, 0, 1.64, 2.38, 0.34);
    gg.fillStyle = ink('#fff4f6', 'print');
    D.rect(gg, -0.56, 0.72, 1.12, 1.42, 0.22);
    gg.fillStyle = ink(PAL.pink, 'print');
    D.rect(gg, -0.36, 1.82, 0.72, 0.24, 0.10);
  }, { w: 1.9, h: 2.85, name: 'live-gaming-chair-back' });
  T8.addPiece(liveChairBack[0], liveChairBack[1], { lx: 0.32, lz: -2.38, yaw: 0.10 });

  // 3) 前置温馨直播电脑桌 (boxFold 向 -Z 延伸 d = 1.60 -> 桌面占 lz ∈ [0.15, 1.75], 萝娜稳坐桌后 lz = -1.18!)
  const liveDesk = boxFold({
    w: 5.2, d: 1.60, wallH: 1.52, roofH: 0.08, overhang: 0.10, thickness: 0.05,
    paper, seed: nextSeed(), print: { paper, thickness: 0.05, pxPerUnit: 36, effects: 1, seed: nextSeed() },
    paints: {
      front: (P) => {
        P.fill('#fbf1e6'); P.felt(0.8);
        P.layer((g) => g.fillRect(-2.4, 1.12, 4.8, 0.24), PAL.pink, { lip: 0.5 });
        P.layer((g) => {
          g.fillStyle = PAL.gold; g.beginPath(); g.arc(-1.8, 0.65, 0.16, 0, Math.PI * 2); g.fill();
          g.fillStyle = PAL.pinkDeep; g.beginPath(); g.arc(1.8, 0.65, 0.16, 0, Math.PI * 2); g.fill();
        }, PAL.gold, { lip: 0.4 });
      },
      gable: (P) => { P.fill('#eedcd0'); P.felt(0.8); },
      roof: (P) => {
        P.fill('#f7e6ea'); P.felt(0.8);
        P.layer((g) => g.fillRect(-1.55, -1.32, 3.1, 1.05), '#f2c8d4', { lip: 0.35 });
      },
    },
  });
  T8.addPiece(null, null, { node: liveDesk, height: 1.65, lx: 0.4, lz: 1.75, yaw: 0.08 });

  // 4) 桌面粉白机械键盘 + 小鼠标 + 专业桌面电容麦 (全部 elevY: 1.54 随桌升立, 滑出零穿帮!)
  const liveKb = boxFold({
    w: 1.72, d: 0.68, wallH: 0.14, roofH: 0.02, overhang: 0.01, thickness: 0.03,
    paper, seed: nextSeed(), print: { paper, thickness: 0.03, pxPerUnit: 60, effects: 1, seed: nextSeed() },
    paints: {
      front: (P) => { P.fill('#f5b4c4'); P.felt(0.7); },
      gable: (P) => { P.fill('#e498ac'); P.felt(0.7); },
      roof: (P) => {
        P.fill('#fff8f2'); P.felt(0.6);
        P.draw((g) => {
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 9; c++) {
              g.fillStyle = (r === 0 && c === 0) ? PAL.coral : (c % 4 === 0 ? PAL.pink : '#e8dfd5');
              g.fillRect(-0.74 + c * 0.165, -0.58 + r * 0.17, 0.13, 0.12);
            }
          }
        });
      },
    },
  });
  T8.addPiece(null, null, { node: liveKb, height: 0.18, lx: 0.12, lz: 1.08, yaw: 0.08, elevY: 1.54 });

  const deskMic = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#3b333d');
    D.rect(gg, -0.34, 0, 0.68, 0.14, 0.05);
    D.rect(gg, -0.06, 0.12, 0.12, 0.92, 0.04);
    gg.fillStyle = ink(PAL.pinkDeep);
    D.rect(gg, -0.20, 0.98, 0.40, 0.56, 0.16);
    gg.fillStyle = ink(PAL.gold, 'print');
    D.rect(gg, -0.18, 1.20, 0.36, 0.09, 0.03);
  }, { w: 0.9, h: 1.65, name: 'desk-studio-mic' });
  T8.addPiece(deskMic[0], deskMic[1], { lx: 1.38, lz: 0.88, yaw: -0.28, elevY: 1.54 });

  // 5) 桌面左右斜置双屏 (左游戏画面 + 右粉丝弹幕屏, 紧凑外斜布置绝不挡萝娜正脸与裙摆!)
  const gameMonPts = [[-1.08, 0], [1.08, 0], [1.08, 1.48], [-1.08, 1.48]];
  T8.addPiece(gameMonPts, (P) => {
    P.fill('#362c38'); P.felt(0.7);
    P.layer((g) => g.fillRect(-0.95, 0.14, 1.90, 1.20), '#33466e', { lip: 0.4 });
    P.draw((g) => {
      g.fillStyle = '#7bd1a8'; g.fillRect(-0.90, 0.18, 1.80, 0.36);
      g.fillStyle = PAL.amber; g.beginPath(); g.arc(-0.4, 0.92, 0.20, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.pink; g.fillRect(0.16, 0.54, 0.46, 0.44);
    });
    P.glow((g) => g.fillRect(-0.90, 0.18, 1.80, 1.12));
  }, { lx: -1.75, lz: 1.28, yaw: 0.64, glow: true, glowPower: 0.72, elevY: 1.54 });

  T8.addPiece(gameMonPts, (P) => {
    P.fill('#362c38'); P.felt(0.7);
    P.layer((g) => g.fillRect(-0.95, 0.14, 1.90, 1.20), '#2c293e', { lip: 0.4 });
    P.draw((g) => {
      const cols = [PAL.pink, PAL.amber, '#8cd2d6', PAL.cream, PAL.pinkDeep];
      for (let i = 0; i < 5; i++) {
        g.fillStyle = cols[i];
        g.fillRect(-0.82, 0.24 + i * 0.21, 0.96 + (i % 3) * 0.28, 0.13);
      }
    });
    P.glow((g) => g.fillRect(-0.90, 0.18, 1.80, 1.12));
  }, { lx: 2.55, lz: 1.12, yaw: -0.62, glow: true, glowPower: 0.72, elevY: 1.54 });

  // 6) 熊猫玩偶置物架 + 暖光点光源 + 樱花花丛
  const plushShelf = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(PAL.creamWarm); D.rect(gg, -1.25, 0, 2.5, 3.6, 0.14);
    gg.fillStyle = ink('#e6d1be', 'print'); D.rect(gg, -1.08, 0.25, 2.16, 0.9); D.rect(gg, -1.08, 1.35, 2.16, 0.9); D.rect(gg, -1.08, 2.45, 2.16, 0.9);
    gg.fillStyle = ink('#2f2a30', 'print'); D.ell(gg, -0.62, 3.05, 0.14, 0.14); D.ell(gg, -0.18, 3.05, 0.14, 0.14);
    gg.fillStyle = ink(PAL.cream, 'print'); D.ell(gg, -0.4, 2.84, 0.34, 0.3);
    gg.fillStyle = ink('#2f2a30', 'print'); D.ell(gg, -0.52, 2.86, 0.08, 0.07); D.ell(gg, -0.28, 2.86, 0.08, 0.07);
    gg.fillStyle = ink(PAL.pink, 'print'); D.ell(gg, 0.55, 2.82, 0.28, 0.34);
    gg.fillStyle = ink(PAL.gold, 'print'); D.rect(gg, -0.7, 1.45, 0.42, 0.65, 0.08);
    gg.fillStyle = ink(PAL.tealLight, 'print'); D.rect(gg, -0.1, 1.45, 0.42, 0.65, 0.08);
    gg.fillStyle = ink(PAL.coral, 'print'); D.rect(gg, 0.48, 1.45, 0.42, 0.65, 0.08);
  }, { w: 2.8, h: 3.8, name: 'plush-shelf' });
  T8.addPiece(plushShelf[0], plushShelf[1], { lx: -5.6, lz: -3.2, yaw: 0.32 });
  T8.addPiece(plushShelf[0], plushShelf[1], { lx: 5.8, lz: -2.6, yaw: -0.35, scale: 0.94 });

  const stLight = new THREE.PointLight('#ffd89c', 2.8, 14, 2);
  stLight.position.set(0.4, 4.4, 0.6);
  T8.group.add(stLight);
  dynamicAnim.streamLamp = stLight;

  T8.addSakura(-5.8, 5.2, 0.85, 0);
  T8.addSakura(5.8, 4.8, 0.88, 1);
  T8.addBush(-2.4, 5.6, '#ec9fb1', 0.9, 0.12);
  T8.addBush(3.2, 5.6, '#f2b8c6', 0.88, -0.14);

  // 7) 14 枚飘浮上升的纸艺音符与粉丝粉红爱心弹幕
  const heartPts = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(PAL.pinkDeep);
    D.ell(gg, -0.22, 0.52, 0.24, 0.24); D.ell(gg, 0.22, 0.52, 0.24, 0.24);
    D.poly(gg, [[-0.44, 0.46], [0.44, 0.46], [0, 0.04]]);
    gg.fillStyle = ink('#ffdce4', 'print'); D.ell(gg, -0.22, 0.56, 0.08, 0.08);
  }, { w: 1.25, h: 1.05, name: 'fan-heart' });
  const notePts = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(PAL.gold);
    D.ell(gg, -0.18, 0.18, 0.2, 0.16);
    D.rect(gg, -0.02, 0.18, 0.12, 0.68, 0.04);
    D.poly(gg, [[0.04, 0.86], [0.48, 0.72], [0.48, 0.54], [0.04, 0.68]]);
  }, { w: 1.0, h: 1.0, name: 'music-note' });

  const heartMat = makeCard(heartPts[0], { paint: heartPts[1], paper, thickness: 0.035, edgeWidth: 0.03, pxPerUnit: 42, seed: nextSeed(), back: 'mirror', folds: [] }).material;
  const noteMat = makeCard(notePts[0], { paint: notePts[1], paper, thickness: 0.035, edgeWidth: 0.03, pxPerUnit: 42, seed: nextSeed(), back: 'mirror', folds: [] }).material;

  for (let i = 0; i < 14; i++) {
    const isHeart = i % 2 === 0;
    const m = makeCard(isHeart ? heartPts[0] : notePts[0], {
      materials: isHeart ? heartMat : noteMat,
      paper, thickness: 0.035, edgeWidth: 0.03, folds: [],
    });
    m.scale.setScalar(0.75 + (i % 3) * 0.18);
    m.visible = false;
    T8.group.add(m);
    const ang = (i / 14) * Math.PI * 2;
    const rad = 2.8 + (i % 3) * 1.35;
    dynamicAnim.streamFloaters.push({
      mesh: m,
      ox: 0.4 + Math.cos(ang) * rad,
      oz: -0.4 + Math.sin(ang) * rad * 0.85,
      phase: i / 14,
      speed: 0.22 + (i % 4) * 0.04,
    });
  }
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildLiveTile });
})();
