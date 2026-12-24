# Piksel Hava

Türkiye'nin 81 ili için piksel-art hava durumu. Ücretsiz, reklamsız, hesapsız.

**Uygulama:** https://cemilhansa.github.io/piksel-hava/

İstanbul, İzmir, Ankara, Antalya, Trabzon, Gaziantep ve Van'ın kendi manzarası var. Diğer iller şimdilik bölgesinin manzarasını gösterir.

## Telefona kurma

- **iPhone:** Linki Safari'de aç, Paylaş > Ana Ekrana Ekle > Ekle.
- **Android:** Linki Chrome'da aç, "Ekle" düğmesine ya da menüden "Ana ekrana ekle"ye dokun.
- Instagram içinden geldiysen önce menüden "Tarayıcıda aç"ı seç.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `style.css` | Sayfa ve görünüm |
| `app.js` | Manzaralar, dithering, hava verisi, arayüz |
| `cities.js` | 81 ilin konumu ve hangi manzarayı kullandığı |
| `sw.js` | İnternetsiz açılış |
| `tanitim/` | Reels çekmek için "Reels modu" olan tanıtım sayfası |

## Güncelleme

1. Değişikliği yap. Yeni şehir manzarası için `app.js` içindeki `SCENES`'e çizimi, `cities.js`'e adını ekle.
2. **`sw.js` içindeki `SURUM` numarasını artır.** Artırılmazsa telefonlarda eski sürüm kalır.
3. `main` dalına gönder.

Bilgisayarda denemek için bu klasörde `python3 -m http.server 8000` çalıştır, `http://localhost:8000` adresini aç.

## Veri ve haklar

Hava verisi [Open-Meteo](https://open-meteo.com/) (CC BY 4.0); ücretsiz kullanım ticari olmayan projeler içindir. Yazı tipi Instrument Sans, SIL Open Font License (`fonts/LICENSE.txt`). Kod ve çizimler için lisans verilmemiştir, tüm hakları saklıdır. Konum yalnızca cihazda, en yakın ili bulmak için kullanılır.
