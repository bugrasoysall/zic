/*
 * Zic hesap motoru (iç adı ZodiaEngine; dosya ve genel nesne adı bilerek eski adla bırakıldı)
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
    { key: 'sextile', name: 'Altmışlık', angle: 60 },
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

  // ── TRANSİT DÖNEMLERİ (Döngüler ekranı) ────────────────────────────────
  /*
   * Kurallar (Buğra'nın onayı, 28.11.2026):
   *  - Transit gezegenler: Jüpiter, Satürn, Uranüs, Neptün, Plüton, Mars
   *  - Doğum noktaları: Güneş, Ay, Yükselen, MC, Merkür, Venüs, Mars (Yükselen/MC yalnız saat biliniyorsa)
   *  - Açı grupları (content/transits.tr.json "gruplar"): kavusum 0°; zorlayici 90°, 180°; destekleyici 60°, 120°
   *  - Orblar "dengeli": yavaş gezegenler kavuşum 3°, zorlayıcı 2°, destekleyici 1,5°; Mars hepsi 1°
   *  - Ufuk 18 ay. Geri hareketle aynı açıya tekrar girmek tek dönem sayılır.
   *  - Faz: zirve = tam açıya orb/3'ten yakın olunan süre + ilk ile son tam açı arası.
   *    Zirveden önce "yaklasiyor", zirvede "zirvede", sonra "cozuluyor".
   *  - Güç puanı = 100 × gezegen × grup × nokta ağırlığı × yakınlık.
   *    Etkin dönem: yakınlık 0,6–1,0 (bugünkü orb daraldıkça artar). Gelecek: 0,25–0,6 (yaklaştıkça artar).
   */
  var TRANSIT_RULES = {
    planets: ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'mars'],
    points: ['sun', 'moon', 'asc', 'mc', 'mercury', 'venus', 'mars'],
    groups: { kavusum: [0], zorlayici: [90, 180], destekleyici: [60, 120] },
    orbs: { slow: { kavusum: 3, zorlayici: 2, destekleyici: 1.5 }, mars: { kavusum: 1, zorlayici: 1, destekleyici: 1 } },
    horizonMonths: 18,
    weights: {
      planet: { pluto: 1, neptune: 0.9, uranus: 0.9, saturn: 0.85, jupiter: 0.7, mars: 0.45 },
      group: { kavusum: 1, zorlayici: 0.85, destekleyici: 0.7 },
      point: { sun: 1, moon: 1, asc: 1, mc: 0.9, mercury: 0.7, venus: 0.7, mars: 0.7 }
    },
    // örnekleme adımı (gün), geriye bakış (gün), aynı açının iki girişini birleştirme sınırı (gün)
    scan: {
      mars: { step: 1, back: 250, merge: 200 }, jupiter: { step: 2, back: 500, merge: 400 }, saturn: { step: 3, back: 900, merge: 400 },
      uranus: { step: 5, back: 1500, merge: 400 }, neptune: { step: 5, back: 1500, merge: 400 }, pluto: { step: 5, back: 1500, merge: 400 }
    }
  };
  var ASPECT_KEY_BY_ANGLE = { 0: 'conjunction', 60: 'sextile', 90: 'square', 120: 'trine', 180: 'opposition' };
  var DAY = 864e5;

  /** f(t) işaret değiştirdiği ana ikiye bölmeyle in (≈1 dk hassasiyet). */
  function bisect(f, t0, t1) {
    var f0 = f(t0);
    for (var i = 0; i < 40 && t1 - t0 > 60000; i++) {
      var m = (t0 + t1) / 2, fm = f(m);
      if ((fm <= 0) === (f0 <= 0)) { t0 = m; f0 = fm; } else t1 = m;
    }
    return (t0 + t1) / 2;
  }

  /**
   * Doğum haritası için transit dönemleri (18 ay). Her dönem:
   * { planet, point, group, aspect, angle, orb, start, end, exacts[], peakStart, peakEnd,
   *   entersAt (sıradaki dönem için orba giriş anı), status: 'active'|'upcoming', phase: 'yaklasiyor'|'zirvede'|'cozuluyor', orbNow, progress, score, startEstimated, endEstimated }
   */
  function transitPeriods(chart, date, opts) {
    date = date || new Date(); opts = opts || {};
    var R = TRANSIT_RULES, now = date.getTime();
    var horizon = now + (opts.horizonMonths || R.horizonMonths) * 30.4375 * DAY;
    var pts = {};
    natalPoints(chart).forEach(function (p) { pts[p.key] = p.lon; });
    var out = [];

    R.planets.forEach(function (pk) {
      var sc = R.scan[pk], t0 = now - sc.back * DAY, t1 = horizon + 365 * DAY;
      var lonAt = function (t) { return longitude(pk, new Date(t)); };
      var ts = [], lons = [];
      for (var t = t0; t <= t1; t += sc.step * DAY) { ts.push(t); lons.push(lonAt(t)); }

      R.points.forEach(function (ptKey) {
        if (pts[ptKey] == null) return;
        Object.keys(R.groups).forEach(function (grp) {
          var orb = (pk === 'mars' ? R.orbs.mars : R.orbs.slow)[grp];
          R.groups[grp].forEach(function (angle) {
            // Her açı için hedef boylam(lar): 0° ve 180° tek, diğerleri iki yönlü (+/-)
            var targets = angle === 0 || angle === 180 ? [norm360(pts[ptKey] + angle)] : [norm360(pts[ptKey] + angle), norm360(pts[ptKey] - angle)];
            targets.forEach(function (target) {
              var dist = function (t) { return signedDiff(lonAt(t), target); };
              var ds = lons.map(function (l) { return signedDiff(l, target); });
              // 1) Orb içinde kalınan aralıklar
              var runs = [], cur = null;
              for (var i = 0; i < ts.length; i++) {
                var inOrb = Math.abs(ds[i]) <= orb;
                if (inOrb && !cur) {
                  var s = i === 0 ? ts[0] : bisect(function (x) { return Math.abs(dist(x)) - orb; }, ts[i - 1], ts[i]);
                  cur = { start: s, startEstimated: i === 0, i0: i };
                } else if (!inOrb && cur) {
                  cur.end = bisect(function (x) { return Math.abs(dist(x)) - orb; }, ts[i - 1], ts[i]); cur.i1 = i - 1; runs.push(cur); cur = null;
                }
              }
              if (cur) { cur.end = ts[ts.length - 1]; cur.endEstimated = true; cur.i1 = ts.length - 1; runs.push(cur); }
              // 2) Geri hareketle tekrar girişleri tek döneme birleştir
              var merged = [];
              runs.forEach(function (r) {
                var last = merged[merged.length - 1];
                if (last && r.start - last.end < sc.merge * DAY) { last.end = r.end; last.i1 = r.i1; last.endEstimated = r.endEstimated; last.passes++; }
                else merged.push({ start: r.start, end: r.end, i0: r.i0, i1: r.i1, startEstimated: r.startEstimated, endEstimated: r.endEstimated, passes: 1 });
              });
              merged.forEach(function (m) {
                if (m.end < now || m.start > horizon) return;
                // 3) Tam açı anları ve zirve penceresi
                var exacts = [], peakS = null, peakE = null, best = Infinity, bestT = m.start;
                for (var j = Math.max(1, m.i0); j <= m.i1 + 1 && j < ts.length; j++) {
                  var a = ds[j - 1], b = ds[j];
                  if (Math.abs(a) < orb + 2 && Math.abs(b) < orb + 2 && (a === 0 || (a < 0) !== (b < 0))) exacts.push(bisect(dist, ts[j - 1], ts[j]));
                }
                for (var k = m.i0; k <= m.i1 && k < ts.length; k++) {
                  var ad = Math.abs(ds[k]);
                  if (ad <= orb / 3) { if (peakS == null) peakS = ts[k]; peakE = ts[k]; }
                  if (ad < best) { best = ad; bestT = ts[k]; }
                }
                if (exacts.length) {
                  peakS = Math.min(peakS == null ? exacts[0] : peakS, exacts[0]);
                  peakE = Math.max(peakE == null ? exacts[exacts.length - 1] : peakE, exacts[exacts.length - 1]);
                }
                if (peakS == null) { peakS = bestT; peakE = bestT; } // tam açıya hiç yaklaşmadan dönen durumlar
                // Etkin: şu an orb içinde, ya da ilk tam açıdan sonra (geri hareket boşluğu dahil, dönem sürüyor).
                // Orba bir kez girip tam açıya ulaşmadan geri çıkmışsa henüz "sırada": tarih = bir sonraki giriş.
                var orbAtNow = m.start <= now ? Math.abs(dist(now)) : null;
                var active = m.start <= now && (orbAtNow <= orb || (exacts.length > 0 && exacts[0] <= now));
                var entersAt = m.start;
                if (!active && m.start <= now) {
                  for (var q = m.i0; q <= m.i1 && q < ts.length; q++) {
                    if (ts[q] > now && Math.abs(ds[q]) <= orb) { entersAt = bisect(function (x) { return Math.abs(dist(x)) - orb; }, ts[q - 1], ts[q]); break; }
                  }
                }
                var phase = !active || now < peakS ? 'yaklasiyor' : now <= peakE ? 'zirvede' : 'cozuluyor';
                var orbNow = active ? orbAtNow : null;
                var W = R.weights, base = 100 * W.planet[pk] * W.group[grp] * W.point[ptKey];
                var prox = active ? 0.6 + 0.4 * (1 - Math.min(1, orbNow / orb))
                  : 0.25 + 0.35 * (1 - Math.min(1, Math.max(0, entersAt - now) / (horizon - now)));
                out.push({
                  planet: pk, planetName: BODY_NAMES_TR[pk], point: ptKey, group: grp,
                  aspect: ASPECT_KEY_BY_ANGLE[angle], angle: angle, orb: orb,
                  start: new Date(m.start), end: new Date(m.end), entersAt: new Date(entersAt), startEstimated: !!m.startEstimated, endEstimated: !!m.endEstimated,
                  passes: m.passes, exacts: exacts.map(function (x) { return new Date(x); }),
                  peakStart: new Date(peakS), peakEnd: new Date(peakE),
                  status: active ? 'active' : 'upcoming', phase: phase, orbNow: orbNow,
                  progress: active ? Math.min(1, (now - m.start) / Math.max(1, m.end - m.start)) : 0,
                  score: Math.round(base * prox * 10) / 10
                });
              });
            });
          });
        });
      });
    });
    out.sort(function (x, y) { return y.score - x.score || x.start - y.start; });
    return out;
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


  // ── ANALİZ GİRDİ PAKETİ (Premium okumalar için) ───────────────────────
  // Yalnız yerleşimler ve açılar: isim, tarih, saat, şehir, koordinat içermez.
  var PAKET_ORB = { sun: 8, moon: 8, mercury: 6, venus: 6, mars: 6, jupiter: 5, saturn: 5, uranus: 4, neptune: 4, pluto: 4, asc: 5, mc: 5 };
  var PAKET_GEZEGEN = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var KUSAK = { uranus: 1, neptune: 1, pluto: 1 };
  var ELEMENT = ['ates', 'toprak', 'hava', 'su']; // burç sırası % 4
  var NITELIK = ['oncu', 'sabit', 'degisken'];     // burç sırası % 3
  function yuvarla(x, n) { var k = Math.pow(10, n); return Math.round(x * k) / k; }

  /**
   * analizPaketi(chart) → { zamanBiliniyor, yerlesimler, acilar, denge }
   *   yerlesimler: [{ g, burc, derece, ev, rx }] — 10 gezegen + (saat biliniyorsa) asc, mc. Saat yoksa ev null.
   *   acilar: en güçlü 12 açı [{ a, b, aci, orb, guc }]; orb = iki noktanın küçük orbu, guc = 1 − orb / izin verilen orb.
   *           Kuşak açıları (Uranüs, Neptün, Plüton kendi aralarında) ve asc–mc dışarıda.
   *   denge: element ve nitelik sayımı (10 gezegen + varsa Yükselen).
   */
  function analizPaketi(chart) {
    var zaman = chart.timeKnown !== false;
    var noktalar = PAKET_GEZEGEN.map(function (k) {
      var b = chart.bodies[k];
      return { g: k, lon: b.lon, signIndex: b.signIndex, burc: b.sign, derece: b.degree, ev: zaman ? b.house : null, rx: !!b.retrograde };
    });
    if (zaman) {
      noktalar.push({ g: 'asc', lon: chart.angles.asc.lon, signIndex: chart.angles.asc.signIndex, burc: chart.angles.asc.sign, derece: chart.angles.asc.degree, ev: 1, rx: false });
      noktalar.push({ g: 'mc', lon: chart.angles.mc.lon, signIndex: chart.angles.mc.signIndex, burc: chart.angles.mc.sign, derece: chart.angles.mc.degree, ev: 10, rx: false });
    }
    var acilar = [];
    for (var i = 0; i < noktalar.length; i++) {
      for (var j = i + 1; j < noktalar.length; j++) {
        var a = noktalar[i].g, b = noktalar[j].g;
        if (KUSAK[a] && KUSAK[b]) continue;
        if ((a === 'asc' && b === 'mc') || (a === 'mc' && b === 'asc')) continue;
        var izin = Math.min(PAKET_ORB[a], PAKET_ORB[b]);
        var asp = aspectBetween(noktalar[i].lon, noktalar[j].lon, izin);
        if (!asp) continue;
        acilar.push({ a: a, b: b, aci: asp.key, orb: asp.orb, guc: 1 - asp.orb / izin });
      }
    }
    acilar.sort(function (x, y) { return y.guc - x.guc; });
    acilar = acilar.slice(0, 12).map(function (x) { return { a: x.a, b: x.b, aci: x.aci, orb: yuvarla(x.orb, 2), guc: yuvarla(x.guc, 2) }; });

    var element = { su: 0, ates: 0, toprak: 0, hava: 0 }, nitelik = { oncu: 0, sabit: 0, degisken: 0 };
    noktalar.forEach(function (n) {
      if (n.g === 'mc') return;
      element[ELEMENT[n.signIndex % 4]]++;
      nitelik[NITELIK[n.signIndex % 3]]++;
    });
    return {
      zamanBiliniyor: zaman,
      yerlesimler: noktalar.map(function (n) { return { g: n.g, burc: n.burc, derece: yuvarla(n.derece, 1), ev: n.ev, rx: n.rx }; }),
      acilar: acilar,
      denge: { element: element, nitelik: nitelik }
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
    TRANSIT_RULES: TRANSIT_RULES,
    transitPeriods: transitPeriods,
    nextRetrograde: nextRetrograde,
    nextMoonPhase: nextMoonPhase,
    currentCycles: currentCycles,
    analizPaketi: analizPaketi,
    _internal: { ramc: ramc, obliquity: obliquity, ascendant: ascendant, placidusCusp: placidusCusp, eclipticLonFromRA: eclipticLonFromRA }
  };
});
