// nana-popup / js / tiles-maid-drive.js
// 格 ⑦ 女仆店“次日光速倒闭”名场面 (可外开双扇正门) + 格 ⑧ 海滨盘山公路自驾风景
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { makeCard, boxFold } = P3;
const D = P2.draw2;
const { TILE_SPECS, PAL, drawLabel, paintHillCard } = window.NanaApp;

function buildMaidAndDriveTiles(ctx) {
  const { paper, dynamicAnim, nextSeed, addGlowRef, makeTile } = ctx;

  // =========================================================================
  // 格 7 (-1, 1): 女仆店“次日光速倒闭”名场面
  // =========================================================================
  {
    const T6 = makeTile(TILE_SPECS[6], ({ g, X, Z, ppu, washes, tornPoly, pathStrip }) => {
      g.fillStyle = '#f2e5d2';
      g.fillRect(0, 0, 512, 512);
      washes(['#f6d6de', '#ede0cc', '#f3e7d5']);
      tornPoly([[-6.2, -5.8], [5.8, -5.8], [5.8, 0.6], [-6.2, 0.6]], '#f8dde3');
      g.fillStyle = 'rgba(241, 168, 183, 0.38)';
      for (let gx = -5.5; gx <= 4.5; gx += 1.6) {
        for (let gz = -5.0; gz <= -0.2; gz += 1.6) {
          g.fillRect(X(gx), Z(gz), 0.8 * ppu, 0.8 * ppu);
        }
      }
      pathStrip([[-1.4, -9.0], [-4.8, -5.8], [-4.8, -0.2], [-2.4, 1.0], [0.3, -0.2], [2.6, 1.8], [6.2, 2.3], [9.0, 2.4]], 2.0, '#f7ece0');
    });

    const cafe = boxFold({
      w: 5.6, d: 3.2, wallH: 3.5, roofH: 1.85, overhang: 0.35,
      paper, seed: nextSeed(), print: { paper, thickness: 0.07, pxPerUnit: 40, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => {
          P.gradient('#fbf1ea', '#f4d9e0', 0.1); P.felt(0.9);
          P.layer((g) => {
            for (let i = 0; i < 8; i++) {
              g.fillStyle = i % 2 ? PAL.pink : PAL.cream;
              g.fillRect(-2.72 + i * 0.68, 2.38, 0.68, 0.68);
            }
          }, PAL.pink, { lip: 0.7 });
          P.layer((g) => g.fillRect(-0.84, 0.02, 1.68, 2.25), '#8c5360', { lip: 0.6 });
          P.layer((g) => g.fillRect(-0.72, 0.10, 1.44, 2.08), '#ffdf9e', { lip: 0.4 });
          P.layer((g) => { g.fillRect(-2.35, 0.82, 1.15, 1.20); g.fillRect(1.20, 0.82, 1.15, 1.20); }, '#ffd994', { lip: 0.6 });
          P.glow((g) => {
            g.fillRect(-2.25, 0.92, 0.95, 1.0);
            g.fillRect(1.30, 0.92, 0.95, 1.0);
            g.fillRect(-0.66, 0.18, 1.32, 1.94);
          });
        },
        gable: (P) => { P.gradient('#f8e4e8', '#ecc8d2', 0.2); P.felt(0.9); },
        roof: (P) => { P.fill('#e4889d'); P.felt(0.9); P.marks('scale', { color: '#c9687f', alpha: 0.55, size: 0.12 }); },
      },
    });
    addGlowRef(cafe);

    // 真实可外开的粉白女仆店双扇门
    const doorLeafPaint = (side) => (P) => {
      P.fill('#9a5866'); P.felt(0.8);
      P.layer((g) => g.fillRect(side < 0 ? 0.08 : -0.66, 0.16, 0.58, 1.92), '#ffe8ba', { lip: 0.5 });
      P.draw((g) => {
        g.fillStyle = PAL.gold;
        g.beginPath(); g.arc(side < 0 ? 0.62 : -0.62, 1.08, 0.06, 0, Math.PI * 2); g.fill();
      });
    };
    const maidDoorL = new THREE.Group();
    maidDoorL.position.set(-0.74, 0.04, 0.05);
    maidDoorL.add(makeCard([[0, 0], [0.74, 0], [0.74, 2.16], [0, 2.16]], {
      paint: doorLeafPaint(-1), paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 56, seed: nextSeed(), back: 'mirror', folds: [],
    }));
    const maidDoorR = new THREE.Group();
    maidDoorR.position.set(0.74, 0.04, 0.05);
    maidDoorR.add(makeCard([[-0.74, 0], [0, 0], [0, 2.16], [-0.74, 2.16]], {
      paint: doorLeafPaint(1), paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 56, seed: nextSeed(), back: 'mirror', folds: [],
    }));
    cafe.add(maidDoorL, maidDoorR);
    dynamicAnim.maidDoorL = maidDoorL;
    dynamicAnim.maidDoorR = maidDoorR;

    // 屋顶日月快转纸盘
    const dialStalk = makeCard([[-0.12, 0], [0.12, 0], [0.12, 1.85], [-0.12, 1.85]], {
      paint: (P) => { P.fill(PAL.gold); P.felt(0.7); },
      paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 36, seed: nextSeed(), folds: ['bottom'],
    });
    const dialWheel = new THREE.Group();
    dialWheel.position.set(0, 1.85, 0.06);
    const dialPts = P2.shape.ngon(24, 1.12);
    const dialCard = makeCard(dialPts, {
      paint: (P) => {
        P.fill('#f8d57a'); P.felt(0.7);
        P.layer((g) => { g.beginPath(); g.arc(0, 0, 1.15, Math.PI, Math.PI * 2); g.closePath(); g.fill(); }, PAL.indigo, { lip: 0.5 });
        P.draw((g) => {
          g.fillStyle = '#eb7c3a'; g.beginPath(); g.arc(0, 0.52, 0.34, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fff5cb'; g.beginPath(); g.arc(0, 0.52, 0.2, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#ffe998'; g.beginPath(); g.arc(0, -0.52, 0.32, 0, Math.PI * 2); g.fill();
          g.fillStyle = PAL.indigo; g.beginPath(); g.arc(0.14, -0.45, 0.26, 0, Math.PI * 2); g.fill();
        });
      },
      paper, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 48, seed: nextSeed(), back: 'mirror', folds: [],
    });
    dialWheel.add(dialCard);
    cafe.userData.ridge.add(dialStalk, dialWheel);
    dynamicAnim.maidDial = dialWheel;

    // 双面翻转大招牌 (♥ 女仆店 ♥ -> 已倒闭)
    const signPivot = new THREE.Group();
    signPivot.position.set(0, 0.15, 1.85);
    const signFacePts = [[-2.05, 0], [2.05, 0], [2.05, 1.28], [-2.05, 1.28]];
    const signFront = makeCard(signFacePts, {
      paint: (P) => {
        P.gradient('#fff2f5', '#f7ccd6', 0.1); P.felt(0.85);
        P.layer((g) => g.fillRect(-1.85, 0.14, 3.7, 1.0), PAL.pink, { lip: 0.7 });
        P.draw((g) => drawLabel(g, '♥ 女仆店 ♥', 0, 0.64, 0.56, '#6e283b'));
      },
      paper, thickness: 0.04, edgeWidth: 0.04, pxPerUnit: 64, seed: nextSeed(), back: 'kraft', folds: [],
    });
    signFront.position.z = 0.028;
    const signBack = makeCard(signFacePts, {
      paint: (P) => {
        P.gradient('#d43c32', '#b02820', 0.1); P.felt(0.85);
        P.layer((g) => g.fillRect(-1.85, 0.12, 3.7, 1.04), '#fff3d4', { lip: 0.7 });
        P.draw((g) => {
          drawLabel(g, '已 倒 闭', 0, 0.76, 0.62, '#c82a20');
          drawLabel(g, '次日停业 · 旺铺招租', 0, 0.30, 0.25, PAL.ink);
        });
      },
      paper, thickness: 0.04, edgeWidth: 0.04, pxPerUnit: 64, seed: nextSeed(), back: 'kraft', folds: [],
    });
    signBack.position.z = -0.028;
    signBack.rotation.y = Math.PI;
    signPivot.add(signFront, signBack);
    cafe.userData.ridge.add(signPivot);
    dynamicAnim.maidSign = signPivot;

    // 门前交叉封条
    const tapePts = [[-1.35, -0.18], [1.35, -0.18], [1.35, 0.18], [-1.35, 0.18]];
    const tapePaint = (P) => {
      P.fill('#f5d76e'); P.felt(0.7);
      P.layer((g) => {
        for (let k = -3; k <= 3; k++) g.fillRect(k * 0.42 - 0.1, -0.18, 0.18, 0.36);
      }, PAL.red, { lip: 0.4 });
      P.draw((g) => drawLabel(g, 'CLOSED · 封条', 0, 0, 0.22, PAL.ink));
    };
    const tapeA = makeCard(tapePts, { paint: tapePaint, paper, thickness: 0.036, edgeWidth: 0.03, pxPerUnit: 48, seed: nextSeed(), back: 'mirror', folds: [] });
    tapeA.position.set(0, 1.22, 0.09);
    tapeA.rotation.z = 0.42;
    tapeA.scale.setScalar(0.001);
    const tapeB = makeCard(tapePts, { paint: tapePaint, paper, thickness: 0.036, edgeWidth: 0.03, pxPerUnit: 48, seed: nextSeed(), back: 'mirror', folds: [] });
    tapeB.position.set(0, 1.22, 0.145);
    tapeB.rotation.z = -0.42;
    tapeB.scale.setScalar(0.001);
    cafe.add(tapeA, tapeB);
    dynamicAnim.maidTapeA = tapeA;
    dynamicAnim.maidTapeB = tapeB;

    T6.addPiece(null, null, { node: cafe, height: 5.4, lx: 0.3, lz: -2.4, yaw: 0.06 });

    const standeePiece = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.pink); D.rect(gg, -0.75, 0.12, 1.5, 2.1, 0.2);
      gg.fillStyle = ink(PAL.cream); D.rect(gg, -0.6, 0.3, 1.2, 1.72, 0.14);
      gg.fillStyle = ink('#6d3846'); D.rect(gg, -0.58, 0, 0.16, 0.25); D.rect(gg, 0.42, 0, 0.16, 0.25);
      gg.fillStyle = ink(PAL.pinkDeep, 'print'); D.ell(gg, 0, 1.32, 0.42, 0.32);
      gg.fillStyle = ink(PAL.coral, 'print'); D.ell(gg, 0, 0.72, 0.24, 0.18);
    }, { w: 1.7, h: 2.35, name: 'maid-standee' });
    const stH = T6.addPiece(standeePiece[0], standeePiece[1], { lx: 4.3, lz: -2.0, yaw: -0.25 });
    dynamicAnim.maidStandee = stH.pivot;

    const umbPole = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.wood); D.rect(gg, -0.14, 0, 0.28, 2.1, 0.06);
      gg.fillStyle = ink(PAL.cream); D.rect(gg, -1.05, 0.95, 2.1, 0.28, 0.1);
      gg.fillStyle = ink(PAL.pink);
      D.ell(gg, 0, 2.2, 1.75, 0.85);
      for (let k = -2; k <= 2; k++) D.ell(gg, k * 0.65, 1.95, 0.42, 0.26);
      gg.fillStyle = ink(PAL.cream, 'print');
      D.ell(gg, 0, 2.32, 0.56, 0.72);
      D.ell(gg, -1.1, 2.18, 0.34, 0.52);
      D.ell(gg, 1.1, 2.18, 0.34, 0.52);
    }, { w: 4.0, h: 3.3, name: 'cafe-umbrella' });
    T6.addPiece(umbPole[0], umbPole[1], { lx: -5.8, lz: 5.4, yaw: 0.2, cross: true });
    T6.addPiece(umbPole[0], umbPole[1], { lx: 5.6, lz: 5.8, yaw: -0.18, cross: true, scale: 0.92 });
    T6.addSakura(-7.6, -6.2, 0.90, 0);
    T6.addSakura(6.3, -4.8, 0.92, 1);
    T6.addBush(-7.2, 1.8, '#e396a8', 0.88, 0.15);
    T6.addBush(1.0, 5.8, PAL.sage, 0.95, -0.1);
    T6.addBush(-2.4, 5.8, '#eab0bd', 0.88, 0.12);
  }

  // =========================================================================
  // 格 8 (0, 1): 开自己的小轿车看风景 (海滨花坡盘山公路、海浪、风车、灯塔)
  // =========================================================================
  {
    const T7 = makeTile(TILE_SPECS[7], ({ g, washes, tornPoly, pathStrip }) => {
      g.fillStyle = '#efe3cb';
      g.fillRect(0, 0, 512, 512);
      washes(['#e6d8b9', '#f4e8d2', '#d7dfb9']);
      tornPoly([[-9.0, 4.2], [-3.0, 3.6], [2.5, 4.4], [9.0, 3.8], [9.0, 9.0], [-9.0, 9.0]], '#5ba9ac');
      tornPoly([[-9.0, 5.8], [9.0, 5.4], [9.0, 9.0], [-9.0, 9.0]], '#428a90', 'rgba(250,245,232,0.55)');
      pathStrip([[-9.0, 0.8], [-4.2, -0.4], [-1.0, -1.6], [3.5, 2.2], [9.0, 0.8]], 3.0, '#968d82', '#f7edd9');
    });

    const waveCols = ['#4b979c', '#6ab7b8', '#90cdc9'];
    waveCols.forEach((wc, i) => {
      const wPts = P2.shape.waves(T7.rng, { w: 14.5, h: 1.35 - i * 0.18, crests: 7 });
      const wh = T7.addPiece(wPts, (P) => {
        P.gradient(P2.shade(wc, 0.12), P2.shade(wc, -0.14), 0);
        P.felt(0.8);
        P.marks('wave', { color: PAL.cream, alpha: 0.72, size: 0.08 });
      }, { lx: 0, lz: 5.4 + i * 0.95, yaw: 0, sway: 0.35 });
      dynamicAnim.seaWaves.push({ hinge: wh, baseX: 0, phase: i * 1.4 });
    });

    const lighthouse = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.cream); D.poly(gg, [[-1.15, 0], [1.15, 0], [0.75, 4.6], [-0.75, 4.6]]);
      gg.fillStyle = ink(PAL.coral, 'print');
      D.poly(gg, [[-1.02, 1.1], [1.02, 1.1], [0.92, 2.1], [-0.92, 2.1]]);
      D.poly(gg, [[-0.86, 3.0], [0.86, 3.0], [0.78, 3.85], [-0.78, 3.85]]);
      gg.fillStyle = ink('#5a3d32'); D.rect(gg, -0.9, 4.55, 1.8, 0.25, 0.06);
      gg.fillStyle = ink(PAL.amber); D.rect(gg, -0.58, 4.78, 1.16, 0.95, 0.1);
      gg.fillStyle = ink(PAL.coral); D.poly(gg, [[-0.82, 5.7], [0.82, 5.7], [0, 6.45]]);
    }, { w: 2.5, h: 6.6, name: 'lighthouse' });
    T7.addPiece(lighthouse[0], (P) => { lighthouse[1](P); P.glow((g) => g.fillRect(-0.52, 4.82, 1.04, 0.86)); }, { lx: -5.4, lz: -5.2, yaw: 0.2, cross: true, glow: true });

    const millGroup = new THREE.Group();
    const millTower = makeCard([[-1.1, 0], [1.1, 0], [0.75, 4.2], [-0.75, 4.2]], {
      paint: (P) => {
        P.gradient(PAL.cream, '#e8dac2', 0.2); P.felt(0.9);
        P.layer((g) => { g.fillStyle = PAL.wood; g.fillRect(-0.35, 0.05, 0.7, 1.15); }, PAL.wood, { lip: 0.6 });
        P.layer((g) => { g.fillStyle = PAL.pink; g.beginPath(); g.arc(0, 3.6, 0.65, 0, Math.PI * 2); g.fill(); }, PAL.pink, { lip: 0.6 });
      },
      paper, thickness: 0.09, edgeWidth: 0.05, pxPerUnit: 40, seed: nextSeed(), folds: ['bottom'],
    });
    const blades = new THREE.Group();
    blades.position.set(0, 3.55, 0.18);
    const bladePts = [[-0.32, 0], [0.32, 0], [0.46, 2.25], [-0.46, 2.25]];
    const bladeMat = makeCard(bladePts, {
      paint: (P) => { P.fill('#f7e8d0'); P.felt(0.75); P.layer((g) => g.fillRect(-0.28, 0.35, 0.56, 1.7), PAL.pinkDeep, { lip: 0.5 }); },
      paper, thickness: 0.045, edgeWidth: 0.035, pxPerUnit: 40, seed: nextSeed(), back: 'mirror', folds: [],
    }).material;
    for (let k = 0; k < 4; k++) {
      const b = makeCard(bladePts, { materials: bladeMat, paper, thickness: 0.045, edgeWidth: 0.035, folds: [] });
      b.rotation.z = (k * Math.PI) / 2;
      blades.add(b);
    }
    millGroup.add(millTower, blades);
    T7.addPiece(null, null, { node: millGroup, height: 5.5, lx: 5.4, lz: -5.0, yaw: -0.22 });
    dynamicAnim.windmillBlades = blades;

    const h1 = P2.shape.hill(T7.rng, { w: 9.0, h: 3.1 });
    const h2 = P2.shape.hill(T7.rng, { w: 7.2, h: 2.2 });
    T7.addPiece(h1, paintHillCard('#97aa78', '#cfd9a8'), { lx: 0.2, lz: -6.2, yaw: 0 });
    T7.addPiece(h2, paintHillCard('#b4c188', '#f5d4db'), { lx: 0.6, lz: -4.8, yaw: 0.04 });
    T7.addSakura(-2.2, -5.0, 0.9, 1);
    T7.addSakura(2.6, -4.6, 0.88, 2);
    T7.addSakura(-6.8, -3.2, 0.82, 0);
    T7.addSakura(6.6, -2.6, 0.85, 1);
    T7.addBush(-3.4, 3.4, PAL.sage, 0.88, 0.15);
    T7.addBush(1.2, 3.6, '#eab2be', 0.85, -0.15);
    T7.addBush(-1.2, 3.6, '#a8b878', 0.82, 0.05);
  }
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildMaidAndDriveTiles });
})();
