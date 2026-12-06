// nana-popup / js / tiles-life.js
// 格 ⑤ 感冒纸巾山 + 格 ⑥ 沸腾鸳鸯火锅
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { paperMaterial, makeCard, boxFold } = P3;
const D = P2.draw2;
const { TILE_SPECS, PAL, drawLabel } = window.NanaApp;

function buildLifeTiles(ctx) {
  const { paper, dynamicAnim, nextSeed, makeTile } = ctx;

  // =========================================================================
  // 格 5 (-1, -1): 感冒发烧流鼻涕 (零文字纯视觉: 发烧冲顶体温计、满溢纸团垃圾桶、红白胶囊药箱、抽纸山、飞舞纸巾)
  // =========================================================================
  {
    const T4 = makeTile(TILE_SPECS[4], ({ g, washes, tornDisc, pathStrip }) => {
      g.fillStyle = '#f2e8dc';
      g.fillRect(0, 0, 512, 512);
      washes(['#dde6f0', '#f5d9df', '#ede3d6']);
      // 淡冷冰蓝外圈 + 暖粉病床地毯内圈 (纯视觉冷暖对比呈现畏寒发烧感!)
      tornDisc(0, 0.2, 6.4, 5.8, '#dce7ef');
      tornDisc(0, 0.2, 4.4, 3.9, '#f9e5e8', 'rgba(232,160,174,0.65)');
      pathStrip([[9.0, 0.5], [1.1, 1.6], [-0.5, 9.0]], 2.1, '#f7ece0');
    });

    // 无文字极简抽纸盒 (靠彩色条纹 + 顶部超大蓬松抽出白纸巾花一眼识别!)
    const addTissueBox = (lx, lz, yaw, bodyCol, stripeCol, scale = 1.0, yOff = 0) => {
      const grp = new THREE.Group();
      const box = boxFold({
        w: 2.3 * scale, d: 1.45 * scale, wallH: 1.25 * scale, roofH: 0.08, overhang: 0.04, thickness: 0.048,
        paper, seed: nextSeed(), print: { paper, thickness: 0.048, pxPerUnit: 36, effects: 1, seed: nextSeed() },
        paints: {
          front: (P) => {
            P.fill(bodyCol); P.felt(0.85);
            P.layer((g) => g.fillRect(-1.1 * scale, 0.42 * scale, 2.2 * scale, 0.34 * scale), stripeCol, { lip: 0.6 });
            P.draw((g) => {
              // 极简柔和波浪纹装饰 (零文字!)
              g.fillStyle = P2.shade(bodyCol, -0.18);
              for (let k = -2; k <= 2; k++) {
                g.beginPath(); g.arc(k * 0.42 * scale, 0.59 * scale, 0.09 * scale, 0, Math.PI * 2); g.fill();
              }
            });
          },
          gable: (P) => { P.fill(P2.shade(bodyCol, -0.08)); P.felt(0.85); },
          roof: (P) => {
            P.fill(P2.shade(bodyCol, 0.06)); P.felt(0.85);
            P.layer((g) => g.fillRect(-0.58 * scale, -0.18 * scale, 1.16 * scale, 0.36 * scale), '#5d5560', { lip: 0.3 });
          },
        },
      });
      grp.add(box);
      // 双层大朵蓬松抽出白纸巾
      const leafPts = [[-0.58 * scale, 0], [0.58 * scale, 0], [1.10 * scale, 1.05 * scale], [0.22 * scale, 1.42 * scale], [-0.78 * scale, 0.96 * scale]];
      const leaf = makeCard(leafPts, {
        paint: (P) => { P.gradient('#ffffff', '#efe7da', 0.3); P.felt(0.6); P.innerShade('#bdaea0', { alpha: 0.2, blurPx: 6 }); },
        paper, thickness: 0.036, edgeWidth: 0.032, pxPerUnit: 40, seed: nextSeed(), back: 'mirror', folds: ['bottom'],
      });
      leaf.position.set(0, 1.24 * scale, -0.72 * scale);
      leaf.rotation.x = 0.16;
      grp.add(leaf);
      grp.userData.follow = (p) => {
        box.userData.follow(p);
        leaf.scale.y = Math.max(0.001, p);
      };
      return T4.addPiece(null, null, { node: grp, height: 2.5 * scale, lx, lz, yaw, elevY: yOff });
    };

    // 左后抽纸盒小山 + 右后备用盒
    addTissueBox(-4.6, -4.4, 0.22, '#c5dce8', '#f5f0e6', 1.15);
    addTissueBox(-2.0, -4.8, -0.15, '#f4c5cf', '#fcf7ef', 1.05);
    addTissueBox(-3.4, -4.5, 0.08, '#f6e7c6', '#e69ea8', 0.92, 1.38);
    addTissueBox(5.4, -4.4, -0.25, '#f4c5cf', '#fcf7ef', 1.05);

    // 1) 超大红彤彤冲顶发烧水银体温计立卡 + 醒目「39°C」高烧计量标牌!
    const thermPiece = P2.drawnPiece((gg, ink) => {
      // 玻璃圆角白体温计外壳 (偏左留出右侧 39°C 计量标签空间)
      gg.fillStyle = ink('#e6eef4');
      D.rect(gg, -1.02, 0.85, 1.04, 3.85, 0.48);
      D.ell(gg, -0.50, 0.82, 0.78, 0.78);
      // 醒目冲顶火红发烧水银球与水银柱
      gg.fillStyle = ink('#dc3c38', 'print');
      D.ell(gg, -0.50, 0.82, 0.56, 0.56);
      D.rect(gg, -0.70, 0.82, 0.40, 3.45, 0.18);
      // 顶部发烧溢出爆裂小红热气弧
      gg.fillStyle = ink('#e65248');
      D.poly(gg, [[-1.08, 4.78], [-0.90, 4.68], [-1.24, 5.26], [-1.40, 5.12]]);
      D.poly(gg, [[-0.59, 4.86], [-0.41, 4.86], [-0.44, 5.45], [-0.56, 5.45]]);
      D.poly(gg, [[-0.10, 4.68], [0.08, 4.78], [0.40, 5.12], [0.24, 5.26]]);
      // 清晰蓝黑刻度线
      gg.fillStyle = ink('#44546a', 'print');
      for (let k = 0; k < 7; k++) {
        D.rect(gg, -0.28, 1.55 + k * 0.42, k % 2 === 0 ? 0.26 : 0.16, 0.06, 0.02);
      }
      // 冰蓝高光条
      gg.fillStyle = ink('#ffffff', 'print');
      D.rect(gg, -0.84, 1.65, 0.08, 2.35, 0.04);
      // 右侧指向 39°C 水银冲顶刻度的红色发烧计量标牌!
      gg.fillStyle = ink('#d63834');
      D.poly(gg, [[0.00, 3.92], [0.30, 4.10], [0.30, 3.74]]);
      D.rect(gg, 0.24, 3.46, 1.46, 0.92, 0.18);
      gg.fillStyle = ink('#fff8ec', 'print');
      D.rect(gg, 0.34, 3.56, 1.26, 0.72, 0.12);
    }, { w: 3.5, h: 5.6, name: 'fever-thermometer' });
    T4.addPiece(thermPiece[0], (P) => {
      thermPiece[1](P);
      P.draw((g) => {
        drawLabel(g, '39°C', 0.97, 3.92, 0.44, '#c82824');
      });
      P.glow((g) => {
        g.beginPath(); g.arc(-0.50, 0.82, 0.48, 0, Math.PI * 2); g.fill();
        g.fillRect(-0.66, 2.6, 0.32, 1.65);
      });
    }, { lx: 2.35, lz: -4.4, yaw: -0.14, scale: 0.96, glow: true, glowPower: 0.52, sway: 0.18 });

    // 2) 装满溢出来的揉皱白纸巾团废纸篓 (纯视觉一眼秒懂「擤了一大堆鼻涕纸」!)
    const binPiece = P2.drawnPiece((gg, ink) => {
      // 浅蓝灰编织纸篓身
      gg.fillStyle = ink('#9fb4c4');
      D.poly(gg, [[-0.92, 0], [0.92, 0], [1.18, 1.75], [-1.18, 1.75]]);
      gg.fillStyle = ink('#7e96a8', 'print');
      for (let x = -0.7; x <= 0.75; x += 0.35) D.rect(gg, x - 0.05, 0.15, 0.10, 1.45, 0.03);
      D.rect(gg, -1.24, 1.62, 2.48, 0.22, 0.08);
      // 堆到冒尖溢出来的 8 团揉皱白纸巾球!
      gg.fillStyle = ink('#fcfaf4');
      D.ell(gg, -0.68, 2.02, 0.44, 0.36);
      D.ell(gg, 0.66, 2.04, 0.46, 0.36);
      D.ell(gg, 0.0, 2.15, 0.52, 0.42);
      D.ell(gg, -0.35, 2.48, 0.42, 0.34);
      D.ell(gg, 0.38, 2.44, 0.40, 0.32);
      D.ell(gg, 0.02, 2.74, 0.38, 0.30);
      // 纸团褶皱微灰折痕线条
      gg.fillStyle = ink('#d4c8ba', 'print');
      D.rect(gg, -0.25, 2.15, 0.28, 0.06, 0.02);
      D.rect(gg, 0.15, 2.48, 0.26, 0.06, 0.02);
      D.rect(gg, -0.55, 1.98, 0.24, 0.06, 0.02);
    }, { w: 2.8, h: 3.2, name: 'tissue-trashbin' });
    T4.addPiece(binPiece[0], binPiece[1], { lx: 4.3, lz: 4.0, yaw: -0.26, scale: 1.0, sway: 0.15 });

    // 3) 巨型红白感冒胶囊 + 药瓶组合 (零文字纯视觉秒懂「吃药治感冒」!)
    const pillPiece = P2.drawnPiece((gg, ink) => {
      // 棕色小药瓶 + 白盖 + 醒目红十字标签
      gg.fillStyle = ink('#a6643a');
      D.rect(gg, -1.05, 0, 1.15, 1.68, 0.16);
      gg.fillStyle = ink('#f4eee4');
      D.rect(gg, -0.92, 1.65, 0.90, 0.38, 0.08);
      gg.fillStyle = ink('#fdfaf4', 'print');
      D.rect(gg, -0.94, 0.34, 0.92, 0.92, 0.08);
      gg.fillStyle = ink(PAL.coral, 'print');
      D.rect(gg, -0.56, 0.52, 0.16, 0.56);
      D.rect(gg, -0.76, 0.72, 0.56, 0.16);
      // 两颗倾斜堆放的红白/蓝白双色大感冒胶囊!
      gg.fillStyle = ink(PAL.coral);
      D.ell(gg, 0.52, 0.52, 0.44, 0.28, 0.45);
      gg.fillStyle = ink('#fbf7ee');
      D.ell(gg, 0.86, 0.72, 0.44, 0.28, 0.45);
      gg.fillStyle = ink('#6caad0');
      D.ell(gg, 0.32, 1.16, 0.36, 0.22, -0.35);
      gg.fillStyle = ink('#fbf7ee');
      D.ell(gg, 0.64, 1.04, 0.36, 0.22, -0.35);
    }, { w: 2.8, h: 2.3, name: 'cold-capsules' });
    T4.addPiece(pillPiece[0], pillPiece[1], { lx: -4.6, lz: 4.3, yaw: 0.32, scale: 1.05, sway: 0.15 });

    // 4) 暖热大姜茶杯 + 红十字急救药箱
    const teaMug = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink('#e89aa8'); D.rect(gg, -1.0, 0, 2.0, 2.1, 0.32);
      D.ell(gg, 1.12, 1.05, 0.44, 0.56);
      gg.fillStyle = ink(PAL.cream, 'print'); D.rect(gg, -0.88, 0.72, 1.76, 0.55, 0.12);
      gg.fillStyle = ink('#d88c42', 'print'); D.ell(gg, 0, 1.88, 0.78, 0.18);
    }, { w: 3.1, h: 2.3, name: 'ginger-tea' });
    T4.addPiece(teaMug[0], teaMug[1], { lx: 5.2, lz: -1.8, yaw: -0.32, scale: 0.92 });

    const medBox = boxFold({
      w: 2.4, d: 1.7, wallH: 1.6, roofH: 0.12, overhang: 0.06,
      paper, seed: nextSeed(), print: { paper, thickness: 0.06, pxPerUnit: 36, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => {
          P.fill(PAL.cream); P.felt(0.85);
          P.layer((g) => { g.fillRect(-0.18, 0.35, 0.36, 0.9); g.fillRect(-0.45, 0.62, 0.9, 0.36); }, PAL.coral, { lip: 0.6 });
        },
        gable: (P) => { P.fill('#eae0d0'); P.felt(0.85); },
        roof: (P) => { P.fill(PAL.pink); P.felt(0.85); },
      },
    });
    T4.addPiece(null, null, { node: medBox, height: 1.7, lx: -5.4, lz: 0.4, yaw: 0.25 });

    // 地上一圈揉成团的白纸巾球 (更密集且带柔和褶皱纹理!)
    const puffPts = P2.shape.radial(T4.rng, { rx: 0.58, ry: 0.50, cy: 0.48, lobes: 7, depth: 0.22 });
    const puffPaint = (P) => {
      P.gradient('#ffffff', '#eae1d3', 0.4); P.felt(0.7);
      P.draw((g) => {
        g.strokeStyle = 'rgba(155, 140, 124, 0.48)'; g.lineWidth = 0.05;
        g.beginPath(); g.moveTo(-0.26, 0.42); g.quadraticCurveTo(0, 0.62, 0.28, 0.38); g.stroke();
        g.beginPath(); g.moveTo(-0.18, 0.24); g.quadraticCurveTo(0.08, 0.38, 0.22, 0.18); g.stroke();
      });
      P.innerShade('#b8a898', { alpha: 0.26, blurPx: 5 });
    };
    for (const [px, pz, s] of [
      [-2.6, -2.0, 0.95], [-3.4, 2.6, 1.05], [3.6, 2.2, 0.95], [4.4, -0.4, 0.92],
      [-1.5, -2.8, 0.85], [2.4, 5.4, 1.05], [-2.8, 5.6, 0.92], [1.6, 4.6, 0.82],
    ]) {
      T4.addPiece(puffPts, puffPaint, { lx: px, lz: pz, yaw: (px * 0.2) % 0.6, scale: s, sway: 0.35 });
    }

    // 12 团打喷嚏瞬间向前爆发的褶皱纸巾团 + 冰蓝小喷嚏水滴 (完全告别呆板方块纸片!)
    const dropletPts = [[0, 0.36], [0.22, 0.08], [0.18, -0.14], [0, -0.24], [-0.18, -0.14], [-0.22, 0.08]];
    const dropletPaint = (P) => {
      P.gradient('#d8f2ff', '#8bc9ec', 0.25); P.felt(0.4);
      P.draw((g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-0.06, 0.06, 0.06, 0, Math.PI * 2); g.fill(); });
    };
    const flyTissueMat = makeCard(puffPts, { paint: puffPaint, paper, thickness: 0.032, edgeWidth: 0.025, pxPerUnit: 40, seed: nextSeed(), back: 'mirror', folds: [] }).material;
    const dropletMat = makeCard(dropletPts, { paint: dropletPaint, paper, thickness: 0.028, edgeWidth: 0.02, pxPerUnit: 48, seed: nextSeed(), back: 'mirror', folds: [] }).material;
    for (let i = 0; i < 12; i++) {
      const isDrop = i % 2 === 0;
      const m = makeCard(isDrop ? dropletPts : puffPts, {
        materials: isDrop ? dropletMat : flyTissueMat,
        paper, thickness: 0.03, edgeWidth: 0.022, folds: [],
      });
      m.visible = false;
      T4.group.add(m);
      const fanAng = -0.65 + (i / 11) * 1.3; // 集中在萝娜正前方的宽扇形喷射角!
      const spd = 2.4 + (i % 4) * 0.65;
      dynamicAnim.sneezeTissues.push({
        mesh: m,
        vx: Math.sin(fanAng) * spd,
        vz: Math.cos(fanAng) * spd,
        vy: 1.6 + (i % 3) * 0.85,
        spin: (i % 2 ? 1 : -1) * (3.2 + (i % 3) * 1.1),
        delay: (i % 4) * 0.03,
        isDrop,
      });
    }
  }

  // =========================================================================
  // 格 6 (-1, 0): 沸腾火锅满血复活 (鸳鸯大火锅、螺旋纸蒸汽、满桌食材、红灯笼)
  // =========================================================================
  {
    const T5 = makeTile(TILE_SPECS[5], ({ g, washes, tornDisc, pathStrip }) => {
      g.fillStyle = '#f0dec6';
      g.fillRect(0, 0, 512, 512);
      washes(['#ebd2b5', '#f3c6b8', '#e5cca9']);
      tornDisc(-1.4, -0.4, 5.4, 4.8, '#e39682');
      tornDisc(-1.4, -0.4, 4.1, 3.6, '#f6e6d0', 'rgba(224,179,84,0.75)');
      pathStrip([[-0.5, -9.0], [3.6, -2.5], [3.4, 3.2], [-0.2, 9.0]], 2.1, '#f7ebda');
    });

    const potGroup = new THREE.Group();
    const tableBase = boxFold({
      w: 5.4, d: 4.8, wallH: 1.45, roofH: 0.08, overhang: 0.14, thickness: 0.05,
      paper, seed: nextSeed(), print: { paper, thickness: 0.05, pxPerUnit: 36, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => { P.fill(PAL.wood); P.felt(0.9); P.layer((g) => g.fillRect(-2.2, 0.25, 4.4, 0.9), '#7d4b2a', { lip: 0.5 }); },
        gable: (P) => { P.fill('#855230'); P.felt(0.9); },
        roof: (P) => { P.fill('#cfa070'); P.felt(0.9); P.marks('stripe', { color: PAL.wood, alpha: 0.25, size: 0.08 }); },
      },
    });
    potGroup.add(tableBase);

    const potBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.95, 1.72, 1.05, 16),
      paperMaterial({ color: '#b56c3b', map: paper.map }),
    );
    potBody.position.set(0, 1.98, -2.4);
    potBody.castShadow = true;
    potBody.receiveShadow = true;
    potGroup.add(potBody);

    const soupPts = P2.shape.ngon(24, 1.82);
    const soupCard = makeCard(soupPts, {
      paint: (P) => {
        P.fill('#f2dfb0'); P.felt(0.6);
        P.layer((g) => {
          g.beginPath(); g.arc(0, 0, 1.84, Math.PI * 0.5, Math.PI * 1.5);
          g.bezierCurveTo(0.7, -0.7, -0.7, 0.7, 0, 1.84); g.closePath(); g.fill();
        }, '#c93f2b', { lip: 0.4, shadow: 0.3 });
        P.draw((g) => {
          g.strokeStyle = '#e8cf95'; g.lineWidth = 0.14;
          g.beginPath(); g.moveTo(0, -1.8); g.bezierCurveTo(0.7, -0.7, -0.7, 0.7, 0, 1.8); g.stroke();
          g.fillStyle = '#ff9848';
          for (const [x, y] of [[-0.9, 0.4], [-0.6, -0.7], [-1.1, -0.2], [-0.45, 0.9]]) { g.beginPath(); g.arc(x, y, 0.17, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = '#751810';
          for (const [x, y] of [[-1.0, 0.75], [-0.75, -0.15], [-0.4, -0.95]]) { g.beginPath(); g.ellipse(x, y, 0.24, 0.08, 0.5, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = '#6c9c4e';
          for (const [x, y] of [[0.7, 0.6], [1.0, -0.3], [0.45, -0.8], [0.95, 0.2]]) { g.beginPath(); g.arc(x, y, 0.13, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = '#d94c38';
          for (const [x, y] of [[0.6, 0.1], [1.1, 0.5], [0.75, -0.55]]) { g.beginPath(); g.arc(x, y, 0.09, 0, Math.PI * 2); g.fill(); }
        });
      },
      paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 48, seed: nextSeed(), folds: [],
    });
    soupCard.rotation.x = -Math.PI / 2;
    soupCard.position.set(0, 2.52, -2.4);
    potGroup.add(soupCard);
    potGroup.userData.follow = (p) => {
      tableBase.userData.follow(p);
      const vis = p > 0.12;
      potBody.visible = vis;
      soupCard.visible = vis;
      const s = Math.max(0.01, Math.min(1, p));
      potBody.scale.set(1, s, 1);
      potBody.position.y = 1.46 + 0.52 * s;
      soupCard.position.y = 1.48 + 1.04 * s;
    };

    T5.addPiece(null, null, { node: potGroup, height: 2.6, lx: -1.6, lz: 2.0, yaw: 0.12 });

    const steamPts = P2.shape.ngon(16, 0.65);
    const steamPaint = (P) => {
      P.gradient('#fffbf2', '#efe4cf', 0.3); P.felt(0.5);
      P.draw((g) => {
        g.strokeStyle = 'rgba(130, 96, 68, 0.45)'; g.lineWidth = 0.07; g.lineCap = 'round';
        g.beginPath();
        for (let k = 0; k <= 36; k++) {
          const a = (k / 36) * Math.PI * 3.2, rr = (k / 36) * 0.46;
          const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
          if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      });
    };
    const steamMat = makeCard(steamPts, { paint: steamPaint, paper, thickness: 0.03, edgeWidth: 0.025, pxPerUnit: 40, seed: nextSeed(), back: 'mirror', folds: [] }).material;
    for (let i = 0; i < 6; i++) {
      const sm = makeCard(steamPts, { materials: steamMat, paper, thickness: 0.03, edgeWidth: 0.025, folds: [] });
      T5.group.add(sm);
      dynamicAnim.hotpotSteams.push({ mesh: sm, phase: i / 6, ox: -1.6 + Math.cos(i * 1.9) * 0.9, oz: -0.4 + Math.sin(i * 1.9) * 0.7 });
    }

    const signPts = [[-2.4, 0], [2.4, 0], [2.4, 4.4], [-2.4, 4.4]];
    const signHole = [[-1.7, 0.05], [1.7, 0.05], [1.7, 2.7], [-1.7, 2.7]];
    T5.addPiece(signPts, (P) => {
      P.fill(PAL.red); P.felt(0.85);
      P.layer((g) => g.fillRect(-1.95, 2.95, 3.9, 1.15), '#f8ebd0', { lip: 0.7 });
      P.draw((g) => drawLabel(g, '火 锅', 0, 3.52, 0.78, '#b82a1e'));
    }, { lx: -4.2, lz: -5.4, yaw: 0.15, holes: [signHole] });

    const dishCard = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.cream); D.ell(gg, 0, 0.45, 1.15, 0.45);
      gg.fillStyle = ink('#d44d42'); D.ell(gg, -0.35, 0.8, 0.42, 0.3); D.ell(gg, 0.25, 0.85, 0.45, 0.32);
      gg.fillStyle = ink('#fae6da', 'print'); D.rect(gg, -0.58, 0.78, 0.45, 0.08); D.rect(gg, 0.04, 0.84, 0.42, 0.08);
      gg.fillStyle = ink(PAL.sage); D.ell(gg, -0.68, 0.62, 0.35, 0.26); D.ell(gg, 0.72, 0.65, 0.32, 0.24);
    }, { w: 2.6, h: 1.4, name: 'hotpot-dish' });
    T5.addPiece(dishCard[0], dishCard[1], { lx: -5.4, lz: 2.2, yaw: 0.25, scale: 1.05 });
    T5.addPiece(dishCard[0], dishCard[1], { lx: -4.8, lz: 5.2, yaw: 0.15, scale: 0.95 });

    const redLantern = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.wood); D.rect(gg, -0.14, 0, 0.28, 3.5, 0.06);
      gg.fillStyle = ink(PAL.red); D.ell(gg, 0, 3.4, 0.65, 0.78);
      gg.fillStyle = ink(PAL.amber, 'print'); D.ell(gg, 0, 3.4, 0.35, 0.48);
      gg.fillStyle = ink(PAL.gold, 'print'); D.rect(gg, -0.36, 4.05, 0.72, 0.14); D.rect(gg, -0.36, 2.62, 0.72, 0.14);
    }, { w: 1.6, h: 4.4, name: 'hotpot-lantern' });
    const rlPaint = (P) => { redLantern[1](P); P.glow((g) => { g.beginPath(); g.arc(0, 3.4, 0.36, 0, Math.PI * 2); g.fill(); }); };
    T5.addPiece(redLantern[0], rlPaint, { lx: 6.2, lz: -5.2, yaw: -0.2, glow: true, sway: 0.25 });
    T5.addPiece(redLantern[0], rlPaint, { lx: 6.2, lz: 5.2, yaw: -0.2, glow: true, sway: 0.25 });
    T5.addBamboo(-6.2, -2.0, 0.92, 0.35);
    T5.addBamboo(5.8, -1.2, 0.85, -0.35);
    T5.addBush(-1.6, 5.6, '#d97a66', 0.9, 0.08);
  }
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildLifeTiles });
})();
