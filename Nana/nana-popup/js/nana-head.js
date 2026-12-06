// nana-popup / js / nana-head.js
// 萝娜 (Nana) 共享圆润和纸 3D 头部: 四态表情贴图、3D 圆框银丝眼镜、折纸发冠、齐刘海、螺旋鬓发、两侧熊猫耳与波浪双马尾
(() => {
const THREE = window.THREE;
const {
  NANA_PAL, setGroupVisible, makeCanvasTex, applyOrigamiPaper, origamiShade, sculptTube,
} = window.NanaApp;

function buildNanaHead(body, paper, kit) {
  const { origamiMat, addMesh, mats, origamiPuffGeo, addBow3D } = kit;

  const headPivot = new THREE.Group();
  headPivot.name = 'head-pivot';
  headPivot.position.set(0, 1.94, 0);
  body.add(headPivot);

  // 圆润略带柔和多面和纸质感的 Q 版头骨 (phiStart = -PI/2 => u=0.5 精确正前方 +Z, UV 接缝藏在正背后 -Z!)
  const headBaseGeo = new THREE.SphereGeometry(0.46, 28, 20, -Math.PI / 2, Math.PI * 2);
  {
    const pos = headBaseGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const yn = y / 0.46;
      const zn = z / 0.46;
      const cheek = Math.exp(-Math.pow((yn + 0.25) / 0.36, 2)) * (0.5 + 0.5 * Math.max(0, zn));
      const chin = yn < -0.58 ? 1 - 0.07 * Math.pow((-0.58 - yn) / 0.42, 1.4) : 1;
      x *= (1.03 + 0.045 * cheek) * chin;
      y *= 0.96;
      z *= 0.96 + 0.025 * cheek;
      pos.setXYZ(i, x, y, z);
    }
  }
  const headGeo = origamiShade(headBaseGeo, 0.22);

  // 四态手工和纸水彩质感动漫脸蛋贴图 (normal / happy / cold / busy)
  function makeFaceTex(mode) {
    return makeCanvasTex(1024, 512, (g, W, H) => {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#f7e5d7');
      bg.addColorStop(0.55, NANA_PAL.skin);
      bg.addColorStop(1, '#f2d6c4');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // 发际线顶盖与后脑深色底 (严格留出正前整张脸 u ∈ [0.27, 0.73], y >= 0.34!)
      g.fillStyle = NANA_PAL.hair;
      g.fillRect(0, 0, W, H * 0.32);
      g.fillRect(0, 0, W * 0.26, H);
      g.fillRect(W * 0.74, 0, W * 0.26, H);

      const cx = W * 0.5;
      const eyeY = H * 0.54;
      const eyeDX = W * 0.062;

      // 水彩柔粉腮红
      for (const sx of [-1, 1]) {
        const bx = cx + sx * (eyeDX + W * 0.036);
        const by = eyeY + H * 0.095;
        const grad = g.createRadialGradient(bx, by, 2, bx, by, 44);
        grad.addColorStop(0, mode === 'cold' ? 'rgba(241, 136, 152, 0.60)' : mode === 'tired' ? 'rgba(200, 150, 166, 0.22)' : 'rgba(244, 154, 170, 0.46)');
        grad.addColorStop(1, 'rgba(244, 154, 170, 0)');
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(bx, by, 44, 24, 0, 0, Math.PI * 2);
        g.fill();
      }

      // 灵动琥珀金棕大眼
      for (const sx of [-1, 1]) {
        const ex = cx + sx * eyeDX;
        const ew = 33;
        const eh = 39;

        g.fillStyle = '#fffdf9';
        g.beginPath(); g.ellipse(ex, eyeY + 2, ew * 1.02, eh * 0.96, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = 'rgba(182, 134, 126, 0.22)';
        g.beginPath(); g.ellipse(ex, eyeY - eh * 0.45, ew * 1.0, eh * 0.45, 0, 0, Math.PI * 2); g.fill();

        const irisG = g.createLinearGradient(ex, eyeY - eh * 0.85, ex, eyeY + eh * 0.85);
        irisG.addColorStop(0.0, '#3a201b');
        irisG.addColorStop(0.32, '#643a28');
        irisG.addColorStop(0.68, '#d99534');
        irisG.addColorStop(1.0, '#fad670');
        g.fillStyle = irisG;
        g.beginPath(); g.ellipse(ex, eyeY + 2, ew * 0.86, eh * 0.86, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = 'rgba(255, 240, 170, 0.72)';
        g.beginPath(); g.ellipse(ex, eyeY + eh * 0.44, ew * 0.56, eh * 0.25, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = '#251517';
        g.beginPath(); g.ellipse(ex, eyeY + 1, ew * 0.38, eh * 0.42, 0, 0, Math.PI * 2); g.fill();

        if (mode === 'tired') {
          // 经典动漫失落无语半睁眼: 去掉元气大高光 + 平压上半眼睑 + 淡淡黑眼圈!
          g.fillStyle = 'rgba(255, 255, 255, 0.36)';
          g.beginPath(); g.arc(ex - 9, eyeY + 8, 4.5, 0, Math.PI * 2); g.fill();
          g.fillStyle = NANA_PAL.skin;
          g.fillRect(ex - ew * 1.15, eyeY - eh * 1.15, ew * 2.30, eh * 1.12);
          g.strokeStyle = '#2c1e24';
          g.lineWidth = 7.5;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(ex - ew * 1.05, eyeY - 2);
          g.lineTo(ex + ew * 1.05, eyeY - 2);
          g.stroke();
          // 淡淡熬夜青灰下眼袋
          g.strokeStyle = 'rgba(92, 98, 126, 0.42)';
          g.lineWidth = 4.2;
          g.beginPath();
          g.moveTo(ex - ew * 0.65, eyeY + eh * 0.88);
          g.quadraticCurveTo(ex, eyeY + eh * 1.12, ex + ew * 0.65, eyeY + eh * 0.88);
          g.stroke();
        } else {
          g.fillStyle = '#ffffff';
          g.beginPath(); g.ellipse(ex - 11, eyeY - 12, 10, 11, -0.25, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.arc(ex + 11, eyeY + 13, 5.5, 0, Math.PI * 2); g.fill();
          if (mode === 'happy') {
            g.beginPath(); g.arc(ex + 13, eyeY - 12, 4.5, 0, Math.PI * 2); g.fill();
          }

          g.strokeStyle = '#2c1e24';
          g.lineWidth = 7.5;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(ex - sx * (ew * 0.96), eyeY - eh * 0.28);
          g.quadraticCurveTo(ex, eyeY - eh * 1.18, ex + sx * (ew * 1.12), eyeY - eh * 0.24);
          g.stroke();

          g.strokeStyle = 'rgba(98, 62, 54, 0.55)';
          g.lineWidth = 2.6;
          g.beginPath();
          g.moveTo(ex - ew * 0.62, eyeY + eh * 0.78);
          g.quadraticCurveTo(ex, eyeY + eh * 1.0, ex + ew * 0.62, eyeY + eh * 0.78);
          g.stroke();
        }

        g.fillStyle = '#7e4848';
        g.beginPath(); g.arc(ex + sx * (ew * 0.95), eyeY + eh * 0.72, 3.4, 0, Math.PI * 2); g.fill();

        g.strokeStyle = '#3c3138';
        g.lineWidth = 4;
        g.beginPath();
        if (mode === 'cold' || mode === 'tired') {
          g.moveTo(ex - sx * 18, eyeY - eh * 1.38);
          g.quadraticCurveTo(ex, eyeY - eh * 1.34, ex + sx * 18, eyeY - eh * 1.12);
        } else if (mode === 'busy') {
          g.moveTo(ex - sx * 18, eyeY - eh * 1.10);
          g.quadraticCurveTo(ex, eyeY - eh * 1.24, ex + sx * 18, eyeY - eh * 1.40);
        } else if (mode === 'tired') {
        // 无语失落一字微撇小嘴
        g.fillStyle = 'rgba(196, 138, 122, 0.36)';
        g.beginPath(); g.arc(cx, noseY, 2.2, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#7e4e56';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 14, noseY + 28);
        g.quadraticCurveTo(cx, noseY + 24, cx + 14, noseY + 28);
        g.stroke();
      } else {
          g.moveTo(ex - sx * 18, eyeY - eh * 1.24);
          g.quadraticCurveTo(ex, eyeY - eh * 1.46, ex + sx * 18, eyeY - eh * 1.28);
        }
        g.stroke();
      }

      if (mode === 'busy') {
        const dx = cx + eyeDX + 44, dy = eyeY - 36;
        g.fillStyle = '#a8ddf0';
        g.beginPath();
        g.moveTo(dx, dy - 16);
        g.quadraticCurveTo(dx + 11, dy + 2, dx, dy + 12);
        g.quadraticCurveTo(dx - 11, dy + 2, dx, dy - 16);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(dx - 3, dy, 2.8, 0, Math.PI * 2); g.fill();
      }

      if (mode === 'tired') {
        // 额头上部经典二次元蓝灰阴影 + 垂落小黑线
        const shadeG = g.createLinearGradient(0, H * 0.30, 0, H * 0.53);
        shadeG.addColorStop(0, 'rgba(38, 46, 72, 0.42)');
        shadeG.addColorStop(1, 'rgba(38, 46, 72, 0)');
        g.fillStyle = shadeG;
        g.fillRect(W * 0.28, H * 0.30, W * 0.44, H * 0.23);
        for (const ox of [-58, -32, -8, 18, 44, 66]) {
          const lg = g.createLinearGradient(0, H * 0.33, 0, H * 0.51);
          lg.addColorStop(0, 'rgba(28, 32, 48, 0.85)');
          lg.addColorStop(1, 'rgba(28, 32, 48, 0)');
          g.strokeStyle = lg;
          g.lineWidth = 3.5;
          g.beginPath(); g.moveTo(cx + ox, H * 0.33); g.lineTo(cx + ox, H * 0.51); g.stroke();
        }
      }

      const noseY = eyeY + H * 0.088;
      if (mode === 'cold') {
        // 发烧委屈大红鼻头 + 泪光小委屈嘴!
        const ng = g.createRadialGradient(cx, noseY, 3, cx, noseY, 26);
        ng.addColorStop(0, 'rgba(235, 86, 102, 0.92)');
        ng.addColorStop(0.55, 'rgba(235, 102, 118, 0.55)');
        ng.addColorStop(1, 'rgba(235, 102, 118, 0)');
        g.fillStyle = ng;
        g.beginPath(); g.ellipse(cx, noseY, 26, 18, 0, 0, Math.PI * 2); g.fill();
        // 眼角两颗晶莹委屈小泪珠
        g.fillStyle = '#c4ecff';
        g.beginPath(); g.arc(cx - eyeDX - 26, eyeY + 28, 7.5, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + eyeDX + 26, eyeY + 28, 7.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx - eyeDX - 28, eyeY + 25, 3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + eyeDX + 24, eyeY + 25, 3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#a45458';
        g.lineWidth = 4.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 12, noseY + 26);
        g.quadraticCurveTo(cx - 4, noseY + 20, cx, noseY + 25);
        g.quadraticCurveTo(cx + 4, noseY + 30, cx + 12, noseY + 24);
        g.stroke();
      } else if (mode === 'happy') {
        g.fillStyle = 'rgba(196, 138, 122, 0.45)';
        g.beginPath(); g.arc(cx, noseY, 2.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#dc767e';
        g.beginPath();
        g.moveTo(cx - 16, noseY + 20);
        g.quadraticCurveTo(cx, noseY + 22, cx + 16, noseY + 20);
        g.quadraticCurveTo(cx + 12, noseY + 38, cx, noseY + 38);
        g.quadraticCurveTo(cx - 12, noseY + 38, cx - 16, noseY + 20);
        g.fill();
        g.fillStyle = '#f5a8b0';
        g.beginPath(); g.ellipse(cx, noseY + 33, 8, 4.5, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#9c4c52';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(cx - 16, noseY + 20);
        g.quadraticCurveTo(cx, noseY + 24, cx + 16, noseY + 20);
        g.stroke();
      } else if (mode === 'busy') {
        g.fillStyle = 'rgba(196, 138, 122, 0.45)';
        g.beginPath(); g.arc(cx, noseY, 2.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d8767d';
        g.beginPath(); g.ellipse(cx, noseY + 27, 10, 7.5, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#9b4b50';
        g.lineWidth = 2.8;
        g.stroke();
      } else if (mode === 'tired') {
        // 无语失落一字微撇小嘴
        g.fillStyle = 'rgba(196, 138, 122, 0.36)';
        g.beginPath(); g.arc(cx, noseY, 2.2, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#7e4e56';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 14, noseY + 28);
        g.quadraticCurveTo(cx, noseY + 24, cx + 14, noseY + 28);
        g.stroke();
      } else {
        g.fillStyle = 'rgba(196, 138, 122, 0.42)';
        g.beginPath(); g.arc(cx, noseY, 2.3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#a8575c';
        g.lineWidth = 4.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 13, noseY + 23);
        g.quadraticCurveTo(cx, noseY + 31, cx + 13, noseY + 23);
        g.stroke();
      }

      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.24, tileSize: 256 });
    });
  }

  const faceMats = {
    normal: origamiMat('#ffffff', { map: makeFaceTex('normal'), normalScale: 0.28 }),
    happy: origamiMat('#ffffff', { map: makeFaceTex('happy'), normalScale: 0.28 }),
    cold: origamiMat('#ffffff', { map: makeFaceTex('cold'), normalScale: 0.28 }),
    busy: origamiMat('#ffffff', { map: makeFaceTex('busy'), normalScale: 0.28 }),
    tired: origamiMat('#ffffff', { map: makeFaceTex('tired'), normalScale: 0.28 }),
  };

  const headMesh = addMesh(headGeo, faceMats.normal, headPivot, { y: 0.44, name: 'nana-head' });

  // 职场专属: 3D 圆框银丝眼镜 (仅在 work 穿搭时可见!)
  const workGlasses = new THREE.Group();
  workGlasses.name = 'work-glasses';
  headPivot.add(workGlasses);
  const rimGeo = origamiShade(new THREE.TorusGeometry(0.118, 0.0115, 8, 20), 0.35);
  for (const side of [-1, 1]) {
    addMesh(rimGeo, mats.silverWire, workGlasses, {
      x: side * 0.174, y: 0.382, z: 0.452, ry: side * 0.24, name: `glasses-rim-${side}`,
    });
    const templeGeo = sculptTube([
      [side * 0.285, 0.392, 0.422],
      [side * 0.395, 0.402, 0.285],
      [side * 0.442, 0.408, 0.08],
    ], { tubularSegments: 10, radialSegments: 6, rxFn: () => 0.0085, crease: 0.35 });
    addMesh(templeGeo, mats.silverWire, workGlasses, { name: `glasses-temple-${side}` });
  }
  const bridgeGeo = sculptTube([
    [-0.062, 0.392, 0.476],
    [0, 0.408, 0.490],
    [0.062, 0.392, 0.476],
  ], { tubularSegments: 8, radialSegments: 6, rxFn: () => 0.009, crease: 0.35 });
  addMesh(bridgeGeo, mats.silverWire, workGlasses, { name: 'glasses-bridge' });
  setGroupVisible(workGlasses, false);

  // 脖子
  const neckGeo = origamiShade(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 12), 0.45);
  addMesh(neckGeo, mats.skin, body, { y: 1.94, name: 'nana-neck' });

  // 折纸雕塑感顶发帽 (严格保留发顶正中干干净净, 绝不放头顶熊猫!)
  const hairCapTex = makeCanvasTex(512, 256, (g, W, H) => {
    g.fillStyle = NANA_PAL.hair;
    g.fillRect(0, 0, W, H);
    const hi = g.createLinearGradient(0, H * 0.20, 0, H * 0.38);
    hi.addColorStop(0, 'rgba(132, 120, 152, 0)');
    hi.addColorStop(0.5, 'rgba(146, 134, 168, 0.46)');
    hi.addColorStop(1, 'rgba(132, 120, 152, 0)');
    g.fillStyle = hi;
    g.fillRect(0, H * 0.20, W, H * 0.18);
    applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.42, foldCols: 16, foldAlpha: 0.26 });
  });
  const mHairCap = origamiMat('#ffffff', { map: hairCapTex, normalScale: 0.56 });

  const capGeo = origamiShade(new THREE.SphereGeometry(0.495, 16, 10, -Math.PI / 2, Math.PI * 2, 0, Math.PI * 0.56), 0.72);
  addMesh(capGeo, mHairCap, headPivot, { y: 0.47, z: -0.025, rx: -0.26, sx: 1.04, sy: 0.99, sz: 1.03, name: 'hair-crown' });

  // 后脑饱满折纸弧盖 (严格只在正后半球 phi ∈ [PI, 2*PI] => z <= 0, 绝对不会遮挡正面脸颊与眼睛!)
  const backCapGeo = origamiShade(new THREE.SphereGeometry(0.49, 12, 10, Math.PI, Math.PI, Math.PI * 0.20, Math.PI * 0.74), 0.74);
  addMesh(backCapGeo, mHairCap, headPivot, { y: 0.44, z: -0.02, ry: 0, sx: 1.03, sy: 0.98, sz: 1.02, name: 'hair-back-cap' });

  // 7 缕立体折纸分缕齐刘海
  const bangSpecs = [
    { x0: -0.34, x1: -0.39, z0: 0.26, z1: 0.34, yEnd: 0.44, w: 0.088 },
    { x0: -0.22, x1: -0.24, z0: 0.36, z1: 0.44, yEnd: 0.52, w: 0.084 },
    { x0: -0.10, x1: -0.11, z0: 0.41, z1: 0.47, yEnd: 0.54, w: 0.080 },
    { x0: 0.00,  x1: 0.00,  z0: 0.42, z1: 0.48, yEnd: 0.55, w: 0.084 },
    { x0: 0.10,  x1: 0.11,  z0: 0.41, z1: 0.47, yEnd: 0.54, w: 0.080 },
    { x0: 0.22,  x1: 0.24,  z0: 0.36, z1: 0.44, yEnd: 0.52, w: 0.084 },
    { x0: 0.34,  x1: 0.39,  z0: 0.26, z1: 0.34, yEnd: 0.44, w: 0.088 },
  ];
  for (const b of bangSpecs) {
    const bangGeo = sculptTube([
      [b.x0 * 0.52, 0.87, 0.08],
      [b.x0 * 0.90, 0.77, b.z0 * 0.92],
      [b.x1,        0.64, b.z1],
      [b.x1 * 1.02, b.yEnd, b.z1 * 0.95],
    ], {
      tubularSegments: 10,
      radialSegments: 6,
      rxFn: (u) => b.w * (0.45 + 0.72 * Math.sin(u * Math.PI * 0.85)) * (1 - 0.65 * Math.pow(u, 2.2)),
      ryFn: (u) => b.w * 0.42 * (0.55 + 0.48 * Math.sin(u * Math.PI)) * (1 - 0.55 * u),
      upHint: [0, 0, 1],
      crease: 0.82,
    });
    addMesh(bangGeo, mats.hair, headPivot, { name: 'hair-bang' });
  }

  // 两侧圆润折纸螺旋小卷鬓发 + 樱粉内挑染丝
  for (const side of [-1, 1]) {
    const lockPts = [
      [side * 0.38, 0.66, 0.15],
      [side * 0.44, 0.45, 0.23],
      [side * 0.41, 0.25, 0.25],
      [side * 0.35, 0.12, 0.27],
      [side * 0.40, 0.03, 0.20],
      [side * 0.33, -0.05, 0.25],
    ];
    addMesh(sculptTube(lockPts, {
      tubularSegments: 16, radialSegments: 6,
      rxFn: (u) => 0.072 * (1 - 0.48 * u),
      ryFn: (u) => 0.050 * (1 - 0.45 * u),
      crease: 0.80,
    }), mats.hair, headPivot, { name: `sidelock-${side}` });

    const pinkLockPts = [
      [side * 0.36, 0.56, 0.13],
      [side * 0.40, 0.34, 0.18],
      [side * 0.35, 0.15, 0.20],
      [side * 0.32, 0.01, 0.17],
    ];
    addMesh(sculptTube(pinkLockPts, {
      tubularSegments: 12, radialSegments: 5,
      rxFn: (u) => 0.038 * (1 - 0.5 * u),
      crease: 0.82,
    }), mats.hairPink, headPivot, { name: `sidelock-pink-${side}` });
  }

  // 两侧毛绒圆滚滚折纸熊猫耳朵发饰 + 珊瑚红折纸丝带蝴蝶结
  for (const side of [-1, 1]) {
    const earG = new THREE.Group();
    earG.position.set(side * 0.35, 0.80, 0.03);
    earG.rotation.set(0.06, side * 0.14, -side * 0.42);
    headPivot.add(earG);

    addMesh(origamiPuffGeo, mats.cape, earG, { sx: 0.185, sy: 0.175, sz: 0.115, name: `panda-ear-${side}` });
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      addMesh(origamiPuffGeo, mats.cape, earG, {
        x: Math.cos(a) * 0.115, y: Math.sin(a) * 0.108, z: -0.01,
        sx: 0.088, sy: 0.085, sz: 0.085,
      });
    }
    addMesh(origamiPuffGeo, mats.cream, earG, { x: -side * 0.008, y: -0.012, z: 0.068, sx: 0.118, sy: 0.112, sz: 0.072 });
    addBow3D(earG, mats.ribbon, {
      x: side * 0.16, y: -0.05, z: 0.04, s: 0.115, rz: side * 0.32, tails: true,
    });
  }

  // 左右 3D 蓬松折纸波浪高双马尾
  function buildTwinTail3D(side) {
    const grp = new THREE.Group();
    grp.name = `twintail-3d-${side}`;

    addMesh(origamiPuffGeo, mats.hair, grp, { x: side * 0.02, y: -0.02, z: 0, sx: 0.135, sy: 0.13, sz: 0.12 });

    const mainPts = [
      [0, 0, 0],
      [side * 0.18, -0.06, -0.05],
      [side * 0.30, -0.34, -0.10],
      [side * 0.19, -0.66, -0.02],
      [side * 0.34, -0.96, -0.12],
      [side * 0.24, -1.24, -0.04],
      [side * 0.12, -1.36, 0.02],
    ];
    addMesh(sculptTube(mainPts, {
      tubularSegments: 22, radialSegments: 7,
      rxFn: (u) => 0.132 * Math.sin(Math.pow(u, 0.55) * Math.PI * 0.92 + 0.22) * (1 - 0.52 * u),
      ryFn: (u) => 0.105 * Math.sin(Math.pow(u, 0.55) * Math.PI * 0.92 + 0.22) * (1 - 0.52 * u),
      crease: 0.80,
    }), mats.hair, grp, { name: `twintail-main-${side}` });

    const outerPts = [
      [side * 0.05, -0.04, -0.04],
      [side * 0.26, -0.22, -0.14],
      [side * 0.38, -0.52, -0.08],
      [side * 0.27, -0.82, -0.16],
      [side * 0.40, -1.08, -0.08],
      [side * 0.31, -1.28, 0.0],
    ];
    addMesh(sculptTube(outerPts, {
      tubularSegments: 20, radialSegments: 6,
      rxFn: (u) => 0.084 * (0.6 + 0.5 * Math.sin(u * Math.PI)) * (1 - 0.58 * u),
      ryFn: (u) => 0.068 * (0.6 + 0.5 * Math.sin(u * Math.PI)) * (1 - 0.58 * u),
      crease: 0.82,
    }), mats.hairDeep, grp);

    const pinkPts = [
      [side * 0.04, -0.12, 0.02],
      [side * 0.17, -0.40, 0.02],
      [side * 0.11, -0.72, 0.04],
      [side * 0.23, -1.00, 0.01],
      [side * 0.14, -1.24, 0.06],
      [side * 0.06, -1.32, 0.08],
    ];
    addMesh(sculptTube(pinkPts, {
      tubularSegments: 18, radialSegments: 6,
      rxFn: (u) => 0.070 * (0.55 + 0.55 * Math.sin(u * Math.PI)) * (1 - 0.5 * u),
      ryFn: (u) => 0.052 * (0.55 + 0.55 * Math.sin(u * Math.PI)) * (1 - 0.5 * u),
      crease: 0.82,
    }), mats.hairPink, grp, { name: `twintail-pink-${side}` });

    const ribPts = [
      [side * 0.10, -0.05, 0.06],
      [side * 0.28, -0.26, 0.05],
      [side * 0.26, -0.52, -0.14],
      [side * 0.18, -0.74, 0.08],
      [side * 0.34, -0.96, 0.02],
      [side * 0.30, -1.16, -0.08],
    ];
    addMesh(sculptTube(ribPts, {
      tubularSegments: 18, radialSegments: 4,
      rxFn: () => 0.025, ryFn: () => 0.008, crease: 0.88,
    }), mats.ribbon, grp);

    return grp;
  }

  const tailL = buildTwinTail3D(-1);
  tailL.position.set(-0.42, 0.72, -0.10);
  headPivot.add(tailL);

  const tailR = buildTwinTail3D(1);
  tailR.position.set(0.42, 0.72, -0.10);
  headPivot.add(tailR);

  // 后披折纸黑长直发幕 + 粉色内挑染
  const backHairPivot = new THREE.Group();
  backHairPivot.position.set(0, 2.16, -0.24);
  body.add(backHairPivot);

  const backHairSpecs = [
    { x0: -0.28, x1: -0.38, z1: -0.20, len: 1.12, r: 0.115, mat: mats.hair },
    { x0: -0.14, x1: -0.18, z1: -0.25, len: 1.18, r: 0.125, mat: mats.hair },
    { x0: 0.00,  x1: 0.00,  z1: -0.27, len: 1.22, r: 0.13,  mat: mats.hair },
    { x0: 0.14,  x1: 0.18,  z1: -0.25, len: 1.18, r: 0.125, mat: mats.hair },
    { x0: 0.28,  x1: 0.38,  z1: -0.20, len: 1.12, r: 0.115, mat: mats.hair },
    { x0: -0.24, x1: -0.34, z1: -0.14, len: 1.04, r: 0.068, mat: mats.hairPink },
    { x0: 0.24,  x1: 0.34,  z1: -0.14, len: 1.04, r: 0.068, mat: mats.hairPink },
  ];
  for (const s of backHairSpecs) {
    addMesh(sculptTube([
      [s.x0, 0.06, 0.0],
      [s.x0 * 1.06, -s.len * 0.32, s.z1 * 0.65],
      [s.x1 * 0.94, -s.len * 0.72, s.z1 * 0.95],
      [s.x1, -s.len, s.z1 * 0.85],
    ], {
      tubularSegments: 12, radialSegments: 6,
      rxFn: (u) => s.r * (0.75 + 0.35 * Math.sin(u * Math.PI * 0.75)) * (1 - 0.55 * Math.pow(u, 2.0)),
      ryFn: (u) => s.r * 0.54 * (0.8 + 0.25 * Math.sin(u * Math.PI * 0.75)) * (1 - 0.5 * Math.pow(u, 2.0)),
      upHint: [0, 0, 1],
      crease: 0.80,
    }), s.mat, backHairPivot, { name: 'back-hair-lock' });
  }

  return { headPivot, headMesh, faceMats, workGlasses, tailL, tailR, backHairPivot };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNanaHead });
})();
