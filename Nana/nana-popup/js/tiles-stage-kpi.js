// nana-popup / js / tiles-stage-kpi.js
// 格 ① 中心萝娜小舞台 + 格 ② 电商视频运营工位与飙升 KPI
(() => {
const { P2, P3 } = window.Papercraft;
const { makeCard, boxFold } = P3;
const D = P2.draw2;
const { TILE_SPECS, PAL, drawLabel, paintHillCard } = window.NanaApp;

function buildStageAndKpiTiles(ctx) {
  const { paper, dynamicAnim, nextSeed, makeTile } = ctx;

  // =========================================================================
  // 格 1 (中心 0, 0): 四川蜀韵竹林 · 熊猫迎宾 · 虚拟主播萝娜初登场立体舞台
  // =========================================================================
  {
    const T0 = makeTile(TILE_SPECS[0], ({ g, X, Z, ppu, washes, tornDisc, pathStrip }) => {
      g.fillStyle = '#f3ecda';
      g.fillRect(0, 0, 512, 512);
      washes(['#dde8cc', '#f6dde3', '#eee3cc']);
      // 外环清雅青竹舞台垫 + 内环奶油粉梅花主舞台
      tornDisc(0, 0.2, 6.4, 5.6, '#d9e6c7');
      tornDisc(0, 0.2, 4.65, 4.0, '#fbf3ea', 'rgba(224,179,84,0.72)');
      // 环绕青竹叶与粉梅花交替印纹
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const cx = X(Math.cos(a) * 5.35), cz = Z(0.2 + Math.sin(a) * 4.65);
        g.save();
        g.translate(cx, cz);
        g.rotate(a + Math.PI / 2);
        if (i % 2 === 0) {
          g.fillStyle = 'rgba(111, 148, 88, 0.52)';
          g.beginPath(); g.ellipse(0, 0, 0.42 * ppu, 0.16 * ppu, 0, 0, Math.PI * 2); g.fill();
        } else {
          g.fillStyle = 'rgba(241, 168, 183, 0.58)';
          g.beginPath(); g.arc(0, 0, 0.24 * ppu, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }
      pathStrip([[0, 1.4], [5.2, 1.3], [9.0, 1.2]], 2.1, '#f4e8d2');
    });

    // 1) 川西翘角飞檐 × 翠竹立柱 × 虚拟主播「蜀韵 · 萝娜」牌坊 (镂空大拱门洞, 向后折平不挡主角!)
    const archOuter = [
      [-4.1, 0], [4.1, 0], [4.1, 3.85], [4.85, 4.35], [4.45, 4.65], [3.55, 4.68],
      [3.95, 5.25], [2.65, 5.55], [0, 5.95], [-2.65, 5.55], [-3.95, 5.25],
      [-3.55, 4.68], [-4.45, 4.65], [-4.85, 4.35], [-4.1, 3.85],
    ];
    const archHole = [
      [-2.4, 0.05], [2.4, 0.05], [2.4, 2.95], [1.55, 3.62], [0, 3.82], [-1.55, 3.62], [-2.4, 2.95],
    ];
    T0.addPiece(archOuter, (P) => {
      P.gradient('#f7d5dc', '#e5a3b2', 0.15);
      P.felt(0.9);
      // 川西黛青翘角瓦顶双层飞檐
      P.layer((g) => {
        g.fillStyle = '#47525e';
        g.beginPath();
        g.moveTo(-4.75, 4.35); g.lineTo(4.75, 4.35); g.lineTo(3.45, 4.72); g.lineTo(-3.45, 4.72);
        g.closePath(); g.fill();
        g.beginPath();
        g.moveTo(-3.9, 5.22); g.lineTo(3.9, 5.22); g.lineTo(0, 5.92);
        g.closePath(); g.fill();
      }, '#47525e', { lip: 0.7 });
      // 左右翠竹节门柱 + 伸展竹叶
      P.layer((g) => {
        g.fillStyle = PAL.bamboo;
        g.fillRect(-3.78, 0.08, 0.74, 3.92);
        g.fillRect(3.04, 0.08, 0.74, 3.92);
        g.fillStyle = '#e5e7c2';
        for (const ny of [0.95, 1.9, 2.85, 3.7]) {
          g.fillRect(-3.84, ny, 0.86, 0.12);
          g.fillRect(2.98, ny, 0.86, 0.12);
        }
        g.fillStyle = '#89ac66';
        P2.fillLeaf(g, -3.0, 3.3, 0.95, 0.35, 0.25);
        P2.fillLeaf(g, 3.0, 3.3, 0.95, Math.PI - 0.35, 0.25);
      }, PAL.bamboo, { lip: 0.7 });
      // 朱红金边「蜀韵 · 萝娜」主牌匾 + 顶额「● VUP」虚拟主播小灯牌
      P.layer((g) => g.fillRect(-2.45, 3.88, 4.9, 0.94), '#b9362e', { lip: 0.7 });
      P.layer((g) => g.fillRect(-2.30, 3.98, 4.6, 0.74), '#fdf2dc', { lip: 0.5 });
      P.layer((g) => g.fillRect(-1.38, 4.90, 2.76, 0.56), '#382a42', { lip: 0.65 });
      P.layer((g) => g.fillRect(-1.26, 4.98, 2.52, 0.40), '#d94868', { lip: 0.5 });
      P.draw((g) => {
        drawLabel(g, '萝娜火辣辣', 0, 4.35, 0.54, '#a8261e');
        drawLabel(g, '● VUP 直播', 0, 5.18, 0.26, '#fff8ec');
        // 檐下两枚小红灯笼
        for (const lx of [-3.95, 3.95]) {
          g.fillStyle = PAL.coral;
          g.beginPath(); g.ellipse(lx, 3.92, 0.28, 0.34, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = PAL.gold;
          g.fillRect(lx - 0.14, 4.22, 0.28, 0.08);
          g.fillRect(lx - 0.14, 3.56, 0.28, 0.08);
        }
      });
      P.glow((g) => g.fillRect(-1.22, 5.01, 2.44, 0.34));
      P.innerShade('#6e4842', { alpha: 0.24, blurPx: 10 });
    }, { lx: 0, lz: -3.25, yaw: 0, holes: [archHole], sway: 0.18, delay: 0.08, glow: true, glowPower: 0.26, flatOverride: -Math.PI / 2 + 0.015 });

    // 2) 萌熊猫 A: 坐姿抱翠竹啃竹子国宝大熊猫 (舞台左侧迎宾位, 距萝娜 4.2 单位零穿模!)
    const pandaEat = P2.drawnPiece((gg, ink) => {
      // 脚边两颗胖春笋
      gg.fillStyle = ink('#a68256');
      D.poly(gg, [[-1.12, 0], [-0.66, 0], [-0.88, 0.72]]);
      D.poly(gg, [[0.68, 0], [1.08, 0], [0.88, 0.62]]);
      // 圆滚滚熊猫坐姿身体
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, -0.52, 0.34, 0.36, 0.30, -0.2);
      D.ell(gg, 0.52, 0.34, 0.36, 0.30, 0.2);
      gg.fillStyle = ink(PAL.cream);
      D.ell(gg, 0, 0.82, 0.78, 0.74);
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, 0, 1.18, 0.82, 0.34);
      // 圆滚滚熊猫大头 + 双黑圆耳
      D.ell(gg, -0.54, 2.28, 0.26, 0.26);
      D.ell(gg, 0.54, 2.28, 0.26, 0.26);
      gg.fillStyle = ink(PAL.cream);
      D.ell(gg, 0, 1.84, 0.72, 0.62);
      // 黑眼圈、亮眼、粉腮红与笑嘴
      gg.fillStyle = ink('#2f2a30', 'print');
      D.ell(gg, -0.28, 1.88, 0.20, 0.16, 0.28);
      D.ell(gg, 0.28, 1.88, 0.20, 0.16, -0.28);
      D.ell(gg, 0, 1.68, 0.10, 0.07);
      gg.fillStyle = ink('#ffffff', 'print');
      D.ell(gg, -0.24, 1.92, 0.06, 0.06);
      D.ell(gg, 0.24, 1.92, 0.06, 0.06);
      gg.fillStyle = ink(PAL.pink, 'print');
      D.ell(gg, -0.44, 1.66, 0.12, 0.08);
      D.ell(gg, 0.44, 1.66, 0.12, 0.08);
      // 怀里抱着的嫩绿竹竿与竹叶
      gg.fillStyle = ink(PAL.bamboo);
      D.poly(gg, [[-0.56, 0.88], [-0.42, 0.76], [0.88, 1.94], [0.74, 2.06]]);
      D.ell(gg, 0.86, 2.12, 0.30, 0.14, 0.45);
      D.ell(gg, 0.62, 2.24, 0.26, 0.12, 0.9);
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, -0.34, 1.06, 0.28, 0.20, 0.4);
      D.ell(gg, 0.36, 1.14, 0.28, 0.20, -0.45);
      // 颈间喜庆川红小围巾
      gg.fillStyle = ink(PAL.coral, 'print');
      D.rect(gg, -0.46, 1.24, 0.92, 0.18, 0.08);
    }, { w: 2.5, h: 2.75, name: 'sichuan-panda-eat' });
    T0.addPiece(pandaEat[0], pandaEat[1], { lx: -4.15, lz: 0.65, yaw: 0.36, scale: 1.02, sway: 0.22 });

    // 3) 萌熊猫 B: 高举粉红应援荧光棒的虚拟主播熊猫小粉丝 (右后安全区, 距东行路线 >= 2.0 单位!)
    const pandaFan = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, -0.36, 0.24, 0.26, 0.22);
      D.ell(gg, 0.36, 0.24, 0.26, 0.22);
      gg.fillStyle = ink(PAL.cream);
      D.ell(gg, 0, 0.78, 0.64, 0.64);
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, 0, 1.12, 0.68, 0.28);
      D.ell(gg, -0.48, 2.08, 0.22, 0.22);
      D.ell(gg, 0.48, 2.08, 0.22, 0.22);
      gg.fillStyle = ink(PAL.cream);
      D.ell(gg, 0, 1.70, 0.62, 0.54);
      gg.fillStyle = ink('#2f2a30', 'print');
      D.ell(gg, -0.24, 1.74, 0.17, 0.14, 0.25);
      D.ell(gg, 0.24, 1.74, 0.17, 0.14, -0.25);
      D.ell(gg, 0, 1.56, 0.08, 0.06);
      gg.fillStyle = ink('#ffffff', 'print');
      D.ell(gg, -0.21, 1.78, 0.05, 0.05);
      D.ell(gg, 0.21, 1.78, 0.05, 0.05);
      gg.fillStyle = ink(PAL.pink, 'print');
      D.ell(gg, -0.38, 1.55, 0.10, 0.07);
      D.ell(gg, 0.38, 1.55, 0.10, 0.07);
      // 高举的左右臂与樱粉/暖金应援棒
      gg.fillStyle = ink('#2f2a30');
      D.ell(gg, -0.58, 1.32, 0.22, 0.32, 0.45);
      D.ell(gg, 0.58, 1.32, 0.22, 0.32, -0.45);
      gg.fillStyle = ink(PAL.pinkDeep);
      D.rect(gg, -0.92, 1.52, 0.18, 0.86, 0.08);
      gg.fillStyle = ink(PAL.amber);
      D.rect(gg, 0.74, 1.52, 0.18, 0.86, 0.08);
      gg.fillStyle = ink(PAL.coral, 'print');
      D.ell(gg, 0, 1.24, 0.22, 0.12);
    }, { w: 2.3, h: 2.6, name: 'sichuan-panda-fan' });
    T0.addPiece(pandaFan[0], (P) => {
      pandaFan[1](P);
      P.glow((g) => {
        g.fillRect(-0.90, 1.62, 0.14, 0.72);
        g.fillRect(0.76, 1.62, 0.14, 0.72);
      });
    }, { lx: 4.35, lz: -1.65, yaw: -0.38, scale: 0.96, glow: true, glowPower: 0.75, sway: 0.3 });

    // 4) 虚拟主播直播机位: 三脚架樱粉高清摄像头 + 补光环灯 (左前安全区, 对准舞台中央萝娜!)
    const camRig = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink('#44404a');
      D.poly(gg, [[-0.78, 0], [-0.60, 0], [-0.04, 1.75], [-0.18, 1.75]]);
      D.poly(gg, [[0.60, 0], [0.78, 0], [0.18, 1.75], [0.04, 1.75]]);
      D.rect(gg, -0.09, 0.15, 0.18, 1.75, 0.04);
      // 环形补光灯外框
      gg.fillStyle = ink('#fff4dc');
      D.ell(gg, 0, 2.26, 0.66, 0.66);
      gg.fillStyle = ink(PAL.pinkDeep);
      D.rect(gg, -0.44, 1.92, 0.88, 0.64, 0.14);
      gg.fillStyle = ink('#303242', 'print');
      D.ell(gg, 0, 2.24, 0.25, 0.25);
      gg.fillStyle = ink('#82c6d4', 'print');
      D.ell(gg, -0.06, 2.30, 0.09, 0.09);
      gg.fillStyle = ink(PAL.coral, 'print');
      D.ell(gg, 0.30, 2.44, 0.07, 0.07);
    }, { w: 1.9, h: 3.1, name: 'vtuber-camera' });
    T0.addPiece(camRig[0], (P) => {
      camRig[1](P);
      P.glow((g) => {
        g.strokeStyle = '#ffffff';
        g.lineWidth = 0.12;
        g.beginPath(); g.arc(0, 2.26, 0.56, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(0.30, 2.44, 0.07, 0, Math.PI * 2); g.fill();
      });
    }, { lx: -2.95, lz: 4.55, yaw: 0.26, glow: true, glowPower: 0.52, sway: 0.15 });

    // 5) 虚拟主播四川弹幕立牌「● 虚拟主播 ON AIR / 萝娜开播啦!! / 巴适得板!」(面向开场镜头清晰可读!)
    const danmakuPts = [[-1.65, 0], [1.65, 0], [1.65, 2.35], [-1.65, 2.35]];
    T0.addPiece(danmakuPts, (P) => {
      P.fill('#3c3244'); P.felt(0.8);
      P.layer((g) => g.fillRect(-1.48, 0.20, 2.96, 1.96), '#29293e', { lip: 0.5 });
      P.layer((g) => g.fillRect(-1.34, 1.62, 2.68, 0.42), '#c83858', { lip: 0.4 });
      P.layer((g) => g.fillRect(-1.34, 1.00, 2.36, 0.46), '#f8dce2', { lip: 0.4 });
      P.layer((g) => g.fillRect(-1.02, 0.38, 2.36, 0.46), '#cfe4b8', { lip: 0.4 });
      P.draw((g) => {
        drawLabel(g, '● 虚拟主播 ON AIR', 0, 1.83, 0.26, '#fff8ee');
        drawLabel(g, '萝娜开播啦!!', -0.15, 1.23, 0.28, '#5a1e30');
        drawLabel(g, '巴适得板!', 0.16, 0.61, 0.30, '#223e1a');
      });
      P.glow((g) => g.fillRect(-1.32, 1.64, 2.64, 0.38));
    }, { lx: 2.25, lz: 4.75, yaw: 0.14, glow: true, glowPower: 0.28, sway: 0.18 });

    // 6) 四川特色: 川剧红金脸谱挂饰 + 盖碗茶小木桌 (左下氛围角)
    const sichuanTea = P2.drawnPiece((gg, ink) => {
      // 小木桌 + 四川青花盖碗茶
      gg.fillStyle = ink(PAL.wood);
      D.rect(gg, -0.82, 0, 0.18, 0.95, 0.04);
      D.rect(gg, 0.64, 0, 0.18, 0.95, 0.04);
      D.rect(gg, -0.96, 0.88, 1.92, 0.22, 0.06);
      gg.fillStyle = ink(PAL.cream);
      D.ell(gg, 0, 1.32, 0.46, 0.32);
      D.rect(gg, -0.52, 1.48, 1.04, 0.12, 0.04);
      gg.fillStyle = ink('#4c76a2', 'print');
      D.rect(gg, -0.36, 1.26, 0.72, 0.12, 0.03);
      // 上方挂牌柱 + 红金川剧小脸谱
      gg.fillStyle = ink(PAL.wood);
      D.rect(gg, -0.08, 1.56, 0.16, 0.45, 0.03);
      gg.fillStyle = ink('#c8342a');
      D.ell(gg, 0, 2.38, 0.48, 0.56);
      gg.fillStyle = ink(PAL.cream, 'print');
      D.ell(gg, -0.18, 2.46, 0.16, 0.10, -0.3);
      D.ell(gg, 0.18, 2.46, 0.16, 0.10, 0.3);
      D.ell(gg, 0, 2.18, 0.22, 0.14);
      gg.fillStyle = ink(PAL.gold, 'print');
      D.ell(gg, 0, 2.66, 0.14, 0.14);
      gg.fillStyle = ink('#2c2424', 'print');
      D.ell(gg, -0.18, 2.46, 0.07, 0.06);
      D.ell(gg, 0.18, 2.46, 0.07, 0.06);
    }, { w: 2.2, h: 3.1, name: 'sichuan-opera-tea' });
    T0.addPiece(sichuanTea[0], sichuanTea[1], { lx: -4.95, lz: 3.15, yaw: 0.28, scale: 0.96, sway: 0.18 });

    // 7) 左右川式红灯笼柱 (暖光迎客)
    const lanternPost = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(PAL.wood); D.rect(gg, -0.14, 0, 0.28, 3.2, 0.08);
      gg.fillStyle = ink(PAL.coral); D.ell(gg, 0, 3.2, 0.56, 0.66);
      gg.fillStyle = ink(PAL.gold, 'print'); D.rect(gg, -0.32, 3.74, 0.64, 0.14, 0.04); D.rect(gg, -0.32, 2.52, 0.64, 0.14, 0.04);
      gg.fillStyle = ink(PAL.amber, 'print'); D.ell(gg, 0, 3.2, 0.32, 0.42);
    }, { w: 1.4, h: 4.1, name: 'stage-lantern' });
    T0.addPiece(lanternPost[0], (P) => { lanternPost[1](P); P.glow((g) => { g.beginPath(); g.arc(0, 3.2, 0.34, 0, Math.PI * 2); g.fill(); }); }, { lx: -4.85, lz: -2.4, yaw: 0.14, glow: true, sway: 0.25 });
    T0.addPiece(lanternPost[0], (P) => { lanternPost[1](P); P.glow((g) => { g.beginPath(); g.arc(0, 3.2, 0.34, 0, Math.PI * 2); g.fill(); }); }, { lx: 6.15, lz: -2.6, yaw: -0.18, glow: true, sway: 0.25 });

    // 8) 环绕茂密巴蜀翠竹林 (主角植物) + 少量樱花柔粉点缀 + 巴蜀青黛竹海远山
    T0.addBamboo(-6.2, -5.1, 1.06, 0.32);
    T0.addBamboo(5.9, -5.0, 1.02, -0.28);
    T0.addBamboo(-6.5, -1.5, 0.98, 0.26);
    T0.addBamboo(-6.5, 5.4, 0.92, 0.42);
    T0.addBamboo(5.6, 5.2, 0.96, -0.35);
    T0.addSakura(-3.6, -5.8, 0.82, 0);
    T0.addSakura(3.8, -5.7, 0.80, 1);
    T0.addBush(-0.8, 5.8, PAL.bamboo, 0.90, 0.06);
    T0.addBush(4.2, 5.6, '#e399ab', 0.86, -0.14);
    const hillPts = P2.shape.hill(T0.rng, { w: 8.6, h: 2.75 });
    T0.addPiece(hillPts, paintHillCard('#7d9c6c', '#dde8cf'), { lx: 0, lz: -6.7, yaw: 0, sway: 0.12 });
  }

  // =========================================================================
  // 格 2 (1, 0): 视频/电商运营工位 — 办公椅 + 机械键盘 + 双屏 + 飙升 KPI (无影手!)
  // =========================================================================
  {
    const T1 = makeTile(TILE_SPECS[1], ({ g, X, Z, washes, tornPoly, pathStrip }) => {
      g.fillStyle = '#ede3cf';
      g.fillRect(0, 0, 512, 512);
      washes(['#e3d5bc', '#f1e7d5', '#d9d3c3']);
      tornPoly([[-6.6, -5.8], [6.6, -5.8], [6.6, 5.8], [-6.6, 5.8]], '#e4dccb');
      g.strokeStyle = 'rgba(120, 108, 92, 0.16)';
      g.lineWidth = 1.5;
      for (let v = -6; v <= 6; v += 1.5) {
        g.beginPath(); g.moveTo(X(v), Z(-5.5)); g.lineTo(X(v), Z(5.5)); g.stroke();
        g.beginPath(); g.moveTo(X(-6.2), Z(v)); g.lineTo(X(6.2), Z(v)); g.stroke();
      }
      pathStrip([[-9.0, 1.2], [-6.8, -3.5], [-4.3, -3.5], [-2.35, -3.5], [-0.2, -3.5], [0.8, -6.2], [1.0, -9.0]], 2.1, '#f4e9d6');
    });

    // 1) 粉奶油办公转椅
    const chairSeat = boxFold({
      w: 1.28, d: 1.04, wallH: 0.72, roofH: 0.06, overhang: 0.04, thickness: 0.045,
      paper, seed: nextSeed(), print: { paper, thickness: 0.045, pxPerUnit: 38, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => { P.fill('#47434f'); P.felt(0.8); P.layer((g) => g.fillRect(-0.56, 0.48, 1.12, 0.20), PAL.pink, { lip: 0.5 }); },
        gable: (P) => { P.fill('#3d3a45'); P.felt(0.8); P.layer((g) => g.fillRect(-0.46, 0.48, 0.92, 0.20), PAL.pinkDeep, { lip: 0.5 }); },
        roof: (P) => { P.fill(PAL.pink); P.felt(0.85); P.innerShade('#a55b6c', { alpha: 0.22, blurPx: 6 }); },
      },
    });
    T1.addPiece(null, null, { node: chairSeat, height: 0.8, lx: -2.26, lz: -3.12, yaw: 0.22 });

    const chairBackPts = [[-0.76, 0], [0.76, 0], [0.70, 2.05], [0.48, 2.26], [-0.48, 2.26], [-0.70, 2.05]];
    T1.addPiece(chairBackPts, (P) => {
      P.gradient(PAL.pink, PAL.pinkDeep, 0.15); P.felt(0.9);
      P.layer((g) => g.fillRect(-0.54, 0.78, 1.08, 1.20), '#f8d2da', { lip: 0.6 });
      P.innerShade('#8e4a5b', { alpha: 0.25, blurPx: 8 });
    }, { lx: -2.56, lz: -4.54, yaw: 0.22 });

    // 2) 运营办公桌 (深炭灰桌垫突显无影手残影!)
    const editDesk = boxFold({
      w: 4.6, d: 1.65, wallH: 1.54, roofH: 0.10, overhang: 0.10, thickness: 0.05,
      paper, seed: nextSeed(), print: { paper, thickness: 0.05, pxPerUnit: 36, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => {
          P.fill(PAL.woodLight); P.felt(0.8);
          P.marks('stripe', { color: PAL.wood, alpha: 0.32, size: 0.08 });
          P.layer((g) => {
            g.fillStyle = PAL.cream; g.fillRect(-1.9, 0.72, 0.56, 0.42);
            g.fillStyle = PAL.pink; g.fillRect(-1.25, 0.86, 0.48, 0.36);
          }, PAL.cream, { lip: 0.4 });
        },
        gable: (P) => { P.fill(PAL.wood); P.felt(0.8); },
        roof: (P) => {
          P.fill('#f2e6d0'); P.felt(0.8);
          P.layer((g) => g.fillRect(-1.55, -1.35, 3.0, 1.15), '#3c3f4e', { lip: 0.35 });
        },
      },
    });
    T1.addPiece(null, null, { node: editDesk, height: 1.7, lx: -2.02, lz: -0.92, yaw: 0.22 });

    // 3) 桌上机械键盘 + 樱粉小鼠标
    const kbBox = boxFold({
      w: 1.92, d: 0.78, wallH: 0.15, roofH: 0.02, overhang: 0.01, thickness: 0.03,
      paper, seed: nextSeed(), print: { paper, thickness: 0.03, pxPerUnit: 64, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => { P.fill('#47434f'); P.felt(0.7); },
        gable: (P) => { P.fill('#3b3842'); P.felt(0.7); },
        roof: (P) => {
          P.fill('#f8f2e6'); P.felt(0.65);
          P.draw((g) => {
            for (let r = 0; r < 4; r++) {
              for (let c = 0; c < 10; c++) {
                g.fillStyle = (r === 0 && c === 0) ? PAL.coral : (r === 2 && c === 9) ? PAL.pinkDeep : '#dfd4c2';
                g.fillRect(-0.84 + c * 0.17, -0.68 + r * 0.155, 0.135, 0.115);
              }
            }
            g.fillStyle = PAL.pink;
            g.fillRect(-0.42, -0.14, 0.84, 0.11);
          });
        },
      },
    });
    const kbH = T1.addPiece(null, null, { node: kbBox, height: 0.2, lx: -2.14, lz: -1.68, yaw: 0.22, elevY: 1.56 });
    dynamicAnim.kpiKeyboard = kbH;

    const mouseBox = boxFold({
      w: 0.34, d: 0.48, wallH: 0.14, roofH: 0.02, overhang: 0.01, thickness: 0.025,
      paper, seed: nextSeed(), print: { paper, thickness: 0.025, pxPerUnit: 56, effects: 1, seed: nextSeed() },
      paints: {
        front: (P) => { P.fill(PAL.pinkDeep); P.felt(0.7); },
        gable: (P) => { P.fill(PAL.pink); P.felt(0.7); },
        roof: (P) => { P.fill(PAL.pink); P.felt(0.7); },
      },
    });
    T1.addPiece(null, null, { node: mouseBox, height: 0.18, lx: -0.88, lz: -1.48, yaw: 0.22, elevY: 1.56 });

    // 4) 左侧视频剪辑主屏 + 右侧低矮数据副屏
    const monitorPts = [[-1.42, 0], [1.42, 0], [1.42, 1.92], [-1.42, 1.92]];
    T1.addPiece(monitorPts, (P) => {
      P.fill('#3c3b46'); P.felt(0.75);
      P.layer((g) => g.fillRect(-1.26, 0.16, 2.52, 1.58), '#252938', { lip: 0.5 });
      P.layer((g) => {
        g.fillStyle = '#f5cbd4'; g.fillRect(-1.14, 0.94, 1.24, 0.68);
        g.fillStyle = PAL.coral; g.beginPath(); g.moveTo(-0.64, 1.08); g.lineTo(-0.64, 1.46); g.lineTo(-0.28, 1.27); g.closePath(); g.fill();
        g.fillStyle = '#75b7c2'; g.fillRect(0.22, 0.94, 0.90, 0.68);
        g.fillStyle = PAL.coral; g.fillRect(-1.14, 0.68, 0.80, 0.15); g.fillRect(-0.22, 0.68, 1.32, 0.15);
        g.fillStyle = PAL.gold; g.fillRect(-1.14, 0.46, 1.28, 0.15); g.fillRect(0.24, 0.46, 0.86, 0.15);
        g.fillStyle = PAL.tealLight; g.fillRect(-1.14, 0.26, 2.24, 0.14);
        g.fillStyle = '#fff3d8'; g.fillRect(-0.10, 0.22, 0.05, 0.64);
      }, '#75b7c2', { lip: 0.4, depth: 0.5 });
      P.glow((g) => g.fillRect(-1.2, 0.22, 2.4, 1.44));
    }, { lx: -3.98, lz: -1.48, yaw: 0.72, glow: true, glowPower: 0.76, elevY: 1.56 });

    const subMonPts = [[-0.92, 0], [0.92, 0], [0.92, 1.28], [-0.92, 1.28]];
    T1.addPiece(subMonPts, (P) => {
      P.fill('#3c3b46'); P.felt(0.75);
      P.layer((g) => g.fillRect(-0.78, 0.14, 1.56, 1.00), '#232836', { lip: 0.4 });
      P.layer((g) => {
        g.fillStyle = PAL.coral; g.fillRect(-0.64, 0.26, 0.22, 0.52);
        g.fillStyle = PAL.gold; g.fillRect(-0.32, 0.26, 0.22, 0.70);
        g.fillStyle = PAL.tealLight; g.fillRect(0.0, 0.26, 0.22, 0.42);
        g.fillStyle = PAL.pink; g.fillRect(0.32, 0.26, 0.22, 0.78);
      }, PAL.gold, { lip: 0.35 });
      P.glow((g) => g.fillRect(-0.72, 0.20, 1.44, 0.88));
    }, { lx: -0.02, lz: -0.92, yaw: -0.78, glow: true, glowPower: 0.68, elevY: 1.56 });

    // 5) 敲键盘时从左右双屏外侧飙升飘出的忙碌数据纸片
    const burstSpecs = [
      { txt: 'KPI ↑', ox: -4.35, oz: -1.85, speed: 0.96 },
      { txt: '99+',   ox: -3.75, oz: -2.75, speed: 1.12 },
      { txt: '剪辑中', ox: 0.05,  oz: -1.55, speed: 0.92 },
      { txt: '⚡',     ox: -4.05, oz: -1.15, speed: 1.18 },
      { txt: 'GMV ↑', ox: 0.62,  oz: -2.25, speed: 1.04 },
      { txt: '排期!',  ox: 0.30,  oz: -0.90, speed: 1.08 },
    ];
    burstSpecs.forEach((sp, i) => {
      const txt = sp.txt;
      const bw = txt.length > 2 ? 1.24 : 0.92;
      const bPts = [[-bw / 2, -0.34], [bw / 2, -0.34], [bw / 2, 0.34], [-bw / 2, 0.34]];
      const accent = i % 3 === 0 ? PAL.coral : (i % 3 === 1 ? PAL.gold : PAL.teal);
      const bm = makeCard(bPts, {
        paint: (P) => {
          P.fill('#fffaf0'); P.felt(0.7);
          P.layer((g) => g.fillRect(-bw / 2 + 0.06, -0.28, bw - 0.12, 0.56), accent, { lip: 0.4 });
          P.draw((g) => drawLabel(g, txt, 0, 0.01, 0.30, '#fffaf0'));
        },
        paper, thickness: 0.035, edgeWidth: 0.03, pxPerUnit: 56, seed: nextSeed(), back: 'mirror', folds: [],
      });
      bm.visible = false;
      T1.group.add(bm);
      dynamicAnim.kpiBurstCards.push({ mesh: bm, ox: sp.ox, oz: sp.oz, phase: i * 0.17, speed: sp.speed });
    });

    // 6) 大型立体 KPI 数据展板 + 4 根实时上下波动的 3D 柱状条
    const kpiBoardPts = [[-2.7, 0], [2.7, 0], [2.7, 4.3], [-2.7, 4.3]];
    T1.addPiece(kpiBoardPts, (P) => {
      P.gradient(PAL.cream, '#ece0cc', 0.15); P.felt(0.9);
      P.layer((g) => g.fillRect(-2.4, 3.25, 4.8, 0.78), PAL.coral, { lip: 0.7 });
      P.draw((g) => {
        drawLabel(g, 'KPI 数据报表', 0, 3.64, 0.54, PAL.cream);
        g.strokeStyle = 'rgba(90,62,42,0.22)'; g.lineWidth = 0.05;
        for (const y of [0.8, 1.5, 2.2, 2.9]) { g.beginPath(); g.moveTo(-2.2, y); g.lineTo(2.2, y); g.stroke(); }
        g.strokeStyle = PAL.coral; g.lineWidth = 0.13; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(-2.0, 1.0); g.lineTo(-0.8, 2.1); g.lineTo(0.2, 1.45); g.lineTo(1.8, 2.85); g.stroke();
      });
      P.innerShade('#755842', { alpha: 0.25, blurPx: 8 });
    }, { lx: 5.0, lz: -3.2, yaw: -0.32 });

    const barCols = [PAL.teal, PAL.gold, PAL.coral, PAL.pinkDeep];
    barCols.forEach((col, i) => {
      const bPts = [[-0.42, 0], [0.42, 0], [0.42, 2.5], [-0.42, 2.5]];
      const h = T1.addPiece(bPts, (P) => {
        P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.12), 0);
        P.felt(0.8);
        P.layer((g) => g.fillRect(-0.28, 0.25, 0.56, 2.0), P2.shade(col, 0.18), { lip: 0.6 });
      }, { lx: 3.3 + i * 1.02, lz: -1.4 + i * 0.28, yaw: -0.32 });
      dynamicAnim.kpiBars.push({ hinge: h, phase: i * 1.35, baseScale: 0.55 + (i % 3) * 0.2 });
    });

    // 7) 电商快递纸箱塔 + 补光环灯 + 绿植
    const parcelBox = (w, d, h, lx, lz, yaw) => {
      const b = boxFold({
        w, d, wallH: h, roofH: 0.08, overhang: 0.04,
        paper, seed: nextSeed(), print: { paper, thickness: 0.055, pxPerUnit: 34, effects: 1, seed: nextSeed() },
        paints: {
          front: (P) => {
            P.fill(PAL.kraft); P.felt(1.0);
            P.layer((g) => { g.fillStyle = '#e8d8ba'; g.fillRect(-w * 0.14, 0, w * 0.28, h); g.fillStyle = PAL.cream; g.fillRect(w * 0.14, h * 0.52, w * 0.28, h * 0.26); }, '#e8d8ba', { lip: 0.5 });
          },
          gable: (P) => { P.fill(P2.shade(PAL.kraft, -0.1)); P.felt(1.0); },
          roof: (P) => { P.fill(P2.shade(PAL.kraft, 0.08)); P.felt(1.0); P.layer((g) => g.fillRect(-w * 0.12, -d / 2, w * 0.24, d), '#e8d8ba', { lip: 0.4 }); },
        },
      });
      T1.addPiece(null, null, { node: b, height: h, lx, lz, yaw });
    };
    parcelBox(2.2, 2.0, 1.9, 5.2, 4.4, -0.2);
    parcelBox(1.8, 1.7, 2.8, 3.0, 5.5, 0.15);
    parcelBox(2.0, 1.8, 1.5, -5.2, 4.6, 0.24);
    parcelBox(1.5, 1.5, 2.5, -3.2, 5.6, -0.12);

    const ringLight = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink('#44404a'); D.rect(gg, -0.1, 0, 0.2, 3.1, 0.06); D.rect(gg, -0.65, 0, 1.3, 0.18, 0.06);
      gg.fillStyle = ink('#fbf3df'); D.ell(gg, 0, 3.55, 0.72, 0.72);
      gg.fillStyle = ink('#3a3640', 'print'); D.ell(gg, 0, 3.55, 0.44, 0.44);
    }, { w: 1.6, h: 4.4, name: 'ring-light' });
    T1.addPiece(ringLight[0], (P) => { ringLight[1](P); P.glow((g) => { g.beginPath(); g.arc(0, 3.55, 0.65, 0, Math.PI * 2); g.fill(); }); }, { lx: -6.8, lz: -5.9, yaw: 0.48, glow: true });
    T1.addBush(-6.4, 2.4, PAL.sage, 0.85, 0.2);
    T1.addBush(6.2, 1.0, PAL.sageDark, 0.9, -0.25);
    T1.addBamboo(5.8, -6.0, 0.82, -0.3);
  }
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildStageAndKpiTiles });
})();
