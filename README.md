# Forma — Reference Studio

Bağımsız Türkçe referans ve üretim stüdyosu. AI Posing Database, Open Pose & Costume, AI Model Database ve OxyBrush kaynaklarının herkese açık özelliklerini tek çalışma alanında toplar.

## Çalıştırma

`index.html` dosyasını tarayıcıda açın veya klasörü herhangi bir statik web sunucusuyla sunun:

```powershell
python -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın. Derleme adımı, bağımlılık veya sunucu kodu yoktur.

Doğrulama için `node verify.mjs` komutu kart verisini, filtreleri, ayrıntı panelini ve JSON dışa aktarmayı kontrol eder.

## Neler var

- **Dört koleksiyon:** Pozlar, modeller, kıyafetler ve OxyBrush heykel / iş akışı araçları.
- **Gelişmiş filtreler:** Arama (`/` kısayolu), kaynak, açı, harita / araç türü, model grubu, yaş / stil, bölge, görsel stil, sıralama, rastgele kart ve kaydedilenler.
- **Ayrıntı paneli:** Referans özellikleri, değiştirilebilir görünüm türü, panoya kopyalanabilir referans bilgisi ve asıl kaynağa bağlantı.
- **Kaydetme ve dışa aktarma:** Kaydedilenler tarayıcının `localStorage` alanında tutulur. Görünümdeki referanslar kaynak adresleriyle `forma-collection.json` olarak indirilebilir; bu dosya ileride Humanoit aktarımı için temel olacak.
- **Kart ve liste görünümü**, klavye kısayolları (`/` arama, `Esc` paneli kapatma) ve mobil uyumlu düzen.

## Kapsam ve varlık hakları

- Kartlar örnek meta veri ve arayüz için üretilmiş şematik SVG çizimleridir; kaynak katalogdan kopya görsel içermez.
- Harici katalog görselleri, indirilebilir paketler veya uygulama ikili dosyaları burada barındırılmaz.
- Bağlantılar kullanıcıyı asıl kaynağa götürür; erişim ve lisans koşulları orada geçerlidir.
- Forma Humanoit'ten bağımsızdır; veri göndermez.

## İncelenen kaynaklar

- [AI Posing Database tanıtımı](https://hushed-paste-baf.notion.site/The-Posing-Database-Is-Here-43fa8f0785d8818292bbcc5085f3a30a) ve [veritabanı](https://ai-pose-database.pages.dev) (parola gerektirdiği belirtiliyor)
- [Open Pose & Costume](https://github.com/hongye007/open-pose-costume) ve [canlı stüdyo](https://omilic.com) (kod MIT; görsel varlıkların lisansı ayrı)
- [AI Model Database tanıtımı](https://hushed-paste-baf.notion.site/All-Ages-Men-and-Women-The-AI-Model-Database-43ba8f0785d881708588f12cde39e981) ve [portre veritabanı](https://ai-model-database.pages.dev/) (parola gerektirdiği belirtiliyor)
- [OxyBrush](https://github.com/crisprintsstuff/OxyBrush) ve [sürümler](https://github.com/crisprintsstuff/OxyBrush/releases) (v5.6.1; kod MIT / Apache-2.0, paketlenen varlıklar CC0, Inter yazı tipi OFL)

Arayüzde gösterilen katalog toplamları kaynakların yayımladığı sayılardır ve zamanla değişebilir. OxyBrush bilgileri projenin README ve sürüm notlarından doğrulanmıştır.
