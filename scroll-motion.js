(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || !CSS.supports('translate', '0 1px')) return;
  let observer;
  const clear = () => {
    if (observer) observer.disconnect();
    document.querySelectorAll('.reveal-ready').forEach(el => {
      el.classList.remove('reveal-ready', 'reveal-waiting', 'reveal-visible');
      el.style.removeProperty('--reveal-delay');
    });
  };
  const prepare = () => {
    clear();
    if (preference.matches) return;
    const page = document.querySelector('.page.on');
    if (!page) return;
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-waiting');
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
    page.querySelectorAll('.head, .vantaggi article, .card, .lavori figure, .valori li, .cta-band > .wrap').forEach(el => {
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight || !box.height) return;
      const siblings = Array.from(el.parentElement.children).filter(s => s.tagName === el.tagName);
      const index = Math.max(0, siblings.indexOf(el));
      el.style.setProperty('--reveal-delay', Math.min(index, 4) * 55 + 'ms');
      el.classList.add('reveal-ready', 'reveal-waiting');
      observer.observe(el);
    });
  };
  window.addEventListener('hashchange', prepare);
  if (preference.addEventListener) preference.addEventListener('change', prepare);
  prepare();
})();
