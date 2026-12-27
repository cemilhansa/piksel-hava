// Piksel Hava widget denemesi (Scriptable için)
// Kurulum: https://cemilhansa.github.io/piksel-hava/widget/
// Hava verisi: Open-Meteo (CC BY 4.0). Konumlar: GeoNames, © OpenStreetMap katkıcıları.
const SITE = 'https://cemilhansa.github.io/piksel-hava/', TZ = 'Europe/Istanbul';
// HAREKET: yağmur ve kar, özel yazı tipli bir sayaçla saniyede bir kıpırdar (deneme: widget/hareket/). DENE: havayı zorla, ör. 'rain'
const HAREKET = false, DENE = '';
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
  if (!k || !k.j.daily.weather_code || Date.now() - k.t > 20 * 6e4) try {
    const r = new Request(`https://api.open-meteo.com/v1/forecast?latitude=${yer.lat}&longitude=${yer.lon}&hourly=temperature_2m,apparent_temperature,weather_code,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=${encodeURIComponent(TZ)}`);
    r.timeoutInterval = 12; const j = await r.loadJSON();
    if (j && j.hourly && j.daily) { k = { t: Date.now(), j }; yaz(dosya, k); }
  } catch (e) { /* internet yoksa son veri kullanılır */ }
  if (!k) return null;
  const s = simdi(), i = k.j.daily.time.indexOf(s.tarih); if (i < 0) return null;
  const H = k.j.hourly, al = a => a.slice(i * 24), z = v => +v.slice(11, 13) + v.slice(14, 16) / 60;
  const kod = al(H.weather_code), bulut = al(H.cloud_cover), n = simdi(new Date(k.t));
  const D = k.j.daily, y = i + 1;
  const yarin = D.weather_code && D.time[y] ? { c: wmo(D.weather_code[y], 0), max: Math.round(D.temperature_2m_max[y]), min: Math.round(D.temperature_2m_min[y]) } : null;
  if (DENE) kod.fill({ rain: 63, snow: 73 }[DENE]);
  return { yarin, dk: +s.dk, gun: +s.tarih.slice(8), saat: s.saat, t: al(H.temperature_2m), his: al(H.apparent_temperature), c: kod.map((c, q) => wmo(c, bulut[q])), rise: z(k.j.daily.sunrise[i]), set: z(k.j.daily.sunset[i]), an: `${iki(n.saat)}:${n.dk}`, eski: Date.now() - k.t > 3 * 36e5 };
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

