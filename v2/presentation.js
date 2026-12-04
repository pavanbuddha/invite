(() => {
  'use strict';

  const invitation = document.querySelector('.invitation');
  const stage = invitation.querySelector('.stage');
  const cover = stage.querySelector('.cover');
  const start = cover.querySelector('.start');
  const replay = invitation.querySelector('.replay');
  const soundtrack = document.getElementById('wedding-music');

  const chapters = [...stage.querySelectorAll('.scene')].map(scene => ({
    scene,
    duration: Number(scene.dataset.duration) * 1000,
  }));

  let index = -1;
  let remaining = 0;
  let startedAt = null;
  let timer;
  let finished = false;

  function showScene(target) {
    if (index >= 0) {
      const outgoing = chapters[index].scene;
      if (outgoing.contains(document.activeElement)) stage.focus({ preventScroll: true });
      outgoing.hidden = true;
    }
    index = target;
    remaining = chapters[index].duration;
    chapters[index].scene.hidden = false;
    stage.scrollTop = 0;
  }

  function scheduleAdvance() {
    clearTimeout(timer);
    startedAt = performance.now();
    timer = setTimeout(advance, remaining);
  }

  function advance() {
    if (index === chapters.length - 1) {
      finished = true;
      pause();
      replay.hidden = false;
      if (document.activeElement === stage) replay.focus({ preventScroll: true });
      return;
    }
    showScene(index + 1);
    if (startedAt !== null) scheduleAdvance();
  }

  function pause() {
    if (startedAt === null) return;
    remaining = Math.max(0, remaining - (performance.now() - startedAt));
    startedAt = null;
    clearTimeout(timer);
    invitation.classList.remove('is-playing');
    soundtrack.pause();
  }

  function play() {
    if (startedAt !== null || finished) return;
    invitation.classList.add('is-playing');
    // A blocked soundtrack must not block the invitation.
    soundtrack.play().catch(() => {});
    scheduleAdvance();
  }

  function move(offset) {
    const target = index + offset;
    if (finished || target < 0 || target >= chapters.length) return;
    showScene(target);
    if (startedAt !== null) scheduleAdvance();
  }

  function restart() {
    stage.focus({ preventScroll: true });
    replay.hidden = true;
    finished = false;
    soundtrack.currentTime = 0;
    showScene(0);
    play();
  }

  function togglePlayback() {
    if (index < 0 || finished) return;
    if (startedAt === null) play();
    else pause();
  }

  start.addEventListener('click', () => {
    cover.hidden = true;
    restart();
  });
  replay.addEventListener('click', restart);

  const stageCanScroll = () => stage.scrollHeight > stage.clientHeight;
  const pauseForReading = () => { if (stageCanScroll()) pause(); };
  stage.addEventListener('wheel', pauseForReading, { passive: true });
  stage.addEventListener('touchmove', pauseForReading, { passive: true });
  stage.addEventListener('focusin', event => { if (event.target.closest('a')) pause(); });
  stage.addEventListener('click', event => {
    if (event.target.closest('a')) {
      pause();
      return;
    }
    if (index < 0 || finished || event.target.closest('button') || window.getSelection()?.toString()) return;
    const { left, width } = stage.getBoundingClientRect();
    const position = (event.clientX - left) / width;
    if (position < 1 / 3) move(-1);
    else if (position > 2 / 3) move(1);
    else togglePlayback();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('pagehide', pause);

  document.addEventListener('keydown', event => {
    if (index < 0 || finished || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      pause();
      return;
    }
    if (event.target.closest('a, button, input, textarea, select, [contenteditable]')) return;
    if (event.target === stage && stageCanScroll() && [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
      pause();
      return;
    }
    if (event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (!event.repeat) move(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) togglePlayback();
    }
  });

  chapters.forEach(({ scene }) => { scene.hidden = true; });
  stage.tabIndex = 0;
  invitation.classList.add('is-enhanced');
  start.hidden = false;
  cover.querySelector('.cover-note').hidden = false;
})();
