// Sayfanın betiği: menü, videolar, The Last Candle galerisi, e-posta adresi.
// Sayfaya gömülü değil çünkü web.config'teki güvenlik kuralı (Content-Security-Policy) gömülü betiği çalıştırmaz.
(function () {
  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menüde, ekranda olan bölümü işaretle
  var menu = Array.prototype.slice.call(document.querySelectorAll('.ust ul a'));
  function isaretle(id) {
    menu.forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  // İletişim kısa olduğu için ekranın ortasına gelmeyebilir: sayfanın sonundaysak onu işaretle
  function sondaMi() { return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4; }
  if ('IntersectionObserver' in window) {
    var bolumIzleyici = new IntersectionObserver(function (girdiler) {
      if (sondaMi()) { isaretle('iletisim'); return; }
      girdiler.forEach(function (g) { if (!g.isIntersecting) return;
        // Ayrıntı bölümü, üstündeki sahnenin devamıdır
        isaretle(g.target.id || g.target.previousElementSibling.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id], main > .detay, footer[id]').forEach(function (b) { bolumIzleyici.observe(b); });
    window.addEventListener('scroll', function () { if (sondaMi()) isaretle('iletisim'); }, { passive: true });
  }

  // Videolar: ekrana gelince sessiz oynar, çıkınca durur; kullanıcı durdurduysa dokunmaz
  function durdur(v) { v._otomatik = true; v.pause(); }
  var videolar = Array.prototype.slice.call(document.querySelectorAll('video[data-oto]'));
  videolar.forEach(function (v) {
    v.addEventListener('pause', function () {
      if (v._otomatik) { v._otomatik = false; return; }
      v._kullanici = true;
    });
    v.addEventListener('play', function () { v._kullanici = false; });
  });
  if (!azHareket && 'IntersectionObserver' in window) {
    var videoIzleyici = new IntersectionObserver(function (girdiler) {
      girdiler.forEach(function (g) {
        var v = g.target;
        if (g.isIntersecting) { if (!v._kullanici && !v.hidden) v.play().catch(function () {}); }
        else if (!v.paused) durdur(v);
      });
    }, { threshold: 0.5 });
    videolar.forEach(function (v) { videoIzleyici.observe(v); });
  }

  // Video dosyası yüklenemezse yerini boş göstermeyelim
  function videoDurumu(v, varsa, yoksa) {
    var karar = false;
    function evet() { if (!karar) { karar = true; varsa(); } }
    function hayir() { if (!karar) { karar = true; yoksa(); } }
    if (v.readyState >= 1) { evet(); return; }
    v.addEventListener('loadedmetadata', evet, { once: true });
    var kaynak = v.querySelector('source');
    if (kaynak) kaynak.addEventListener('error', hayir, { once: true });
    // Hata olayı bu betik çalışmadan önce gelmiş olabilir
    setTimeout(function () { if (v.readyState < 1 && v.networkState === 3) hayir(); }, 4000);
  }
  var yurtVideo = document.getElementById('yurt-video');
  videoDurumu(yurtVideo, function () {}, function () { document.getElementById('yurt-video-kare').hidden = true; });

  // The Last Candle: küçük resme basınca büyük ekranda göster
  var kareler = Array.prototype.slice.call(document.querySelectorAll('.kare'));
  var tlcVideo = document.getElementById('tlc-video');
  var tlcResim = document.getElementById('tlc-resim');
  var sahneYazi = document.getElementById('sahne-yazi');
  kareler.forEach(function (k) {
    k.addEventListener('click', function () {
      kareler.forEach(function (d) { d.setAttribute('aria-pressed', String(d === k)); });
      if (k.dataset.tur === 'video') {
        tlcResim.hidden = true;
        tlcVideo.hidden = false;
        tlcVideo.play().catch(function () {});
      } else {
        if (!tlcVideo.paused) durdur(tlcVideo);
        tlcVideo.hidden = true;
        tlcResim.src = k.dataset.src;
        tlcResim.alt = k.dataset.yazi;
        tlcResim.hidden = false;
      }
      sahneYazi.textContent = k.dataset.yazi;
    });
  });
  videoDurumu(tlcVideo, function () {}, function () {
    var videoKare = document.querySelector('.kare--video');
    if (videoKare) videoKare.parentNode.hidden = true;
    var ilkResim = document.querySelector('.kare:not(.kare--video)');
    if (ilkResim) ilkResim.click();
  });

  // Videolar ekrana girerken büyür
  var buyuyen = Array.prototype.slice.call(document.querySelectorAll('.buyu'));
  if (!azHareket && buyuyen.length) {
    var bekliyor = false;
    var buyut = function () {
      bekliyor = false;
      buyuyen.forEach(function (e) {
        var ust = e.parentNode.getBoundingClientRect().top;
        var o = Math.min(1, Math.max(0, (window.innerHeight - ust) / (window.innerHeight * 0.85)));
        e.style.setProperty('--b', (0.72 + 0.28 * o).toFixed(4));
      });
    };
    window.addEventListener('scroll', function () { if (!bekliyor) { bekliyor = true; requestAnimationFrame(buyut); } }, { passive: true });
    buyut();
  }

  // E-posta adresi sayfada düz yazı olarak durmasın (adres toplayan botlara karşı)
  var eposta = document.querySelector('.eposta');
  if (eposta) {
    var adres = eposta.dataset.k + '@' + eposta.dataset.a;
    eposta.href = 'mailto:' + adres;
    eposta.textContent = adres;
  }
})();