/* ---------- kedi (her yarım saatte bir poz değişir) ---------- */
// Satırlar "/" ile ayrılır; "12O" 12 piksel turuncu, "." boşluk demektir.
const KEDI_RENK = {'O': '#f08a30', 'D': '#c9621a', 'L': '#ffd9a6', 'K': '#3a1d12', 'P': '#f2a59a', 'W': '#fff6da', 'G': '#3fb59b', 'Y': '#f2b632', 'S': '#c98a1c', 'Z': '#9dbab6', 'R': '#d9483b', 'B': '#a8322b', 'M': '#2aa3b5', 'V': '#1d7f95', 'N': '#f2d694', 'A': '#dcb768', 'T': '#ff6a4a'};
const KEDI = {
  yuru: '/////7.3O/6.3D2O/5.5DO/4.O5DO20.O15.O/4.2O3DO21.2O13.2O/3.7O21.3O11.3O/3.6O22.OP2O9.2OPO/2.O3D3O22.O2P4O2D5O2PO/2.5DO22.2O2POD2O2D3ODO2P2O/2.5DO22.5OD2O2D3OD5O/2.O3DO23.5OD2O2D3OD5O/2.5O23.19O/2.5O23.19O/2.5O22.4OW2K6OW2K5O/2.O3DO22.4OW2K6OW2K5O/2.5D5.2D3.O2D4O2D2O.3DOW2K6OW2K2O3D/2.5D5.2D4O2D4O2D7OW2KO5LW2K5O/2.O3D2O4.2D4O2D4O2D9O3L2P4L6O/2.7O.2O2D4O2D4O2D8O11L4O/3.9O2D4O2D4O2D8O4L2K5L4O/3.9O2D4O2D4O2D8O11L3O/4.31O9L3O/5.32O5L3O/7.36O/7.31O/7.31O/8.29O/9.9O10L8OD/9.D9O9L8O2D/9.2D8O8L9O2D/9.2D8O8L8O3D/9.2D8O8L8O4D/8.4D7O8.8O4D/8.4D8O7.7O5D/8.5D7O7.7O6D/7.6D7O7.7O6D/7.6D7O7.6O.7D/7.6D.6O6.7O2.6D/7.6D.O6L5.6LO2.6D/6.6D3.6L5.6L4.6D/6.6D3.6L5.6L4.6D',
  otur: '/////14.O15.O/14.2O13.2O/14.3O11.3O/14.OP2O9.2OPO/14.O2P4O2D5O2PO/13.2O2POD2O2D3ODO2P2O/13.5OD2O2D3OD5O/13.5OD2O2D3OD5O/13.19O/13.19O/12.4OW2K6OW2K5O/12.4OW2K6OW2K5O/12.3DOW2K6OW2K2O3D/12.4OW2KO5LW2K5O/12.6O3L2P4L6O/13.4O11L4O/13.4O4L2K5L4O/14.3O11L3O/15.3O9L3O/16.4O5L4O/15.15O/15.6O3L6O/14.5O7L5O/14.5O7L5O10.3O/13.5O9L5O8.2O3D/12.6O9L6O7.O5D/12.5O11L5O7.O5D/12.5O11L5O7.2O3DO/11.6O11L6O7.6O/11.O3D2O11L2O3DO7.6O/11.O3D2O11L2O3DO7.O3D2O/11.7O9L7O7.5DO/11.7O9L7O7.5DO/12.3D4O7L4O3D7.2O3DO/12.3D4O7L4O3D6.3D4O/12.9O3L14O5D3O/13.2O5L5O5L8O5D2O/14.7L3O7L8O3D2O/13.9LO9L11O/14.7L3O7L11O/15.5L5O5L3.5O',
  yala: '//////12.O15.O/12.2O13.2O/12.3O11.3O/12.OP2O9.2OPO/12.O2P4O2D5O2PO/11.2O2POD2O2D3ODO2P2O/11.5OD2O2D3OD5O/11.5OD2O2D3OD5O/11.19O/11.19O/10.21O/10.21O/10.3DOKOK6OKOK2O3D/10.5OK2O5LOK6O/10.6O3L2P4L6O/11.4O9L4D2O/11.4O4L2K2LD3L3D/12.3O4L2PLD5LO3D/13.3O3L4P6L2O2D/15.3O2L3P6L3O2D/15.7O7L4O2D/14.7O7L6O2D/14.5O8L8OD5.3O/13.6O6L2D8OD4.2O3D/12.6O8L2D7OD4.O5D/12.6O8L2D6O2D4.O5D/12.5O9LD7OD5.2O3DO/11.6O9LD7OD6.6O/11.6O9LD6O2D6.6O/11.6O9L2D4O2D7.O3D2O/11.O3D2O10L2D2O2DO7.5DO/11.O3D3O9LO5DO7.5DO/12.6O9L6O7.2O3DO/12.7O7L7O6.3D4O/12.7O7L12O5D3O/13.2O5LO3L14O5D2O/14.7L18O3D2O/13.9L21O/14.7L7O.13O/15.5L6O7.5O',
  uyu: '/41.6Z/45.Z/44.Z/43.Z/42.Z/41.6Z///33.5Z/36.Z/35.Z/34.Z/33.5Z////26.4Z/28.Z/27.Z/26.4Z//6.O15.O/6.2O13.2O/6.3O11.3O/6.OP2O9.2OPO/6.O2P4O2D5O2PO3.D/5.2O2POD2O2D3ODO2P3O5D3O/5.5OD2O2D3OD6O5D4O2DO/5.5OD2O2D3OD6O5D4O2D4O/5.21ODO2D4O2D6O/5.23O2D4O2D8O/4.30O2D9O/4.42O/4.3DOKOK6OKOK2O3D21O/4.5OK2O5LOK24O3DO/4.6O3L2P4L23OD3OD/5.4O11L21OD5OD/5.4O4L2K5L20OD6OD/6.3O11L12O7D8OD/7.3O9L4O3L2D11O3D4OD/9.3O5L5O5L2D4O3D2O5D3O/11.11O5L2D3O5DO5D2O/13.9O5LD4O5D2O3D2O/16.6OD3L7O3D6OD/20.3O8D5O6D',
  kenar: '/25.O15.O/25.2O13.2O/25.3O11.3O/25.OP2O9.2OPO/25.O2P4O2D5O2PO/24.2O2POD2O2D3ODO2P2O/24.5OD2O2D3OD5O/24.5OD2O2D3OD5O/24.19O/24.19O/23.4OW2K6OW2K5O/23.4OW2K6OW2K5O/23.3DOW2K6OW2K2O3D/23.4OW2KO5LW2K5O/23.6O3L2P4L6O/24.4O11L4O6.L/24.4O4L2K5L4O3.2D3L/25.3O11L3O.3DO5L/26.3O9L3O.D4O5L/25.6O5L3O.2D5O5L/24.14O2D8O3LD/24.12O2D11OLD/23.11OLD13OD/23.10OLD11O3D/22.10OLD10O2D/7.3O12.9O2LD8O2D/6.3D2O8.4D8O2LD7OD3.4OL/5.5DO8.4D7O4LD13O3L/5.5DO9.9O5L13O5L/4.2O3DO9.10O5L13O5L/4.6O8.10O7L12O5L/4.5O8.4D7O7L13O3L/4.O3DO7.O4D6O7LO5.7O2.L/4.5D7.11O6L2O/4.5D6.11O7LO/4.O3D2O5.11O6L2O/4.7O4.12O4L3O/4.4O3D2O2.13O2L4O/5.2O5D22O/6.O5D21O/7.O3D22O/8.18O6L/10.16O6L/19.7O6L/21.7O',
  semsiye: '28.2S/28.2S/20.5YS2Y2SYS5Y/17.7YS7YS7Y/15.8YS9YS8Y/13.9Y2S9Y2S9Y/11.10Y2S11Y2S10Y/10.11Y2S11Y2S11Y/9.11Y2S13Y2S11Y/8.12Y2S13Y2S12Y/7.12Y3S13Y3S12Y/7.12Y3S13Y3S12Y/6.13Y2S15Y2S13Y/6.13Y2S15Y2S13Y/5.14Y2S15Y2S14Y/5.5Y3.6Y2SY3.9Y3.S8Y3.3Y/5.4Y5.5Y2S5.7Y4.S7Y5.2Y/37.2S/37.2S/37.2S/37.2S/14.O15.O6.2S/14.2O13.2O6.2S/14.3O11.3O6.2S/14.OP2O9.2OPO6.2S/14.O2P4O2D5O2PO6.2S/13.2O2POD2O2D3ODO2P2O5.2S/13.5OD2O2D3OD5O5.2S/13.5OD2O2D3OD5O5.2S/13.19O5.2S/13.19O5.2S/12.4OW2K6OW2K5O4.2S/12.4OW2K6OW2K5O4.2S/12.3DOW2K6OW2K2O3D4.2S/12.4OW2KO5LW2K5O4.2S/12.6O3L2P4L6O4.2S/13.4O11L4O5.2S/13.4O4L2K5L4O5.2S/14.3O11L3O6.2S/15.3O9L3O7.2S/16.4O5L4O8.2S/15.15O7.2S/15.6O3L6O6.3L/14.5O7L5O4.5L/14.5O7L5O3.7L3O/13.5O9L5O2.7LO3D/12.6O9L6O.7L5D/12.5O11L5O2.5LO5D/12.5O11L5O3.3L.2O3DO/11.6O11L6O3.2S2.6O/11.O3D2O11L2O3DO3.2S2.6O/11.O3D2O11L2O3DO7.O3D2O/11.7O9L7O7.5DO/11.7O9L7O7.5DO/12.3D4O7L4O3D7.2O3DO/12.3D4O7L4O3D6.3D4O/12.9O3L14O5D3O/13.2O5L5O5L8O5D2O/14.7L3O7L8O3D2O/13.9LO9L11O/14.7L3O7L11O/15.5L5O5L3.5O',
  sezlong: '/////49.W4G/13.O15.O19.2W/13.2O13.2O18.3W/13.3O11.3O18.3W2.3Y/13.OP2O9.2OPO18.2W2.5Y/13.O2P4O2D5O2PO18.2W.2Y2W3Y/12.2O2POD2O2D3ODO2P2O17.2W.2Y2W3Y/12.5OD2O2D3OD5O16.3W.7Y/12.5OD2O2D3OD5O16.3W2.5Y/12.19O11.14Y/12.18KO10.T11YT/11.2OK2Z4K2OK2Z4K3O10.11T/11.2O7K2O7K3O11.9T/11.2D7K2O7K3D11.9T/11.2O7K2L7K3O12.7T/11.6O3L2P4L6O13.5T/12.4O11L4O15.3T/11.R4O2LK4LK3L4O15.TWT/10.3R3O3L4K4L3O14.D3L/10.4R3O9L3O14.7L/11.5R3O5L7O10.2D7L/11.7R15O7.D2O7L/12.2R3W9O4L5O4.D5O3LD/12.2R2W9O7L2O5D8OD/13.3R8O6L4D12OD/14.2R8O5LD15OD/14.2R8O4LD15OD5.4O/15.R8O4LD13O2D4.8O/16.9O3LD12OD2O2.11O/16.R9O3LD7O4DL5O2D10O/17.R9O3L7D5L5O2D11O2VM3L2M/17.R2O3D6O11L7O2D13O5L7M/18.RO3D8O8L22O3L2P2L3M5W2M/19.2R12O5L23O3L2P2L12M/19.3R13O2L14O2D8O7LV5M3V3M/18.2M4RO3D21O6D6O7L12M/16.4MWR3W3D19O9D5O7L4M5W3M/14.7MR5W10OD7O13D4O5L13M/13.3V5MV7R9OD4O16D4O3LD4RM3V5M/11.3M8W9R8O10D3W3R6D3O2D2W4R3W5M/10.2M2W2M7N10R14O2R3W5R3W5D3W5R2M2W3M/8.4WM10NA9R2W12O2R3W5R3W5R3W5R3NM3W/8.2M9NA4NW8R3W5R7OR3W5R3W5R3W4R7NV/8.7NA8N2W7R3W5RW7O3W5R3W5R3W3R9N/7.4NA11N5W6NA8N7O7NA2N3O3W14N/7.A15N5W2NA12N5O3DONA4NO3D2O2W10NA3N/7.15N5W17N3O5D3ON2O5DO3W5NA7N/7.15N5W18NAO5D2O3DO5DO3WNA11N/7.11NA2N5W15NA5NO3D2O5DO3DO5W12N/7.7NA6N5W11NA10N5O5D4ON5W12N/7.3NA10N4W8NA15N5O3D4O3N4W11NA/8.14N2W5NA22NA5O7N2W8NA4N/8.17NA22NA22NA8N'
};
// Kar yağarken takılan bere ve her pozda kafanın yeri (sol üst köşe)
const BERE = '8.3W/7.5W/7.5W/8.3W/5.4R1B4R/4.2R1B2R1B2R1B2R/3.3R1B2R1B2R1B3R/2.4R1B2R1B2R1B4R/2.4R1B2R1B2R1B4R/1.17W/1.3W1L3W1L3W1L3W1L1W/1.17W', KAFA = { yuru: [29, 4], otur: [12, 1], yala: [10, 2], uyu: [4, 18], kenar: [23, -3] };
function kediPozu(d) {
  const c = d.c[d.saat];
  if (islak(c) && c != 'storm') return 'semsiye';
  if (c != 'snow' && c != 'storm' && Math.round(d.t[d.saat]) >= 30 && !gece(d, d.saat)) return 'sezlong';
  if (d.saat >= 23 || d.saat < 7 || c == 'storm') return 'uyu';
  return ['yuru', 'yala', 'kenar', 'otur', 'uyu'][(d.gun * 48 + d.saat * 2 + (d.dk >= 30 ? 1 : 0)) % 5];
}
function kediCiz(g, d, sag, alt) {
  const poz = kediPozu(d), P = 5, boy = KEDI[poz].split('/').length, plaj = poz == 'sezlong', en = plaj ? 80 : 52, kay = plaj || poz == 'kenar' ? 0 : poz == 'yuru' ? 60 + d.saat * 7 % 80 : 50;
  const x0 = sag - en * P - kay, y0 = (plaj ? 720 : alt) - boy * P;
  const ciz = (resim, sx, sy) => resim.split('/').forEach((satir, y) => { let x = 0; for (const [, n, k] of satir.matchAll(/(\d*)([.A-Z])/g)) { const w = +n || 1; if (k != '.') { g.setFillColor(new Color(KEDI_RENK[k])); g.fillRect(new Rect(x0 + (sx + x) * P, y0 + (sy + y) * P, w * P, P)); } x += w; } });
  ciz(KEDI[poz], 0, 0); if (d.c[d.saat] == 'snow') ciz(BERE, ...KAFA[poz]);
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
  // yağmur hareketliyse arkaya damlasız kapalı hava çizilir
  const v = vakit(d, d.saat), c = d.c[d.saat], ad = `${v}-${HAREKET && islak(c) ? 'cloudy' : c}`, r = m.renk[ad], img = fm.readImage(yol(klasor(yer.id), ad + '.png'));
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
    yazi(g, 'Kedi diyor ki:', 780, 44, 700, 36, r[3], false); yazi(g, kedi(d), 780, 90, 700, 50, r[4], false, true);
    saatler(g, d, r, 768, 232, 720, 5);
    if (d.yarin) {
      yazi(g, 'Yarın', 780, 430, 400, 36, r[3], false); yazi(g, `${d.yarin.max}° / ${d.yarin.min}°`, 780, 472, 400, 60, r[4], false, true);
      yazi(g, AD[d.yarin.c][0], 780, 550, 400, 38, r[4], false);
    }
    yazi(g, (d.eski ? 'Son veri ' : 'Güncellendi ') + d.an, 780, 632, 400, 30, r[3], false);
    kediCiz(g, d, W, 706);
  }
  return g.getImage();
}

