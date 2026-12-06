// nana-popup / js / nana-doll.js
// 组装圆润折纸 3D 萝娜主体: 头部 + 4 套服装 + 视觉特效组 + 全动作姿态/表情驱动 + 零穿模自检
(() => {
const THREE = window.THREE;
const { cardClips } = window.Papercraft.P3;
const {
  TIMING, setGroupVisible, createOrigamiKit, buildNanaHead, buildNanaOutfits, buildNanaFx,
} = window.NanaApp;

function buildNanaDoll(paper) {
  const root = new THREE.Group();
  root.name = 'nana-doll';
  const flipWrap = new THREE.Group();
  root.add(flipWrap);
  const body = new THREE.Group();
  flipWrap.add(body);

  const kit = createOrigamiKit(paper);
  const {
    headPivot, headMesh, faceMats, workGlasses, tailL, tailR, backHairPivot,
  } = buildNanaHead(body, paper, kit);
  const {
    outfits, armPivotsByOutfit, legPivotsByOutfit,
  } = buildNanaOutfits(body, paper, kit);
  const fx = buildNanaFx(body, headPivot, kit);

  // ---- 服装与表情切换接口 ----
  let activeOutfit = 'portrait';
  let curExpr = 'normal';

  function setExpression(mode) {
    const next = faceMats[mode] ? mode : 'normal';
    if (next === curExpr) return;
    curExpr = next;
    headMesh.material = faceMats[next];
  }

  function setOutfit(id) {
    if (!outfits[id]) return;
    activeOutfit = id;
    for (const k of Object.keys(outfits)) {
      setGroupVisible(outfits[k], k === id);
    }
    setGroupVisible(workGlasses, id === 'work');
    if (id === 'cold') setExpression('cold');
    else setExpression('normal');
  }
  setOutfit('portrait');

  const legLen = 0.86 * 1.15;
  const stepLen = 1.15;
  const R = stepLen / (2 * legLen);
  const strideLeg = (ph, gait) => {
    const u = ((ph / Math.PI) % 2 + 2) % 2;
    const A = gait * R;
    if (u >= 1) return A * (3 - 2 * u);
    const e = u * u * (3 - 2 * u);
    return A * (2 * e - 1);
  };

  function pose({
    time = 0,
    walked = 0,
    gait = 0,
    action = 'walk',
    flipSpin = 0,
    seated = false,
    sitBlend = 0,
  } = {}) {
    const arms = armPivotsByOutfit[activeOutfit];
    const legs = legPivotsByOutfit[activeOutfit];
    const ph = (walked / stepLen) * Math.PI;
    const l0 = strideLeg(ph, gait);
    const l1 = strideLeg(ph + Math.PI, gait);

    flipWrap.rotation.y = flipSpin;

    const [hpA, hpB] = TIMING.hotpotHappy;
    if (activeOutfit === 'cold') {
      setExpression('cold');
    } else if (action === 'typing' || action === 'argue') {
      setExpression('busy');
    } else if (action === 'tired') {
      setExpression('tired');
    } else if (action === 'wave' || action === 'sing' || (time >= hpA && time <= hpB)) {
      setExpression('happy');
    } else {
      setExpression('normal');
    }

    // 同步三套纯视觉动漫特效显隐与动画
    fx.updateTyping(time, action === 'typing' ? (sitBlend > 0 ? sitBlend : 1) : 0);
    fx.updateGloom(time, action === 'tired');
    fx.updateCold(time, activeOutfit === 'cold');

    body.position.y = Math.abs(Math.sin(ph)) * 0.055 * gait;
    body.rotation.x = 0.04 * gait;
    body.rotation.z = Math.sin(ph) * 0.03 * gait;
    headPivot.rotation.set(Math.sin(time * 2.2) * 0.028, 0, Math.sin(time * 1.5) * 0.025);

    const sway = Math.sin(time * 2.8 + walked * 1.4) * (0.045 + 0.07 * gait);
    tailL.rotation.set(0.08 * gait, 0, -0.05 + sway);
    tailR.rotation.set(0.08 * gait, 0, 0.05 - sway);
    backHairPivot.rotation.x = 0.05 * gait + Math.sin(time * 2.4) * 0.015;

    if (action === 'typing') {
      const sb = sitBlend > 0 ? sitBlend : 1;
      body.position.y = -0.18 * sb + Math.abs(Math.sin(time * 36)) * 0.028 * sb;
      body.rotation.x = (0.11 + Math.sin(time * 32) * 0.025) * sb;
      body.rotation.z = Math.sin(time * 24) * 0.038 * sb;
      legs[0].rotation.x = -1.22 * sb;
      legs[1].rotation.x = -1.22 * sb;
      headPivot.rotation.set(
        (-0.06 + Math.sin(time * 28) * 0.045) * sb,
        Math.sin(time * 7.8) * 0.24 * sb,
        Math.sin(time * 18) * 0.055 * sb,
      );
      const tFast = time * 52;
      arms[0].rotation.set((-1.24 + Math.sin(tFast) * 0.28) * sb, 0, -0.10 + Math.cos(tFast * 0.72) * 0.20 * sb);
      arms[1].rotation.set((-1.24 - Math.sin(tFast) * 0.28) * sb, 0, 0.10 - Math.cos(tFast * 0.72) * 0.20 * sb);
      tailL.rotation.set((0.14 + Math.sin(time * 24) * 0.06) * sb, 0, -0.12 + Math.sin(time * 28) * 0.10 * sb);
      tailR.rotation.set((0.14 - Math.sin(time * 24) * 0.06) * sb, 0, 0.12 - Math.sin(time * 28) * 0.10 * sb);
      backHairPivot.rotation.x = 0.14 * sb;
      return;
    }

    if (seated) {
      const sb = sitBlend > 0 ? sitBlend : 1;
      body.position.y = 0;
      body.rotation.x = 0.02 * sb;
      body.rotation.z = 0;
      legs[0].rotation.x = -1.05 * sb;
      legs[1].rotation.x = -1.05 * sb;
      arms[0].rotation.set((-0.86 + Math.sin(time * 5.2) * 0.05) * sb, 0, -0.14);
      arms[1].rotation.set((-0.86 - Math.sin(time * 5.2) * 0.05) * sb, 0, 0.14);
      tailL.rotation.set((0.30 + Math.sin(time * 7) * 0.07) * sb, 0, -0.10);
      tailR.rotation.set((0.30 - Math.sin(time * 7) * 0.07) * sb, 0, 0.10);
      backHairPivot.rotation.x = 0.16 * sb;
      return;
    }

    legs[0].rotation.x = -l0;
    legs[1].rotation.x = -l1;
    arms[0].rotation.set(l0 * 0.72, 0, -0.18);
    arms[1].rotation.set(l1 * 0.72, 0, 0.18);

    // 感冒穿毛毯装走路时微微发冷哆嗦
    if (activeOutfit === 'cold' && action !== 'sneeze') {
      const shiver = Math.sin(time * 26) * 0.032;
      body.rotation.z += shiver;
      arms[0].rotation.set(-0.35, 0, 0.24);
      arms[1].rotation.set(-0.62, 0, -0.18);
    }

    if (action === 'wave') {
      arms[1].rotation.set(-0.22, 0, 2.25 + Math.sin(time * 8.5) * 0.24);
      headPivot.rotation.x = -0.16;
      headPivot.rotation.z = 0.08 * Math.sin(time * 4.2);
    } else if (action === 'argue') {
      const b = Math.sin(time * 18);
      body.position.y = Math.abs(b) * 0.085;
      body.rotation.x = 0.09 + b * 0.035;
      body.rotation.z = Math.sin(time * 11) * 0.065;
      headPivot.rotation.set(-0.08 + b * 0.055, Math.sin(time * 10) * 0.10, -b * 0.06);
      arms[0].rotation.set(-0.28, 0, -0.58 - Math.sin(time * 14) * 0.10);
      arms[1].rotation.set(-1.38 + Math.sin(time * 22) * 0.36, 0, 0.22 + Math.cos(time * 18) * 0.16);
      tailL.rotation.set(0.16, 0, -0.14 + Math.sin(time * 20) * 0.14);
      tailR.rotation.set(0.16, 0, 0.14 - Math.sin(time * 20) * 0.14);
    } else if (action === 'facepalm') {
      arms[1].rotation.set(-1.35, 0, -0.18);
      headPivot.rotation.y = Math.sin(time * 5.0) * 0.14;
      headPivot.rotation.z = -0.07;
    } else if (action === 'tired') {
      const sigh = Math.sin(time * 2.4);
      body.rotation.x = 0.13 + sigh * 0.02;
      headPivot.rotation.x = 0.14 + sigh * 0.035;
      headPivot.rotation.z = Math.sin(time * 1.6) * 0.04;
      arms[0].rotation.set(l0 * 0.30 + 0.10, 0, -0.10);
      arms[1].rotation.set(l1 * 0.30 + 0.10, 0, 0.10);
      tailL.rotation.set(0.16, 0, -0.02 + Math.sin(time * 1.8) * 0.02);
      tailR.rotation.set(0.16, 0, 0.02 - Math.sin(time * 1.8) * 0.02);
    } else if (action === 'sneeze') {
      // 三段式生动大喷嚏: 后仰哆嗦蓄力 -> 猛烈前甩爆发 -> 拿纸巾揉擦鼻尖!
      const dtS = time - TIMING.sneezeAt;
      if (dtS < 0) {
        // 蓄力后仰 + 寒颤发抖
        const u = Math.max(0, Math.min(1, (dtS + 0.55) / 0.55));
        body.rotation.x = -0.18 * u;
        body.rotation.z = Math.sin(time * 38) * 0.045 * u;
        headPivot.rotation.x = -0.34 * u;
        arms[0].rotation.set(-0.95 * u, 0, 0.18);
        arms[1].rotation.set(-1.15 * u, 0, -0.18);
      } else if (dtS < 0.42) {
        // 猛打大喷嚏瞬间前甩!
        const u = dtS / 0.42;
        const whip = Math.sin(u * Math.PI);
        body.rotation.x = 0.32 * whip;
        body.position.y += 0.10 * whip;
        headPivot.rotation.x = 0.36 * whip;
        arms[0].rotation.set(-1.35, 0, 0.28);
        arms[1].rotation.set(-1.45, 0, -0.22);
        tailL.rotation.set(0.45 * whip, 0, -0.25 * whip);
        tailR.rotation.set(0.45 * whip, 0, 0.25 * whip);
      } else {
        // 拿右手白纸巾揉擦红鼻尖
        const rub = Math.sin(time * 18);
        body.rotation.x = 0.06;
        headPivot.rotation.x = 0.06;
        headPivot.rotation.y = rub * 0.08;
        arms[0].rotation.set(-0.35, 0, 0.22);
        arms[1].rotation.set(-1.32, 0, -0.26 + rub * 0.16);
      }
    } else if (action === 'glanceBack') {
      headPivot.rotation.y = -0.45;
      headPivot.rotation.z = 0.06;
    } else if (action === 'sing') {
      // 格 ⑨ 坐在樱粉电竞椅上对着电脑双屏与立麦开心直播互动欢唱!
      const sb = sitBlend > 0 ? sitBlend : 1;
      const beat = Math.sin(time * 5.2);
      body.position.y = -0.16 * sb + Math.abs(beat) * 0.045;
      body.rotation.x = 0.06 * sb;
      body.rotation.z = beat * 0.048;
      legs[0].rotation.x = -1.18 * sb;
      legs[1].rotation.x = -1.18 * sb;
      headPivot.rotation.x = -0.14;
      headPivot.rotation.z = -beat * 0.075;
      headPivot.rotation.y = Math.sin(time * 2.6) * 0.18;
      // 坐姿直播双手在桌面麦克风前自然律动挥手比心互动!
      arms[0].rotation.set(-0.88 + Math.sin(time * 5.2) * 0.24, 0, -0.45 - Math.sin(time * 5.2) * 0.18);
      arms[1].rotation.set(-0.96 + Math.cos(time * 5.2) * 0.24, 0, 0.48 + Math.cos(time * 5.2) * 0.18);
      tailL.rotation.z = -0.12 + beat * 0.1;
      tailR.rotation.z = 0.12 - beat * 0.1;
    }
  }

  function verifyAllClips() {
    const prev = activeOutfit;
    const issues = [];
    for (const id of Object.keys(outfits)) {
      setOutfit(id);
      pose({ time: 0, walked: 0, gait: 0, action: 'walk' });
      for (const c of cardClips(root)) issues.push({ ...c, at: `${id}:standing` });
      for (let i = 0; i < 8; i++) {
        pose({ time: i * 0.25, walked: i * 0.6, gait: 1, action: 'walk' });
        for (const c of cardClips(root)) {
          if (!issues.some((e) => e.a === c.a && e.b === c.b && e.at.startsWith(id))) {
            issues.push({ ...c, at: `${id}:walk-${i}` });
          }
        }
      }
      if (id === 'casual') {
        pose({ time: 34, seated: true });
        for (const c of cardClips(root)) issues.push({ ...c, at: 'casual:seated' });
      }
    }
    setOutfit(prev);
    pose({ time: 0, walked: 0, gait: 0, action: 'walk' });
    return issues;
  }

  return {
    root,
    setOutfit,
    getOutfit: () => activeOutfit,
    pose,
    verifyAllClips,
  };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNanaDoll });
})();
