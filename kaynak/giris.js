// Sayfanın hareketli kısmı: 3B sahneler, odayla oynama, akıcı kaydırma ve yazı girişleri
import { baslat } from './sahne.js';
import Lenis from 'lenis';

const kok = document.documentElement, tuval = document.getElementById('tuval');
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sec = s => [...document.querySelectorAll(s)];

/* ---- 3B sahneler ve odayla oynama ---- */
let S = null;
try {
  S = baslat(tuval, az);
  S.oyun.acik = true; kok.classList.add('oyun');
  // Metindeki düğmeler odadaki eşyalarla aynı işi yapar (klavye kullananlar için de)
  document.addEventListener('click', e => { const d = e.target.closest('[data-esya]'); if (d) S.oyun.dokun(d.dataset.esya); });
} catch (e) { tuval.remove(); console.warn('3B sahne açılamadı', e); }

/* ---- Akıcı kaydırma ve yazı girişleri ("hareketi azalt" açıksa hiç kurulmaz) ---- */
if (!az) {
  sec('.kyk-soz p, .tlc-slogan, .alt h2').forEach(e => {
    const m = e.textContent;
    e.innerHTML = '<span class="okunur"></span>' + m.split(' ').map((s, i) => `<span class="mk" aria-hidden="true"><i style="--n:${i}">${s}</i></span>`).join(' ');
    e.firstChild.textContent = m;
  });
  sec('.degisim li, .madde li, .adimlar li').forEach(e => { e.classList.add('gir'); e.style.setProperty('--n', [...e.parentNode.children].indexOf(e)); });
  kok.classList.add('akis');
  const go = new IntersectionObserver(g => g.forEach(x => { if (x.isIntersecting) { x.target.classList.add('girdi'); go.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  sec('.kyk-soz p, .tlc-slogan, .alt h2, .gir').forEach(e => go.observe(e));

  const lenis = new Lenis({ lerp: .09, wheelMultiplier: .95 });
  (function kare(ms) { if (ms) lenis.raf(ms); requestAnimationFrame(kare); })();
  document.addEventListener('click', e => {
    const a = e.target.closest('.ust a[href^="#"]'), h = a && document.querySelector(a.getAttribute('href'));
    if (!h || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
    lenis.scrollTo(h.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(h).scrollMarginTop) || 0), { duration: 2.2 });
  });
}
