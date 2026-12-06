// nana-popup / js / origami-geo.js
// 折纸角色基础几何与手工和纸材质工具箱 (四边形折纸微切面、平行传输雕塑管、旋转体、弯曲披肩、3D 迷你熊猫与蝴蝶结)
(() => {
const THREE = window.THREE;
const { paperMaterial } = window.Papercraft.P3;
const { NANA_PAL } = window.NanaApp;

function setGroupVisible(grp, vis) {
  grp.visible = vis;
  grp.traverse((o) => {
    if (o.isMesh) o.visible = vis;
  });
}

function makeCanvasTex(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 在绘制好的服装/发冠/脸蛋贴图上叠加真实手工和纸纤维肌理 + 折纸压痕折线 (山折浅光 + 谷折暖墨细影)
 */
function applyOrigamiPaper(g, W, H, {
  sheet = null,
  grainAlpha = 0.42,
  tileSize = 256,
  foldCols = 0,
  foldRows = 0,
  foldAlpha = 0.22,
  foldY0 = 0,
  foldY1 = 1,
} = {}) {
  if (sheet) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = grainAlpha;
    for (let y = 0; y < H; y += tileSize) {
      for (let x = 0; x < W; x += tileSize) {
        g.drawImage(sheet, x, y, tileSize, tileSize);
      }
    }
    g.restore();
  }

  if (foldCols > 0) {
    const yA = Math.round(H * foldY0);
    const yB = Math.round(H * foldY1);
    g.save();
    for (let k = 0; k < foldCols; k++) {
      const x = (k / foldCols) * W;
      g.strokeStyle = `rgba(62, 38, 22, ${foldAlpha})`;
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, yA); g.lineTo(x, yB); g.stroke();
      g.strokeStyle = `rgba(255, 248, 232, ${foldAlpha * 1.15})`;
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x + 2, yA); g.lineTo(x + 2, yB); g.stroke();
    }
    g.restore();
  }
  if (foldRows > 0) {
    g.save();
    for (let k = 1; k < foldRows; k++) {
      const y = (k / foldRows) * H;
      g.strokeStyle = `rgba(62, 38, 22, ${foldAlpha * 0.65})`;
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      g.strokeStyle = `rgba(255, 248, 232, ${foldAlpha * 0.75})`;
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, y + 1.5); g.lineTo(W, y + 1.5); g.stroke();
    }
    g.restore();
  }
}

/**
 * 四边形折纸微切面法线处理器 (Quad-Plane Origami Faceting):
 * 保留圆润饱满的 3D 轮廓，同时将相邻成对三角形合并为干净的四边形折纸面，按 blend 在光滑与折面法线间混合
 */
function origamiShade(geo, blend = 0.72) {
  geo.computeVertexNormals();
  const out = geo.index ? geo.toNonIndexed() : geo.clone();
  if (blend <= 0.001) return out;

  const pos = out.attributes.position;
  const nrm = out.attributes.normal;
  const triCount = Math.floor(pos.count / 3);

  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const triNormals = new Array(triCount);

  for (let t = 0; t < triCount; t++) {
    const b = t * 3;
    vA.fromBufferAttribute(pos, b);
    vB.fromBufferAttribute(pos, b + 1);
    vC.fromBufferAttribute(pos, b + 2);
    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    const fn = new THREE.Vector3().crossVectors(e1, e2);
    const len = fn.length();
    if (len > 1e-8) fn.divideScalar(len);
    else fn.fromBufferAttribute(nrm, b);
    triNormals[t] = fn;
  }

  const sharedVerts = (t0, t1) => {
    let shared = 0;
    for (let i = 0; i < 3; i++) {
      vA.fromBufferAttribute(pos, t0 * 3 + i);
      for (let j = 0; j < 3; j++) {
        vB.fromBufferAttribute(pos, t1 * 3 + j);
        if (vA.distanceToSquared(vB) < 1e-8) { shared++; break; }
      }
    }
    return shared >= 2;
  };

  const applyToTri = (t, faceN) => {
    for (let i = 0; i < 3; i++) {
      const idx = t * 3 + i;
      vA.fromBufferAttribute(nrm, idx);
      vA.multiplyScalar(1 - blend).addScaledVector(faceN, blend).normalize();
      nrm.setXYZ(idx, vA.x, vA.y, vA.z);
    }
  };

  const qN = new THREE.Vector3();
  for (let t = 0; t < triCount; ) {
    if (t + 1 < triCount && sharedVerts(t, t + 1) && triNormals[t].dot(triNormals[t + 1]) > 0.72) {
      qN.copy(triNormals[t]).add(triNormals[t + 1]).normalize();
      applyToTri(t, qN);
      applyToTri(t + 1, qN);
      t += 2;
    } else {
      applyToTri(t, triNormals[t]);
      t += 1;
    }
  }
  nrm.needsUpdate = true;
  return out;
}

