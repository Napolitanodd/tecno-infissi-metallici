(() => {
  const button = document.getElementById('music-toggle');
  const audio = document.getElementById('background-music');
  const label = button.querySelector('span:last-child');
  audio.volume = 0.22;
  const sync = () => {
    const playing = !audio.paused;
    button.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'Musica ON' : 'Musica OFF';
  };
  button.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); }
    catch { label.textContent = 'Audio non disponibile'; }
  });
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('error', () => { label.textContent = 'Audio non disponibile'; });
})();
