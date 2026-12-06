// nana-popup / js / preview-ui.js
// 浏览器本地预览控制条交互 (播放/暂停/重播/进度拖拽/八音盒开关/9 格快速跳转; ?capture 录屏模式自动禁用)
(() => {
const { SCENE_DURATION: FILM_DURATION, TILE_SPECS, TIMING, createLiveMusicBox } = window.NanaApp;

function initPreviewUI() {
  const ui = document.getElementById('preview-ui');
  if (!ui) return;

  const btnPlay = document.getElementById('btn-play');
  const btnRestart = document.getElementById('btn-restart');
  const btnMusic = document.getElementById('btn-music');
  const btnCollapse = document.getElementById('btn-collapse');
  const scrub = document.getElementById('scrub');
  const timeLabel = document.getElementById('time-label');
  const sceneTag = document.getElementById('scene-tag');
  const jumpHost = document.getElementById('tile-jumps');
  const musicBox = createLiveMusicBox();

  scrub.max = String(FILM_DURATION);

  let playing = true;
  let frozenAtEnd = false;

  const JUMPS = [
    ['①舞台', 2.2], ['②KPI无影手', 6.7], ['③同事争吵', 11.8], ['④21:00', 16.6],
    ['⑤感冒', 21.3], ['⑥火锅', 25.8], ['⑦女仆店', 30.2], ['⑧自驾', 34.6],
    ['⑨直播', 42.6], ['3×3全景', 50.4],
  ];

  function currentSceneName(t) {
    if (t >= TIMING.finaleTagAt) return '收官 · 3×3 九宫格全景定格';
    for (let i = TILE_SPECS.length - 1; i >= 0; i--) {
      if (t >= TILE_SPECS[i].reachAt) return TILE_SPECS[i].label;
    }
    return TILE_SPECS[0].label;
  }

  function refreshHUD() {
    const t = Math.min(FILM_DURATION, window.__papercraft.time);
    scrub.value = t.toFixed(2);
    timeLabel.textContent = `${t.toFixed(1).padStart(4, '0')}s / ${FILM_DURATION.toFixed(1)}s`;
    sceneTag.textContent = currentSceneName(t);
    if (playing && t >= FILM_DURATION) {
      playing = false;
      frozenAtEnd = true;
      window.__papercraft.step(0);
      btnPlay.textContent = '重播';
      musicBox.stop();
    }
  }

  function seekTo(targetSec, keepPlaying = playing) {
    const t = Math.max(0, Math.min(FILM_DURATION, targetSec));
    frozenAtEnd = t >= FILM_DURATION - 0.01;
    window.__papercraft.restart();
    if (t > 0) window.__papercraft.step(t, 24);
    playing = keepPlaying && !frozenAtEnd;
    if (playing) window.__papercraft.resume();
    btnPlay.textContent = playing ? '暂停' : '播放';
    musicBox.sync(t, playing);
    refreshHUD();
  }

  for (const [label, sec] of JUMPS) {
    const b = document.createElement('button');
    b.className = 'ui-btn';
    b.textContent = label;
    b.addEventListener('click', () => seekTo(sec, true));
    jumpHost.appendChild(b);
  }

  btnPlay.addEventListener('click', () => {
    if (frozenAtEnd || window.__papercraft.time >= FILM_DURATION - 0.05) {
      seekTo(0, true);
      return;
    }
    playing = !playing;
    if (playing) {
      window.__papercraft.resume();
      musicBox.sync(window.__papercraft.time, true);
    } else {
      window.__papercraft.step(0);
      musicBox.stop();
    }
    btnPlay.textContent = playing ? '暂停' : '播放';
  });

  btnRestart.addEventListener('click', () => seekTo(0, true));

  btnMusic.addEventListener('click', async () => {
    btnMusic.textContent = '八音盒：准备中…';
    const on = await musicBox.toggle(window.__papercraft.time, playing);
    btnMusic.textContent = on ? '八音盒：开' : '八音盒：关';
    btnMusic.classList.toggle('active', on);
  });

  btnCollapse.addEventListener('click', () => {
    const c = ui.classList.toggle('collapsed');
    btnCollapse.textContent = c ? '展开' : '收起';
  });

  scrub.addEventListener('input', () => {
    seekTo(Number(scrub.value), false);
  });

  addEventListener('keydown', (e) => {
    if (e.code === 'KeyH') ui.style.display = ui.style.display === 'none' ? 'flex' : 'none';
    if (e.code === 'Space') { e.preventDefault(); btnPlay.click(); }
  });

  setInterval(refreshHUD, 100);
}

window.NanaApp = Object.assign(window.NanaApp || {}, { initPreviewUI });
})();
