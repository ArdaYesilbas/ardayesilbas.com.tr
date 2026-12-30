# ardayesilbas.com.tr

Arda Yeşilbaş'ın kişisel sitesi: tek sayfada üç proje (Yurt Yaşantısı, The Last Candle, DiyetBütçem).

Site düz HTML, CSS ve JavaScript'ten oluşur. Sayfanın kendisinde derleme adımı yoktur; yalnızca üç boyutlu
sahneler (`assets/sahne.js`) `kaynak/` klasöründen üretilir. Turkticaret'teki Windows Plesk
sunucusunda `httpdocs` klasöründen yayınlanır.

## Klasörler

```
index.html          Sayfa ve stilleri
web.config          IIS için dosya türleri (.webp, .woff2, .mp4, .svg, .zip) ve güvenlik başlıkları
favicon.svg         Sekme simgesi
assets/fonts/       Yazı tipleri (alt kümesi alınmış woff2) ve LISANSLAR.txt
assets/tlc/         The Last Candle görselleri ve oynanış videosu
assets/yurt/        Yurt Yaşantısı oynanış videosu, kapak görseli ve dizüstündeki indirme ekranının resimleri
assets/sayfa.js     Menü, videolar, galeri ve e-posta adresi
assets/sahne.js     Üç boyutlu sahneler: kaynak/ klasörünün three.js ve Lenis ile paketlenmiş hali (elle düzenleme)
kaynak/             Sahnelerin kaynağı ve paketleme ayarı
indir/              Oyunların indirilen zip'leri: The Last Candle ve Yurt Yaşantısı
```

## Üç boyutlu sahneler

Her projenin tam ekran bir sahnesi var ve sayfa kaydırıldıkça ilerliyor: yurt odası dağılıp toplanıyor, mum
küplerden birleşip yanıyor, market fişi açılıyor. Mum, oyundaki 32x48 piksellik çizimin ölçülerinden kuruldu.

Renkler: bütün sayfa tek palette (`index.html` başındaki `:root`): koyu yeşil zemin, krem yazı, bal rengi vurgu.
Sahneler ve 3B nesneler de aynı renkleri kullanır; sahneden sahneye renk değil ışık değişir.

Katman sırası: `.arka` (zemin ve dev yazı), `#tuval` (3B), `.on` (metin), `.detay` (ayrıntılar). Bilgisayarında
"hareketi azalt" ayarı açık olanlar sahneleri tamamlanmış halde, hareketsiz görür. WebGL yoksa sayfa 3B olmadan açılır.

Yurt odası sürüklenince döner; lamba, dolap ve bavul dokununca tepki verir. Kaydırmayı Lenis yumuşatır, büyük
yazılar ve listeler ekrana girerken belirir. Bu ikisi `kaynak/giris.js` içinde.

Yurt sahnesinin sonunda kamera masadaki dizüstüne yaklaşır; ekranında oyunun ana menüsüne benzeyen indirme ekranı
durur (`index.html` içindeki `.baslat`). Yaklaşırken 3B dizüstünde o ekranın resmi, sonda gerçeği görünür. `.baslat`
bölümünün görünümü değişirse resimler `python3 kaynak/ekran.py` ile yeniden çekilir ve `sahne.js` içindeki `?v=1`
artırılır. Sürüm ve boyut yazısı resimde yoktur, o değişince resim çekmek gerekmez. 3B yoksa ya da "hareketi azalt"
açıksa indirme düğmesi ayrıntı bölümündedir.

DiyetBütçem fişinde satıra dokununca besin ucuz karşılığıyla değişir; fiyatlar değişirse hem `sahne.js`
hem `giris.js` içindeki `URUN` listesi güncellenir. Odanın ışığı ziyaretçinin cihaz saatine uyar, konum sorulmaz.

Değiştirmek için `kaynak/` içindeki dosyaları düzenle, sonra:

```
cd kaynak
npm install
npm run yap
```

Ardından `index.html` içindeki iki `sahne.js?v=6` adresinin numarasını artır ki tarayıcılar yenisini alsın.
`assets/sayfa.js` değişirse onun `?v=1` numarası da artırılır.

## Oyunların yeni sürümü

1. Yeni zip'i `indir/` klasörüne koy, eskisini sil.
2. `index.html` içinde eski dosya adını ara ve iki düğmede de yenisiyle değiştir.
3. Düğmelerin yanındaki sürüm ve MB yazısını güncelle (Yurt Yaşantısı'nda iki yerde: `.baslat-bilgi` ve `#yurt-indir`).

The Last Candle itch.io'da da yayında (https://saasme.itch.io/the-last-candle); yeni sürüm oraya da yüklenir. Sitedeki
zip oradakinin aynısıdır, yalnızca `OKU_BENI.txt` ve `README.txt` içinde geri bildirim için e-posta adresi de yazar.

GitHub 100 MB'tan büyük dosyayı kabul etmez.

## Güvenlik başlıkları

`web.config` tarayıcıya şu kuralları gönderir: sayfa yalnızca bu sitedeki betik, görsel, video ve yazı tiplerini
yükler, sayfaya gömülü betik çalışmaz, site başka bir sayfada çerçeve içine alınamaz, adres hep HTTPS ile açılır.
Bu yüzden betikler `index.html` içine değil `assets/` altına yazılır. Dışarıdan bir şey eklenecekse (gömülü YouTube
videosu gibi) adresi `web.config` içindeki `Content-Security-Policy` satırına da yazılmalı, yoksa sayfada boş kalır.

## Bilgisayarda açmak

Yazı tipleri `file://` adresinden yüklenmeyebilir; klasörde küçük bir sunucu açmak yeterli:

```
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine git.

## Yayınlama

`main` dalına push etmek yeterli. GitHub'daki web kancası Plesk'e haber verir, Plesk depoyu çekip
`httpdocs` klasörüne dağıtır (Plesk → ardayesilbas.com.tr → Git). Birkaç saniye sürer.

Kanca bir gün çalışmazsa: Plesk → Git → "Şimdi çek", ardından "Şimdi dağıt".

Sunucu Windows olduğu için, o an indirilen bir dosya (örneğin oyunun zip'i) değiştirilemez: dağıtım eski
dosyayı siler ama yenisini yazamaz, bağlantı 404 verir. Böyle olursa boş bir giriş push etmek
(`git commit --allow-empty`) yeniden dağıtımı başlatır ve dosya geri gelir.

Depoda olmayan dosyalara (`App_Data`, `.user.ini` gibi Plesk'in kendi dosyaları) dokunulmaz. Depodan silinen
bir dosya sunucudan da silinir.

## Lisanslar

three.js: MIT, © Three.js Authors; Lenis: MIT, © darkroom.engineering (bildirim `assets/sahne.js` dosyasının sonunda). Yazı tiplerinin lisansları `assets/fonts/LISANSLAR.txt` dosyasında. The Last Candle görselleri ve yazı tipi oyunun
kendi deposundan alınmıştır.