/**
 * 平行传输 (Bishop Frame) 变半径圆润折纸管状雕塑几何体 (用于双马尾、刘海、螺旋鬓发、红丝带)
 */
function sculptTube(pts, {
  tubularSegments = 22,
  radialSegments = 8,
  rxFn = () => 0.06,
  ryFn = null,
  capStart = true,
  capEnd = true,
  upHint = null,
  crease = 0.76,
} = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const ryEval = ryFn || rxFn;
  const frames = [];
  const samplePts = [];
  const tangents = [];
  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    samplePts.push(curve.getPointAt(u));
    tangents.push(curve.getTangentAt(u).normalize());
  }

  const ref = upHint ? new THREE.Vector3(...upHint).normalize() : new THREE.Vector3(0, 0, 1);
  if (Math.abs(ref.dot(tangents[0])) > 0.92) ref.set(1, 0, 0);
  const N0 = new THREE.Vector3().crossVectors(ref, tangents[0]).normalize();
  const B0 = new THREE.Vector3().crossVectors(tangents[0], N0).normalize();
  frames.push({ T: tangents[0], N: N0, B: B0 });

  const q = new THREE.Quaternion();
  for (let i = 1; i <= tubularSegments; i++) {
    q.setFromUnitVectors(tangents[i - 1], tangents[i]);
    const Ni = frames[i - 1].N.clone().applyQuaternion(q).normalize();
    const Bi = new THREE.Vector3().crossVectors(tangents[i], Ni).normalize();
    frames.push({ T: tangents[i], N: Ni, B: Bi });
  }

  const positions = [];
  const uvs = [];
  const indices = [];
  const ringStride = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const c = samplePts[i];
    const { N, B } = frames[i];
    let rx = Math.max(0.001, rxFn(u));
    let ry = Math.max(0.001, ryEval(u));
    if (capStart && i === 0) { rx *= 0.14; ry *= 0.14; }
    if (capEnd && i === tubularSegments) { rx *= 0.14; ry *= 0.14; }
    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const ang = v * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      positions.push(
        c.x + N.x * ca * rx + B.x * sa * ry,
        c.y + N.y * ca * rx + B.y * sa * ry,
        c.z + N.z * ca * rx + B.z * sa * ry,
      );
      uvs.push(v, 1 - u);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + j + 1;
      const d = i * ringStride + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  if (capStart) {
    const centerIdx = positions.length / 3;
    const p0 = samplePts[0];
    positions.push(p0.x, p0.y, p0.z);
    uvs.push(0.5, 1);
    for (let j = 0; j < radialSegments; j++) indices.push(centerIdx, j + 1, j);
  }
  if (capEnd) {
    const centerIdx = positions.length / 3;
    const pN = samplePts[tubularSegments];
    const base = tubularSegments * ringStride;
    positions.push(pN.x, pN.y, pN.z);
    uvs.push(0.5, 0);
    for (let j = 0; j < radialSegments; j++) indices.push(centerIdx, base + j, base + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return origamiShade(geo, crease);
}

/**
 * 圆润折纸旋转体: phiStart = Math.PI => u=0 正背后 (-Z), u=0.5 精确正前方 (+Z)
 */
function makeLathe(profile, { segments = 16, crease = 0.74 } = {}) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0008, r), y));
  const geo = new THREE.LatheGeometry(pts, segments, Math.PI, Math.PI * 2);
  return origamiShade(geo, crease);
}

/**
 * 柔和折纸弯曲曲面片 (用于披肩与燕尾后摆)
 */
