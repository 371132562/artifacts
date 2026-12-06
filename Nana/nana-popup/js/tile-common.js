// nana-popup / js / tile-common.js
// 地砖底板工厂、向内折叠防穿帮算法与复用植物/山丘/标牌纸艺画笔
(() => {
const THREE = window.THREE;
const { P2, P3 } = window.Papercraft;
const { paperMaterial, makeCard, crossCard, hinge } = P3;
const {
  TILE_SIZE, TILE_BOARD, TILE_THICK, TILE_TOP_Y, TILE_SLIDE_TOP_Y, TILE_SPECS, PAL,
} = window.NanaApp;

const D = P2.draw2;

/** 在 printCard 的 y-up 画布中正向绘制清晰中文/英文招牌文字 */
function drawLabel(g, text, x, y, size, color = PAL.ink, weight = 'bold') {
  g.save();
  g.translate(x, y);
  g.scale(1, -1);
  g.fillStyle = color;
  g.font = `${weight} ${size}px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Georgia, serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 0);
  g.restore();
}

/** 计算使部件折叠平贴时严格向方纸中心收拢（向内折防穿帮）的 flat 角度 */
function inwardFlat(lx, lz, yaw) {
  const dx = -Math.sin(yaw);
  const dz = -Math.cos(yaw);
  const dot = dx * (-lx) + dz * (-lz);
  return dot >= 0 ? -Math.PI / 2 + 0.015 : Math.PI / 2 - 0.015;
}

/** 构造带专属手绘印刷图案与纸张厚度的正方形无中折厚卡底板 */
function createTileBoard(paper, seed, paintBoard) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const rnd = P2.rng(seed);
  const X = (lx) => ((lx + TILE_BOARD / 2) / TILE_BOARD) * S;
  const Z = (lz) => ((lz + TILE_BOARD / 2) / TILE_BOARD) * S;
  const ppu = S / TILE_BOARD;

  const washes = (cols, count = 26) => {
    for (let i = 0; i < count; i++) {
      const x = rnd() * S, y = rnd() * S, r = 55 + rnd() * 140;
      const col = cols[Math.floor(rnd() * cols.length)];
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, P2.rgba(col, 0.28));
      gr.addColorStop(0.75, P2.rgba(col, 0.22));
      gr.addColorStop(1, P2.rgba(col, 0));
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  };

  const tornPoly = (pts, fill, fringe = 'rgba(255,248,234,0.72)') => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(L / 0.35));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const j = (rnd() - 0.5) * 0.14;
        out.push([x0 + (x1 - x0) * t + j, z0 + (z1 - z0) * t + j]);
      }
    }
    g.beginPath();
    out.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (fringe) {
      g.strokeStyle = fringe;
      g.lineWidth = 0.13 * ppu;
      g.stroke();
    }
  };

  const tornDisc = (cx, cz, rx, rz, fill, fringe = 'rgba(255,248,234,0.75)') => {
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const w = 1 + 0.05 * Math.sin(a * 3 + seed) + (rnd() - 0.5) * 0.04;
      pts.push([cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]);
    }
    tornPoly(pts, fill, fringe);
  };

  const pathStrip = (pts, width, color, dashColor = null) => {
    const smooth = pts.length >= 3 ? P2.pathLine(pts, 18).pts : pts;
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,248,234,0.7)';
    g.lineWidth = (width + 0.35) * ppu;
    g.beginPath();
    smooth.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = width * ppu;
    g.stroke();
    if (dashColor) {
      g.strokeStyle = dashColor;
      g.lineWidth = 0.16 * ppu;
      g.setLineDash([0.7 * ppu, 0.55 * ppu]);
      g.stroke();
      g.setLineDash([]);
    }
    g.restore();
  };

  paintBoard({ g, S, X, Z, ppu, rnd, washes, tornPoly, tornDisc, pathStrip });

  g.strokeStyle = 'rgba(90, 58, 34, 0.24)';
  g.lineWidth = 4;
  g.strokeRect(2, 2, S - 4, S - 4);
  g.strokeStyle = 'rgba(255, 250, 240, 0.45)';
  g.lineWidth = 2;
  g.strokeRect(5, 5, S - 10, S - 10);

  g.globalCompositeOperation = 'multiply';
  g.fillStyle = g.createPattern(paper.sheet, 'repeat');
  g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const topMat = paperMaterial({ map: tex, normalMap: paper.normalMap.clone(), normalScale: 0.7 });
  topMat.normalMap.repeat.set(3.2, 3.2);
  topMat.normalMap.needsUpdate = true;
  const edgeMat = paperMaterial({ color: '#dccab0', map: paper.map });
  const botMat = paperMaterial({ color: '#cbb79a', map: paper.map });

  const geom = new THREE.BoxGeometry(TILE_BOARD, TILE_THICK, TILE_BOARD);
  geom.translate(0, -TILE_THICK / 2, 0);
  const mesh = new THREE.Mesh(geom, [edgeMat, edgeMat, topMat, botMat, edgeMat, edgeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function paintSakuraTree(crownCol, accentA, accentB) {
  return (P) => {
    const { box, r } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(P2.shade(crownCol, 0.1), P2.shade(crownCol, -0.14), 0.35);
    P.felt(0.95);
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0, cx - box.w * 0.04, box.y0 + box.h * 0.25, cx, box.y0 + box.h * 0.56, box.w * 0.14, box.w * 0.06);
      P2.fillLimb(g, cx, box.y0 + box.h * 0.38, cx - box.w * 0.14, box.y0 + box.h * 0.52, cx - box.w * 0.26, box.y0 + box.h * 0.66, box.w * 0.055, box.w * 0.02);
      P2.fillLimb(g, cx, box.y0 + box.h * 0.42, cx + box.w * 0.15, box.y0 + box.h * 0.55, cx + box.w * 0.28, box.y0 + box.h * 0.68, box.w * 0.055, box.w * 0.02);
    }, '#6b4230', { lip: 0.7 });
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + r() * 0.3;
        const rr = (0.18 + r() * 0.28) * box.w;
        const fx = cx + Math.cos(ang) * rr;
        const fy = box.y0 + box.h * 0.63 + Math.sin(ang) * box.h * 0.24;
        g.fillStyle = i % 3 === 0 ? accentA : i % 3 === 1 ? accentB : P2.shade(crownCol, 0.18);
        P2.motif.flower(g, fx, fy, box.w * (0.085 + r() * 0.03), null, null);
      }
    }, accentA, { lip: 0.75, depth: 0.8 });
    P.innerShade(P2.shade(crownCol, -0.55), { alpha: 0.28, blurPx: 10 });
  };
}

function paintBush(baseCol, accentCol = PAL.cream, dotCol = PAL.pink) {
  return (P) => {
    const { box, r, U } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(P2.shade(baseCol, 0.12), P2.shade(baseCol, -0.14), 0.35);
    P.felt(0.95);
    const inner = P2.shape.mound(r, { w: box.w * 0.72, h: box.h * 0.68, lobes: 5, depth: 0.14 }).map(([x, y]) => [x + cx, y + box.y0]);
    P.layer(inner, P2.mix(baseCol, PAL.cream, 0.36), { rim: 0.7, lip: 0.8 });
    P.layer((g) => {
      for (let i = 0; i < 6; i++) {
        const fx = cx + (r() - 0.5) * box.w * 0.64;
        const fy = box.y0 + box.h * (0.28 + r() * 0.5);
        g.fillStyle = i % 2 ? accentCol : dotCol;
        P2.motif.flower(g, fx, fy, U * (0.14 + r() * 0.04), null, null);
      }
    }, accentCol, { lip: 0.65, depth: 0.7 });
    P.innerShade(P2.shade(baseCol, -0.58), { alpha: 0.28, blurPx: 8 });
  };
}

function paintHillCard(col, crestCol) {
  return (P) => {
    const { pts, box, U } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0);
    P.felt(0.95);
    P.layer((g) => {
      g.beginPath();
      let first = true;
      for (const [x, y] of pts) {
        if (y < box.y0 + 1e-4) { first = true; continue; }
        if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y);
      }
      g.lineWidth = U * 0.18;
      g.stroke();
    }, crestCol, { lip: 0.75, shadow: 0.7 });
    P.marks('dot', { color: PAL.cream, alpha: 0.65, size: 0.055, density: 0.28 });
    P.innerShade(P2.shade(col, -0.5), { alpha: 0.26, blurPx: 10 });
  };
}

/** 创建 9 格共享的上下文工具箱 (makeTile / nextSeed / addGlowRef / dynamicAnim) */
function createTileContext(H) {
  const { paper, scene } = H;
  const tiles = [];
  const dynamicAnim = {
    kpiBars: [],
    kpiKeyboard: null,
    kpiBurstCards: [],
    colleagueBubbles: [],
    argueColleague: null,
    argueSpark: null,
    argueNanaBubble: null,
    clockMinHand: null,
    clockHourHand: null,
    sneezeTissues: [],
    hotpotSteams: [],
    maidDial: null,
    maidSign: null,
    maidDoorL: null,
    maidDoorR: null,
    maidTapeA: null,
    maidTapeB: null,
    maidStandee: null,
    windmillBlades: null,
    seaWaves: [],
    streamFloaters: [],
    glowMeshes: [],
    overtimeLamp: null,
    streamLamp: null,
  };

  let seedGen = 100;
  const nextSeed = () => (seedGen += 13);

  function addGlowRef(obj, intensity = 1.05) {
    obj.traverse((o) => {
      if (o.userData?.setGlow) {
        dynamicAnim.glowMeshes.push(o);
        o.userData.setGlow(intensity);
      }
    });
  }

  function makeTile(spec, paintBoard) {
    const cx = spec.grid[0] * TILE_SIZE;
    const cz = spec.grid[1] * TILE_SIZE;
    const pSpec = spec.parent >= 0 ? TILE_SPECS[spec.parent] : spec;
    const px = pSpec.grid[0] * TILE_SIZE;
    const pz = pSpec.grid[1] * TILE_SIZE;

    const group = new THREE.Group();
    group.name = `tile-${spec.id}`;
    group.position.set(cx, spec.id === 0 ? TILE_TOP_Y : TILE_SLIDE_TOP_Y, cz);
    if (spec.id > 0) group.visible = false;
    scene.add(group);

    const board = createTileBoard(paper, 900 + spec.id * 37, paintBoard);
    group.add(board);

    const props = [];
    const rng = P2.rng(1200 + spec.id * 53);

    function addPiece(pts, paint, {
      lx = 0, lz = 0, yaw = 0, cross = false, scale = 1, node = null, height = 3.0,
      sway = 0, delay = null, holes = null, back = 'kraft', res = 0.85,
      flatOverride = null, self = false, glow = false, glowPower = 1.05, elevY = 0,
    } = {}) {
      const idx = props.length;
      const box = pts ? P2.bbox(pts) : { h: height };
      const opts = {
        paint,
        paper,
        seed: nextSeed(),
        thickness: 0.072,
        edgeWidth: 0.068 / scale,
        pxPerUnit: 36 * res / scale,
        effects: 1,
        back: cross ? 'mirror' : back,
        holes,
      };
      const mesh = node || (cross
        ? crossCard(pts, { ...opts, angle: 90 })
        : makeCard(pts, opts));
      mesh.scale.setScalar(scale);
      if (glow) addGlowRef(mesh, glowPower);

      const size = Math.min(1, (box.h * scale) / 11);
      const flatAngle = self ? 0 : (flatOverride ?? inwardFlat(lx, lz, yaw));
      const baseY = 0.006 + idx * 0.0014;
      const h = hinge(mesh, {
        at: new THREE.Vector3(lx, baseY, lz),
        yaw,
        open: 0,
        size,
        flat: flatAngle,
        rest: self ? 0 : (rng() - 0.5) * 0.05,
      });
      h.swayAmp = sway;
      h.riseDelay = delay ?? (idx * 0.032 + rng() * 0.04);
      h.lx = lx;
      h.lz = lz;
      h.baseY = baseY;
      h.elevY = elevY;
      group.add(h.group);
      props.push(h);
      return h;
    }

    function addSakura(lx, lz, scale = 1.0, variant = 0) {
      const r = P2.rng(2100 + spec.id * 71 + variant * 19 + Math.round(lx * 7 + lz * 11));
      const pts = P2.roughen(P2.shape.radial(r, { rx: 2.0, ry: 1.9, cy: 2.9, lobes: 6, depth: 0.16, stalk: { w: 0.72, base: 0 } }), r);
      const cols = [
        [PAL.pink, '#fbdce3', PAL.coral],
        ['#f5bcc7', PAL.cream, '#e47c90'],
        ['#ec9fb1', '#fde6eb', '#d46278'],
      ][variant % 3];
      return addPiece(pts, paintSakuraTree(...cols), { lx, lz, yaw: 0.42 + (r() - 0.5) * 0.35, cross: true, scale, sway: 0.75 });
    }

    function addBamboo(lx, lz, scale = 1.0, yaw = 0.35) {
      const bPiece = P2.drawnPiece((gg, ink) => {
        gg.fillStyle = ink(PAL.sageDark);
        D.rect(gg, -0.72, 0, 0.28, 3.6, 0.08);
        D.rect(gg, 0.44, 0, 0.28, 3.3, 0.08);
        gg.fillStyle = ink(PAL.bamboo);
        D.rect(gg, -0.18, 0, 0.36, 4.2, 0.09);
        gg.fillStyle = ink('#e4e6be', 'print');
        for (const ny of [0.85, 1.7, 2.55, 3.4]) {
          D.rect(gg, -0.2, ny, 0.4, 0.08, 0.02);
          D.rect(gg, -0.74, ny * 0.86, 0.32, 0.07, 0.02);
          D.rect(gg, 0.42, ny * 0.8, 0.32, 0.07, 0.02);
        }
        gg.fillStyle = ink('#8ead6a');
        D.ell(gg, -0.68, 3.7, 0.65, 0.48, -0.25);
        D.ell(gg, 0.68, 3.4, 0.62, 0.46, 0.25);
        D.ell(gg, 0.0, 4.25, 0.88, 0.62, 0.05);
        gg.fillStyle = ink('#b5cc88', 'print');
        D.ell(gg, -0.32, 4.3, 0.38, 0.22, -0.35);
        D.ell(gg, 0.38, 4.15, 0.36, 0.2, 0.35);
        D.ell(gg, -0.75, 3.78, 0.32, 0.18, -0.4);
      }, { w: 2.9, h: 5.2, name: 'bamboo-grove' });
      return addPiece(bPiece[0], bPiece[1], { lx, lz, yaw, cross: true, scale, sway: 0.85 });
    }

    function addBush(lx, lz, col = PAL.sage, scale = 1.0, yaw = 0) {
      const r = P2.rng(3100 + spec.id * 41 + Math.round(lx * 13 + lz * 5));
      const pts = P2.roughen(P2.shape.mound(r, { w: 2.8, h: 1.55, lobes: 5, depth: 0.15 }), r);
      return addPiece(pts, paintBush(col), { lx, lz, yaw, scale, sway: 0.5 });
    }

    const tileObj = {
      spec, cx, cz, px, pz, group, props, risen: false,
      addPiece, addSakura, addBamboo, addBush, rng,
    };
    tiles.push(tileObj);
    return tileObj;
  }

  return { paper, scene, tiles, dynamicAnim, nextSeed, addGlowRef, makeTile };
}

window.NanaApp = Object.assign(window.NanaApp || {}, {
  drawLabel,
  paintHillCard,
  createTileContext,
});
})();
