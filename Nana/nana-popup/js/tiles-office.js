// nana-popup / js / tiles-office.js
// 格 ③ 难缠同事修罗场 + 格 ④ 加班到 21:00
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { paperMaterial, makeCard, boxFold } = P3;
const D = P2.draw2;
const { TILE_SPECS, PAL, drawLabel } = window.NanaApp;

function buildOfficeTiles(ctx) {
  const { paper, dynamicAnim, nextSeed, makeTile } = ctx;

  // =========================================================================
  // 格 3 (1, -1): 难缠同事修罗场 — 面对面甩锅争吵 + 闪电火花 + 互怼气泡
  // =========================================================================
  {
    const T2 = makeTile(TILE_SPECS[2], ({ g, washes, tornPoly, pathStrip }) => {
      g.fillStyle = '#e7dfd0';
      g.fillRect(0, 0, 512, 512);
      washes(['#d9d2c4', '#ece4d6', '#cfc9bc']);
      tornPoly([[-6.8, -6.2], [6.8, -6.2], [6.8, 6.2], [-6.8, 6.2]], '#dfd8ca');
      // 动线: 南口进 -> 办公区中央停步与甩锅同事面对面争吵 -> 气鼓鼓向西离场 (全程零穿模!)
      pathStrip([[1.0, 9.0], [-0.2, 4.8], [-1.5, 1.4], [-4.8, 0.6], [-9.0, 0.0]], 1.9, '#f5ebd8');
    });

    const buildColleague = (lx, lz, yaw, bubbleKind, phase, isMainArguer = false) => {
      const colPiece = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink('#5c606c');
        D.rect(gg, -0.22, 0, 0.18, 0.9, 0.05); D.rect(gg, 0.04, 0, 0.18, 0.9, 0.05);
        gg.fillStyle = ink(isMainArguer ? '#636878' : PAL.slate);
        D.rect(gg, -0.45, 0.85, 0.9, 1.32, 0.16);
        gg.fillStyle = ink('#d6d4d8', 'print');
        D.poly(gg, [[-0.14, 2.15], [0.14, 2.15], [0, 1.65]]);
        gg.fillStyle = ink(isMainArguer ? PAL.coral : '#9e4e4a', 'print');
        D.rect(gg, -0.04, 1.4, 0.08, 0.56, 0.02);
        // 激动指手画脚的手臂 (主争吵同事高举一叠甩锅文件并向前指点!)
        gg.fillStyle = ink('#686d7a');
        if (isMainArguer) {
          D.rect(gg, -0.92, 1.56, 0.52, 0.22, 0.08); // 向左前方激昂指点萝娜
          D.rect(gg, 0.44, 1.36, 0.22, 0.72, 0.08);
          gg.fillStyle = ink(PAL.cream);
          D.rect(gg, 0.36, 1.98, 0.46, 0.34, 0.04); // 举着的乱糟糟甩锅文件
        } else {
          D.rect(gg, 0.42, 1.48, 0.45, 0.2, 0.08);
          D.rect(gg, -0.62, 1.15, 0.2, 0.85, 0.08);
        }
        // 涨红/皱眉的激动表情脸
        gg.fillStyle = ink(isMainArguer ? '#eccbb8' : '#e7d8c6');
        D.ell(gg, 0, 2.52, 0.34, 0.35);
        gg.fillStyle = ink('#4c4e58');
        D.rect(gg, -0.34, 2.66, 0.68, 0.24, 0.1);
        gg.fillStyle = ink(PAL.ink, 'print');
        if (isMainArguer) {
          // 倒八字怒眉 + 大张吵架嘴!
          D.poly(gg, [[-0.22, 2.62], [-0.04, 2.54], [-0.06, 2.50], [-0.24, 2.58]]);
          D.poly(gg, [[0.22, 2.62], [0.04, 2.54], [0.06, 2.50], [0.24, 2.58]]);
          D.ell(gg, -0.12, 2.48, 0.036, 0.036); D.ell(gg, 0.12, 2.48, 0.036, 0.036);
          gg.fillStyle = ink('#a83c38', 'print');
          D.ell(gg, 0, 2.33, 0.12, 0.09);
        } else {
          D.rect(gg, -0.18, 2.56, 0.12, 0.04); D.rect(gg, 0.06, 2.56, 0.12, 0.04);
          D.ell(gg, -0.12, 2.48, 0.032, 0.032); D.ell(gg, 0.12, 2.48, 0.032, 0.032);
          D.rect(gg, -0.1, 2.34, 0.2, 0.04, 0.015);
        }
      }, { w: isMainArguer ? 2.1 : 1.7, h: 3.0, name: `colleague-${bubbleKind}` });

      const colH = T2.addPiece(colPiece[0], colPiece[1], {
        lx, lz, yaw, scale: isMainArguer ? 1.15 : 1.05, sway: 0.22,
      });
      if (isMainArguer) dynamicAnim.argueColleague = colH;

      // 气泡牌: 主争吵同事为醒目红边锯齿甩锅气泡, 其余为吃瓜/添乱气泡
      const bubPts = isMainArguer
        ? [[-1.50, 0.35], [-0.20, 0.35], [-0.08, 0], [0.22, 0.35], [1.50, 0.35], [1.62, 1.65], [-1.62, 1.65]]
        : [[-1.15, 0.35], [-0.15, 0.35], [0, 0], [0.25, 0.35], [1.15, 0.35], [1.25, 1.55], [-1.25, 1.55]];
      const bubH = T2.addPiece(bubPts, (P) => {
        if (isMainArguer) {
          P.fill('#c93a32'); P.felt(0.8);
          P.layer((g) => g.fillRect(-1.42, 0.46, 2.84, 1.06), '#fff6e4', { lip: 0.5 });
          P.draw((g) => drawLabel(g, '这锅你背!!', 0, 0.99, 0.50, '#c02820'));
        } else {
          P.gradient('#faf4e8', '#ece2cf', 0.2); P.felt(0.85);
          P.draw((g) => {
            if (bubbleKind === '?') {
              drawLabel(g, '???', 0, 0.96, 0.72, PAL.coral);
            } else if (bubbleKind === 'gossip') {
              drawLabel(g, '又吵啦?!', 0, 0.96, 0.48, '#b8493f');
            } else {
              drawLabel(g, '在吗?!', 0, 0.96, 0.54, PAL.indigo);
            }
          });
        }
      }, { lx: lx + 0.05, lz: lz - 0.1, yaw: isMainArguer ? -0.18 : yaw * 0.4, scale: isMainArguer ? 1.02 : 0.92, elevY: isMainArguer ? 3.35 : 3.10 });
      dynamicAnim.colleagueBubbles.push({ hinge: bubH, phase, isMainArguer });
    };

    // 主争吵甩锅同事: 站在中央右侧 (2.3, -0.2), 面对面迎上 (-1.5, 1.4) 的萝娜 (间距 4.1 单位零穿模!)
    buildColleague(2.3, -0.2, -0.78, 'blame', 0.0, true);
    // 3 位外围围观/添乱同事 (距动线均 >= 3.8 单位, 且绝不被屏风遮挡!)
    buildColleague(-3.1, 5.1, 0.45, '?', 1.5, false);
    buildColleague(-4.8, -4.0, 0.42, 'gossip', 3.0, false);
    buildColleague(3.6, -5.4, -0.35, 'ping', 4.5, false);

    // 争吵专属动态道具 A: 萝娜头顶弹出的硬核反驳气泡「凭什么?!」(仅争吵期间 10.90-12.90s 高亮弹现!)
    const nanaBubPts = [[-1.42, 0.35], [-0.18, 0.35], [0, 0], [0.20, 0.35], [1.42, 0.35], [1.52, 1.58], [-1.52, 1.58]];
    const nanaBubMesh = makeCard(nanaBubPts, {
      paint: (P) => {
        P.fill(PAL.pinkDeep); P.felt(0.8);
        P.layer((g) => g.fillRect(-1.32, 0.46, 2.64, 1.0), '#fff9f2', { lip: 0.5 });
        P.draw((g) => drawLabel(g, '凭什么?!', 0, 0.96, 0.52, '#b82e48'));
      },
      paper, thickness: 0.04, edgeWidth: 0.035, pxPerUnit: 56, seed: nextSeed(), back: 'mirror', folds: [],
    });
    nanaBubMesh.position.set(-1.55, 4.45, 1.25);
    nanaBubMesh.rotation.y = 0.24;
    nanaBubMesh.visible = false;
    T2.group.add(nanaBubMesh);
    dynamicAnim.argueNanaBubble = nanaBubMesh;

    // 争吵专属动态道具 B: 两人视线正中爆发的红橙锯齿冲突闪电火花 (完全悬空于两人之间 y=2.95, 零穿模!)
    const sparkPts = [
      [0, 1.15], [0.34, 0.52], [1.05, 0.72], [0.56, 0.12], [1.12, -0.36],
      [0.40, -0.38], [0.22, -1.05], [-0.12, -0.45], [-0.95, -0.62], [-0.46, -0.05],
      [-1.08, 0.48], [-0.36, 0.42],
    ];
    const sparkMesh = makeCard(sparkPts, {
      paint: (P) => {
        P.gradient('#ff8a48', '#d6362c', 0.25); P.felt(0.7);
        P.layer((g) => {
          g.beginPath(); g.arc(0, 0.04, 0.44, 0, Math.PI * 2); g.fill();
        }, '#ffe878', { lip: 0.4 });
        P.draw((g) => drawLabel(g, '⚡💢', 0, 0.04, 0.46, '#a41e18'));
      },
      paper, thickness: 0.04, edgeWidth: 0.035, pxPerUnit: 56, seed: nextSeed(), back: 'mirror', folds: [],
    });
    sparkMesh.position.set(0.72, 3.15, 0.40);
    sparkMesh.rotation.y = 0.18;
    sparkMesh.visible = false;
    T2.group.add(sparkMesh);
    dynamicAnim.argueSpark = sparkMesh;

    const dividerPts = [[-2.6, 0], [2.6, 0], [2.6, 3.2], [-2.6, 3.2]];
    const dividerPaint = (P) => {
      P.gradient('#c2c0c4', '#a7a5ac', 0.1); P.felt(1.0);
      P.layer((g) => g.fillRect(-2.45, 0.15, 4.9, 2.85), '#d4d0cc', { lip: 0.6 });
      P.layer((g) => {
        for (const [nx, ny, c] of [[-1.6, 2.2, '#f5df8c'], [-0.6, 2.4, PAL.pink], [0.5, 2.1, '#a9d4d6'], [1.4, 2.3, '#f5df8c'], [-0.9, 1.5, '#f2c3a4']]) {
          g.fillStyle = c; g.fillRect(nx, ny, 0.62, 0.56);
        }
      }, '#f5df8c', { lip: 0.6, depth: 0.6 });
    };
    T2.addPiece(dividerPts, dividerPaint, { lx: -5.8, lz: -6.5, yaw: 0.20 });
    T2.addPiece(dividerPts, dividerPaint, { lx: 6.0, lz: -6.0, yaw: -0.28 });
    T2.addPiece(dividerPts, dividerPaint, { lx: -7.1, lz: 5.5, yaw: 0.92 });

    const printer = boxFold({
      w: 2.8, d: 2.2, wallH: 2.2, roofH: 0.15, overhang: 0.08,
      paper, seed: nextSeed(), print: { paper, thickness: 0.06, pxPerUnit: 36, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => {
          P.fill('#dcd6cb'); P.felt(0.8);
          P.layer((g) => { g.fillStyle = '#5a5c66'; g.fillRect(-1.0, 1.35, 2.0, 0.32); g.fillStyle = PAL.cream; g.fillRect(-0.8, 0.7, 1.6, 0.42); }, '#5a5c66', { lip: 0.5 });
        },
        gable: (P) => { P.fill('#cbc4b8'); P.felt(0.8); },
        roof: (P) => { P.fill('#eae4d8'); P.felt(0.8); },
      },
    });
    T2.addPiece(null, null, { node: printer, height: 2.3, lx: 6.2, lz: 4.6, yaw: -0.25 });
    T2.addBush(6.4, -1.6, PAL.sage, 0.8, -0.2);
    T2.addBush(-6.6, 3.2, PAL.sageDark, 0.82, 0.2);
  }

  // =========================================================================
  // 格 4 (0, -1): 加班到晚上 21:00 (深蓝夜窗、21:00 大挂钟、暖黄台灯与热咖啡)
  // =========================================================================
  {
    const T3 = makeTile(TILE_SPECS[3], ({ g, washes, tornPoly, tornDisc, pathStrip }) => {
      g.fillStyle = '#e4d7c1';
      g.fillRect(0, 0, 512, 512);
      washes(['#d9c9b0', '#eadec8', '#d2c8be']);
      tornPoly([[-6.8, -6.8], [6.8, -6.8], [6.8, -1.2], [-6.8, -1.2]], '#cbd0dc');
      tornDisc(0.2, -2.5, 3.8, 2.6, '#f6dfb2', 'rgba(255,232,170,0.65)');
      pathStrip([[9.0, 0.0], [1.2, 2.2], [-9.0, 0.5]], 2.1, '#f2e5ce');
    });

    const winPts = [[-2.0, 0], [2.0, 0], [2.0, 5.2], [-2.0, 5.2]];
    const paintNightWin = (withMoon) => (P) => {
      P.fill('#6e5544'); P.felt(0.85);
      P.layer((g) => g.fillRect(-1.72, 0.28, 3.44, 4.62), PAL.indigo, { lip: 0.5 });
      P.draw((g) => {
        g.fillStyle = '#1b2442';
        g.fillRect(-1.65, 0.3, 0.9, 1.7); g.fillRect(-0.6, 0.3, 1.1, 2.3); g.fillRect(0.65, 0.3, 1.0, 1.9);
        g.fillStyle = PAL.amber;
        for (const [wx, wy] of [[-1.4, 1.3], [-1.05, 0.9], [-0.3, 2.0], [0.1, 1.6], [0.1, 1.1], [0.95, 1.5], [1.25, 1.0]]) {
          g.fillRect(wx, wy, 0.2, 0.24);
        }
        if (withMoon) {
          g.fillStyle = '#fff0bc'; g.beginPath(); g.arc(0.75, 4.05, 0.42, 0, Math.PI * 2); g.fill();
          g.fillStyle = PAL.indigo; g.beginPath(); g.arc(0.95, 4.18, 0.36, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#6e5544';
        g.fillRect(-0.09, 0.25, 0.18, 4.7);
        g.fillRect(-1.75, 2.55, 3.5, 0.18);
      });
      P.glow((g) => {
        for (const [wx, wy] of [[-1.4, 1.3], [-0.3, 2.0], [0.1, 1.6], [0.95, 1.5]]) g.fillRect(wx, wy, 0.22, 0.26);
        if (withMoon) { g.beginPath(); g.arc(0.7, 4.02, 0.36, 0, Math.PI * 2); g.fill(); }
      });
    };
    T3.addPiece(winPts, paintNightWin(false), { lx: -4.8, lz: -6.2, yaw: 0.08, glow: true });
    T3.addPiece(winPts, paintNightWin(true), { lx: 0.0, lz: -6.5, yaw: 0.0, glow: true });
    T3.addPiece(winPts, paintNightWin(false), { lx: 4.8, lz: -6.2, yaw: -0.08, glow: true });

    const clockGroup = new THREE.Group();
    const clockDialPts = P2.shape.ngon(24, 1.55).map(([x, y]) => [x, y + 3.4]);
    const clockStalkPts = [[-0.22, 0], [0.22, 0], [0.22, 2.2], [-0.22, 2.2]];
    const clockStand = makeCard(clockStalkPts, {
      paint: (P) => { P.fill(PAL.wood); P.felt(0.8); },
      paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 36, seed: nextSeed(), folds: ['bottom'],
    });
    const clockFace = makeCard(clockDialPts, {
      paint: (P) => {
        P.fill(PAL.wood); P.felt(0.8);
        P.layer((g) => { g.beginPath(); g.arc(0, 3.4, 1.32, 0, Math.PI * 2); g.fill(); }, PAL.cream, { lip: 0.7 });
        P.draw((g) => {
          g.fillStyle = PAL.ink;
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            g.beginPath(); g.arc(Math.sin(a) * 1.06, 3.4 + Math.cos(a) * 1.06, k % 3 === 0 ? 0.11 : 0.06, 0, Math.PI * 2); g.fill();
          }
          drawLabel(g, '21:00', 0, 2.55, 0.34, PAL.coral);
        });
      },
      paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 48, seed: nextSeed(), folds: [],
    });
    const handMat = paperMaterial({ color: PAL.ink });
    const hourHand = new THREE.Group();
    hourHand.position.set(0, 3.4, 0.07);
    const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.03), handMat);
    hMesh.position.y = 0.32;
    hourHand.add(hMesh);
    const minHand = new THREE.Group();
    minHand.position.set(0, 3.4, 0.105);
    const mMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 0.03), paperMaterial({ color: PAL.coral }));
    mMesh.position.y = 0.46;
    minHand.add(mMesh);
    clockGroup.add(clockStand, clockFace, hourHand, minHand);
    T3.addPiece(null, null, { node: clockGroup, height: 5.0, lx: -4.2, lz: -2.4, yaw: 0.25 });
    dynamicAnim.clockHourHand = hourHand;
    dynamicAnim.clockMinHand = minHand;

    const otDesk = boxFold({
      w: 5.2, d: 2.5, wallH: 1.7, roofH: 0.1, overhang: 0.1, thickness: 0.05,
      paper, seed: nextSeed(), print: { paper, thickness: 0.05, pxPerUnit: 36, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => { P.fill(PAL.wood); P.felt(0.85); P.marks('stripe', { color: '#6b4328', alpha: 0.35, size: 0.09 }); },
        gable: (P) => { P.fill('#7d5030'); P.felt(0.85); },
        roof: (P) => { P.fill('#e8d5b8'); P.felt(0.85); },
      },
    });
    T3.addPiece(null, null, { node: otDesk, height: 1.8, lx: 1.2, lz: -1.8, yaw: -0.05 });

    const lampCard = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink('#6a4a34'); D.rect(gg, -0.35, 0, 0.7, 0.18, 0.06); D.rect(gg, -0.08, 0.15, 0.16, 1.68, 0.06);
      D.poly(gg, [[-0.08, 1.76], [0.55, 1.56], [0.48, 1.4], [-0.08, 1.58]]);
      gg.fillStyle = ink(PAL.amber); D.poly(gg, [[0.12, 1.2], [0.92, 1.2], [0.72, 1.68], [0.32, 1.68]]);
    }, { w: 2.3, h: 2.2, name: 'desk-lamp' });
    T3.addPiece(lampCard[0], (P) => { lampCard[1](P); P.glow((g) => g.fillRect(0.18, 1.22, 0.68, 0.44)); }, { lx: 2.6, lz: -2.9, yaw: -0.2, glow: true, elevY: 1.72 });

    const laptopPts = [[-0.95, 0], [0.95, 0], [0.95, 1.25], [-0.95, 1.25]];
    T3.addPiece(laptopPts, (P) => {
      P.fill('#454552'); P.felt(0.7);
      P.layer((g) => g.fillRect(-0.82, 0.14, 1.64, 0.98), '#56789c', { lip: 0.4 });
      P.draw((g) => {
        g.fillStyle = '#d6e9f8'; g.fillRect(-0.68, 0.76, 1.1, 0.14); g.fillRect(-0.68, 0.5, 0.85, 0.12);
        g.fillStyle = PAL.amber; g.fillRect(-0.68, 0.28, 1.25, 0.12);
      });
      P.glow((g) => g.fillRect(-0.78, 0.18, 1.56, 0.9));
    }, { lx: 1.15, lz: -3.05, yaw: -0.04, glow: true, glowPower: 0.85, elevY: 1.72 });

    const coffeeCard = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.cream); D.rect(gg, -0.38, 0, 0.76, 0.92, 0.12);
      D.ell(gg, 0.44, 0.46, 0.2, 0.26);
      gg.fillStyle = ink('#5a3420', 'print'); D.rect(gg, -0.32, 0.76, 0.64, 0.12, 0.04);
      gg.fillStyle = ink(PAL.coral, 'print'); D.rect(gg, -0.36, 0.34, 0.72, 0.22, 0.04);
    }, { w: 1.4, h: 1.2, name: 'coffee-mug' });
    T3.addPiece(coffeeCard[0], coffeeCard[1], { lx: -0.35, lz: -2.8, yaw: 0.15, elevY: 1.72 });

    const otLight = new THREE.PointLight('#ffcb74', 2.4, 11, 2);
    otLight.position.set(2.4, 3.2, -2.8);
    T3.group.add(otLight);
    dynamicAnim.overtimeLamp = otLight;

    const fileStack = P2.drawnPiece((gg, ink) => {
      const cols = ['#d8c4a6', '#e6b8b0', '#b8c4cf', '#e8d8a8', '#d5c1a5'];
      for (let i = 0; i < 5; i++) {
        gg.fillStyle = ink(cols[i]);
        D.rect(gg, -0.88 + (i % 2 ? 0.12 : -0.06), i * 0.34, 1.76, 0.42, 0.06);
        gg.fillStyle = ink(PAL.cream, 'print');
        D.rect(gg, -0.45 + (i % 2 ? 0.12 : -0.06), i * 0.34 + 0.12, 0.65, 0.12, 0.03);
      }
    }, { w: 2.4, h: 2.3, name: 'file-stack' });
    T3.addPiece(fileStack[0], fileStack[1], { lx: 5.8, lz: -2.2, yaw: -0.25 });
    T3.addPiece(fileStack[0], fileStack[1], { lx: -5.6, lz: 4.4, yaw: 0.2, scale: 1.1 });
    T3.addPiece(fileStack[0], fileStack[1], { lx: 4.8, lz: 4.6, yaw: -0.18, scale: 0.95 });
    T3.addBush(-6.2, -1.6, PAL.sageDark, 0.85, 0.2);
    T3.addBush(6.2, 2.6, PAL.sage, 0.82, -0.22);
  }
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildOfficeTiles });
})();
