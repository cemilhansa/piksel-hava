// Piksel Hava widget denemesi (Scriptable için)
// Kurulum: https://cemilhansa.github.io/piksel-hava/widget/
// Hava verisi: Open-Meteo (CC BY 4.0). Konumlar: GeoNames, © OpenStreetMap katkıcıları.
const SITE = 'https://cemilhansa.github.io/piksel-hava/', TZ = 'Europe/Istanbul';
const fm = FileManager.local(), KOK = fm.joinPath(fm.documentsDirectory(), 'piksel-hava');
const yol = (...p) => p.reduce((a, b) => fm.joinPath(a, b), KOK);
const oku = p => { if (!fm.fileExists(p)) return null; try { return JSON.parse(fm.readString(p)); } catch (e) { return null; } };
const yaz = (p, v) => fm.writeString(p, JSON.stringify(v));
const klasor = id => 'yer-' + [...id].map(c => /[a-z0-9]/i.test(c) ? c : '_' + c.charCodeAt(0).toString(16)).join('');
const duz = s => s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
if (!fm.fileExists(KOK)) fm.createDirectory(KOK, true);

/* ---------- hava ---------- */
const AD = { clear: ['Güneşli', 'Açık gece'], partly: ['Parçalı bulutlu', 'Az bulutlu gece'], cloudy: ['Kapalı', 'Kapalı'], fog: ['Sisli', 'Sisli'], drizzle: ['Hafif yağmurlu', 'Hafif yağmurlu'], rain: ['Sağanak yağmurlu', 'Sağanak yağmurlu'], snow: ['Kar yağışlı', 'Karlı gece'], storm: ['Gök gürültülü', 'Gök gürültülü'] };
const SAAT = { aksam: 21, gece: 3, safak: 7, sabah: 10, ogle: 13, ikindi: 16, gunbatimi: 18 };
const wmo = (c, cl) => c >= 95 ? 'storm' : c >= 85 && c <= 86 || c >= 71 && c <= 77 ? 'snow' : [61, 63, 65, 66, 67, 80, 81, 82].includes(c) ? (c == 61 || c == 80 ? 'drizzle' : 'rain') : c >= 51 ? 'drizzle' : c >= 45 ? 'fog' : c == 3 || cl > 85 ? 'cloudy' : c == 2 ? 'partly' : 'clear';
const gece = (d, h) => h < d.rise - .7 || h > d.set + .7;
const vakit = (d, h) => gece(d, h) ? (h > 12 ? 'aksam' : 'gece') : h < d.rise + 1.3 ? 'safak' : h > d.set - 1.6 ? 'gunbatimi' : h < d.rise + 4 ? 'sabah' : h < 14 ? 'ogle' : 'ikindi';
const islak = c => /rain|drizzle|storm/.test(c), iki = n => String(n).padStart(2, '0');
function simdi(t = new Date()) {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: TZ }).formatToParts(t)) p[x.type] = x.value;
  return { tarih: `${p.year}-${p.month}-${p.day}`, saat: +p.hour, dk: p.minute };
}
async function hava(yer) {
  const dosya = yol(klasor(yer.id), 'veri.json'); let k = oku(dosya);
  if (!k || Date.now() - k.t > 20 * 6e4) try {
    const r = new Request(`https://api.open-meteo.com/v1/forecast?latitude=${yer.lat}&longitude=${yer.lon}&hourly=temperature_2m,apparent_temperature,weather_code,cloud_cover&daily=sunrise,sunset&forecast_days=7&timezone=${encodeURIComponent(TZ)}`);
    r.timeoutInterval = 12; const j = await r.loadJSON();
    if (j && j.hourly && j.daily) { k = { t: Date.now(), j }; yaz(dosya, k); }
  } catch (e) { /* internet yoksa son veri kullanılır */ }
  if (!k) return null;
  const s = simdi(), i = k.j.daily.time.indexOf(s.tarih); if (i < 0) return null;
  const H = k.j.hourly, al = a => a.slice(i * 24), z = v => +v.slice(11, 13) + v.slice(14, 16) / 60;
  const kod = al(H.weather_code), bulut = al(H.cloud_cover), n = simdi(new Date(k.t));
  return { saat: s.saat, t: al(H.temperature_2m), his: al(H.apparent_temperature), c: kod.map((c, q) => wmo(c, bulut[q])), rise: z(k.j.daily.sunrise[i]), set: z(k.j.daily.sunset[i]), an: `${iki(n.saat)}:${n.dk}`, eski: Date.now() - k.t > 3 * 36e5 };
}
function kedi(d) {
  const bul = f => { for (let h = d.saat; h < 24; h++) if (f(d.c[h])) return h; return -1; }, hh = h => iki(h) + ':00';
  const s = bul(c => c == 'storm'), k = bul(c => c == 'snow'), r = bul(islak), his = d.his.slice(d.saat, 24);
  if (s >= 0) return s == d.saat ? 'Gök gürlüyor. Koltuğun altındayım.' : `${hh(s)} gibi gök gürleyecek.`;
  if (k >= 0) return k == d.saat ? 'Kar yağıyor! Botlarını giy.' : `${hh(k)} gibi kar var. Atkını al.`;
  if (r >= 0) return r == d.saat ? 'Yağıyor. Şemsiyesiz çıkma.' : `${hh(r)} gibi yağmur var. Şemsiyeni al.`;
  if (Math.max(...his) >= 33) return 'Çok sıcak. Gölge bul, su iç.';
  if (Math.min(...his) <= 2) return 'Hava buz gibi, kalın giyin.';
  if (Math.min(...his) <= 11) return 'Serin, üstüne ceket al.';
  return 'Hava güzel, balkona çıkıyorum.';
}

