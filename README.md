# ardayesilbas.com.tr

Arda Yeşilbaş'ın kişisel sitesi: tek sayfada üç proje (KYK Simülatörü, The Last Candle, DiyetBütçem).

Site düz HTML, CSS ve biraz JavaScript'ten oluşur; derleme adımı yoktur. Turkticaret'teki Windows Plesk
sunucusunda `httpdocs` klasöründen yayınlanır.

## Klasörler

```
index.html          Sayfanın tamamı (stiller ve betik içinde)
web.config          IIS için dosya türleri (.webp, .woff2, .mp4, .svg)
favicon.svg         Sekme simgesi
assets/fonts/       Yazı tipleri (alt kümesi alınmış woff2) ve LISANSLAR.txt
assets/tlc/         The Last Candle görselleri ve oynanış videosu
assets/kyk/         KYK Simülatörü oynanış videosu ve kapak görseli
```

## Bilgisayarda açmak

Yazı tipleri `file://` adresinden yüklenmeyebilir; klasörde küçük bir sunucu açmak yeterli:

```
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine git.

## Yayınlama

Plesk'te Dosya Yöneticisi → `httpdocs` → "URL ile dosya içe aktar" ile bu deponun zip'i alınıp açılır;
var olan dosyaların üstüne yazılır.

## Lisanslar

Yazı tiplerinin lisansları `assets/fonts/LISANSLAR.txt` dosyasında. The Last Candle görselleri ve yazı tipi oyunun
kendi deposundan alınmıştır.
