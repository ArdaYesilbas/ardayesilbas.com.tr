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
  sec('.yurt-soz p, .tlc-slogan, .alt h2').forEach(e => {
    const m = e.textContent;
    e.innerHTML = '<span class="okunur"></span>' + m.split(' ').map((s, i) => `<span class="mk" aria-hidden="true"><i style="--n:${i}">${s}</i></span>`).join(' ');
    e.firstChild.textContent = m;
  });
  sec('.degisim li, .madde li, .adimlar li').forEach(e => { e.classList.add('gir'); e.style.setProperty('--n', [...e.parentNode.children].indexOf(e)); });
  kok.classList.add('akis');
  const go = new IntersectionObserver(g => g.forEach(x => { if (x.isIntersecting) { x.target.classList.add('girdi'); go.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  sec('.yurt-soz p, .tlc-slogan, .alt h2, .gir').forEach(e => go.observe(e));

  const lenis = new Lenis({ lerp: .09, wheelMultiplier: .95 });
  (function kare(ms) { if (ms) lenis.raf(ms); requestAnimationFrame(kare); })();
  document.addEventListener('click', e => {
    const a = e.target.closest('.ust a[href^="#"]'), h = a && document.querySelector(a.getAttribute('href'));
    if (!h || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
    lenis.scrollTo(h.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(h).scrollMarginTop) || 0), { duration: 2.2 });
  });
}

/* ---- Ekrana girme: oynanış videosu dizüstünün ekranında oynar, sahnenin sonunda sayfayı kaplar ---- */
if (S && !az) {
  const video = document.getElementById('yurt-video');
  document.getElementById('ekran-yuva').append(video);
  kok.classList.add('ekrana'); S.girAc(true, video);
}

/* ---- Değişen fiş: fişteki satıra ya da düğmesine dokununca besin ucuz karşılığıyla değişir ---- */
if (S) {
  const tl = v => v.toFixed(2).replace('.', ','), dugme = sec('.fis-dugme button'), kutu = document.querySelector('.sayac-kutu');
  // Aynı satırlar 3B fişte de var: sahne.js içindeki URUN
  const URUN = [['Kinoa', 35.15, 'Bulgur', 3], ['Hindi göğsü', 79.19, 'Tavuk göğsü', 49.35], ['Somon', 149.7, 'Hamsi', 59.7]];
  S.ek.fisDegisti = (sc, toplam) => {
    dugme.forEach((b, i) => {
      const [a, af, c, cf] = URUN[i], d = sc[i]; b.setAttribute('aria-pressed', d);
      b.innerHTML = d ? `<span>${c}</span><i>${tl(cf)}</i>` : `<span>${a} yerine ${c.toLocaleLowerCase('tr')}</span><i>${tl(af)}</i>`;
    });
    kutu.setAttribute('aria-label', `Örnek listenin tutarı ${tl(toplam)} lira`);
  };
  dugme.forEach((b, i) => b.addEventListener('click', () => S.fisSec(i)));
  kutu.lastChild.textContent = 'Fişe dokun, ucuzunu seç';
  kok.classList.add('fisli'); S.fisAc(true);
}

/* ---- Saat: oda, ziyaretçinin kendi saatine göre aydınlanır. Konum sorulmaz, cihazın saati okunur ---- */
if (S) {
  const yazi = document.getElementById('saat-yazi'); let once = null;
  const kur = () => {
    const n = new Date(), h = n.getHours() + n.getMinutes() / 60, karanlik = h < 6.5 || h > 18;
    S.ek.saat = h;
    // Lamba yalnızca gün dönünce kendi yanar ya da söner; ziyaretçinin seçimine dokunmaz
    if (karanlik !== once) { S.oyun.geceH = karanlik ? 1 : 0; once = karanlik; }
    const ne = h < 5 ? 'Oda uyuyor, bir tek lamba açık.' : h < 7.8 ? 'Güneş doğuyor.' : h < 16 ? 'Gündüz, pencereden ışık giriyor.' : h < 18.4 ? 'Güneş batıyor.' : 'Hava karardı, lamba açık.';
    yazi.textContent = `Saat ${String(n.getHours()).padStart(2, '0')}.${String(n.getMinutes()).padStart(2, '0')}. ${ne}`;
  };
  kok.classList.add('saatli'); kur(); setInterval(kur, 15000);
}
