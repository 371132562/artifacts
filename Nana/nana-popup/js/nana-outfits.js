// nana-popup / js / nana-outfits.js
// 萝娜 (Nana) 4 套立体折纸穿搭: portrait(立绘中华洛丽塔) / work(白衬衣+西装裙+黑丝) / cold(感冒毛毯+纸巾) / casual(樱粉日常+熊猫包)
(() => {
const THREE = window.THREE;
const {
  NANA_PAL, makeCanvasTex, applyOrigamiPaper, origamiShade, sculptTube, makeLathe, makeCurvedMantle,
} = window.NanaApp;

function buildNanaOutfits(body, paper, kit) {
  const { origamiMat, addMesh, mats, origamiPuffGeo, origamiSmoothBallGeo, addMiniPanda3D, addBow3D } = kit;

  const outfits = {};
  const armPivotsByOutfit = {};
  const legPivotsByOutfit = {};

  function buildLeg3D(style, sideIndex) {
    const hip = new THREE.Group();
    const side = sideIndex === 0 ? -1 : 1;

    const legTex = makeCanvasTex(256, 256, (g, W, H) => {
      if (style === 'cold') {
        g.fillStyle = NANA_PAL.cream;
        g.fillRect(0, 0, W, H);
        g.fillStyle = NANA_PAL.pink;
        for (let y = 36; y < H; y += 44) g.fillRect(0, y, W, 18);
      } else if (style === 'work') {
        const tg = g.createLinearGradient(0, 0, W, 0);
        tg.addColorStop(0.0, NANA_PAL.tightsBase);
        tg.addColorStop(0.24, '#473a3e');
        tg.addColorStop(0.50, NANA_PAL.tightsSheer);
        tg.addColorStop(0.76, '#473a3e');
        tg.addColorStop(1.0, NANA_PAL.tightsBase);
        g.fillStyle = tg;
        g.fillRect(0, 0, W, H);
        const knee = g.createRadialGradient(W * 0.5, H * 0.36, 6, W * 0.5, H * 0.36, 74);
        knee.addColorStop(0, 'rgba(210, 168, 152, 0.22)');
        knee.addColorStop(1, 'rgba(210, 168, 152, 0)');
        g.fillStyle = knee;
        g.fillRect(0, 0, W, H);
      } else {
        const sockTop = style === 'portrait' ? H * 0.42 : H * 0.58;
        g.fillStyle = NANA_PAL.skin;
        g.fillRect(0, 0, W, sockTop);
        g.fillStyle = NANA_PAL.cream;
        g.fillRect(0, sockTop, W, H - sockTop);
        g.fillStyle = '#d9c4ad';
        g.fillRect(0, sockTop, W, 6);
        if (style === 'portrait') {
          const fx = side < 0 ? W * 0.25 : W * 0.75;
          const fy = sockTop + 28;
          g.fillStyle = NANA_PAL.ribbon;
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            g.beginPath(); g.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 0, Math.PI * 2); g.fill();
          }
          g.fillStyle = NANA_PAL.gold;
          g.beginPath(); g.arc(fx, fy, 5.5, 0, Math.PI * 2); g.fill();
        }
      }
      applyOrigamiPaper(g, W, H, {
        sheet: paper?.sheet,
        grainAlpha: style === 'work' ? 0.30 : 0.36,
        foldCols: 10,
        foldAlpha: style === 'work' ? 0.12 : 0.14,
      });
    });
    const mLeg = origamiMat('#ffffff', { map: legTex, normalScale: 0.44 });

    const legGeo = makeLathe([
      [0.01, -0.76], [0.074, -0.75], [0.082, -0.54], [0.094, -0.34],
      [0.106, -0.14], [0.108, -0.02], [0.01, 0.02],
    ], { segments: 10, crease: 0.62 });
    addMesh(legGeo, mLeg, hip, { name: `${style}-leg-${sideIndex}` });

    if (style === 'portrait') {
      const bootTex = makeCanvasTex(256, 128, (g, W, H) => {
        g.fillStyle = NANA_PAL.creamWarm;
        g.fillRect(0, 0, W, H);
        g.strokeStyle = NANA_PAL.cape;
        g.lineWidth = 6;
        const bx = W * 0.5;
        for (const ly of [34, 64, 94]) {
          g.beginPath(); g.moveTo(bx - 16, ly - 10); g.lineTo(bx + 16, ly + 10); g.stroke();
          g.beginPath(); g.moveTo(bx + 16, ly - 10); g.lineTo(bx - 16, ly + 10); g.stroke();
        }
        applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.42, foldCols: 10, foldAlpha: 0.16 });
      });
      const mBoot = origamiMat('#ffffff', { map: bootTex, normalScale: 0.56 });
      const bootShaft = makeLathe([
        [0.01, -0.84], [0.106, -0.84], [0.102, -0.74], [0.096, -0.60], [0.01, -0.60],
      ], { segments: 10, crease: 0.72 });
      addMesh(bootShaft, mBoot, hip);
      addMesh(origamiPuffGeo, mats.creamWarm, hip, { y: -0.78, z: 0.055, sx: 0.108, sy: 0.072, sz: 0.145 });
      const soleGeo = origamiShade(new THREE.CylinderGeometry(0.11, 0.115, 0.032, 10), 0.75);
      addMesh(soleGeo, mats.cape, hip, { y: -0.844, z: 0.035, sx: 1.0, sy: 1.0, sz: 1.32 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        addMesh(origamiPuffGeo, mats.cream, hip, {
          x: Math.cos(a) * 0.092, y: -0.585, z: Math.sin(a) * 0.092,
          sx: 0.048, sy: 0.044, sz: 0.048,
        });
      }
    } else if (style === 'work') {
      addMesh(origamiPuffGeo, mats.workShoe, hip, { y: -0.785, z: 0.048, sx: 0.100, sy: 0.068, sz: 0.144 });
      addMesh(origamiSmoothBallGeo, mats.silverWire, hip, { y: -0.742, z: 0.112, sx: 0.026, sy: 0.015, sz: 0.018 });
      const soleGeo = origamiShade(new THREE.CylinderGeometry(0.102, 0.106, 0.026, 10), 0.75);
      addMesh(soleGeo, mats.cape, hip, { y: -0.847, z: 0.036, sz: 1.34 });
    } else if (style === 'cold') {
      addMesh(origamiPuffGeo, mats.blanketPink, hip, { y: -0.79, z: 0.052, sx: 0.118, sy: 0.072, sz: 0.155 });
      addMesh(origamiPuffGeo, mats.cream, hip, { y: -0.745, z: 0.02, sx: 0.105, sy: 0.042, sz: 0.115 });
    } else {
      addMesh(origamiPuffGeo, mats.cream, hip, { y: -0.785, z: 0.05, sx: 0.106, sy: 0.072, sz: 0.148 });
      addMesh(origamiPuffGeo, mats.pinkDeep, hip, { y: -0.76, z: 0.105, sx: 0.068, sy: 0.038, sz: 0.055 });
      const soleGeo = origamiShade(new THREE.CylinderGeometry(0.108, 0.112, 0.028, 10), 0.75);
      addMesh(soleGeo, mats.creamWarm, hip, { y: -0.846, z: 0.04, sz: 1.35 });
    }

    return hip;
  }

  function buildArm3D(style, sideIndex, handPropBuilder = null) {
    const sh = new THREE.Group();
    let sleeveGeo, sleeveMat;

    if (style === 'portrait') {
      const sleeveTex = makeCanvasTex(256, 256, (g, W, H) => {
        g.fillStyle = NANA_PAL.cream;
        g.fillRect(0, 0, W, H);
        const sg = g.createLinearGradient(0, 0, 0, H);
        sg.addColorStop(0, 'rgba(218, 194, 172, 0.26)');
        sg.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        sg.addColorStop(1, 'rgba(218, 194, 172, 0.30)');
        g.fillStyle = sg;
        g.fillRect(0, 0, W, H);
        g.strokeStyle = NANA_PAL.ribbon;
        g.lineWidth = 7;
        for (const cx of [W * 0.25, W * 0.5, W * 0.75]) {
          for (const ry of [H * 0.28, H * 0.50, H * 0.70]) {
            g.beginPath(); g.moveTo(cx - 26, ry - 18); g.lineTo(cx + 26, ry + 18); g.stroke();
            g.beginPath(); g.moveTo(cx + 26, ry - 18); g.lineTo(cx - 26, ry + 18); g.stroke();
          }
        }
        g.fillStyle = NANA_PAL.gold;
        for (const cx of [W * 0.25, W * 0.5, W * 0.75]) {
          for (const ry of [H * 0.28, H * 0.50, H * 0.70]) {
            g.beginPath(); g.arc(cx - 24, ry, 5.5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.arc(cx + 24, ry, 5.5, 0, Math.PI * 2); g.fill();
          }
        }
        applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.42, foldCols: 10, foldRows: 3, foldAlpha: 0.18 });
      });
      sleeveMat = origamiMat('#ffffff', { map: sleeveTex, normalScale: 0.54 });
      sleeveGeo = makeLathe([
        [0.01, -0.54], [0.085, -0.53], [0.128, -0.44], [0.120, -0.28],
        [0.092, -0.14], [0.106, -0.04], [0.01, 0.04],
      ], { segments: 10, crease: 0.72 });
      addMesh(sleeveGeo, sleeveMat, sh, { name: `portrait-arm-${sideIndex}` });
      addMesh(origamiPuffGeo, mats.cream, sh, { y: -0.03, sx: 0.12, sy: 0.095, sz: 0.12 });
    } else {
      const col = style === 'work' ? NANA_PAL.workShirt : (style === 'cold' ? NANA_PAL.blanket : NANA_PAL.pink);
      const cuffCol = style === 'work' ? '#ede4d6' : (style === 'cold' ? NANA_PAL.pink : NANA_PAL.cream);
      const sleeveTex = makeCanvasTex(128, 256, (g, W, H) => {
        g.fillStyle = col;
        g.fillRect(0, 0, W, H);
        g.fillStyle = cuffCol;
        g.fillRect(0, H * 0.80, W, H * 0.20);
        if (style === 'work') {
          g.fillStyle = 'rgba(130, 112, 96, 0.35)';
          g.fillRect(0, H * 0.80, W, 4);
          g.fillStyle = '#c8bfb4';
          g.beginPath(); g.arc(W * 0.5, H * 0.90, 5, 0, Math.PI * 2); g.fill();
        }
        applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.44, foldCols: 10, foldAlpha: 0.18 });
      });
      sleeveMat = origamiMat('#ffffff', { map: sleeveTex, normalScale: 0.56 });
      const puffy = style === 'cold' ? 1.12 : 1.0;
      sleeveGeo = makeLathe([
        [0.01, -0.54], [0.082 * puffy, -0.53], [0.092 * puffy, -0.36],
        [0.096 * puffy, -0.14], [0.092 * puffy, -0.02], [0.01, 0.04],
      ], { segments: 10, crease: 0.70 });
      addMesh(sleeveGeo, sleeveMat, sh, { name: `${style}-arm-${sideIndex}` });
    }

    addMesh(origamiSmoothBallGeo, mats.skin, sh, { y: -0.59, sx: 0.082, sy: 0.082, sz: 0.082 });
    if (handPropBuilder) handPropBuilder(sh);
    return sh;
  }

  function registerOutfit(id, buildTorsoFn, { handPropBuilder = null } = {}) {
    const grp = new THREE.Group();
    grp.name = `outfit-${id}`;
    body.add(grp);

    buildTorsoFn(grp);

    const arms = [-0.35, 0.35].map((ax, i) => {
      const sh = buildArm3D(id, i, i === 1 ? handPropBuilder : null);
      sh.position.set(ax, 1.82, 0.0);
      grp.add(sh);
      return sh;
    });

    const legs = [-0.17, 0.17].map((lx, i) => {
      const hip = buildLeg3D(id, i);
      hip.position.set(lx, 0.86, 0.0);
      grp.add(hip);
      return hip;
    });

    outfits[id] = grp;
    armPivotsByOutfit[id] = arms;
    legPivotsByOutfit[id] = legs;
  }

  // ---- Outfit A: portrait (立绘完整中华洛丽塔折纸礼服) ----
  registerOutfit('portrait', (grp) => {
    const dressTex = makeCanvasTex(1024, 512, (g, W, H) => {
      g.fillStyle = NANA_PAL.cream;
      g.fillRect(0, 0, W, H);

      g.strokeStyle = 'rgba(202, 184, 164, 0.52)';
      g.lineWidth = 2.5;
      for (let x = -H; x < W + H; x += 48) {
        g.beginPath(); g.moveTo(x, H * 0.54); g.lineTo(x + H * 0.46, H); g.stroke();
        g.beginPath(); g.moveTo(x, H * 0.54); g.lineTo(x - H * 0.46, H); g.stroke();
      }
      g.fillStyle = '#e7dbd0';
      g.fillRect(0, H * 0.72, W, 24);
      g.fillStyle = NANA_PAL.cape;
      for (let x = 10; x < W; x += 36) g.fillRect(x, H * 0.735, 18, 8);

      const cx = W * 0.5;
      g.fillStyle = NANA_PAL.pink;
      g.beginPath();
      g.moveTo(0, H * 0.25); g.lineTo(W, H * 0.25); g.lineTo(W, H * 0.62);
      g.lineTo(cx + W * 0.14, H * 0.65); g.lineTo(cx, H * 0.49); g.lineTo(cx - W * 0.14, H * 0.65);
      g.lineTo(0, H * 0.62); g.closePath();
      g.fill();

      g.strokeStyle = NANA_PAL.gold;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, H * 0.255); g.lineTo(W, H * 0.255);
      g.moveTo(0, H * 0.62); g.lineTo(cx - W * 0.14, H * 0.65);
      g.lineTo(cx, H * 0.49); g.lineTo(cx + W * 0.14, H * 0.65); g.lineTo(W, H * 0.62);
      g.stroke();

      g.fillStyle = 'rgba(255, 250, 245, 0.80)';
      for (const [ox, oy] of [[-120, 0.50], [120, 0.50], [-210, 0.42], [210, 0.42], [-80, 0.56], [80, 0.56]]) {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          g.beginPath(); g.arc(cx + ox + Math.cos(a) * 9, H * oy + Math.sin(a) * 9, 6.5, 0, Math.PI * 2); g.fill();
        }
      }

      g.fillStyle = NANA_PAL.cape;
      g.fillRect(cx - 26, H * 0.34, 52, 8);
      g.fillRect(cx - 26, H * 0.40, 52, 8);
      g.fillStyle = NANA_PAL.gold;
      g.fillRect(cx - 4, H * 0.06, 8, H * 0.18);
      g.beginPath(); g.arc(cx, H * 0.24, 10, 0, Math.PI * 2); g.fill();

      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.44, foldCols: 16, foldRows: 3, foldAlpha: 0.22 });
    });
    const mDress = origamiMat('#ffffff', { map: dressTex, normalScale: 0.58 });

    const dressGeo = makeLathe([
      [0.01, 0.82], [0.48, 0.84], [0.52, 0.96], [0.44, 1.18],
      [0.29, 1.40], [0.28, 1.62], [0.29, 1.82], [0.16, 1.94], [0.01, 1.95],
    ], { segments: 16, crease: 0.76 });
    addMesh(dressGeo, mDress, grp, { sz: 0.92, name: 'portrait-dress' });

    const capeTex = makeCanvasTex(512, 192, (g, W, H) => {
      g.fillStyle = NANA_PAL.cape;
      g.fillRect(0, 0, W, H);
      g.fillStyle = NANA_PAL.pink;
      for (let x = 12; x < W; x += 32) g.fillRect(x, H * 0.78, 16, 7);
      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.44, foldCols: 14, foldAlpha: 0.28 });
    });
    const mCapeTex = origamiMat('#ffffff', { map: capeTex, normalScale: 0.58, side: THREE.DoubleSide });
    const capeGeo = makeCurvedMantle({
      yTop: 1.94, yBot: 1.56, rTop: 0.17, rBot: 0.365,
      arcTop: Math.PI * 1.72, arcBot: Math.PI * 1.68,
      centerAngle: Math.PI, segsU: 14, segsV: 6,
      notchFn: (s, v) => Math.abs(Math.sin(s * Math.PI * 3)) * 0.03 * v,
      crease: 0.80,
    });
    addMesh(capeGeo, mCapeTex, grp, { sz: 0.94, name: 'portrait-capelet' });

    addBow3D(grp, mats.cape, { x: 0, y: 1.86, z: 0.25, s: 0.095 });
    addMiniPanda3D(grp, { x: 0, y: 1.87, z: 0.29, s: 0.088 });
    addBow3D(grp, mats.pinkDeep, { x: -0.15, y: 1.54, z: 0.25, s: 0.062, ry: -0.35 });
    addBow3D(grp, mats.pinkDeep, { x: 0.15, y: 1.54, z: 0.25, s: 0.062, ry: 0.35 });

    const puffN = 14;
    for (let k = 0; k < puffN; k++) {
      const a = (k / puffN) * Math.PI * 2;
      const r = 0.50;
      addMesh(origamiPuffGeo, mats.cream, grp, {
        x: Math.sin(a) * r, y: 0.87 + (k % 2) * 0.015, z: Math.cos(a) * r * 0.92,
        ry: a, sx: 0.155, sy: 0.132, sz: 0.145,
      });
    }

    addMiniPanda3D(grp, { x: -0.34, y: 1.01, z: 0.37, s: 0.092, ry: -0.58, rx: -0.15 });
    addBow3D(grp, mats.pinkDeep, { x: -0.35, y: 0.90, z: 0.41, s: 0.068, ry: -0.58 });
    addMiniPanda3D(grp, { x: 0.34, y: 1.01, z: 0.37, s: 0.092, ry: 0.58, rx: -0.15 });
    addBow3D(grp, mats.pinkDeep, { x: 0.35, y: 0.90, z: 0.41, s: 0.068, ry: 0.58 });

    const drapeTex = makeCanvasTex(512, 256, (g, W, H) => {
      g.fillStyle = NANA_PAL.drape;
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#996d74';
      for (let x = 14; x < W; x += 36) g.fillRect(x, H * 0.80, 18, 9);
      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.46, foldCols: 12, foldRows: 2, foldAlpha: 0.28 });
    });
    const mDrape = origamiMat('#ffffff', { map: drapeTex, normalScale: 0.60, side: THREE.DoubleSide });
    const drapeGeo = makeCurvedMantle({
      yTop: 1.38, yBot: 0.36, rTop: 0.34, rBot: 0.72,
      arcTop: 1.25, arcBot: 1.95, centerAngle: Math.PI, segsU: 12, segsV: 8,
      notchFn: (s, v) => Math.cos(s * Math.PI * 0.5) * 0.24 * v,
      crease: 0.80,
    });
    addMesh(drapeGeo, mDrape, grp, { name: 'portrait-back-drape' });
    addBow3D(grp, mats.bowYellow, { x: -0.54, y: 0.45, z: -0.44, s: 0.082, ry: -0.85 });
    addBow3D(grp, mats.bowYellow, { x: 0.54, y: 0.45, z: -0.44, s: 0.082, ry: 0.85 });
  });

  // ---- Outfit B: work (职场折纸白衬衣 + 高腰炭黑西装裙 + 珊瑚粉挂绳工牌 + 黑丝) ----
  registerOutfit('work', (grp) => {
    const workTex = makeCanvasTex(1024, 512, (g, W, H) => {
      g.fillStyle = NANA_PAL.workShirt;
      g.fillRect(0, 0, W, H * 0.52);
      const cx = W * 0.5;
      g.fillStyle = 'rgba(196, 180, 162, 0.28)';
      g.fillRect(cx - 18, 0, 36, H * 0.52);
      g.fillStyle = '#ded4c8';
      for (const ky of [0.22, 0.34, 0.45]) {
        g.beginPath(); g.arc(cx, H * ky, 6.5, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = 'rgba(130, 114, 100, 0.45)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx - 88, H * 0.04); g.lineTo(cx - 32, H * 0.16); g.lineTo(cx, H * 0.05);
      g.lineTo(cx + 32, H * 0.16); g.lineTo(cx + 88, H * 0.04);
      g.stroke();

      g.strokeStyle = NANA_PAL.ribbon;
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(cx - 46, 0); g.lineTo(cx, H * 0.36); g.lineTo(cx + 46, 0);
      g.stroke();

      g.fillStyle = NANA_PAL.workSkirt;
      g.fillRect(0, H * 0.52, W, H * 0.48);
      g.fillStyle = '#2b2833';
      g.fillRect(0, H * 0.51, W, H * 0.075);
      g.strokeStyle = '#d4dae0';
      g.lineWidth = 5;
      g.strokeRect(cx - 22, H * 0.525, 44, H * 0.046);
      g.fillStyle = 'rgba(20, 18, 26, 0.34)';
      for (let x = 0; x < W; x += 64) g.fillRect(x, H * 0.59, 6, H * 0.39);
      g.fillStyle = 'rgba(255, 245, 232, 0.14)';
      g.fillRect(0, H * 0.94, W, 6);

      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.44, foldCols: 16, foldRows: 2, foldAlpha: 0.22 });
    });
    const mWork = origamiMat('#ffffff', { map: workTex, normalScale: 0.56 });
    const workGeo = makeLathe([
      [0.01, 0.84], [0.39, 0.86], [0.40, 1.06], [0.31, 1.34],
      [0.275, 1.44], [0.295, 1.66], [0.30, 1.84], [0.155, 1.94], [0.01, 1.95],
    ], { segments: 16, crease: 0.76 });
    addMesh(workGeo, mWork, grp, { sz: 0.9, name: 'work-torso' });

    for (const side of [-1, 1]) {
      const collarGeo = sculptTube([
        [0, 1.91, 0.16],
        [side * 0.10, 1.85, 0.24],
        [side * 0.18, 1.88, 0.14],
      ], { tubularSegments: 6, radialSegments: 4, rxFn: () => 0.042, ryFn: () => 0.014, crease: 0.85 });
      addMesh(collarGeo, mats.cream, grp, { name: `work-collar-${side}` });
    }

    const badgeTex = makeCanvasTex(128, 160, (g, W, H) => {
      g.fillStyle = '#fcf8f0';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#c9b8a4';
      g.lineWidth = 6;
      g.strokeRect(3, 3, W - 6, H - 6);
      g.fillStyle = '#5c8aa8';
      g.fillRect(16, 18, W - 32, 42);
      g.fillStyle = '#c4b4a0';
      g.fillRect(18, 82, W - 36, 12);
      g.fillRect(18, 108, W - 52, 10);
      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.36 });
    });
    const badgeGeo = new THREE.BoxGeometry(0.145, 0.175, 0.025);
    addMesh(badgeGeo, origamiMat('#ffffff', { map: badgeTex, normalScale: 0.36 }), grp, {
      x: 0, y: 1.50, z: 0.275, rx: -0.06, name: 'work-badge',
    });
  });

  // ---- Outfit C: cold (感冒暖绒折纸披毯装 + 蓬松大粉围巾 + 手持白纸巾) ----
  registerOutfit('cold', (grp) => {
    const blanketTex = makeCanvasTex(512, 256, (g, W, H) => {
      g.fillStyle = NANA_PAL.blanket;
      g.fillRect(0, 0, W, H);
      g.fillStyle = NANA_PAL.blanketPink;
      g.fillRect(0, H * 0.45, W, H * 0.12);
      g.fillRect(0, H * 0.78, W, H * 0.14);
      g.strokeStyle = 'rgba(222, 154, 170, 0.44)';
      g.lineWidth = 4;
      for (let x = 0; x < W; x += 36) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
      }
      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.48, foldCols: 14, foldRows: 2, foldAlpha: 0.24 });
    });
    const mBl = origamiMat('#ffffff', { map: blanketTex, normalScale: 0.62 });
    const coldGeo = makeLathe([
      [0.01, 0.80], [0.46, 0.84], [0.48, 1.04], [0.36, 1.38],
      [0.32, 1.66], [0.31, 1.84], [0.16, 1.94], [0.01, 1.95],
    ], { segments: 14, crease: 0.74 });
    addMesh(coldGeo, mBl, grp, { sz: 0.94, name: 'cold-torso' });

    const scarfRing = origamiShade(new THREE.TorusGeometry(0.225, 0.088, 8, 14), 0.72);
    addMesh(scarfRing, mats.pink, grp, { y: 1.84, z: 0.02, rx: Math.PI / 2, sz: 0.92, name: 'cold-scarf' });
    for (let k = 0; k < 6; k++) {
      const a = -0.75 + k * 0.3;
      addMesh(origamiPuffGeo, mats.cream, grp, {
        x: Math.sin(a) * 0.285, y: 1.83, z: 0.02 + Math.cos(a) * 0.275,
        sx: 0.036, sy: 0.036, sz: 0.036,
      });
    }
    const scarfTail = sculptTube([
      [0.11, 1.82, 0.25], [0.14, 1.60, 0.31], [0.15, 1.36, 0.34],
    ], {
      tubularSegments: 10, radialSegments: 6, rxFn: () => 0.075, ryFn: () => 0.036, crease: 0.82,
    });
    addMesh(scarfTail, mats.pinkDeep, grp, { name: 'cold-scarf-tail' });
  }, {
    handPropBuilder: (sh) => {
      const tissueGeo = makeCurvedMantle({
        yTop: 0.14, yBot: -0.14, rTop: 0.12, rBot: 0.16,
        arcTop: 1.4, arcBot: 2.0, centerAngle: 0, segsU: 6, segsV: 4, crease: 0.85,
      });
      const mTissue = origamiMat('#fdfbf7', { normalScale: 0.62, side: THREE.DoubleSide });
      addMesh(tissueGeo, mTissue, sh, { x: 0.03, y: -0.60, z: 0.05, rx: 0.35, ry: 0.25, name: 'cold-tissue' });
    },
  });

  // ---- Outfit D: casual (轻便樱粉折纸开衫 + 焦糖折纸百褶裙 + 立体小熊猫斜挎包) ----
  registerOutfit('casual', (grp) => {
    const casualTex = makeCanvasTex(1024, 512, (g, W, H) => {
      g.fillStyle = NANA_PAL.pink;
      g.fillRect(0, 0, W, H * 0.56);
      g.fillStyle = NANA_PAL.casualSkirt;
      g.fillRect(0, H * 0.56, W, H * 0.44);
      g.fillStyle = 'rgba(176, 134, 92, 0.48)';
      for (let x = 0; x < W; x += 64) g.fillRect(x, H * 0.58, 14, H * 0.40);
      const cx = W * 0.5;
      g.fillStyle = NANA_PAL.cream;
      g.beginPath();
      g.moveTo(cx - 64, 0); g.lineTo(cx + 64, 0);
      g.lineTo(cx + 18, H * 0.38); g.lineTo(cx - 18, H * 0.38);
      g.closePath(); g.fill();
      g.fillStyle = '#fff9f2';
      for (const ky of [0.40, 0.48]) {
        g.beginPath(); g.arc(cx, H * ky, 8, 0, Math.PI * 2); g.fill();
      }
      applyOrigamiPaper(g, W, H, { sheet: paper?.sheet, grainAlpha: 0.44, foldCols: 16, foldRows: 2, foldAlpha: 0.24 });
    });
    const mCasual = origamiMat('#ffffff', { map: casualTex, normalScale: 0.58 });
    const casualGeo = makeLathe([
      [0.01, 0.84], [0.45, 0.86], [0.43, 1.08], [0.30, 1.34],
      [0.29, 1.58], [0.29, 1.82], [0.16, 1.94], [0.01, 1.95],
    ], { segments: 16, crease: 0.76 });
    addMesh(casualGeo, mCasual, grp, { sz: 0.91, name: 'casual-torso' });

    addBow3D(grp, mats.ribbon, { x: 0, y: 1.72, z: 0.27, s: 0.075 });

    const strapGeo = sculptTube([
      [-0.20, 1.88, 0.08], [-0.14, 1.66, 0.27], [0.08, 1.38, 0.30], [0.26, 1.12, 0.34],
    ], { tubularSegments: 12, radialSegments: 4, rxFn: () => 0.022, ryFn: () => 0.010, crease: 0.85 });
    addMesh(strapGeo, mats.cape, grp);
    const strapBack = sculptTube([
      [-0.20, 1.88, 0.08], [-0.16, 1.78, -0.22], [0.08, 1.44, -0.28], [0.26, 1.12, -0.24],
    ], { tubularSegments: 12, radialSegments: 4, rxFn: () => 0.022, ryFn: () => 0.010, crease: 0.85 });
    addMesh(strapBack, mats.cape, grp);
    addMiniPanda3D(grp, { x: 0.27, y: 1.07, z: 0.33, s: 0.11, ry: 0.65 });
  });

  return { outfits, armPivotsByOutfit, legPivotsByOutfit };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNanaOutfits });
})();