/* ---------- çizim (sahne 240 piksel, 3 kat büyük) ---------- */
function yazi(g, t, x, y, w, boy, renk, orta, kalin) {
  g.setFont(kalin ? Font.boldSystemFont(boy) : Font.mediumSystemFont(boy)); g.setTextColor(new Color(renk));
  orta ? g.setTextAlignedCenter() : g.setTextAlignedLeft(); g.drawTextInRect(t, new Rect(x, y, w, boy * 1.3 * (t.length * boy * .52 > w ? 3 : 1)));
}
function dereceYaz(g, m, t, r) {
  const s = (t < 0 ? '-' : '') + Math.abs(t), str = s.padStart(3, ' ');
  for (const [dx, renk] of [[2, r[0]], [0, r[4]]]) {
    g.setFillColor(new Color(renk));
    [...str].forEach((k, i) => { for (const [x, y, n] of m.rakam[k] || []) g.fillRect(new Rect((113 + i * 30 - (i == 2 ? 0 : k == '1' || k == '-' ? -3 : 0) + x + dx) * 3, (12 + y + dx) * 3, n * 3, 3)); });
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const q = Math.hypot(x, y); if (q < 8.6 && q > 3.8) g.fillRect(new Rect((212 + x + dx) * 3, (22 + y + dx) * 3, 3, 3)); }
  }
}
function cubuklar(g, d, r) {
  const T = d.t.slice(0, 24), lo = Math.min(...T), hi = Math.max(...T), pt = 206.4 / 24, mx = 16.8 + pt * (d.saat + .5);
  for (let h = 0; h < 24; h++) {
    const c = 16.8 + pt * (h + .5), H = Math.round(6 + 24 * (T[h] - lo) / (hi - lo || 1)), X = Math.round(c - 2.5);
    g.setFillColor(new Color(h == d.saat ? r[4] : c < mx ? r[3] : r[2]));
    if (!islak(d.c[h]) && d.c[h] != 'snow') g.fillRect(new Rect(X * 3, (222 - H) * 3, 15, H * 3));
    else for (let y = 0; y < H; y++) for (let x = (X + y) % 2; x < 5; x += 2) g.fillRect(new Rect((X + x) * 3, (221 - y) * 3, 3, 3));
  }
}
function saatler(g, d, r, x, y, w, adet) {
  for (let i = 1; i <= adet; i++) {
    const h = d.saat + i, X = x + (i - 1) * w / adet;
    yazi(g, iki(h % 24), X, y, w / adet, 34, r[3], true); yazi(g, Math.round(d.t[h]) + '°', X, y + 46, w / adet, 46, r[4], true, true);
    if (islak(d.c[h]) || d.c[h] == 'snow') { g.setFillColor(new Color(r[3])); for (let k = 0; k < 3; k++) g.fillRect(new Rect(X + w / adet / 2 - 21 + k * 16, y + 112 + (k % 2) * 8, 6, d.c[h] == 'snow' ? 6 : 14)); }
  }
}
function resim(yer, m, d, boyut) {
  const v = vakit(d, d.saat), c = d.c[d.saat], ad = `${v}-${c}`, r = m.renk[ad], img = fm.readImage(yol(klasor(yer.id), ad + '.png'));
  const W = boyut == 'medium' ? 1536 : 720, H = boyut == 'large' ? 756 : 720, g = new DrawContext();
  g.size = new Size(W, H); g.opaque = true; g.respectScreenScale = false;
  g.setFillColor(new Color(r[0])); g.fillRect(new Rect(0, 0, W, H)); g.drawImageInRect(img, new Rect(0, 0, 720, 720));
  const alt = yer.ad != yer.il, uzun = yer.ad.length > 9;
  yazi(g, yer.ad, 48, 40, 330, yer.ad.length > 13 ? 38 : uzun ? 46 : 58, r[4], false, true);
  if (alt) yazi(g, yer.il, 48, 112, 300, 36, r[4]);
  yazi(g, AD[c][gece(d, d.saat) ? 1 : 0], 48, alt ? 156 : 114, 320, 36, r[4]);
  dereceYaz(g, m, Math.round(d.t[d.saat]), r);
  if (boyut == 'large') { g.setFillColor(new Color(r[0])); g.fillRect(new Rect(0, 528, W, H - 528)); yazi(g, kedi(d), 40, 536, 640, 36, r[4], true); saatler(g, d, r, 30, 598, 660, 6); }
  else cubuklar(g, d, r);
  if (boyut == 'medium') {
    yazi(g, 'Kedi diyor ki:', 780, 76, 700, 40, r[3], false); yazi(g, kedi(d), 780, 134, 700, 54, r[4], false, true);
    saatler(g, d, r, 768, 400, 720, 5); yazi(g, (d.eski ? 'Son veri ' : 'Güncellendi ') + d.an, 780, 610, 700, 32, r[3], false);
  }
  return g.getImage();
}

