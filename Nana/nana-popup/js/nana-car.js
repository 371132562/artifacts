// nana-popup / js / nana-car.js
// 萝娜专属奶白/樱粉可爱风 3D 纸艺小轿车 (宽敞开放驾驶舱 + 可真实外开的镜头侧车门 + 4 轮实转, 全程零穿模!)
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { makeCard } = P3;
const { NANA_PAL } = window.NanaApp;

function buildNanaCar(paper) {
  const car = new THREE.Group();
  car.name = 'nana-car';
  const body = new THREE.Group();
  car.add(body);
  const Tcar = 0.06;

  // 宽敞车身尺寸: 车宽 ±1.18, 车长 ±2.18, 给驾驶位萝娜四周留出充裕零穿模空间!
  const sidePts = [
    [-2.18, 0.45], [-2.12, 1.12], [-1.22, 1.24], [-0.90, 1.32],
    [1.02, 1.32], [1.36, 1.20], [2.14, 1.04], [2.20, 0.45],
  ];
  const sidePaint = (P) => {
    const { box } = P;
    P.gradient(NANA_PAL.carBody, NANA_PAL.creamWarm, 0.2);
    P.felt(0.9);
    P.layer((g) => {
      g.fillRect(box.x0 - 0.1, box.y0 + 0.24, box.w + 0.2, 0.26);
    }, NANA_PAL.carPink, { lip: 0.7, depth: 0.7 });
    P.layer((g) => {
      g.fillStyle = NANA_PAL.carTrim;
      g.fillRect(-0.74, 0.56, 0.04, 0.62);
      g.fillRect(0.76, 0.56, 0.04, 0.62);
      g.beginPath(); g.arc(0.36, 0.94, 0.07, 0, Math.PI * 2); g.fill();
    }, NANA_PAL.carTrim, { lip: 0.5, depth: 0.5 });
    P.draw((g) => {
      g.fillStyle = NANA_PAL.cape;
      g.beginPath(); g.arc(-0.08, 0.98, 0.06, 0, Math.PI * 2); g.arc(0.14, 0.98, 0.06, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff9f0';
      g.beginPath(); g.arc(0.03, 0.88, 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = NANA_PAL.cape;
      g.beginPath(); g.arc(-0.03, 0.9, 0.03, 0, Math.PI * 2); g.arc(0.09, 0.9, 0.03, 0, Math.PI * 2); g.fill();
    });
    P.layer((g) => {
      g.fillStyle = '#ffe594';
      g.beginPath(); g.arc(2.04, 0.82, 0.13, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e55c65';
      g.beginPath(); g.arc(-2.02, 0.84, 0.11, 0, Math.PI * 2); g.fill();
    }, '#ffe594', { lip: 0.5, depth: 0.5 });
    P.innerShade('#8b6852', { alpha: 0.25, blurPx: 8 });
  };

  // 北侧车门板 (+X, 背离镜头侧保持整板)
  const rightSide = makeCard(sidePts, { paint: sidePaint, paper, thickness: Tcar, edgeWidth: 0.05, pxPerUnit: 48, seed: 802, back: 'mirror', folds: [] });
  rightSide.rotation.y = -Math.PI / 2;
  rightSide.position.set(1.18, 0, 0);
  body.add(rightSide);

  // 南侧车体 (-X, 朝向镜头侧! 拆分为后翼子板 + 前翼子板 + 可真实向外打开的纸艺车门 doorPivot!)
  const panelPaint = (withLight) => (P) => {
    const { box } = P;
    P.gradient(NANA_PAL.carBody, NANA_PAL.creamWarm, 0.2);
    P.felt(0.9);
    P.layer((g) => g.fillRect(box.x0 - 0.1, 0.69, box.w + 0.2, 0.26), NANA_PAL.carPink, { lip: 0.7, depth: 0.7 });
    if (withLight === 'front') {
      P.layer((g) => { g.fillStyle = '#ffe594'; g.beginPath(); g.arc(box.x0 + 0.16, 0.82, 0.13, 0, Math.PI * 2); g.fill(); }, '#ffe594', { lip: 0.5 });
    } else if (withLight === 'rear') {
      P.layer((g) => { g.fillStyle = '#e55c65'; g.beginPath(); g.arc(box.x1 - 0.16, 0.84, 0.11, 0, Math.PI * 2); g.fill(); }, '#e55c65', { lip: 0.5 });
    } else {
      P.layer((g) => { g.fillStyle = NANA_PAL.carTrim; g.beginPath(); g.arc(0.42, 0.95, 0.075, 0, Math.PI * 2); g.fill(); }, NANA_PAL.carTrim, { lip: 0.5 });
      P.draw((g) => {
        g.fillStyle = NANA_PAL.cape;
        g.beginPath(); g.arc(-0.14, 0.98, 0.06, 0, Math.PI * 2); g.arc(0.08, 0.98, 0.06, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff9f0';
        g.beginPath(); g.arc(-0.03, 0.88, 0.14, 0, Math.PI * 2); g.fill();
        g.fillStyle = NANA_PAL.cape;
        g.beginPath(); g.arc(-0.09, 0.90, 0.03, 0, Math.PI * 2); g.arc(0.03, 0.90, 0.03, 0, Math.PI * 2); g.fill();
      });
    }
    P.innerShade('#8b6852', { alpha: 0.24, blurPx: 7 });
  };

  // 注意: rotation.y = +PI/2 时, 卡面局部 x 映射到车体 -z!
  const leftFrontFender = makeCard([[-2.18, 0.45], [-0.78, 0.45], [-0.78, 1.24], [-1.36, 1.20], [-2.14, 1.04]], {
    paint: panelPaint('front'), paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 48, seed: 821, back: 'mirror', folds: [],
  });
  leftFrontFender.rotation.y = Math.PI / 2;
  leftFrontFender.position.set(-1.18, 0, 0);
  body.add(leftFrontFender);

  const leftRearFender = makeCard([[0.78, 0.45], [2.18, 0.45], [2.12, 1.12], [1.22, 1.24], [0.78, 1.26]], {
    paint: panelPaint('rear'), paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 48, seed: 822, back: 'mirror', folds: [],
  });
  leftRearFender.rotation.y = Math.PI / 2;
  leftRearFender.position.set(-1.18, 0, 0);
  body.add(leftRearFender);

  // 可外开的镜头侧车门 (铰链位于前柱 x = -1.18, z = +0.76; doorOpen > 0 时向 -X 即镜头外侧敞开 70°!)
  const doorPivot = new THREE.Group();
  doorPivot.name = 'car-door-pivot';
  doorPivot.position.set(-1.18, 0, 0.76);
  body.add(doorPivot);
  const doorCard = makeCard([[0.0, 0.45], [1.52, 0.45], [1.52, 1.26], [0.0, 1.26]], {
    paint: panelPaint('door'), paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 48, seed: 823, back: 'mirror', folds: [],
  });
  doorCard.rotation.y = Math.PI / 2;
  doorPivot.add(doorCard);

  const frontPts = [[-1.14, 0.45], [1.14, 0.45], [1.10, 1.15], [-1.10, 1.15]];
  const frontCard = makeCard(frontPts, {
    paint: (P) => {
      P.gradient(NANA_PAL.carBody, NANA_PAL.creamWarm, 0);
      P.felt(0.8);
      P.layer((g) => g.fillRect(-1.08, 0.66, 2.16, 0.22), NANA_PAL.carPink, { lip: 0.6 });
      P.layer((g) => {
        g.fillStyle = '#ffe8a2';
        g.beginPath(); g.arc(-0.78, 0.84, 0.15, 0, Math.PI * 2); g.arc(0.78, 0.84, 0.15, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e7d5be';
        g.fillRect(-0.38, 0.58, 0.76, 0.18);
      }, '#ffe8a2', { lip: 0.6 });
      P.glow((g) => {
        g.beginPath(); g.arc(-0.78, 0.84, 0.13, 0, Math.PI * 2); g.arc(0.78, 0.84, 0.13, 0, Math.PI * 2); g.fill();
      });
    },
    paper, thickness: Tcar, edgeWidth: 0.05, pxPerUnit: 48, seed: 803, back: 'kraft', folds: [],
  });
  frontCard.position.set(0, 0, 2.16);
  body.add(frontCard);

  const rearCard = makeCard(frontPts, {
    paint: (P) => {
      P.gradient(NANA_PAL.carBody, NANA_PAL.creamWarm, 0);
      P.felt(0.8);
      P.layer((g) => g.fillRect(-1.08, 0.68, 2.16, 0.22), NANA_PAL.carPink, { lip: 0.6 });
      P.layer((g) => {
        g.fillStyle = '#e35c66';
        g.fillRect(-0.92, 0.74, 0.28, 0.16);
        g.fillRect(0.64, 0.74, 0.28, 0.16);
      }, '#e35c66', { lip: 0.5 });
      P.layer((g) => g.fillRect(-0.34, 0.56, 0.68, 0.22), '#faf2dc', { lip: 0.5 });
      P.draw((g) => {
        g.save();
        g.translate(0, 0.64);
        g.scale(1, -1);
        g.fillStyle = NANA_PAL.ink;
        g.font = 'bold 0.15px Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('NANA', 0, 0);
        g.restore();
      });
    },
    paper, thickness: Tcar, edgeWidth: 0.05, pxPerUnit: 48, seed: 804, back: 'kraft', folds: [],
  });
  rearCard.rotation.y = Math.PI;
  rearCard.position.set(0, 0, -2.16);
  body.add(rearCard);

  const deckCard = (w, d, col, y, z, tilt = 0, seed = 805) => {
    const pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
    const m = makeCard(pts, {
      paint: (P) => { P.fill(col); P.felt(0.8); P.innerShade('#8b6852', { alpha: 0.2, blurPx: 6 }); },
      paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 40, seed, back: 'kraft', folds: [],
    });
    m.rotation.x = -Math.PI / 2 + tilt;
    m.position.set(0, y, z);
    body.add(m);
    return m;
  };
  deckCard(2.26, 0.96, NANA_PAL.carBody, 1.14, 1.66, 0.08, 805);
  deckCard(2.26, 0.88, NANA_PAL.carPink, 1.18, -1.70, -0.05, 806);
  deckCard(2.20, 2.48, '#e6d6c3', 0.48, 0.0, 0, 807);

  const windOuter = [[-1.08, 0], [1.08, 0], [0.96, 1.02], [-0.96, 1.02]];
  const windHole = [[-0.86, 0.14], [0.86, 0.14], [0.76, 0.86], [-0.76, 0.86]];
  const windshield = makeCard(windOuter, {
    holes: [windHole],
    paint: (P) => { P.fill(NANA_PAL.carPink); P.felt(0.7); },
    paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 48, seed: 808, back: 'mirror', folds: ['bottom'],
  });
  windshield.position.set(0, 1.18, 1.16);
  windshield.rotation.x = -0.32;
  body.add(windshield);

  const seatPts = [[-0.58, 0], [0.58, 0], [0.52, 1.08], [-0.52, 1.08]];
  const seatBack = makeCard(seatPts, {
    paint: (P) => { P.gradient('#f6d7de', '#e8b6c2', 0); P.felt(0.7); },
    paper, thickness: Tcar, edgeWidth: 0.04, pxPerUnit: 40, seed: 809, back: 'mirror', folds: ['bottom'],
  });
  seatBack.position.set(0, 0.52, -1.04);
  seatBack.rotation.x = -0.14;
  body.add(seatBack);

  const steerPts = P2.shape.ngon(14, 0.26);
  const steerHole = P2.shape.ngon(12, 0.16);
  const steeringWheel = makeCard(steerPts, {
    holes: [steerHole],
    paint: (P) => { P.fill('#5c3d2e'); P.felt(0.6); },
    paper, thickness: 0.04, edgeWidth: 0.03, pxPerUnit: 56, seed: 810, back: 'mirror', folds: [],
  });
  steeringWheel.position.set(0, 1.40, 0.86);
  steeringWheel.rotation.x = -0.45;
  body.add(steeringWheel);

  const wheelPts = P2.shape.ngon(18, 0.52);
  const wheelPaint = (P) => {
    P.fill(NANA_PAL.tire);
    P.felt(0.7);
    P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.31, 0, Math.PI * 2); g.fill(); }, NANA_PAL.cream, { lip: 0.6, depth: 0.6 });
    P.layer((g) => {
      g.beginPath(); g.arc(0, 0, 0.14, 0, Math.PI * 2); g.fill();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        g.fillRect(Math.cos(a) * 0.16 - 0.03, Math.sin(a) * 0.16 - 0.03, 0.06, 0.06);
      }
    }, NANA_PAL.carPink, { lip: 0.5, depth: 0.5 });
  };
  const wheelMat = makeCard(wheelPts, { paint: wheelPaint, paper, thickness: 0.11, edgeWidth: 0.04, pxPerUnit: 56, seed: 811, back: 'mirror', folds: [] }).material;
  const wheels = [];
  for (const [wx, wz] of [[-1.26, 1.32], [1.26, 1.32], [-1.26, -1.32], [1.26, -1.32]]) {
    const wp = new THREE.Group();
    wp.position.set(wx, 0.52, wz);
    const wm = makeCard(wheelPts, { materials: wheelMat, paper, thickness: 0.11, edgeWidth: 0.04, folds: [] });
    wm.rotation.y = Math.PI / 2;
    wp.add(wm);
    car.add(wp);
    wheels.push(wp);
  }

  const seatAnchor = new THREE.Group();
  seatAnchor.position.set(0, 0.54, -0.18);
  body.add(seatAnchor);

  function driveUpdate(distTraveled, steerAngle = 0, time = 0, moving = false, doorOpen = 0) {
    const spin = distTraveled / 0.52;
    for (const w of wheels) w.rotation.x = spin;
    steeringWheel.rotation.z = -steerAngle * 2.2;
    doorPivot.rotation.y = doorOpen * 1.24;
    body.position.y = moving ? Math.abs(Math.sin(time * 14)) * 0.035 : 0;
    body.rotation.z = -steerAngle * 0.12;
  }

  return { group: car, body, seatAnchor, driveUpdate };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNanaCar });
})();
