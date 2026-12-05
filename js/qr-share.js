/*
 * qr-share.js — repertório <-> QR Code (sem anotações).
 *
 * Formato: JSON compacto {v:1, t:título, s:[ [nome,banda,afinação,quemComeça,categoria,nac] | 0 (pausa) | 1 (fim do set) ]}
 * comprimido com deflate (CompressionStream) e em base64url, prefixo "d1." (comprimido) ou "p1." (sem compressão).
 * O QR guarda um link do app:  <url do app>#rep=<payload>  (o fragmento nunca vai para servidor).
 */
(function () {
  "use strict";
  var MAX_CHARS = 2850; // capacidade do QR versão 40 (nível L) ≈ 2953 bytes, com folga

  function b64u(bytes) {
    var s = "", i;
    for (i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64u(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    var bin = atob(str), out = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function streamBytes(stream, bytes) {
    var w = stream.writable.getWriter(); w.write(bytes); w.close();
    return new Response(stream.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  // items: [{t:"song", nome,bandaOriginal,afinacao,quemComeca,categoria,nacional} | {t:"pause"} | {t:"end"}]
  function build(title, items) {
    var s = items.map(function (it) {
      if (it.t === "pause") return 0;
      if (it.t === "end") return 1;
      var a = [it.nome, it.bandaOriginal, it.afinacao, it.quemComeca, it.categoria, it.nacional].map(function (x) { return String(x || ""); });
      while (a.length > 1 && !a[a.length - 1]) a.pop();
      return a;
    });
    return { v: 1, t: String(title || ""), s: s };
  }

  function encode(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === "function") {
      return streamBytes(new CompressionStream("deflate-raw"), bytes).then(function (z) { return "d1." + b64u(z); });
    }
    return Promise.resolve("p1." + b64u(bytes));
  }
  function decode(payload) {
    payload = String(payload || "").trim();
    var kind = payload.slice(0, 3), body = payload.slice(3), bytes;
    try { bytes = unb64u(body); } catch (e) { return Promise.reject(new Error("QR inválido.")); }
    var p;
    if (kind === "d1.") {
      if (typeof DecompressionStream !== "function") return Promise.reject(new Error("Este navegador não consegue abrir este QR (sem DecompressionStream)."));
      p = streamBytes(new DecompressionStream("deflate-raw"), bytes);
    } else if (kind === "p1.") p = Promise.resolve(bytes);
    else return Promise.reject(new Error("Esse QR Code não é de um repertório deste app."));
    return p.then(function (u8) {
      var obj = JSON.parse(new TextDecoder().decode(u8));
      if (!obj || obj.v !== 1 || !Array.isArray(obj.s)) throw new Error("Versão de QR não suportada.");
      return obj;
    });
  }

  // extrai o payload de um link completo (…#rep=XXX), de "rep=XXX" ou do payload puro
  function extractPayload(text) {
    text = String(text || "").trim();
    var m = text.match(/[#&?]rep=([A-Za-z0-9_\-.]+)/) || text.match(/^rep=([A-Za-z0-9_\-.]+)/);
    if (m) return m[1];
    return /^[dp]1\./.test(text) ? text : null;
  }

  function toCsv(obj) {
    var rows = obj.s.map(function (it) {
      if (it === 0) return ["[PAUSA]", "", "", "", "", ""];
      if (it === 1) return ["[FIM DO SET]", "", "", "", "", ""];
      return [it[0] || "", it[1] || "", it[2] || "", it[3] || "", it[4] || "", it[5] || ""];
    });
    var q = function (v) { v = String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return ["Nome", "banda", "afinação", "quem começa", "categoria", "nacional/internacional"].map(q).join(",") + "\n" +
      rows.map(function (r) { return r.map(q).join(","); }).join("\n") + "\n";
  }
  function countSongs(obj) { return obj.s.filter(function (x) { return x !== 0 && x !== 1; }).length; }

  // gera o objeto QR (tenta nível M; se não couber, L). Retorna null se for grande demais.
  function makeQr(text) {
    if (text.length > MAX_CHARS + 120) return null;
    var levels = ["M", "L"], i, qr;
    for (i = 0; i < levels.length; i++) {
      try { qr = window.qrcode(0, levels[i]); qr.addData(text); qr.make(); return qr; } catch (e) { /* tenta o próximo */ }
    }
    return null;
  }
  function drawQr(qr, canvas, targetPx) {
    var n = qr.getModuleCount(), quiet = 4, total = n + quiet * 2;
    var cell = Math.max(2, Math.floor((targetPx || 640) / total));
    canvas.width = canvas.height = total * cell;
    var g = canvas.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "#000";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    return canvas;
  }
  function scanCanvas(canvas) {
    var g = canvas.getContext("2d"), img = g.getImageData(0, 0, canvas.width, canvas.height);
    var r = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
    return r ? r.data : null;
  }

  window.QrShare = {
    MAX_CHARS: MAX_CHARS, build: build, encode: encode, decode: decode, extractPayload: extractPayload,
    toCsv: toCsv, countSongs: countSongs, makeQr: makeQr, drawQr: drawQr, scanCanvas: scanCanvas
  };
})();