/* ---------- hareketli yağış ---------- */
// Ekran boyuna göre küçük widget'ın kenarı ve büyük widget'ın eni (punto)
const EKRAN = { 956: [170, 364], 932: [170, 364], 926: [170, 364], 896: [169, 360], 874: [162, 344], 852: [158, 338], 844: [158, 338], 812: [155, 329], 736: [159, 348], 667: [148, 321], 568: [141, 292] };
function yagis(w, c, boyut) {
  if (!islak(c) && c != 'snow') return;
  const e = Device.screenSize(), a = EKRAN[Math.max(e.width, e.height)] || [155, 329], k = boyut == 'large' ? a[1] : a[0];
  w.setPadding(0, 0, 0, 0);
  const s = w.addStack(); s.layoutHorizontally(); s.size = new Size(boyut == 'medium' ? 0 : k, k);
  // sayaç her saniye ilerler; yazı tipi yalnız son rakamı, onu da bir yağış karesi olarak gösterir
  const t = s.addDate(new Date(Date.now() - 6e4)); t.applyTimerStyle(); t.font = new Font(c == 'snow' ? 'PikselKar' : 'PikselYagmur', Math.floor(k * .96));
  t.textColor = new Color('#ffffff', c == 'drizzle' ? .45 : .65); t.lineLimit = 1; t.minimumScaleFactor = .5; t.leftAlignText(); if (boyut == 'medium') s.addSpacer();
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
  w.backgroundImage = resim(yer, m, d, boyut); if (HAREKET) yagis(w, d.c[d.saat], boyut); w.addSpacer(); return w;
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