/* ---------- widget ---------- */
function mesaj(t) { const w = new ListWidget(); w.backgroundColor = new Color('#123b4a'); w.url = SITE; w.refreshAfterDate = new Date(Date.now() + 15 * 6e4); const x = w.addText(t); x.textColor = new Color('#fff6da'); x.font = Font.mediumSystemFont(14); return w; }
async function kur(boyut, param) {
  const y = oku(yol('yerler.json')) || { hepsi: {} }, ara = param ? duz(String(param).split(/[,/]/)[0]) : '';
  const yer = ara ? Object.values(y.hepsi).find(a => duz(a.ad) == ara) : y.hepsi[y.son];
  if (!yer) return mesaj(ara ? `“${param}” hazır değil. Scriptable'da betiği çalıştırıp ekle.` : "Önce Scriptable'da betiğe dokunup yerini seç.");
  const m = oku(yol(klasor(yer.id), 'bilgi.json')), d = await hava(yer);
  if (!m || !d) return mesaj('Hava verisi alınamadı. Birazdan yeniden denenecek.');
  const w = new ListWidget(), t = Math.round(d.t[d.saat]) + '°', durum = AD[d.c[d.saat]][gece(d, d.saat) ? 1 : 0];
  w.url = SITE; w.refreshAfterDate = new Date(Math.min(Date.now() + 30 * 6e4, (Math.floor(Date.now() / 36e5) + 1) * 36e5 + 3e4));
  if (/^accessory/.test(boyut)) { // kilit ekranı: yalnız yazı
    if (boyut == 'accessoryRectangular') { w.addText(`${yer.ad} ${t}`).font = Font.boldSystemFont(15); w.addText(durum).font = Font.systemFont(13); }
    else w.addText(boyut == 'accessoryInline' ? `${yer.ad} ${t} ${durum}` : t).font = Font.boldSystemFont(16);
    return w;
  }
  w.backgroundImage = resim(yer, m, d, boyut); w.addSpacer(); return w;
}

