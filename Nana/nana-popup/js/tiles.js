// nana-popup / js / tiles.js
// 3×3 九宫格微缩世界总装 + 统一确定性时间轴更新 & 重置 (全部读 TIMING 配置!)
(() => {
const { smootherstep, windSway } = window.Papercraft.Motion;
const {
  TILE_TOP_Y, TILE_SLIDE_TOP_Y, TIMING,
  createTileContext, buildStageAndKpiTiles, buildOfficeTiles,
  buildLifeTiles, buildMaidAndDriveTiles, buildLiveTile,
} = window.NanaApp;

function buildNineWorlds(H) {
  const ctx = createTileContext(H);
  buildStageAndKpiTiles(ctx);
  buildOfficeTiles(ctx);
  buildLifeTiles(ctx);
  buildMaidAndDriveTiles(ctx);
  buildLiveTile(ctx);

  const { tiles, dynamicAnim } = ctx;

  function reset() {
    for (const tile of tiles) {
      const { spec } = tile;
      tile.risen = false;
      for (const h of tile.props) {
        h.reset(0);
        h.group.position.y = h.baseY;
      }
      if (spec.id === 0) {
        tile.group.visible = true;
        tile.group.position.set(tile.cx, TILE_TOP_Y, tile.cz);
      } else {
        tile.group.visible = false;
        tile.group.position.set(tile.px, TILE_SLIDE_TOP_Y, tile.pz);
      }
    }
    for (const bc of dynamicAnim.kpiBurstCards) bc.mesh.visible = false;
    for (const st of dynamicAnim.sneezeTissues) st.mesh.visible = false;
    for (const sf of dynamicAnim.streamFloaters) sf.mesh.visible = false;
    if (dynamicAnim.argueSpark) dynamicAnim.argueSpark.visible = false;
    if (dynamicAnim.argueNanaBubble) dynamicAnim.argueNanaBubble.visible = false;
    if (dynamicAnim.argueColleague) dynamicAnim.argueColleague.pivot.rotation.z = 0;
    if (dynamicAnim.maidDial) dynamicAnim.maidDial.rotation.z = 0;
    if (dynamicAnim.maidSign) dynamicAnim.maidSign.rotation.y = 0;
    if (dynamicAnim.maidDoorL) dynamicAnim.maidDoorL.rotation.y = 0;
    if (dynamicAnim.maidDoorR) dynamicAnim.maidDoorR.rotation.y = 0;
    if (dynamicAnim.maidTapeA) dynamicAnim.maidTapeA.scale.setScalar(0.001);
    if (dynamicAnim.maidTapeB) dynamicAnim.maidTapeB.scale.setScalar(0.001);
    if (dynamicAnim.maidStandee) dynamicAnim.maidStandee.rotation.z = 0;
  }

  function update(time, dt) {
    // 1. 更新 9 张方纸平滑滑出 + 提前快速弹立 + 微风轻摆
    for (const tile of tiles) {
      const { spec } = tile;
      if (spec.id > 0) {
        if (time < spec.slideStart) {
          tile.group.visible = false;
          tile.group.position.set(tile.px, TILE_SLIDE_TOP_Y, tile.pz);
        } else {
          tile.group.visible = true;
          const u = Math.min(1, (time - spec.slideStart) / (spec.slideEnd - spec.slideStart));
          const uSlide = smootherstep(0, 0.86, u);
          const uLift = smootherstep(0.86, 1.0, u);
          tile.group.position.set(
            tile.px + (tile.cx - tile.px) * uSlide,
            TILE_SLIDE_TOP_Y + (TILE_TOP_Y - TILE_SLIDE_TOP_Y) * uLift,
            tile.pz + (tile.cz - tile.pz) * uSlide,
          );
        }
      }

      if (!tile.risen && time >= spec.riseAt) {
        tile.risen = true;
        for (const h of tile.props) h.set(1, h.riseDelay);
      }

      if (tile.group.visible) {
        for (const h of tile.props) {
          h.update(dt);
          h.sway = h.swayAmp ? windSway(time, tile.cx + h.lx, tile.cz + h.lz, { amp: 1.45 * h.swayAmp, heroHeight: 3.6 }) : 0;
          if (h.elevY) {
            h.group.position.y = h.baseY + h.elevY * smootherstep(0.12, 0.85, h.p);
          }
        }
      }
    }

    // 2. 格 2: KPI 柱状条律动起伏 (无影手敲键盘 1.80s 狂飙模式 + 键盘微震 + 忙碌数据卡片飘出!)
    const [kbIn0, kbIn1, kbOut0, kbOut1] = TIMING.kpiBusyFx;
    const kpiBusy = smootherstep(kbIn0, kbIn1, time) * (1 - smootherstep(kbOut0, kbOut1, time));
    for (const kb of dynamicAnim.kpiBars) {
      const freq = 2.8 + kpiBusy * 8.6;
      const amp = 0.34 + kpiBusy * 0.42;
      const boost = kpiBusy * 0.24;
      const s = kb.baseScale + boost + amp * (0.5 + 0.5 * Math.sin(time * freq + kb.phase));
      kb.hinge.pivot.children[0].scale.y = s;
    }
    if (dynamicAnim.kpiKeyboard && kpiBusy > 0.01) {
      const h = dynamicAnim.kpiKeyboard;
      h.group.position.y = h.baseY + h.elevY * smootherstep(0.12, 0.85, h.p) + Math.abs(Math.sin(time * 54)) * 0.035 * kpiBusy;
      h.group.position.x = h.lx + Math.sin(time * 62) * 0.025 * kpiBusy;
    } else if (dynamicAnim.kpiKeyboard) {
      dynamicAnim.kpiKeyboard.group.position.x = dynamicAnim.kpiKeyboard.lx;
    }
    for (const bc of dynamicAnim.kpiBurstCards) {
      const vis = kpiBusy > 0.02;
      bc.mesh.visible = vis;
      if (!vis) continue;
      const u = (((time - kbIn0) * bc.speed + bc.phase) % 1 + 1) % 1;
      bc.mesh.position.set(
        bc.ox + Math.sin(u * Math.PI * 2 + bc.phase * 8) * 0.32,
        2.35 + u * 2.55,
        bc.oz + Math.cos(u * Math.PI * 2 + bc.phase * 6) * 0.18,
      );
      bc.mesh.rotation.set(0, 0.22 + Math.sin(time * 3 + bc.phase * 6) * 0.14, Math.sin(time * 5 + bc.phase * 9) * 0.12);
      const sc = Math.sin(u * Math.PI) * kpiBusy * 0.96;
      bc.mesh.scale.setScalar(Math.max(0.01, sc));
    }

    // 3. 格 3: 难缠同事气泡起伏 + 正面争吵高潮 (甩锅同事激动晃动 + 萝娜反驳气泡 + 中间冲突闪电火花!)
    const [arg0, arg1] = TIMING.argueAction;
    const argueOn = smootherstep(arg0, arg0 + 0.16, time) * (1 - smootherstep(arg1 - 0.16, arg1, time));
    for (const cb of dynamicAnim.colleagueBubbles) {
      const lift = smootherstep(0.12, 0.85, cb.hinge.p);
      const boost = cb.isMainArguer ? argueOn : 0;
      const freq = 4.6 + boost * 13.0;
      const ampY = 0.22 + boost * 0.18;
      cb.hinge.group.position.y = cb.hinge.baseY + cb.hinge.elevY * lift + Math.sin(time * freq + cb.phase) * ampY * lift;
      cb.hinge.pivot.rotation.z = Math.sin(time * (3.8 + boost * 14.0) + cb.phase) * (0.08 + boost * 0.12) * lift;
      if (cb.isMainArguer && cb.hinge.pivot.children[0]) {
        const sc = 1 + boost * (0.14 + 0.08 * Math.sin(time * 22));
        cb.hinge.pivot.children[0].scale.setScalar(sc);
      }
    }
    if (dynamicAnim.argueColleague) {
      const ah = dynamicAnim.argueColleague;
      const lift = smootherstep(0.12, 0.85, ah.p);
      ah.pivot.rotation.z = Math.sin(time * 17) * 0.14 * argueOn * lift;
      ah.group.position.y = ah.baseY + Math.abs(Math.sin(time * 17)) * 0.14 * argueOn * lift;
    }
    if (dynamicAnim.argueNanaBubble) {
      const nb = dynamicAnim.argueNanaBubble;
      nb.visible = argueOn > 0.02;
      if (nb.visible) {
        const pop = Math.max(0.01, argueOn * (0.96 + 0.08 * Math.sin(time * 20)));
        nb.scale.setScalar(pop);
        nb.position.y = 4.42 + Math.sin(time * 16) * 0.16;
        nb.rotation.z = Math.sin(time * 18) * 0.09;
      }
    }
    if (dynamicAnim.argueSpark) {
      const sp = dynamicAnim.argueSpark;
      sp.visible = argueOn > 0.02;
      if (sp.visible) {
        const pop = Math.max(0.01, argueOn * (0.72 + 0.16 * Math.abs(Math.sin(time * 24))));
        sp.scale.setScalar(pop);
        sp.position.y = 3.15 + Math.sin(time * 22) * 0.12;
        sp.rotation.z = Math.sin(time * 28) * 0.22;
      }
    }

    // 4. 格 4: 挂钟指针从 18:00 快拨到 21:00
    if (dynamicAnim.clockHourHand && dynamicAnim.clockMinHand) {
      const cu = smootherstep(TIMING.clockSpin[0], TIMING.clockSpin[1], time);
      dynamicAnim.clockHourHand.rotation.z = -Math.PI - cu * (Math.PI / 2);
      dynamicAnim.clockMinHand.rotation.z = -cu * Math.PI * 6;
    }

    // 5. 格 5: 大喷嚏瞬间从萝娜正前方干净抛飞出褶皱白纸巾团与冰蓝水滴 (1.35s 内利落飘落消散, 绝不挡南口离场路!)
    for (const st of dynamicAnim.sneezeTissues) {
      const age = time - (TIMING.sneezeAt + st.delay);
      if (age > 0 && age < 1.38) {
        st.mesh.visible = true;
        const tFall = age;
        const y = Math.max(0.14, 2.35 + st.vy * tFall - 3.8 * tFall * tFall);
        const drag = 1 - Math.exp(-tFall * 2.0);
        st.mesh.position.set(
          1.55 + st.vx * (0.30 + drag * 1.15),
          y,
          2.85 + Math.abs(st.vz) * (0.24 + drag * 1.15),
        );
        st.mesh.rotation.set(tFall * st.spin, tFall * st.spin * 0.7, Math.sin(tFall * 6) * 0.6);
        const fadeOut = 1 - smootherstep(0.92, 1.38, age);
        const sc = (st.isDrop ? 0.85 : 0.96) * fadeOut;
        st.mesh.scale.setScalar(Math.max(0.01, sc));
      } else {
        st.mesh.visible = false;
      }
    }

    // 6. 格 6: 火锅螺旋蒸汽持续上升旋转
    const potVisible = tiles[5].group.visible && time >= tiles[5].spec.riseAt + 0.4;
    for (const hs of dynamicAnim.hotpotSteams) {
      hs.mesh.visible = potVisible;
      if (!potVisible) continue;
      const u = (time * 0.36 + hs.phase) % 1;
      hs.mesh.position.set(
        hs.ox + Math.sin(u * Math.PI * 2 + hs.phase * 6) * 0.35,
        2.75 + u * 3.1,
        hs.oz + Math.cos(u * Math.PI * 2 + hs.phase * 6) * 0.25,
      );
      hs.mesh.rotation.z = time * 1.4 + hs.phase * 6;
      const sc = Math.sin(u * Math.PI) * 1.05;
      hs.mesh.scale.setScalar(Math.max(0.02, sc));
    }

    // 7. 格 7: 女仆店正门双门外开迎客 -> 关门 -> 次日光速倒闭四连机关
    if (dynamicAnim.maidDoorL && dynamicAnim.maidDoorR) {
      const [md0, md1, md2, md3] = TIMING.maidDoors;
      const doorOpen = smootherstep(md0, md1, time) * (1 - smootherstep(md2, md3, time));
      dynamicAnim.maidDoorL.rotation.y = -doorOpen * 1.15;
      dynamicAnim.maidDoorR.rotation.y = doorOpen * 1.15;
    }
    if (dynamicAnim.maidDial) {
      const du = smootherstep(TIMING.maidDial[0], TIMING.maidDial[1], time);
      dynamicAnim.maidDial.rotation.z = -du * Math.PI * 2;
    }
    if (dynamicAnim.maidSign) {
      const [ms0, ms1] = TIMING.maidSign;
      const su = smootherstep(ms0, ms1, time);
      const bounce = su >= 1 ? Math.sin((time - ms1) * 24) * Math.exp(-(time - ms1) * 7) * 0.12 : 0;
      dynamicAnim.maidSign.rotation.y = su * Math.PI + (time > ms1 && time < TIMING.maidSignBounceEnd ? bounce : 0);
    }
    if (dynamicAnim.maidTapeA && dynamicAnim.maidTapeB) {
      const ta = smootherstep(TIMING.maidTapeA[0], TIMING.maidTapeA[1], time);
      const tb = smootherstep(TIMING.maidTapeB[0], TIMING.maidTapeB[1], time);
      dynamicAnim.maidTapeA.scale.setScalar(Math.max(0.001, ta));
      dynamicAnim.maidTapeB.scale.setScalar(Math.max(0.001, tb));
    }
    if (dynamicAnim.maidStandee) {
      const tu = smootherstep(TIMING.maidStandee[0], TIMING.maidStandee[1], time);
      dynamicAnim.maidStandee.rotation.z = -tu * 0.42;
    }

    // 8. 格 8: 海岸风车叶片稳定旋转 & 海浪轻涌
    if (dynamicAnim.windmillBlades) {
      dynamicAnim.windmillBlades.rotation.z = -time * 1.35;
    }
    for (const sw of dynamicAnim.seaWaves) {
      sw.hinge.group.position.x = sw.baseX + Math.sin(time * 1.6 + sw.phase) * 0.32;
    }

    // 9. 格 9: 直播间飘浮音符与粉丝粉红爱心弹幕
    const liveStart = TIMING.liveFloatersStart;
    const liveActive = tiles[8].group.visible && time >= liveStart;
    const liveFade = smootherstep(liveStart, TIMING.liveFloatersFadeEnd, time);
    for (const sf of dynamicAnim.streamFloaters) {
      sf.mesh.visible = liveActive;
      if (!liveActive) continue;
      const u = ((time - liveStart) * sf.speed + sf.phase) % 1;
      sf.mesh.position.set(
        sf.ox + Math.sin(time * 2.2 + sf.phase * 12) * 0.28,
        1.1 + u * 4.4,
        sf.oz + Math.cos(time * 1.8 + sf.phase * 10) * 0.18,
      );
      sf.mesh.rotation.y = Math.sin(time * 1.6 + sf.phase * 9) * 0.35;
      const s = Math.sin(u * Math.PI) * liveFade * 0.95;
      sf.mesh.scale.setScalar(Math.max(0.02, s));
    }

    // 局部暖光平滑亮起
    if (dynamicAnim.overtimeLamp) {
      dynamicAnim.overtimeLamp.intensity = tiles[3].group.visible
        ? 2.5 * smootherstep(TIMING.overtimeLamp[0], TIMING.overtimeLamp[1], time)
        : 0;
    }
    if (dynamicAnim.streamLamp) {
      dynamicAnim.streamLamp.intensity = tiles[8].group.visible
        ? 2.9 * smootherstep(TIMING.streamLamp[0], TIMING.streamLamp[1], time)
        : 0;
    }
  }

  reset();
  return { tiles, update, reset, dynamicAnim };
}

window.NanaApp = Object.assign(window.NanaApp || {}, { buildNineWorlds });
})();
