/*
 * Zodia hesap motoru (Zodia Engine)
 * ---------------------------------
 * Arayüzden (UI) bağımsız astroloji hesap modülü. Tarayıcıda <script> ile,
 * Node'da require() ile, ileride Expo/React Native'de import ile kullanılabilir.
 *
 * Bağımlılık: Astronomy Engine (MIT lisansı) — https://github.com/cosinekitty/astronomy
 *   Tarayıcı: önce vendor/astronomy.browser.min.js yüklenmeli (global `Astronomy`).
 *   Node/Expo: require('astronomy-engine') ya da vendor dosyası.
 *
 * Neler hesaplanır:
 *   - Güneş, Ay ve 8 gezegenin JEOSENTRİK görünür ekliptik boylamı (gerçek tarih ekliptiği)
 *   - Günlük hız ve gerçek retro (Rx) durumu
 *   - Ortalama Ay Düğümü (Kuzey Düğüm)
 *   - Yükselen (ASC), Tepe Noktası (MC), Placidus ev sistemi
 *     (Placidus tanımsız olduğunda — kutup bölgeleri — Whole Sign'a düşer)
 *   - Türkiye için tarihe göre doğru UTC ofseti (IANA tzdata 2026e, Europe/Istanbul)
 *   - Tarihe göre dinamik transit/döngü bilgisi (burç giriş/çıkış tarihleri)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var A;
    try { A = require('astronomy-engine'); } catch (e) { A = require('../vendor/astronomy.browser.min.js'); }
    module.exports = factory(A);
  } else {
    root.ZodiaEngine = factory(root.Astronomy);
  }
})(typeof self !== 'undefined' ? self : this, function (Astronomy) {
  'use strict';
  if (!Astronomy) throw new Error('ZodiaEngine: Astronomy Engine bulunamadı (vendor/astronomy.browser.min.js önce yüklenmeli).');

  var VERSION = '1.0.0';
  var DEG = Math.PI / 180;
  var SIGNS = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
  var SIGN_KEYS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];

  // Motorun anahtarı → Astronomy Engine gövde adı
  var BODIES = {
    sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
    jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto'
  };
  var BODY_NAMES_TR = {
    sun: 'Güneş', moon: 'Ay', mercury: 'Merkür', venus: 'Venüs', mars: 'Mars', jupiter: 'Jüpiter',
    saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün', pluto: 'Plüton', northNode: 'Kuzey Düğüm'
  };

  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function signedDiff(a, b) { var d = norm360(a - b); return d > 180 ? d - 360 : d; } // a - b, (-180, 180]

  // ── SAAT DİLİMİ: Europe/Istanbul geçişleri ─────────────────────────────
  // [UTC dakika (Unix epoch'tan), o andan itibaren geçerli UTC ofseti (dakika)]
  // Kaynak: IANA tzdata 2026e (ICU 78.3), 1910–2040 taranarak çıkarıldı.
  // 1910 öncesi İstanbul yerel ortalama saati (+1:56) kullanılır.
  var TZ_ISTANBUL = [[-31557600,116],[-31164596,120],[-28228440,180],[-28008180,120],[-26173560,180],[-25869780,120],[-25639320,180],[-25375860,120],[-25125240,180],[-24843060,120],[-24003480,180],[-23800500,120],[-23495160,180],[-23274900,120],[-15517560,180],[-15377940,120],[-15297240,180],[-14873940,120],[-14597400,180],[-12745620,120],[-12405720,180],[-12230100,120],[-11940600,180],[-11698740,120],[-11416440,180],[-11174580,120],[-10902360,180],[-10650420,120],[-10368120,180],[-10116180,120],[-9833880,180],[-9592020,120],[-3927000,180],[-3247380,120],[-2962200,180],[-2762100,120],[1798500,180],[2020260,120],[2232000,180],[2544420,120],[2744640,180],[3068580,120],[3270240,180],[3592740,120],[3814560,180],[4096740,120],[4338720,180],[7140900,240],[7231560,180],[7801860,120],[8046660,180],[8278500,120],[8542020,180],[8804100,120],[9066180,180],[9328260,120],[9590340,180],[9852420,120],[10114500,180],[10376580,120],[10638660,180],[10910820,120],[11172900,180],[11434980,120],[11697060,180],[11959140,120],[12221220,180],[12483300,120],[12735300,180],[13007460,120],[13269540,180],[13531620,120],[13803780,180],[14106180,120],[14327940,180],[14630340,120],[14852100,180],[15154500,120],[15376260,180],[15688740,120],[15900420,180],[16212900,120],[16424580,180],[16737060,120],[16958820,180],[17261220,120],[17482980,180],[17785380,120],[18007140,180],[18319620,120],[18531300,180],[18843780,120],[19055460,180],[19367940,120],[19579740,180],[19892220,120],[20113980,180],[20416380,120],[20638140,180],[20940540,120],[21162300,180],[21474780,120],[21687900,180],[21998940,120],[22210620,180],[22523100,120],[22744860,180],[23047260,120],[23270460,180],[23571420,120],[23793180,180],[24115740,120],[24317340,180]];

  function offsetAtUtcMinutes(table, utcMin) {
    var lo = 0, hi = table.length - 1;
    if (utcMin < table[0][0]) return table[0][1];
    while (lo < hi) { // son geçişi bul (table[i][0] <= utcMin)
      var mid = (lo + hi + 1) >> 1;
      if (table[mid][0] <= utcMin) lo = mid; else hi = mid - 1;
    }
    return table[lo][1];
  }

  /** Belirli bir UTC anında Türkiye'nin UTC ofseti (dakika). */
  function turkeyOffsetAtUtc(date) {
    return offsetAtUtcMinutes(TZ_ISTANBUL, Math.floor(date.getTime() / 60000));
  }

  /**
   * Türkiye yerel saatini UTC'ye çevirir.
   * Yaz saatine geçişte "olmayan" saatler (ör. 02:30) ileri kaydırılır;
   * kışa dönüşte iki kez yaşanan saatlerde ilk (yaz saati) kabul edilir.
   * @returns {{date: Date, offsetMinutes: number}}
   */
  function turkeyLocalToUtc(year, month, day, hour, minute) {
    var localMin = Date.UTC(year, month - 1, day, hour, minute) / 60000;
    var off = offsetAtUtcMinutes(TZ_ISTANBUL, localMin - 180); // ilk tahmin
    for (var i = 0; i < 3; i++) {
      var o2 = offsetAtUtcMinutes(TZ_ISTANBUL, localMin - off);
      if (o2 === off) break;
      off = o2;
    }
    // Belirsiz saat (kışa dönüş): daha büyük ofset (yaz saati) geçerliyse onu seç
    var oPrev = offsetAtUtcMinutes(TZ_ISTANBUL, localMin - off - 60);
    if (oPrev > off && offsetAtUtcMinutes(TZ_ISTANBUL, localMin - oPrev) === oPrev) off = oPrev;
    return { date: new Date((localMin - off) * 60000), offsetMinutes: off };
  }

  // ── KONUMLAR ───────────────────────────────────────────────────────────
  /** Jeosentrik görünür ekliptik boylam/enlem (gerçek tarih ekliptiği, derece). */
  function geoEcliptic(key, date) {
    if (key === 'sun') { var s = Astronomy.SunPosition(date); return { lon: s.elon, lat: s.elat }; }
    if (key === 'moon') { var m = Astronomy.EclipticGeoMoon(date); return { lon: m.lon, lat: m.lat }; }
    if (key === 'northNode') return { lon: meanNode(date), lat: 0 };
    var vec = Astronomy.GeoVector(BODIES[key], date, true); // ışık zamanı + aberasyon dahil
    var ec = Astronomy.Ecliptic(vec);
    return { lon: ec.elon, lat: ec.elat };
  }
  function longitude(key, date) { return geoEcliptic(key, date).lon; }

  /** Ortalama Ay Düğümü (Meeus, Astronomical Algorithms 47.7). */
  function meanNode(date) {
    var T = Astronomy.MakeTime(date).tt / 36525;
    return norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000);
  }

  /** Günlük hız (derece/gün), merkezi fark. */
  function speed(key, date) {
    var h = key === 'moon' ? 0.05 : 0.5;
    var a = longitude(key, new Date(date.getTime() - h * 864e5));
    var b = longitude(key, new Date(date.getTime() + h * 864e5));
    return signedDiff(b, a) / (2 * h);
  }

  function signOf(lon) {
    var i = Math.floor(norm360(lon) / 30) % 12;
    return { index: i, name: SIGNS[i], key: SIGN_KEYS[i], degree: norm360(lon) - i * 30 };
  }

  // ── AÇILAR VE EVLER ────────────────────────────────────────────────────
  function obliquity(date) { return Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl; } // gerçek eğiklik
  /** Yerel görünür yıldız zamanı, derece (RAMC). */
  function ramc(date, lonDeg) { return norm360(Astronomy.SiderealTime(date) * 15 + lonDeg); }

  /** Verilen sağ açıklığa (RA) sahip ekliptik noktasının boylamı. */
  function eclipticLonFromRA(raDeg, eps) {
    return norm360(Math.atan2(Math.sin(raDeg * DEG), Math.cos(raDeg * DEG) * Math.cos(eps * DEG)) / DEG);
  }
  function declinationOfLon(lonDeg, eps) { return Math.asin(Math.sin(eps * DEG) * Math.sin(lonDeg * DEG)) / DEG; }

  function ascendant(ramcDeg, eps, latDeg) {
    var r = ramcDeg * DEG, e = eps * DEG, f = latDeg * DEG;
    return norm360(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / DEG);
  }
  function midheaven(ramcDeg, eps) { return eclipticLonFromRA(ramcDeg, eps); }

  /**
   * Placidus ara ev başlangıcı (11, 12, 2, 3). Yarı yay (semi-arc) oranına göre iteratif.
   * Tanımsızsa (nokta hiç doğmuyor/batmıyor) null döner.
   */
  function placidusCusp(house, ramcDeg, eps, latDeg) {
    var frac = { 11: 1 / 3, 12: 2 / 3, 2: 2 / 3, 3: 1 / 3 }[house];
    var above = house === 11 || house === 12;
    var tanPhi = Math.tan(latDeg * DEG);
    var ra = ramcDeg + (above ? frac * 90 : 180 - frac * 90); // başlangıç tahmini
    var lon = eclipticLonFromRA(ra, eps);
    for (var i = 0; i < 60; i++) {
      var dec = declinationOfLon(lon, eps);
      var x = -tanPhi * Math.tan(dec * DEG);
      if (x <= -1 || x >= 1) return null;
      var sda = Math.acos(x) / DEG;   // gündüz yarı yayı
      var nsa = 180 - sda;            // gece yarı yayı
      ra = above ? ramcDeg + frac * sda : ramcDeg + 180 - frac * nsa;
      var next = eclipticLonFromRA(ra, eps);
      if (Math.abs(signedDiff(next, lon)) < 1e-9) { lon = next; break; }
      lon = next;
    }
    return lon;
  }

  /**
   * 12 ev başlangıcı (cusp). Placidus; tanımsızsa Whole Sign.
   * @returns {{system: 'placidus'|'whole-sign', cusps: number[], asc: number, mc: number}}
   */
  function houses(date, latDeg, lonDeg) {
    var eps = obliquity(date), rm = ramc(date, lonDeg);
    var asc = ascendant(rm, eps, latDeg), mc = midheaven(rm, eps);
    var cusps = null;
    if (Math.abs(latDeg) < 66) {
      var c11 = placidusCusp(11, rm, eps, latDeg), c12 = placidusCusp(12, rm, eps, latDeg);
      var c2 = placidusCusp(2, rm, eps, latDeg), c3 = placidusCusp(3, rm, eps, latDeg);
      if (c11 !== null && c12 !== null && c2 !== null && c3 !== null) {
        cusps = [asc, c2, c3, norm360(mc + 180), norm360(c11 + 180), norm360(c12 + 180),
                 norm360(asc + 180), norm360(c2 + 180), norm360(c3 + 180), mc, c11, c12];
      }
    }
    if (cusps) return { system: 'placidus', cusps: cusps, asc: asc, mc: mc };
    var start = Math.floor(asc / 30) * 30, ws = [];
    for (var i = 0; i < 12; i++) ws.push(norm360(start + i * 30));
    return { system: 'whole-sign', cusps: ws, asc: asc, mc: mc };
  }

  /** Bir boylamın hangi evde olduğu (1–12). */
  function houseOf(lon, cusps) {
    for (var i = 0; i < 12; i++) {
      var a = cusps[i], b = cusps[(i + 1) % 12];
      var span = norm360(b - a), off = norm360(lon - a);
      if (off < span) return i + 1;
    }
    return 1;
  }

  // ── HARİTA ─────────────────────────────────────────────────────────────
  /**
   * Doğum haritası hesaplar.
   * @param {object} p
   *   year, month (1–12), day, hour, minute — doğum yerinin YEREL saati
   *   lat, lon — derece (doğu +, kuzey +)
   *   utcOffsetMinutes — (opsiyonel) verilmezse Türkiye saat dilimi tarihe göre uygulanır
   *   timeKnown — (opsiyonel, varsayılan true) saat bilinmiyorsa evler/yükselen güvenilmez
   */
  function computeChart(p) {
    var hour = p.hour == null ? 12 : p.hour, minute = p.minute == null ? 0 : p.minute;
    var date, offset;
    if (typeof p.utcOffsetMinutes === 'number') {
      offset = p.utcOffsetMinutes;
      date = new Date(Date.UTC(p.year, p.month - 1, p.day, hour, minute) - offset * 60000);
    } else {
      var u = turkeyLocalToUtc(p.year, p.month, p.day, hour, minute);
      date = u.date; offset = u.offsetMinutes;
    }
    var h = houses(date, p.lat, p.lon);
    var bodies = {};
    Object.keys(BODIES).concat(['northNode']).forEach(function (k) {
      var pos = geoEcliptic(k, date), spd = speed(k, date), s = signOf(pos.lon);
      bodies[k] = {
        key: k, name: BODY_NAMES_TR[k], lon: pos.lon, lat: pos.lat, speed: spd,
        retrograde: k !== 'sun' && k !== 'moon' && k !== 'northNode' && spd < 0,
        sign: s.name, signIndex: s.index, signKey: s.key, degree: s.degree,
        house: houseOf(pos.lon, h.cusps)
      };
    });
    function point(lon) { var s = signOf(lon); return { lon: lon, sign: s.name, signIndex: s.index, signKey: s.key, degree: s.degree }; }
    return {
      engineVersion: VERSION,
      input: { year: p.year, month: p.month, day: p.day, hour: hour, minute: minute, lat: p.lat, lon: p.lon },
      timeKnown: p.timeKnown !== false,
      utc: date.toISOString(),
      utcOffsetMinutes: offset,
      bodies: bodies,
      angles: { asc: point(h.asc), mc: point(h.mc), dsc: point(norm360(h.asc + 180)), ic: point(norm360(h.mc + 180)) },
      houses: { system: h.system, cusps: h.cusps }
    };
  }

  // ── TRANSİTLER / DÖNGÜLER ──────────────────────────────────────────────
  /**
   * Bir gövdenin bir burca giriş/çıkış anını arar (ileri veya geri).
   * Gün adımlarıyla tarar, sonra ikiye bölme ile dakikaya kadar daraltır.
   */
  function findSignChange(key, fromDate, direction, maxDays) {
    var step = key === 'moon' ? 0.25 : 1;
    var t0 = fromDate.getTime(), s0 = signOf(longitude(key, fromDate)).index;
    for (var d = step; d <= maxDays; d += step) {
      var t1 = t0 + direction * d * 864e5, s1 = signOf(longitude(key, new Date(t1))).index;
      if (s1 !== s0) {
        var a = t1 - direction * step * 864e5, b = t1;
        while (Math.abs(b - a) > 60000) {
          var m = (a + b) / 2;
          if (signOf(longitude(key, new Date(m))).index === s0) a = m; else b = m;
        }
        return { date: new Date(b), fromSign: SIGNS[s0], toSign: SIGNS[s1] };
      }
    }
    return null;
  }

  /**
   * Bir gövdenin şu an bulunduğu burçtaki dönemi: giriş ve çıkış tarihi, ilerleme oranı.
   * Not: retro yüzünden aynı burca birden fazla giriş olabilir; burada son girişten
   * bir sonraki çıkışa kadar olan kesintisiz dönem verilir.
   */
  function signPeriod(key, date) {
    date = date || new Date();
    var maxDays = { sun: 40, moon: 4, mercury: 120, venus: 200, mars: 400, jupiter: 800, saturn: 1500, northNode: 800, uranus: 3500, neptune: 6000, pluto: 9000 }[key] || 1500;
    var prev = findSignChange(key, date, -1, maxDays);
    var next = findSignChange(key, date, +1, maxDays);
    var lon = longitude(key, date), s = signOf(lon);
    var start = prev ? prev.date : null, end = next ? next.date : null;
    var progress = start && end ? (date - start) / (end - start) : null;
    return {
      key: key, name: BODY_NAMES_TR[key], sign: s.name, signIndex: s.index, lon: lon,
      retrograde: key !== 'sun' && key !== 'moon' && key !== 'northNode' && speed(key, date) < 0,
      start: start, end: end, previousSign: prev ? prev.toSign : null,
      nextSign: next ? next.toSign : null, progress: progress
    };
  }

  /** Güneş'in verilen burca (0–11) bir sonraki giriş anı. */
  function nextSunIngress(signIndex, date) {
    var t = Astronomy.SearchSunLongitude(signIndex * 30, date || new Date(), 366);
    return t ? t.date : null;
  }

  // ── KİŞİSEL TRANSİTLER ─────────────────────────────────────────────────
  var ASPECTS = [
    { key: 'conjunction', name: 'Kavuşum', angle: 0 },
    { key: 'sextile', name: 'Sekstil', angle: 60 },
    { key: 'square', name: 'Kare', angle: 90 },
    { key: 'trine', name: 'Üçgen', angle: 120 },
    { key: 'opposition', name: 'Karşıt', angle: 180 }
  ];
  var SLOW = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

  /** İki boylam arasındaki majör açı (orb içinde değilse null). */
  function aspectBetween(a, b, orb) {
    var sep = Math.abs(signedDiff(a, b));
    for (var i = 0; i < ASPECTS.length; i++) {
      var o = Math.abs(sep - ASPECTS[i].angle);
      if (o <= (orb == null ? 8 : orb)) return { key: ASPECTS[i].key, name: ASPECTS[i].name, angle: ASPECTS[i].angle, orb: o };
    }
    return null;
  }

  function natalPoints(chart) {
    var pts = [];
    ['sun', 'moon', 'mercury', 'venus', 'mars'].forEach(function (k) { pts.push({ key: k, name: BODY_NAMES_TR[k], lon: chart.bodies[k].lon }); });
    if (chart.timeKnown) {
      pts.push({ key: 'asc', name: 'Yükselen', lon: chart.angles.asc.lon });
      pts.push({ key: 'mc', name: 'Tepe Noktası', lon: chart.angles.mc.lon });
    }
    return pts;
  }

  /** Transit gezegenin natal noktaya açısının (orb içinde kaldığı) kesintisiz zaman aralığı. */
  function aspectWindow(tKey, natalLon, angle, date, orb) {
    orb = orb || 2;
    function inOrb(t) { return Math.abs(Math.abs(signedDiff(longitude(tKey, new Date(t)), natalLon)) - angle) <= orb; }
    var t0 = date.getTime(), step = 2 * 864e5, lim = 900 * 864e5, s = t0, e = t0;
    while (t0 - s < lim && inOrb(s - step)) s -= step;
    while (e - t0 < lim && inOrb(e + step)) e += step;
    return { start: new Date(s), end: new Date(e) };
  }

  /**
   * Şu an etkin olan yavaş gezegen transitleri (Jüpiter–Plüton → natal Güneş, Ay, Merkür,
   * Venüs, Mars, Yükselen, MC). Orb'a göre sıralı; en sıkı olan ilk sırada.
   */
  function activeTransits(chart, date, orb) {
    date = date || new Date(); orb = orb || 2;
    var out = [];
    SLOW.forEach(function (tk) {
      var tl = longitude(tk, date);
      natalPoints(chart).forEach(function (p) {
        var a = aspectBetween(tl, p.lon, orb);
        if (!a) return;
        var w = aspectWindow(tk, p.lon, a.angle, date, orb);
        out.push({ transit: tk, transitName: BODY_NAMES_TR[tk], natal: p.key, natalName: p.name, aspect: a.key, aspectName: a.name,
          orb: a.orb, start: w.start, end: w.end, progress: (date - w.start) / Math.max(1, w.end - w.start) });
      });
    });
    var weight = { sun: 0, moon: 0, asc: 0.2, mc: 0.4, mercury: 0.6, venus: 0.6, mars: 0.6 };
    out.sort(function (x, y) { return (x.orb + weight[x.natal]) - (y.orb + weight[y.natal]); });
    return out;
  }

  /** Önümüzdeki günlerde tam (exact) olacak yavaş gezegen transitleri. */
  function upcomingTransits(chart, date, days) {
    date = date || new Date(); days = days || 365;
    var pts = natalPoints(chart).filter(function (p) { return p.key === 'sun' || p.key === 'moon' || p.key === 'asc' || p.key === 'mc'; });
    var found = [];
    SLOW.forEach(function (tk) {
      var prev = null;
      for (var d = 0; d <= days; d++) {
        var t = new Date(date.getTime() + d * 864e5), tl = longitude(tk, t);
        var cur = [];
        pts.forEach(function (p) {
          ASPECTS.forEach(function (as) {
            [as.angle, -as.angle].forEach(function (ang, j) {
              if (j === 1 && (as.angle === 0 || as.angle === 180)) return;
              cur.push(signedDiff(tl, norm360(p.lon + ang)));
            });
          });
        });
        if (prev) {
          var idx = 0;
          pts.forEach(function (p) {
            ASPECTS.forEach(function (as) {
              [as.angle, -as.angle].forEach(function (ang, j) {
                if (j === 1 && (as.angle === 0 || as.angle === 180)) return;
                var a = prev[idx], b = cur[idx]; idx++;
                if (d > 1 && Math.abs(a) < 5 && Math.abs(b) < 5 && (a === 0 || (a < 0) !== (b < 0))) {
                  found.push({ date: t, transit: tk, transitName: BODY_NAMES_TR[tk], natal: p.key, natalName: p.name, aspect: as.key, aspectName: as.name });
                }
              });
            });
          });
        }
        prev = cur;
      }
    });
    found.sort(function (x, y) { return x.date - y.date; });
    // Aynı transit-natal-açı üçlüsünden yalnızca ilkini tut (retro tekrarları)
    var seen = {};
    return found.filter(function (f) { var k = f.transit + f.natal + f.aspect; if (seen[k]) return false; seen[k] = 1; return true; });
  }

  /** Bir gezegenin bir sonraki retro dönemi (başlangıç ve bitiş). Şu an retrodaysa mevcut dönem. */
  function nextRetrograde(key, date) {
    date = date || new Date();
    var t = date.getTime(), day = 864e5, lim = 800, start = null;
    if (speed(key, date) < 0) {
      var s = t; while (speed(key, new Date(s - day)) < 0) s -= day; start = new Date(s);
    } else {
      for (var i = 1; i < lim; i++) { if (speed(key, new Date(t + i * day)) < 0) { start = new Date(t + i * day); break; } }
    }
    if (!start) return null;
    var e = start.getTime(); while (speed(key, new Date(e + day)) < 0 && e - start.getTime() < 200 * day) e += day;
    var lon = longitude(key, start);
    return { key: key, name: BODY_NAMES_TR[key], start: start, end: new Date(e + day), sign: signOf(lon).name };
  }

  /** Bir sonraki Yeni Ay (phase 0) veya Dolunay (phase 180) ve burcu. */
  function nextMoonPhase(phase, date) {
    var t = Astronomy.SearchMoonPhase(phase, date || new Date(), 40);
    if (!t) return null;
    var lon = longitude('moon', t.date);
    return { date: t.date, sign: signOf(lon).name, signIndex: signOf(lon).index, lon: lon };
  }

  /** Arayüzdeki "Döngüler" bölümü için güncel transit özeti. */
  function currentCycles(date) {
    date = date || new Date();
    return {
      date: date.toISOString(),
      sun: signPeriod('sun', date),
      jupiter: signPeriod('jupiter', date),
      saturn: signPeriod('saturn', date),
      northNode: signPeriod('northNode', date)
    };
  }

  return {
    VERSION: VERSION,
    SIGNS: SIGNS,
    SIGN_KEYS: SIGN_KEYS,
    BODY_NAMES_TR: BODY_NAMES_TR,
    computeChart: computeChart,
    turkeyLocalToUtc: turkeyLocalToUtc,
    turkeyOffsetAtUtc: turkeyOffsetAtUtc,
    longitude: longitude,
    speed: speed,
    signOf: signOf,
    houses: houses,
    houseOf: houseOf,
    meanNode: meanNode,
    findSignChange: findSignChange,
    signPeriod: signPeriod,
    nextSunIngress: nextSunIngress,
    ASPECTS: ASPECTS,
    aspectBetween: aspectBetween,
    activeTransits: activeTransits,
    upcomingTransits: upcomingTransits,
    nextRetrograde: nextRetrograde,
    nextMoonPhase: nextMoonPhase,
    currentCycles: currentCycles,
    _internal: { ramc: ramc, obliquity: obliquity, ascendant: ascendant, placidusCusp: placidusCusp, eclipticLonFromRA: eclipticLonFromRA }
  };
});
