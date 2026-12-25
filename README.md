# Piksel Hava

Türkiye'nin 81 ili ve 973 ilçesi için piksel-art hava durumu. Ücretsiz, reklamsız, hesapsız.

**Uygulama:** https://cemilhansa.github.io/piksel-hava/

İstanbul, İzmir, Ankara, Antalya, Trabzon, Gaziantep ve Van'ın kendi manzarası var. Diğer her il ve ilçeye, adından türetilen ve hep aynı kalan kendine özgü bir manzara çizilir. Neyin çizileceğini bölge, rakım ve denize uzaklık belirler: sahil, göl, bozkır, yayla ya da köy.

## Telefona kurma

- **iPhone:** Linki Safari'de aç, Paylaş > Ana Ekrana Ekle > Ekle.
- **Android:** Linki Chrome'da aç, "Ekle" düğmesine ya da menüden "Ana ekrana ekle"ye dokun.
- Instagram içinden geldiysen önce menüden "Tarayıcıda aç"ı seç.

## iPhone widget'ı (deneme)

Ücretsiz Scriptable uygulamasıyla çalışır. Kurulum: https://cemilhansa.github.io/piksel-hava/widget/

## Mac için canlı duvar kağıdı

Penceresinden seçilen yerin canlı havası görünen dört piksel oda: sobalı oda, kahveci, yayla evi, gece treni. Kurulum: https://cemilhansa.github.io/piksel-hava/masaustu/

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `style.css` | Sayfa ve görünüm |
| `app.js` | Manzaralar, dithering, hava verisi, arayüz |
| `cities.js` | 81 ilin konumu, bölgesi ve kendi çizimi olan şehirler |
| `ilceler.js` | İlçelerin konumu, rakımı ve denize uzaklığı |
| `sw.js` | İnternetsiz açılış |
| `widget/` | Scriptable widget'ı ve kurulum sayfası. Manzaraları `index.html?widget=1` üzerinden çizdirir |
| `masaustu/` | Canlı duvar kağıdı (`oda.html?oda=kafe&yer=İstanbul/Kadıköy`) ve kurulum sayfası. Her oda bir `tema-*.js` dosyası |
| `tanitim/` | Reels çekmek için "Reels modu" olan tanıtım sayfası |

## Güncelleme

1. Değişikliği yap. Yeni şehir manzarası için `app.js` içindeki `SCENES`'e çizimi, `cities.js`'te ilin üçüncü değerine o çizimin adını, `FEATURED` listesine ilin adını ekle.
2. **`sw.js` içindeki `SURUM` numarasını ve `index.html` içindeki `?v=` numaralarını artır.** Artırılmazsa telefonlarda eski sürüm kalır.
3. `main` dalına gönder.

Bilgisayarda denemek için bu klasörde `python3 -m http.server 8000` çalıştır, `http://localhost:8000` adresini aç.

## İletişim

Reklam, iş birliği ve kullanım izni için: [saydamcemilhan@gmail.com](mailto:saydamcemilhan@gmail.com)

## Veri ve haklar

Hava verisi [Open-Meteo](https://open-meteo.com/) (CC BY 4.0); ücretsiz kullanım ticari olmayan projeler içindir. İlçe konumları [GeoNames](https://www.geonames.org/) (CC BY 4.0) ve © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcılarından; `ilceler.js` ODbL 1.0 ile paylaşılır. Yazı tipi Instrument Sans, SIL Open Font License (`fonts/LICENSE.txt`). Diğer kod ve çizimler için lisans verilmemiştir, tüm hakları saklıdır. Konum yalnızca cihazda, en yakın yeri bulmak için kullanılır.