/* ---------- uygulama içinde: yer ekleme ---------- */
async function yerEkle() {
  const a = new Alert(); a.title = 'Piksel Hava'; a.message = 'İl veya ilçe adını yaz'; a.addTextField('Örnek: Kadıköy', ''); a.addAction('Ara'); a.addCancelAction('Vazgeç');
  if (await a.presentAlert() == -1) return null;
  const q = a.textFieldValue(0).trim(); if (!q) return null;
  const wv = new WebView(); await wv.loadURL(SITE + '?widget=1&t=' + Date.now());
  const js = async s => { const c = await wv.evaluateJavaScript(`JSON.stringify(${s})`); return JSON.parse(c); };
  const bulunan = await js(`pikselAra(${JSON.stringify(q)})`);
  if (!bulunan.length) { await uyar('Bulunamadı', `“${q}” adında bir il ya da ilçe yok.`); return null; }
  let yer = bulunan[0];
  if (bulunan.length > 1) {
    const s = new Alert(); s.title = 'Hangisi?'; for (const b of bulunan) s.addAction(b.ad == b.il ? b.ad + ' (merkez)' : `${b.ad}, ${b.il}`); s.addCancelAction('Vazgeç');
    const n = await s.presentSheet(); if (n == -1) return null; yer = bulunan[n];
  }
  const dir = yol(klasor(yer.id)); if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  const m = await js(`pikselYer(${JSON.stringify(yer.id)})`); m.renk = {};
  for (const v in SAAT) for (const c in AD) {
    const k = await js(`pikselKare(${SAAT[v]},'${c}')`); m.renk[`${v}-${c}`] = k.renk;
    fm.write(fm.joinPath(dir, `${v}-${c}.png`), Data.fromBase64String(k.png));
  }
  yaz(fm.joinPath(dir, 'bilgi.json'), m);
  const y = oku(yol('yerler.json')) || { hepsi: {} }; y.hepsi[yer.id] = yer; y.son = yer.id; yaz(yol('yerler.json'), y);
  return yer;
}
async function uyar(b, m) { const a = new Alert(); a.title = b; a.message = m; a.addAction('Tamam'); await a.presentAlert(); }
async function menu() {
  if (!oku(yol('yerler.json'))) { const y = await yerEkle(); if (!y) return; await uyar('Hazır!', `${y.ad} kaydedildi. Şimdi ana ekranına Scriptable widget'ı ekleyebilirsin.`); }
  const a = new Alert(); a.title = 'Piksel Hava'; for (const t of ['Küçük önizleme', 'Orta önizleme', 'Büyük önizleme', 'Yer ekle veya değiştir']) a.addAction(t); a.addCancelAction('Kapat');
  const n = await a.presentSheet(); if (n == -1) return;
  if (n == 3) { const y = await yerEkle(); if (y) await uyar('Hazır!', `Widget artık ${y.ad} havasını gösterecek.`); return; }
  const b = ['small', 'medium', 'large'][n], w = await kur(b); await w[['presentSmall', 'presentMedium', 'presentLarge'][n]]();
}
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(await kur(config.widgetFamily || 'small', args.widgetParameter));
else try { await menu(); } catch (e) { await uyar('Bir sorun oldu', 'İnternetini kontrol edip yeniden dene.\n\n' + e); }
Script.complete();