function makeCurvedMantle({
  yTop = 1.0,
  yBot = 0.0,
  rTop = 0.32,
  rBot = 0.56,
  arcTop = 1.4,
  arcBot = 2.0,
  centerAngle = Math.PI,
  segsU = 14,
  segsV = 8,
  notchFn = null,
  crease = 0.78,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    const ease = v * v * (3 - 2 * v);
    const r = rTop + (rBot - rTop) * Math.pow(v, 0.9);
    const arc = arcTop + (arcBot - arcTop) * ease;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const s = u * 2 - 1;
      const ang = centerAngle + s * (arc * 0.5);
      const lift = notchFn ? notchFn(s, v) : 0;
      const y = yTop + (yBot - yTop) * v + lift;
      const flare = 1 + 0.05 * Math.sin(v * Math.PI);
      positions.push(Math.sin(ang) * r * flare, y, Math.cos(ang) * r * flare);
      uvs.push(u, 1 - v);
    }
  }
  const stride = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * stride + iu;
      const b = (iv + 1) * stride + iu;
      const c = (iv + 1) * stride + iu + 1;
      const d = iv * stride + iu + 1;
      indices.push(a, d, b, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return origamiShade(geo, crease);
}

/**
 * 为角色构建局部和纸材质、基础球形折面与 3D 迷你熊猫/蝴蝶结复用装饰件
 */
