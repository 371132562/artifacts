// nana-popup / js / nana-fx.js
// 萝娜专属纯视觉动漫特效组: 格 ② 无影手残影 + 格 ④ 头顶动漫垂落黑线 + 格 ⑤ 退热贴/鼻涕泡/发烧热气/喷嚏气流波
(() => {
const THREE = window.THREE;
const { TIMING, setGroupVisible, makeCanvasTex, makeLathe } = window.NanaApp;

function buildNanaFx(body, headPivot, kit) {
  // =========================================================================
  // 1. 格 ② 无影手残影特效 (14 支残影手臂 + 6 道动感风弧 + 14 颗击键星芒)
  // =========================================================================
  const typingFx = new THREE.Group();
  typingFx.name = 'typing-afterimages';
  body.add(typingFx);

  const ghostSleeveGeo = makeLathe([
    [0.01, -0.52], [0.078, -0.50], [0.088, -0.30], [0.086, -0.08], [0.01, 0.02],
  ], { segments: 8, crease: 0.7 });
  const ghostArcGeo = new THREE.TorusGeometry(0.36, 0.032, 6, 16, Math.PI * 0.80);
  const sparkDiamondGeo = new THREE.OctahedronGeometry(0.068, 0);

  const ghostHands = [];
  const ghostArcs = [];
  const typingSparks = [];

  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.35, 1.82, 0.03);
      const frac = k / 6;
      const distFromCenter = Math.abs(frac - 0.5) * 2;
      const op = 0.70 - distFromCenter * 0.34;
      const tintSleeve = k % 3 === 0 ? '#fff6e8' : (k % 3 === 1 ? '#ffd0dc' : '#ffe3c4');
      const tintHand = k % 2 === 0 ? '#ffd0b8' : '#ff9eb4';
      const mGhostSleeve = new THREE.MeshBasicMaterial({
        color: tintSleeve, transparent: true, opacity: op, depthWrite: false,
      });
      const mGhostHand = new THREE.MeshBasicMaterial({
        color: tintHand, transparent: true, opacity: Math.min(0.84, op + 0.14), depthWrite: false,
      });
      const sl = new THREE.Mesh(ghostSleeveGeo, mGhostSleeve);
      const hd = new THREE.Mesh(kit.origamiSmoothBallGeo, mGhostHand);
      hd.position.set(0, -0.58, 0);
      hd.scale.set(0.092, 0.092, 0.092);
      pivot.add(sl, hd);
      typingFx.add(pivot);
      ghostHands.push({
        pivot, side, k, baseOp: op, mSleeve: mGhostSleeve, mHand: mGhostHand,
        spreadZ: (frac - 0.5) * 0.92,
        spreadX: ((k % 3) - 1) * 0.34,
      });
    }

    const arcCols = ['#ff859f', '#fff6e2', '#ffd67a'];
    for (let a = 0; a < 3; a++) {
      const mArc = new THREE.MeshBasicMaterial({
        color: arcCols[a], transparent: true, opacity: 0.64 - a * 0.10, depthWrite: false, side: THREE.DoubleSide,
      });
      const arc = new THREE.Mesh(ghostArcGeo, mArc);
      arc.position.set(side * (0.26 + a * 0.09), 1.46 + a * 0.08, 0.56 + a * 0.06);
      arc.rotation.set(0.45 + a * 0.24, side * 0.32, side * (0.35 + a * 0.52));
      typingFx.add(arc);
      ghostArcs.push({ mesh: arc, mat: mArc, side, a, baseOp: 0.64 - a * 0.10 });
    }
  }

  for (let i = 0; i < 14; i++) {
    const col = i % 3 === 0 ? '#ffe066' : (i % 3 === 1 ? '#ff7c98' : '#fffaf0');
    const mSp = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, depthWrite: false });
    const sp = new THREE.Mesh(sparkDiamondGeo, mSp);
    typingFx.add(sp);
    typingSparks.push({
      mesh: sp, mat: mSp, phase: i * 0.47,
      ox: (i / 13 - 0.5) * 1.12, oz: 0.54 + (i % 3) * 0.15, speed: 3.6 + (i % 4) * 0.6,
    });
  }
  setGroupVisible(typingFx, false);

  // =========================================================================
  // 2. 格 ④ 加班专属「动漫头顶垂落黑线 + 失落阴郁帘」特效
  // =========================================================================
  const gloomFx = new THREE.Group();
  gloomFx.name = 'gloom-lines';
  body.add(gloomFx);

  const gloomCurtainTex = makeCanvasTex(512, 384, (g, W, H) => {
    const cloudG = g.createRadialGradient(W * 0.5, H * 0.16, 16, W * 0.5, H * 0.20, W * 0.46);
    cloudG.addColorStop(0.0, 'rgba(32, 42, 72, 0.72)');
    cloudG.addColorStop(0.55, 'rgba(58, 72, 108, 0.42)');
    cloudG.addColorStop(1.0, 'rgba(58, 72, 108, 0)');
    g.fillStyle = cloudG;
    g.fillRect(0, 0, W, H * 0.72);

    const lineSpecs = [
      { x: 0.12, y0: 0.16, y1: 0.76, w: 18 }, { x: 0.24, y0: 0.06, y1: 0.90, w: 26 },
      { x: 0.37, y0: 0.10, y1: 0.84, w: 19 }, { x: 0.50, y0: 0.03, y1: 0.97, w: 30 },
      { x: 0.63, y0: 0.09, y1: 0.86, w: 20 }, { x: 0.76, y0: 0.06, y1: 0.91, w: 26 },
      { x: 0.88, y0: 0.16, y1: 0.75, w: 18 },
    ];
    for (const ls of lineSpecs) {
      const lx = ls.x * W, yA = ls.y0 * H, yB = ls.y1 * H;
      const halo = g.createLinearGradient(0, yA, 0, yB);
      halo.addColorStop(0.0, 'rgba(248, 244, 236, 0.78)');
      halo.addColorStop(0.65, 'rgba(248, 244, 236, 0.45)');
      halo.addColorStop(1.0, 'rgba(248, 244, 236, 0)');
      g.fillStyle = halo;
      g.beginPath();
      g.moveTo(lx - ls.w * 0.72, yA - 4); g.lineTo(lx + ls.w * 0.72, yA - 4);
      g.lineTo(lx + ls.w * 0.34, yB); g.lineTo(lx - ls.w * 0.34, yB);
      g.closePath(); g.fill();

      const lg = g.createLinearGradient(0, yA, 0, yB);
      lg.addColorStop(0.0, 'rgba(20, 24, 42, 0.98)');
      lg.addColorStop(0.56, 'rgba(28, 34, 58, 0.92)');
      lg.addColorStop(0.86, 'rgba(42, 52, 82, 0.45)');
      lg.addColorStop(1.0, 'rgba(42, 52, 82, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(lx - ls.w * 0.50, yA); g.lineTo(lx + ls.w * 0.50, yA);
      g.lineTo(lx + ls.w * 0.16, yB); g.lineTo(lx - ls.w * 0.16, yB);
      g.closePath(); g.fill();
    }
  });

  const mGloomCurtain = new THREE.MeshBasicMaterial({
    map: gloomCurtainTex, transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide,
  });
  const gloomCurtainGeo = new THREE.PlaneGeometry(1.92, 1.48);
  const gloomCurtainA = new THREE.Mesh(gloomCurtainGeo, mGloomCurtain);
  gloomCurtainA.position.set(0, 3.68, 0.06);
  gloomCurtainA.rotation.x = -0.32;
  const gloomCurtainB = new THREE.Mesh(gloomCurtainGeo, mGloomCurtain);
  gloomCurtainB.position.set(0, 3.68, 0.06);
  gloomCurtainB.rotation.set(-0.22, Math.PI * 0.45, 0);
  gloomFx.add(gloomCurtainA, gloomCurtainB);

  const gloomBarTex = makeCanvasTex(48, 128, (g, W, H) => {
    const halo = g.createLinearGradient(0, 0, 0, H);
    halo.addColorStop(0.0, 'rgba(248, 244, 236, 0.65)');
    halo.addColorStop(1.0, 'rgba(248, 244, 236, 0)');
    g.fillStyle = halo;
    g.fillRect(6, 0, W - 12, H);
    const lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0.0, 'rgba(18, 22, 38, 0.98)');
    lg.addColorStop(0.65, 'rgba(30, 36, 62, 0.80)');
    lg.addColorStop(1.0, 'rgba(30, 36, 62, 0)');
    g.fillStyle = lg;
    g.fillRect(12, 0, W - 24, H);
  });
  const gloomBarGeo = new THREE.PlaneGeometry(0.18, 0.88);
  const gloomBars = [];
  for (const [bx, bz, ph] of [[-0.72, 0.16, 0.00], [-0.42, 0.24, 0.34], [-0.10, 0.28, 0.68], [0.24, 0.24, 0.18], [0.58, 0.16, 0.52], [0.06, -0.24, 0.84]]) {
    const bm = new THREE.MeshBasicMaterial({
      map: gloomBarTex, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(gloomBarGeo, bm);
    m.position.set(bx, 3.68, bz);
    m.rotation.set(-0.30, Math.atan2(bx, bz + 0.4) * 0.35, 0);
    gloomFx.add(m);
    gloomBars.push({ mesh: m, mat: bm, bx, bz, phase: ph });
  }
  setGroupVisible(gloomFx, false);

  // =========================================================================
  // 3. 格 ⑤ 感冒发烧流鼻涕纯视觉特效 (冰蓝退热贴 + 一鼓一缩晶莹鼻涕泡 + 头顶发烧红热气 + 喷嚏冲击波纹!)
  // =========================================================================
  const coldHeadFx = new THREE.Group();
  coldHeadFx.name = 'cold-fx';
  headPivot.add(coldHeadFx);

  // 3A) 额头冰蓝退热贴 (微弯圆角凝胶贴, 贴在额前清晰可见, 零文字秒懂发烧!)
  const patchTex = makeCanvasTex(128, 64, (g, W, H) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#7ec8f2';
    g.fillRect(8, 8, W - 16, H - 16);
    g.fillStyle = 'rgba(255, 255, 255, 0.42)';
    for (let x = 20; x < W - 16; x += 22) g.fillRect(x, 12, 8, H - 24);
  });
  const patchMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.16, 0.03),
    new THREE.MeshBasicMaterial({ map: patchTex }),
  );
  patchMesh.position.set(0.0, 0.56, 0.478);
  patchMesh.rotation.x = -0.26;
  coldHeadFx.add(patchMesh);

  // 3B) 鼻尖晶莹冰蓝小鼻涕泡 + 垂落小鼻涕滴 (随呼吸一鼓一缩, 打喷嚏瞬间啪地爆裂!)
  const snotPivot = new THREE.Group();
  snotPivot.position.set(0.055, 0.275, 0.475);
  coldHeadFx.add(snotPivot);

  const snotBubbleMat = new THREE.MeshBasicMaterial({
    color: '#bde9ff', transparent: true, opacity: 0.78, depthWrite: false,
  });
  const snotBubble = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), snotBubbleMat);
  snotBubble.position.set(0.06, -0.02, 0.12);
  const snotHi = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false }),
  );
  snotHi.position.set(0.02, 0.04, 0.22);
  const snotRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.146, 0.014, 8, 18),
    new THREE.MeshBasicMaterial({ color: '#78b8e2', transparent: true, opacity: 0.65, depthWrite: false }),
  );
  snotRim.position.copy(snotBubble.position);
  snotPivot.add(snotBubble, snotHi, snotRim);

  // 3C) 头顶发烧小红热气波浪 (3 道暖粉/珊瑚红上升曲折热气弧, 纯图形呈现发烧烫脑袋!)
  const feverSteamTex = makeCanvasTex(256, 256, (g, W, H) => {
    const xs = [W * 0.26, W * 0.50, W * 0.74];
    for (let i = 0; i < 3; i++) {
      const cx = xs[i];
      const yTop = i === 1 ? H * 0.10 : H * 0.22;
      const yBot = H * 0.88;
      // 柔和白底柔边防深背景吞色
      g.strokeStyle = 'rgba(255, 248, 242, 0.72)';
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.beginPath();
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        const y = yBot - u * (yBot - yTop);
        const x = cx + Math.sin(u * Math.PI * 2.4 + i) * 16;
        if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      const lg = g.createLinearGradient(0, yTop, 0, yBot);
      lg.addColorStop(0.0, 'rgba(240, 88, 92, 0.95)');
      lg.addColorStop(0.55, 'rgba(246, 138, 146, 0.88)');
      lg.addColorStop(1.0, 'rgba(246, 138, 146, 0.0)');
      g.strokeStyle = lg;
      g.lineWidth = 12;
      g.stroke();
    }
  });
  const mFeverSteam = new THREE.MeshBasicMaterial({
    map: feverSteamTex, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide,
  });
  const feverSteam = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.95), mFeverSteam);
  feverSteam.position.set(0, 1.48, 0.02);
  feverSteam.rotation.x = -0.32;
  coldHeadFx.add(feverSteam);

  // 3D) 大喷嚏爆发瞬间正前方的纯视觉「冰蓝白喷嚏冲击波纹环 + 放射水花线」(零文字一秒读懂阿嚏!)
  const blastTex = makeCanvasTex(256, 256, (g, W, H) => {
    const cx = W * 0.5, cy = H * 0.5;
    // 外层淡冰蓝描边 + 亮白放射风线 (浅暖纸底色上超级清晰!)
    g.lineCap = 'round';
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      g.strokeStyle = 'rgba(94, 168, 218, 0.92)';
      g.lineWidth = k % 2 ? 18 : 13;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
      g.lineTo(cx + Math.cos(a) * 114, cy + Math.sin(a) * 114);
      g.stroke();
      g.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      g.lineWidth = k % 2 ? 10 : 6;
      g.stroke();
    }
    // 晶莹冰蓝大水珠点缀
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.25;
      const dx = cx + Math.cos(a) * 86, dy = cy + Math.sin(a) * 86;
      g.fillStyle = '#5baee2';
      g.beginPath(); g.arc(dx, dy, 15, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#bfeaff';
      g.beginPath(); g.arc(dx, dy, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(dx - 3, dy - 3, 4.5, 0, Math.PI * 2); g.fill();
    }
  });
  const mBlast = new THREE.MeshBasicMaterial({
    map: blastTex, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide,
  });
  const sneezeBlast = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), mBlast);
  sneezeBlast.position.set(0, 0.26, 0.85);
  sneezeBlast.visible = false;
  coldHeadFx.add(sneezeBlast);

  setGroupVisible(coldHeadFx, false);

  // ---- 更新接口 ----
  function updateTyping(time, sb) {
    const on = sb > 0.72;
    setGroupVisible(typingFx, on);
    if (!on) return;
    const fxFade = Math.min(1, (sb - 0.72) / 0.28);
    for (const gh of ghostHands) {
      const phG = time * 64 + gh.k * 1.12 + (gh.side > 0 ? 1.7 : 0);
      gh.pivot.rotation.set(
        -1.26 + gh.spreadX + Math.sin(phG) * 0.34,
        0,
        gh.side * 0.12 + gh.spreadZ + Math.cos(phG * 0.85) * 0.24,
      );
      const pulse = (0.62 + 0.38 * Math.sin(phG * 1.3)) * fxFade;
      gh.mSleeve.opacity = gh.baseOp * pulse;
      gh.mHand.opacity = Math.min(0.88, (gh.baseOp + 0.14) * pulse);
    }
    for (const ga of ghostArcs) {
      const phA = time * 48 + ga.a * 1.85 + (ga.side > 0 ? 1.4 : 0);
      ga.mesh.rotation.x = 0.45 + Math.sin(phA) * 0.46;
      ga.mesh.rotation.z = ga.side * (0.45 + Math.cos(phA * 1.15) * 0.62);
      ga.mesh.scale.setScalar(0.94 + 0.24 * Math.sin(phA * 1.4));
      ga.mat.opacity = ga.baseOp * (0.68 + 0.32 * Math.sin(phA * 1.7)) * fxFade;
    }
    for (const sp of typingSparks) {
      const u = ((time * sp.speed + sp.phase) % 1 + 1) % 1;
      sp.mesh.position.set(
        sp.ox + Math.sin(u * 6 + sp.phase) * 0.16,
        1.28 + Math.sin(u * Math.PI) * 0.56,
        sp.oz + u * 0.14,
      );
      sp.mesh.rotation.set(time * 12 + sp.phase, time * 15, time * 9);
      sp.mesh.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) * 1.35 * fxFade));
      sp.mat.opacity = Math.sin(u * Math.PI) * 0.96 * fxFade;
    }
  }

  function updateGloom(time, active) {
    setGroupVisible(gloomFx, active);
    if (!active) return;
    const drop = 0.09 * Math.sin(time * 3.2);
    gloomCurtainA.position.y = 3.68 - drop;
    gloomCurtainB.position.y = 3.68 - drop;
    mGloomCurtain.opacity = 0.90 + 0.08 * Math.sin(time * 4.0);
    for (const gb of gloomBars) {
      const u = ((time * 0.65 + gb.phase) % 1 + 1) % 1;
      gb.mesh.position.y = 4.08 - u * 0.74;
      gb.mat.opacity = Math.sin(u * Math.PI) * 0.96;
    }
  }

  function updateCold(time, active) {
    setGroupVisible(coldHeadFx, active);
    if (!active) return;
    const tSneeze = TIMING.sneezeAt;
    // 头顶发烧小红热气缓慢波动上升
    feverSteam.position.y = 1.48 + Math.sin(time * 3.6) * 0.10;
    feverSteam.rotation.z = Math.sin(time * 2.8) * 0.08;
    mFeverSteam.opacity = 0.80 + 0.16 * Math.sin(time * 4.4);

    // 鼻尖晶莹小鼻涕泡: 蓄力时胀大到极致 -> t >= sneezeAt 瞬间爆裂消失 -> 1.2s 后又可怜兮兮重新鼓起!
    const sinceBlast = time - tSneeze;
    const popped = sinceBlast >= 0 && sinceBlast < 1.15;
    snotPivot.visible = !popped;
    if (!popped) {
      const windup = (time >= tSneeze - 0.55 && time < tSneeze)
        ? 1 + 0.58 * ((time - (tSneeze - 0.55)) / 0.55)
        : 1;
      const breath = 0.78 + 0.34 * (0.5 + 0.5 * Math.sin(time * 4.2));
      const sc = breath * windup;
      snotPivot.scale.setScalar(sc);
      snotPivot.rotation.z = Math.sin(time * 10) * 0.08;
    }

    // 喷嚏冲击波纹环 (tSneeze .. tSneeze + 0.52s 向前高速扩散淡出!)
    const blastOn = sinceBlast >= 0 && sinceBlast < 0.54;
    sneezeBlast.visible = blastOn;
    if (blastOn) {
      const bu = sinceBlast / 0.54;
      sneezeBlast.position.set(0, 0.24 - bu * 0.10, 0.62 + bu * 0.95);
      sneezeBlast.scale.setScalar(0.35 + bu * 1.15);
      sneezeBlast.rotation.z = bu * 1.2;
      mBlast.opacity = (1 - bu) * 0.95;
    }
  }

  return {
    updateTyping,
    updateGloom,
    updateCold,
    hideAll() {
      setGroupVisible(typingFx, false);
      setGroupVisible(gloomFx, false);
      setGroupVisible(coldHeadFx, false);
    },
  };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNanaFx });
})();
