/**
 * 2026 年度抽卡总结 · V5 9:16 结案单晒图海报（潮玩限定杂志 / 票根风）
 * 纯 Canvas 离线绘制 1080×1920，零外链；禁止 Path2D.roundRect（统一用 arcTo 手写）。
 */
(function (global) {
  'use strict';

  var INK = '#1A1B1E';
  var MUTED = '#5A554E';
  var CREAM = '#F5EFE4';
  var WARM = '#EFE7D8';
  var VERMILION = '#DC4A2D';
  var COBALT = '#1E4D8C';
  var OCHRE = '#D99B26';
  var FORTUNE_RED = '#C9382B';
  var FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  var MONO = '"SFMono-Regular", "Menlo", "Consolas", "Courier New", monospace';

  var IMAGE_CACHE = {};
  var ICON_CACHE = {};

  function iconImage(id) {
    var key = String(id || '').replace(/-/g, '_');
    if (ICON_CACHE[key]) return ICON_CACHE[key];
    var img = new Image();
    img.decoding = 'async';
    var raw = (global.GachaEmblems && global.GachaEmblems.getRawSvg) ? global.GachaEmblems.getRawSvg(key) : '';
    if (!raw) { ICON_CACHE[key] = { img: null, ready: Promise.resolve(null) }; return ICON_CACHE[key]; }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw);
    var entry = { img: img, ready: new Promise(function (resolve) {
      if (img.complete && img.naturalWidth > 0) { resolve(img); return; }
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
    }) };
    ICON_CACHE[key] = entry;
    return entry;
  }

  function cardPath(cardId) {
    return './assets/v5/cards/' + String(cardId).toLowerCase() + '.webp';
  }

  function loadCard(id) {
    if (IMAGE_CACHE[id]) return IMAGE_CACHE[id];
    var img = new Image();
    img.decoding = 'async';
    img.src = cardPath(id);
    IMAGE_CACHE[id] = img;
    img.ready = new Promise(function (resolve) {
      if (img.complete && img.naturalWidth > 0) { resolve(img); return; }
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
    });
    return img;
  }

  function preload(cards) {
    (cards || []).forEach(function (c) { loadCard(c.id || c); });
    var ids = ['slice_water', 'slice_sleep', 'slice_coffee', 'slice_game', 'slice_opc', 'slice_token', 'slice_report', 'slice_watch', 'slice_build', 'slice_body', 'slice_survive', 'slice_explore', 'wish_rich', 'wish_peace', 'wish_fit', 'wish_free'];
    ids.forEach(function (id) { iconImage(id); });
  }

  function whenReady(cardId) {
    var img = loadCard(cardId);
    var p = img.ready || Promise.resolve(img);
    var ids = ['slice_water', 'slice_sleep', 'slice_coffee', 'slice_game', 'slice_opc', 'slice_token', 'slice_report', 'slice_watch', 'slice_build', 'slice_body', 'slice_survive', 'slice_explore'];
    var ps = ids.map(function (id) { return iconImage(id).ready; });
    return Promise.all([p].concat(ps));
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fillRR(ctx, x, y, w, h, r, fill, stroke, lw) {
    roundRect(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    var chars = String(text || '').split('');
    var line = '';
    var lines = [];
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = chars[i];
        if (maxLines && lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && (!maxLines || lines.length < maxLines)) lines.push(line);
    return lines;
  }

  // 禁用行首标点（避头尾）的断行：标点不落在行首
  var NO_LINE_START = '，。、；：？！）》】」』”’…—·,.;:?!)]}';
  function wrapLinesKinsoku(ctx, text, maxWidth, maxLines) {
    var chars = String(text || '').split('');
    var lines = [];
    var line = '';
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        if (NO_LINE_START.indexOf(ch) >= 0 && line.length > 1) {
          // 行首是标点：把上一行最后一个字连同标点一起换到下一行
          var last = line.charAt(line.length - 1);
          lines.push(line.slice(0, -1));
          line = last + ch;
        } else {
          lines.push(line);
          line = ch;
        }
        if (maxLines && lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && (!maxLines || lines.length < maxLines)) lines.push(line);
    else if (maxLines && lines.length === maxLines && line) {
      // 截断补 …，保持不超宽
      var rem = lines[maxLines - 1];
      while (ctx.measureText(rem + '…').width > maxWidth && rem.length > 1) rem = rem.slice(0, -1);
      lines[maxLines - 1] = rem + '…';
    }
    return lines;
  }

  function fitOneLine(ctx, text, maxWidth, startSize, weight, family) {
    var fs = startSize;
    ctx.font = (weight || 800) + ' ' + fs + 'px ' + (family || FONT);
    while (ctx.measureText(text).width > maxWidth && fs > 10) { fs -= 1; ctx.font = (weight || 800) + ' ' + fs + 'px ' + (family || FONT); }
    if (ctx.measureText(text).width <= maxWidth) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1);
    return t + '…';
  }

  function drawBarcode(ctx, x, y, w, h, seed, color) {
    ctx.save();
    ctx.fillStyle = color || INK;
    var s = seed || 7;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    var cx = x;
    while (cx < x + w - 2) {
      var bw = 2 + Math.floor(rnd() * 5);
      var gap = 2 + Math.floor(rnd() * 4);
      if (cx + bw > x + w) bw = x + w - cx;
      ctx.fillRect(cx, y, bw, h);
      cx += bw + gap;
    }
    ctx.restore();
  }

  function drawStarburst(ctx, cx, cy, rOuter, rInner, points, fill, stroke) {
    ctx.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var a = (Math.PI * i) / points - Math.PI / 2;
      var r = i % 2 === 0 ? rOuter : rInner;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 5; ctx.stroke(); }
  }

  function drawGridPaper(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#E9B5A4';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(201, 56, 43, 0.32)';
    ctx.lineWidth = 1.5;
    for (var gx = x; gx <= x + w; gx += 22) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (var gy = y; gy <= y + h; gy += 22) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
    ctx.restore();
  }

  // 在主卡位置绘制「完整成品卡」：画窗 WebP + 矢量票根铭牌（100% 零错字）
  function drawMainCard(ctx, img, card, cx, cy, cw, angle) {
    var ch = cw * 1.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle || 0);
    // 实体投影
    ctx.save();
    ctx.fillStyle = 'rgba(46, 36, 26, 0.28)';
    roundRect(ctx, -cw / 2 + 10, -ch / 2 + 14, cw, ch, 26);
    ctx.fill();
    ctx.restore();

    // 奶油卡纸底
    fillRR(ctx, -cw / 2, -ch / 2, cw, ch, 26, CREAM, INK, 5);

    // 画窗
    var aw = cw * 0.9, ah = ch * 0.67;
    var ax = -aw / 2, ay = -ch / 2 + ch * 0.034;
    ctx.save();
    roundRect(ctx, ax, ay, aw, ah, 14);
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      var ir = img.naturalWidth / img.naturalHeight, ar = aw / ah;
      var dw = aw, dh = aw / ir;
      if (dh < ah) { dh = ah; dw = ah * ir; }
      ctx.drawImage(img, ax + (aw - dw) / 2, ay + (ah - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = WARM; ctx.fillRect(ax, ay, aw, ah);
      ctx.fillStyle = MUTED; ctx.font = '900 40px ' + FONT; ctx.textAlign = 'center';
      ctx.fillText(card.rarity + ' · ' + card.name.split(' · ')[0], 0, ay + ah / 2);
    }
    // 稀有度方块闪膜（仅 SR/SSR/UR，中央人脸区留白）
    if (card.rarity !== 'R') {
      ctx.globalCompositeOperation = 'color-dodge';
      var grad = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
      if (card.rarity === 'UR') { grad.addColorStop(0, 'rgba(232,67,147,0.34)'); grad.addColorStop(0.5, 'rgba(86,240,255,0.24)'); grad.addColorStop(1, 'rgba(255,224,138,0.34)'); }
      else if (card.rarity === 'SSR') { grad.addColorStop(0, 'rgba(217,155,38,0.36)'); grad.addColorStop(0.5, 'rgba(255,236,170,0.16)'); grad.addColorStop(1, 'rgba(217,155,38,0.36)'); }
      else { grad.addColorStop(0, 'rgba(107,70,193,0.3)'); grad.addColorStop(0.5, 'rgba(214,213,220,0.16)'); grad.addColorStop(1, 'rgba(107,70,193,0.3)'); }
      ctx.fillStyle = grad;
      ctx.fillRect(ax, ay, aw, ah);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    roundRect(ctx, ax, ay, aw, ah, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();

    // 票根铭牌
    var ty = ay + ah + ch * 0.022, th = ch * 0.95 - (ty + ch / 2) + ch / 2;
    th = (ch / 2 - ch * 0.034) - ty;
    fillRR(ctx, ax, ty, aw, th, 12, '#FFF9EC', INK, 4);
    var rarCol = card.rarity === 'UR' ? '#E84393' : card.rarity === 'SSR' ? '#B77A10' : card.rarity === 'SR' ? '#6B46C1' : '#1E4D8C';
    var bw = aw * 0.2;
    fillRR(ctx, ax + 8, ty + 8, bw, th - 16, 8, rarCol, INK, 4);
    ctx.fillStyle = '#FFF9EC'; ctx.textAlign = 'center';
    ctx.font = '900 ' + Math.round(bw * 0.44) + 'px ' + MONO;
    ctx.fillText(card.rarity, ax + 8 + bw / 2, ty + th * 0.56);
    ctx.font = '700 ' + Math.round(bw * 0.17) + 'px ' + MONO;
    ctx.fillText(card.rarity === 'UR' ? 'HIDDEN' : '2026', ax + 8 + bw / 2, ty + th * 0.76);

    var tx = ax + bw + 18, tw = aw - bw - 26;
    drawBarcode(ctx, tx, ty + 10, tw * 0.62, 14, 13, INK);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK; ctx.font = '800 15px ' + MONO;
    ctx.fillText(card.code, ax + aw - 8, ty + 22);
    ctx.textAlign = 'left';
    var shortName = card.name.indexOf(' · ') >= 0 ? card.name.split(' · ')[1] : card.name;
    ctx.font = '900 ' + Math.round(aw * 0.115) + 'px ' + FONT;
    ctx.fillText(shortName, tx, ty + th * 0.6);
    ctx.fillStyle = MUTED;
    var subTxt = fitOneLine(ctx, card.subtitle, tw - 4, Math.round(aw * 0.058), 700, FONT);
    ctx.fillText(subTxt, tx, ty + th * 0.84);

    ctx.restore();
  }

  // 切片贴纸矢量图标：复用前端同一份 SVG（data URI，离线零外链）
  function drawStickerIcon(ctx, cx, cy, size, iconId) {
    var entry = iconImage(iconId);
    var img = entry && entry.img;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    } else {
      ctx.fillStyle = VERMILION;
      ctx.beginPath(); ctx.arc(cx, cy, size * 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  function renderPoster(canvas, payload) {
    var W = 1080, H = 1920;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var card = payload.mainCard;
    var slices = payload.slices || [];
    var fortune = payload.fortune;
    var unlocked = payload.unlockedCount;
    var total = payload.totalCards;
    var mode = payload.mode;
    var rarCol = card.rarity === 'UR' ? '#E84393' : card.rarity === 'SSR' ? '#B77A10' : card.rarity === 'SR' ? '#6B46C1' : '#1E4D8C';

    // 纸张底
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(26,27,30,0.045)';
    for (var dy = 0; dy < H; dy += 26) for (var dx = 0; dx < W; dx += 26) ctx.fillRect(dx, dy, 1.5, 1.5);

    // 外框
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.strokeStyle = 'rgba(26,27,30,0.34)'; ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // 刊头
    ctx.fillStyle = INK; ctx.textAlign = 'left';
    ctx.font = '900 72px ' + FONT;
    ctx.fillText('2026 年度结案单', 82, 136);
    // 右侧图鉴胶囊
    var pillTxt = '图鉴 ' + (unlocked < 10 ? '0' : '') + unlocked + '/' + total;
    ctx.fillStyle = rarCol;
    fillRR(ctx, 760, 76, 238, 62, 31, rarCol, INK, 4);
    ctx.fillStyle = '#FFF9EC'; ctx.font = '900 34px ' + MONO; ctx.textAlign = 'center';
    ctx.fillText(pillTxt, 879, 119);

    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, 168); ctx.lineTo(W - 34, 168); ctx.stroke();

    ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '900 40px ' + FONT;
    ctx.fillText('你的今年出金了吗？', 82, 226);
    if (mode === 'blind') {
      fillRR(ctx, 780, 186, 218, 50, 8, COBALT, INK, 3);
      ctx.fillStyle = '#FFF9EC'; ctx.font = '900 26px ' + FONT; ctx.textAlign = 'center';
      ctx.fillText('体验盲撕 · 待校准', 889, 221);
      ctx.textAlign = 'left';
    }

    // 主视觉网格纸区
    var px = 62, py = 262, pw = W - 124, ph = 760;
    drawGridPaper(ctx, px, py, pw, ph);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(px, py, pw, ph);

    // 顶部细横条装饰
    ctx.fillStyle = VERMILION; ctx.fillRect(px, py, pw * 0.34, 12);
    ctx.fillStyle = COBALT; ctx.fillRect(px + pw * 0.34, py, pw * 0.22, 12);
    ctx.fillStyle = OCHRE; ctx.fillRect(px + pw * 0.56, py, pw * 0.44, 12);

    var img = IMAGE_CACHE[card.id];
    drawMainCard(ctx, img, card, W / 2 - 10, py + ph / 2 + 22, 455, -0.045);

    // 出金认证爆裂贴纸
    ctx.save();
    ctx.translate(838, py + 168);
    ctx.rotate(0.16);
    drawStarburst(ctx, 0, 0, 112, 82, 14, VERMILION, INK);
    ctx.fillStyle = '#FFF9EC'; ctx.textAlign = 'center';
    var isGoldStamp = (card.rarity === 'UR' || card.rarity === 'SSR');
    ctx.font = '900 ' + (isGoldStamp ? 40 : 36) + 'px ' + FONT;
    ctx.fillText(isGoldStamp ? '出金' : '年度', 0, -4);
    ctx.fillText('认证', 0, 42);
    ctx.restore();

    // 完整梗名（方便晒图认梗）
    ctx.textAlign = 'center';
    ctx.fillStyle = INK; ctx.font = '900 40px ' + FONT;
    var fullName = fitOneLine(ctx, card.name, W - 190, 40, 900, FONT);
    ctx.fillText(fullName, W / 2, 1058);

    // 金句
    ctx.fillStyle = MUTED; ctx.textAlign = 'left';
    ctx.font = '700 28px ' + FONT;
    var qLines = wrapLinesKinsoku(ctx, card.quote, W - 180, 2);
    for (var i = 0; i < qLines.length; i++) ctx.fillText(qLines[i], 90, 1102 + i * 40);

    // 3 枚切片贴纸胶囊
    var capY = 1188, capX = 82;
    ctx.font = '900 26px ' + FONT;
    var cols = [VERMILION, COBALT, OCHRE];
    var texts = [];
    for (var s = 0; s < Math.min(3, slices.length); s++) texts.push(slices[s].title);
    var totalW = 0, widths = [];
    for (var s2 = 0; s2 < texts.length; s2++) {
      var w = ctx.measureText(texts[s2]).width + 112;
      widths.push(w); totalW += w + 14;
    }
    totalW -= 14;
    var curX = (W - totalW) / 2;
    for (var s3 = 0; s3 < texts.length; s3++) {
      fillRR(ctx, curX, capY, widths[s3], 72, 36, '#FFF9EC', INK, 4);
      // 彩色贴纸圆章 + 矢量图标
      var icx = curX + 40, icy = capY + 36;
      ctx.fillStyle = cols[s3 % 3];
      ctx.beginPath(); ctx.arc(icx, icy, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#FFF9EC';
      ctx.beginPath(); ctx.arc(icx, icy, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      drawStickerIcon(ctx, icx, icy, 32, (slices[s3] && slices[s3].icon) || 'slice_water');
      ctx.fillStyle = INK; ctx.textAlign = 'left';
      ctx.font = '900 28px ' + FONT;
      ctx.fillText(texts[s3], curX + 76, capY + 46);
      curX += widths[s3] + 14;
    }

    // CP 双栏票根
    var cpY = 1290, cpH = 112;
    fillRR(ctx, 82, cpY, W - 164, cpH, 10, '#FFF9EC', INK, 4);
    ctx.beginPath(); ctx.moveTo(W / 2, cpY); ctx.lineTo(W / 2, cpY + cpH);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = COBALT; ctx.font = '800 24px ' + FONT; ctx.textAlign = 'left';
    ctx.fillText('天选搭子', 112, cpY + 40);
    ctx.fillStyle = VERMILION; ctx.fillText('冤种克星', W / 2 + 30, cpY + 40);
    ctx.fillStyle = INK;
    function fitText(txt, maxW, size) {
      var fs = size;
      ctx.font = '900 ' + fs + 'px ' + FONT;
      while (ctx.measureText(txt).width > maxW && fs > 18) { fs -= 2; ctx.font = '900 ' + fs + 'px ' + FONT; }
      while (ctx.measureText(txt).width > maxW && txt.length > 1) { txt = txt.slice(0, -1); }
      return txt;
    }
    var colW = W / 2 - 112 - 26;
    ctx.fillText(fitText(card.cpGood, colW, 30), 112, cpY + 88);
    ctx.fillText(fitText(card.cpBad, colW, 30), W / 2 + 30, cpY + 88);

    // 虚线撕口
    var cutY = 1444;
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(62, cutY); ctx.lineTo(240, cutY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(360, cutY); ctx.lineTo(W - 62, cutY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'center'; ctx.font = '900 26px ' + FONT;
    var cutLabel = '2027 跨年转运签 · 非主卡';
    var clW = ctx.measureText(cutLabel).width + 44;
    ctx.fillStyle = CREAM; ctx.fillRect(W / 2 - clW / 2, cutY - 26, clW, 44);
    ctx.fillStyle = VERMILION; ctx.fillText(cutLabel, W / 2, cutY + 6);
    // 两侧撕口圆
    ctx.fillStyle = CREAM;
    ctx.beginPath(); ctx.arc(34, cutY, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - 34, cutY, 22, 0, Math.PI * 2); ctx.fill();

    // 转运签票根（朱红御守）
    var fY = 1476, fH = 250;
    fillRR(ctx, 82, fY, W - 164, fH, 14, FORTUNE_RED, '#6E1A12', 5);
    fillRR(ctx, 100, fY + 16, W - 200, fH - 32, 8, null, 'rgba(255,226,170,0.7)', 2.5);
    ctx.textAlign = 'center';
    fillRR(ctx, W / 2 - 120, fY + 32, 240, 46, 23, '#FFE2AA', null, 0);
    ctx.fillStyle = '#8E2118'; ctx.font = '900 26px ' + FONT;
    ctx.fillText(fortune.sign, W / 2, fY + 65);
    ctx.fillStyle = '#FFF6E6'; ctx.font = '900 48px ' + FONT;
    ctx.fillText(fortune.title, W / 2, fY + 136);
    ctx.fillStyle = 'rgba(255,243,220,0.92)'; ctx.font = '600 25px ' + FONT;
    var fLines = wrapLinesKinsoku(ctx, fortune.body, W - 230, 2);
    for (var fl = 0; fl < fLines.length; fl++) ctx.fillText(fLines[fl], W / 2, fY + 180 + fl * 36);

    // 底部条码 + 编号 + 互动钩子
    drawBarcode(ctx, 82, 1764, 420, 46, 29, INK);
    ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.font = '900 40px ' + MONO;
    ctx.fillText('NO.2026-' + (card.code.replace(/[^0-9]/g, '').slice(-3) || '001'), W - 82, 1800);

    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '900 28px ' + FONT;
    ctx.fillText('晒出你的年度本命卡 · 找你的天选搭子 / 提名 2.0 新卡', W / 2, 1852);

    return canvas.toDataURL('image/png');
  }

  global.GachaPoster = { render: renderPoster, preload: preload, whenReady: whenReady };
})(window);