function createOrigamiKit(paper) {
  let dollPaperMap = null;
  let dollPaperNormal = null;
  if (paper && paper.sheet) {
    dollPaperMap = new THREE.CanvasTexture(paper.sheet);
    dollPaperMap.colorSpace = THREE.SRGBColorSpace;
    dollPaperMap.wrapS = dollPaperMap.wrapT = THREE.RepeatWrapping;
    dollPaperMap.repeat.set(1.8, 1.8);
    dollPaperMap.anisotropy = 4;
  }
  if (paper && paper.normalMap && paper.normalMap.image) {
    dollPaperNormal = new THREE.CanvasTexture(paper.normalMap.image);
    dollPaperNormal.wrapS = dollPaperNormal.wrapT = THREE.RepeatWrapping;
    dollPaperNormal.repeat.set(2.2, 2.2);
    dollPaperNormal.anisotropy = 4;
  } else if (paper && paper.normalMap) {
    dollPaperNormal = paper.normalMap;
  }

  const matCache = new Map();
  const origamiMat = (color, { map = null, normalScale = 0.56, side = THREE.FrontSide } = {}) => {
    const key = map ? null : `${color}|${normalScale}|${side}`;
    if (key && matCache.has(key)) return matCache.get(key);
    const m = paperMaterial({
      color: map ? '#ffffff' : color,
      map: map || dollPaperMap,
      normalMap: dollPaperNormal,
      normalScale,
      side,
    });
    if (key) matCache.set(key, m);
    return m;
  };

  const addMesh = (geo, mat, parent, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, name = '' } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    m.receiveShadow = true;
    if (name) m.name = name;
    parent.add(m);
    return m;
  };

  const mats = {
    skin: origamiMat(NANA_PAL.skin, { normalScale: 0.30 }),
    hair: origamiMat(NANA_PAL.hair, { normalScale: 0.56 }),
    hairDeep: origamiMat(NANA_PAL.hairDeep, { normalScale: 0.56 }),
    hairPink: origamiMat(NANA_PAL.hairPink, { normalScale: 0.54 }),
    ribbon: origamiMat(NANA_PAL.ribbon, { normalScale: 0.54 }),
    cream: origamiMat(NANA_PAL.cream, { normalScale: 0.60 }),
    creamWarm: origamiMat(NANA_PAL.creamWarm, { normalScale: 0.60 }),
    pink: origamiMat(NANA_PAL.pink, { normalScale: 0.58 }),
    pinkDeep: origamiMat(NANA_PAL.pinkDeep, { normalScale: 0.58 }),
    cape: origamiMat(NANA_PAL.cape, { normalScale: 0.58 }),
    bowYellow: origamiMat(NANA_PAL.bowYellow, { normalScale: 0.56 }),
    blanketPink: origamiMat(NANA_PAL.blanketPink, { normalScale: 0.64 }),
    workShoe: origamiMat(NANA_PAL.workShoe, { normalScale: 0.48 }),
    silverWire: paperMaterial({
      color: NANA_PAL.silverWire,
      normalMap: dollPaperNormal,
      normalScale: 0.16,
      emissive: '#6e7682',
      emissiveIntensity: 0.35,
    }),
  };

  const origamiPuffGeo = origamiShade(new THREE.SphereGeometry(1, 12, 8), 0.74);
  const origamiSmoothBallGeo = origamiShade(new THREE.SphereGeometry(1, 16, 10), 0.48);
  const origamiBowLoopGeo = origamiShade(new THREE.SphereGeometry(1, 8, 6), 0.84);

  function addMiniPanda3D(parent, { x = 0, y = 0, z = 0, s = 0.09, rx = 0, ry = 0, rz = 0 } = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    g.scale.setScalar(s);
    parent.add(g);
    addMesh(origamiPuffGeo, mats.cream, g, { sx: 1.08, sy: 0.92, sz: 0.72 });
    addMesh(origamiPuffGeo, mats.cape, g, { x: -0.78, y: 0.72, z: -0.05, sx: 0.42, sy: 0.42, sz: 0.34 });
    addMesh(origamiPuffGeo, mats.cape, g, { x: 0.78, y: 0.72, z: -0.05, sx: 0.42, sy: 0.42, sz: 0.34 });
    addMesh(origamiSmoothBallGeo, mats.cape, g, { x: -0.38, y: 0.06, z: 0.62, rz: 0.25, sx: 0.27, sy: 0.22, sz: 0.14 });
    addMesh(origamiSmoothBallGeo, mats.cape, g, { x: 0.38, y: 0.06, z: 0.62, rz: -0.25, sx: 0.27, sy: 0.22, sz: 0.14 });
    addMesh(origamiSmoothBallGeo, mats.cream, g, { x: -0.34, y: 0.12, z: 0.75, sx: 0.075, sy: 0.075, sz: 0.06 });
    addMesh(origamiSmoothBallGeo, mats.cream, g, { x: 0.34, y: 0.12, z: 0.75, sx: 0.075, sy: 0.075, sz: 0.06 });
    addMesh(origamiSmoothBallGeo, mats.cape, g, { x: 0, y: -0.18, z: 0.7, sx: 0.15, sy: 0.1, sz: 0.08 });
    return g;
  }

  function addBow3D(parent, mat, { x = 0, y = 0, z = 0, s = 0.09, rx = 0, ry = 0, rz = 0, tails = false } = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    g.scale.setScalar(s);
    parent.add(g);
    addMesh(origamiBowLoopGeo, mat, g, { x: -0.8, y: 0.05, z: 0, rz: 0.22, sx: 0.88, sy: 0.56, sz: 0.36 });
    addMesh(origamiBowLoopGeo, mat, g, { x: 0.8, y: 0.05, z: 0, rz: -0.22, sx: 0.88, sy: 0.56, sz: 0.36 });
    addMesh(origamiPuffGeo, mat, g, { x: 0, y: 0, z: 0.1, sx: 0.38, sy: 0.38, sz: 0.34 });
    if (tails) {
      const tL = sculptTube([[0, -0.1, 0], [-0.48, -0.95, 0.12], [-0.82, -1.78, 0.05]], {
        tubularSegments: 10, radialSegments: 4, rxFn: (u) => 0.24 * (1 - 0.35 * u), ryFn: () => 0.045, crease: 0.88,
      });
      const tR = sculptTube([[0, -0.1, 0], [0.48, -0.95, 0.12], [0.82, -1.78, 0.05]], {
        tubularSegments: 10, radialSegments: 4, rxFn: (u) => 0.24 * (1 - 0.35 * u), ryFn: () => 0.045, crease: 0.88,
      });
      addMesh(tL, mat, g);
      addMesh(tR, mat, g);
    }
    return g;
  }

  return {
    origamiMat,
    addMesh,
    mats,
    origamiPuffGeo,
    origamiSmoothBallGeo,
    addMiniPanda3D,
    addBow3D,
  };
}

window.NanaApp = Object.assign(window.NanaApp || {}, {
  setGroupVisible,
  makeCanvasTex,
  applyOrigamiPaper,
  origamiShade,
  sculptTube,
  makeLathe,
  makeCurvedMantle,
  createOrigamiKit,
});
})();
