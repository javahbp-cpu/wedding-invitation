'use strict';
(() => {
  const button = document.getElementById('sound');
  const audio = document.getElementById('wedding-music');
  const preference = 'wedding-v3-music';
  const position = 'wedding-v3-music-time';

  function read(storage, key) {
    try { return window[storage].getItem(key); } catch { return null; }
  }
  function write(storage, key, value) {
    try { window[storage].setItem(key, value); } catch {}
  }

  let enabled = read('localStorage', preference) !== 'off';
  let playedHere = false;
  function showState() {
    const playing = !audio.paused && !audio.ended;
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? '暂停背景音乐' : '播放背景音乐');
    button.title = button.getAttribute('aria-label');
  }
  function play() {
    if (!enabled || document.hidden || !audio.paused) return;
    if (read('sessionStorage', position) === null) write('sessionStorage', position, '0');
    if (!audio.hasAttribute('src')) audio.src = 'music/wedding-waltz.mp3';
    audio.play().catch(showState);
  }
  function remember() {
    if (playedHere && Number.isFinite(audio.currentTime)) {
      write('sessionStorage', position, String(audio.currentTime));
    }
  }
  function pause() {
    remember();
    audio.pause();
  }
  function restoreTime() {
    const time = Number(read('sessionStorage', position));
    if (time > 0 && time < audio.duration && Math.abs(audio.currentTime - time) > 0.2) audio.currentTime = time;
  }
  audio.addEventListener('loadedmetadata', restoreTime);
  audio.addEventListener('playing', () => { playedHere = true; showState(); });
  audio.addEventListener('pause', showState);
  audio.addEventListener('error', showState);
  button.addEventListener('click', () => {
    enabled = audio.paused;
    write('localStorage', preference, enabled ? 'on' : 'off');
    if (enabled) play(); else pause();
    showState();
  });
  // 手机浏览器需先有用户操作才能播放，手动静音后不再随点击启动。
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) play();
  }, true);
  function resumeVisit() {
    const stored = read('localStorage', preference);
    if (stored !== null) enabled = stored !== 'off';
    if (enabled && (playedHere || read('sessionStorage', position) !== null)) {
      if (audio.paused && audio.readyState >= 1) restoreTime();
      play();
    }
    else if (!enabled) pause();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause(); else resumeVisit();
  });
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resumeVisit);
  showState();
})();
