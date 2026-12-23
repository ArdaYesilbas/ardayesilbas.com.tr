# ardayesilbas.com.tr

Arda Yeşilbaş'ın kişisel sitesi: tek sayfada üç proje (KYK Simülatörü, The Last Candle, DiyetBütçem).

Site düz HTML, CSS ve JavaScript'ten oluşur. Sayfanın kendisinde derleme adımı yoktur; yalnızca üç boyutlu
sahneler (`assets/sahne.js`) `kaynak/` klasöründen üretilir. Turkticaret'teki Windows Plesk
sunucusunda `httpdocs` klasöründen yayınlanır.

## Klasörler

```
index.html          Sayfanın tamamı (stiller ve betik içinde)
web.config          IIS için dosya türleri (.webp, .woff2, .mp4, .svg)
favicon.svg         Sekme simgesi
assets/fonts/       Yazı tipleri (alt kümesi alınmış woff2) ve LISANSLAR.txt
assets/tlc/         The Last Candle görselleri ve oynanış videosu
assets/kyk/         KYK Simülatörü oynanış videosu ve kapak görseli
assets/sahne.js     Üç boyutlu sahneler: kaynak/ klasörünün three.js ve Lenis ile paketlenmiş hali (elle düzenleme)
kaynak/             Sahnelerin kaynağı ve paketleme ayarı
indir/              The Last Candle'ın indirilen zip'i (oyun, OKU_BENI, README, CREDITS, lisanslar)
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

KYK sahnesinin sonunda kamera masadaki dizüstünün içine girer; ekrandaki video sayfadaki oynanış videosunun ta
kendisidir. DiyetBütçem fişinde satıra dokununca besin ucuz karşılığıyla değişir; fiyatlar değişirse hem `sahne.js`
hem `giris.js` içindeki `URUN` listesi güncellenir. Odanın ışığı ziyaretçinin cihaz saatine uyar, konum sorulmaz.

Değiştirmek için `kaynak/` içindeki dosyaları düzenle, sonra:

```
cd kaynak
npm install
npm run yap
```

Ardından `index.html` içindeki iki `sahne.js?v=4` adresinin numarasını artır ki tarayıcılar yenisini alsın.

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
