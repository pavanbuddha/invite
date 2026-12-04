(() => {
  const siteBase = new URL('.', document.currentScript.src);
  const tracks = [
    'audio/wedding-instrumental.m4a',
    'audio/wedding-instrumental-2.m4a',
    'audio/wedding-instrumental-3.m4a',
    'audio/wedding-instrumental-4.m4a',
    'audio/wedding-instrumental-5.m4a',
    'audio/wedding-instrumental-6.m4a',
    'audio/wedding-instrumental-7.m4a',
    'audio/wedding-instrumental.mp3',
  ];

  window.createInviteSoundtrack = (audio, { onError = () => {} } = {}) => {
    const unavailable = new Set();
    let queue = [];
    let currentTrack;
    let wantsPlayback = false;

    function shuffleTracks() {
      queue = tracks.filter(track => !unavailable.has(track));
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      // Don't start the next round with the track that just finished.
      if (queue.length > 1 && queue[0] === currentTrack) {
        const j = 1 + Math.floor(Math.random() * (queue.length - 1));
        [queue[0], queue[j]] = [queue[j], queue[0]];
      }
    }

    function play() {
      wantsPlayback = true;
      if (!currentTrack || audio.ended || unavailable.has(currentTrack)) {
        if (!queue.length) shuffleTracks();
        if (!queue.length) return Promise.reject(new Error('No playable soundtrack tracks'));
        currentTrack = queue.shift();
        audio.src = new URL(currentTrack, siteBase).href;
      }
      return audio.play();
    }

    function pause() {
      wantsPlayback = false;
      audio.pause();
    }

    audio.addEventListener('ended', () => {
      if (wantsPlayback && audio.ended) play().catch(onError);
    });

    audio.addEventListener('error', () => {
      // Skip a missing or undecodable track, but not a deliberate load abort.
      if (!currentTrack || !(audio.error?.code >= 2) || unavailable.has(currentTrack)) return;
      unavailable.add(currentTrack);
      if (wantsPlayback) play().catch(onError);
    });

    return { play, pause };
  };
})();
