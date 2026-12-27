/**
 * 2026 年度抽卡总结 · V5 主控引擎
 * - 96 段锯齿断茬可控撕裂 + 级联卷曲铝箔 + 240Hz 阻尼弹簧
 * - 碎金银箔纸屑 / 棱镜星芒爆发（按稀有度分色温）
 * - P0/P1：盲撕轻入口、离线跨年倒计时三态、700ms 吐槽气泡、12 枚切片贴纸、
 *          独立朱红 2027 转运签、连非 2 包第 3 包真·大保底、竖屏 1+2×2 无遮挡、3D 方块棱镜检视
 * 物理撕包核心改编自 prism-holo-pack src/main.js（MIT License, Copyright (c) 2026 SimpleMkt）。
 */
(function (global) {
  'use strict';

  var DATA = global.GachaData;
  var EMBLEMS = global.GachaEmblems;
  var POSTER = global.GachaPoster;
  var SOUND = global.GachaSound;

  var STORAGE_KEY = 'gacha_2026_v5_codex';
  var MUTE_KEY = 'gacha_2026_v5_muted';
  var COUNTDOWN_TARGET = new Date(2027, 0, 1, 0, 0, 0).getTime();

  var RARITY_META = {
    common: { rank: 1, label: '切片', shockColor: '#1E60A8', aura: 'rgba(30, 96, 168, 0.4)' },
    rare: { rank: 2, label: 'R', shockColor: '#1E60A8', aura: 'rgba(30, 96, 168, 0.46)' },
    holo: { rank: 3, label: 'SR', shockColor: '#7C5CE0', aura: 'rgba(124, 92, 224, 0.52)' },
    ultra: { rank: 4, label: 'SSR', shockColor: '#D99B26', aura: 'rgba(217, 155, 38, 0.58)' },
    secret: { rank: 5, label: 'UR', shockColor: '#E84393', aura: 'rgba(232, 67, 147, 0.62)' }
  };

  var PACK_THEMES = {
    R: { color: '#1E60A8', highlight: '#7FB6E8', shadow: '#0E2E56', god: false },
    SR: { color: '#6B46C1', highlight: '#C4B5FD', shadow: '#2A1B52', god: false },
    SSR: { color: '#D99B26', highlight: '#FFE6A8', shadow: '#6B4A0E', god: false },
    UR: { color: '#E84393', highlight: '#FFD1EA', shadow: '#5A1338', god: true }
  };

  var PEEK_NAMES = {
    common: '星海蓝微光', rare: '星海蓝微光', holo: '棱镜紫光晕', ultra: '耀世金光！出金预兆', secret: '隐藏彩光！UR 降临！'
  };

  function $(sel) { return document.querySelector(sel); }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function rand(min, max) { return min + Math.random() * (max - min); }
  function smoothStep(a, b, x) { var k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
  function polyFromPoints(pts) { return 'polygon(' + pts.map(function (p) { return (+p[0]).toFixed(2) + '% ' + (+p[1]).toFixed(2) + '%'; }).join(',') + ')'; }
  function mirrorPointsX(pts) { return pts.map(function (p) { return [100 - p[0], p[1]]; }); }
  function setClipPath(el, poly) { el.style.webkitClipPath = poly; el.style.clipPath = poly; }
  function makeRoundRectPath(x, y, w, h, r) {
    var p = new Path2D();
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y);
    p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r);
    p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h);
    p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r);
    p.quadraticCurveTo(x, y, x + r, y);
    p.closePath();
    return p;
  }

  // DOM
  var stageEl = $('#stage');
  var scene = $('#scene');
  var pack = $('#pack');
  var packAura = $('#packAura');
  var tearFlap = $('#tearFlap');
  var grabZone = $('#grabZone');
  var groundShadow = $('#groundShadow');
  var packPityTag = $('#packPityTag');
  var confettiCanvas = $('#confettiCanvas');
  var ctx2d = confettiCanvas.getContext('2d');
  var pouchFaces = Array.prototype.slice.call(pack.children).filter(function (n) { return n.classList.contains('pouch-face'); });

  var landingOverlay = $('#landingOverlay');
  var quizOverlay = $('#quizOverlay');
  var bottomChrome = $('#bottomChrome');
  var consoleDock = $('#consoleDock');
  var gestureHint = $('#gestureHint');
  var blindBadge = $('#blindBadge') || { hidden: true };
  var tearGuide = $('#tearGuide');
  var guideUsed = false;
  var shakeBtn = $('#shakeBtn');
  var tearBtn = $('#tearBtn');
  var flipAllBtn = $('#flipAllBtn');
  var posterBtn = $('#posterBtn');
  var againBtn = $('#againBtn');
  var quizAgainBtn = $('#quizAgainBtn');
  var recalibrateBtn = $('#recalibrateBtn');
  var binderBtn = $('#binderBtn');
  var binderCountEl = $('#binderCount');
  var muteBtn = $('#muteBtn');
  var pullBanner = $('#pullBanner');
  var bannerKicker = $('#bannerKicker');
  var bannerTitle = $('#bannerTitle');
  var pityToast = $('#pityToast');
  var liveStatus = $('#liveStatus');
  var countdownPill = $('#countdownPill');
  var quizCountdown = $('#quizCountdown');

  var inspectPanel = $('#inspectPanel');
  var inspectKicker = $('#inspectKicker');
  var inspectName = $('#inspectName');
  var inspectSub = $('#inspectSub');
  var inspectQuote = $('#inspectQuote');
  var inspectStats = $('#inspectStats');
  var inspectCp = $('#inspectCp');

  var binderModal = $('#binderModal');
  var binderGrid = $('#binderGrid');
  var binderStatsText = $('#binderStatsText');
  var posterModal = $('#posterModal');
  var posterPreviewImg = $('#posterPreviewImg');

  var prefersReducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isCoarsePointer = global.matchMedia && global.matchMedia('(pointer: coarse)').matches;

  // ============== 本地存档（含大保底计数） ==============
  function loadState() {
    try {
      var raw = global.localStorage && JSON.parse(global.localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.owned) {
        return {
          packsOpened: Number(raw.packsOpened) || 0,
          owned: raw.owned,
          pityMissCount: clamp(Number(raw.pityMissCount) || 0, 0, 2),
          pityTriggered: Number(raw.pityTriggered) || 0
        };
      }
    } catch (e) {}
    return { packsOpened: 0, owned: {}, pityMissCount: 0, pityTriggered: 0 };
  }
  function saveState() {
    try { if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, JSON.stringify(binderState)); } catch (e) {}
  }
  function loadMuted() {
    try { return global.localStorage && global.localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { return false; }
  }
  function saveMuted(m) {
    try { if (global.localStorage) global.localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch (e) {}
  }

  var binderState = loadState();
  var sound = SOUND.createController(loadMuted());
  muteBtn.setAttribute('aria-pressed', String(sound.isMuted()));
  muteBtn.textContent = sound.isMuted() ? '已静音' : '音效开';

  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 1900);
  }

  var bannerTimer = null;
  function showPullBanner(kicker, title, dur) {
    clearTimeout(bannerTimer);
    bannerKicker.textContent = kicker;
    bannerTitle.textContent = title;
    pullBanner.hidden = false;
    bannerTimer = setTimeout(function () { pullBanner.hidden = true; }, dur || 2900);
  }

  var pityTimer = null;
  function showPityToast() {
    clearTimeout(pityTimer);
    pityToast.hidden = false;
    pityTimer = setTimeout(function () { pityToast.hidden = true; }, 3600);
  }

  function updateBinderHud() {
    binderCountEl.textContent = Object.keys(binderState.owned).length + '/' + DATA.CARDS.length;
  }

  function recordMainCardUnlock(cardDef) {
    var prev = binderState.owned[cardDef.id];
    var isNew = !prev;
    var entry = prev || { count: 0 };
    entry.count += 1;
    binderState.owned[cardDef.id] = entry;
    saveState();
    updateBinderHud();
    return isNew;
  }

  // ============== 动态跨年倒计时三态（纯本地时钟） ==============
  function computeCountdown(nowMs) {
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var diff = COUNTDOWN_TARGET - now;
    if (diff > 86400000) {
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      return { state: 'days', main: '距 2027 仅剩 ' + days + ' 天 ' + hours + ' 小时', short: '仅剩 ' + days + ' 天', q8: '距 2027 仅剩 ' + days + ' 天 ' + hours + ' 小时，你的第一愿给谁？' };
    }
    if (diff > 0) {
      var totalSec = Math.floor(diff / 1000);
      var hh = Math.floor(totalSec / 3600);
      var mm = Math.floor((totalSec % 3600) / 60);
      var ss = totalSec % 60;
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var clock = pad(hh) + ':' + pad(mm) + ':' + pad(ss);
      return { state: 'hours', main: '跨年倒计时 ' + clock, short: '倒计时 ' + clock, q8: '跨年倒计时 ' + clock + '，你的第一愿给谁？' };
    }
    var dayN = Math.floor((now - COUNTDOWN_TARGET) / 86400000) + 1;
    return { state: 'after', main: '2027 已开服第 ' + dayN + ' 天 · 2026 年度补签抽卡', short: '2027 已开服第 ' + dayN + ' 天', q8: '站在 2027 开头，你的第一愿给谁？' };
  }

  var countdownTimer = null;
  function refreshCountdown() {
    var cd = computeCountdown();
    countdownPill.textContent = cd.state === 'after' ? cd.short : ('2026 跨年限定 · ' + cd.short);
    quizCountdown.textContent = cd.state === 'after' ? cd.short : cd.short;
    var q8 = document.querySelector('#quizTitle');
    if (q8 && appMode === 'quiz' && qIndex === DATA.QUESTIONS.length - 1) q8.textContent = cd.q8;
    return cd;
  }
  function startCountdownTicker() {
    refreshCountdown();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(function () {
      var cd = refreshCountdown();
      if (cd.state !== 'hours') clearInterval(countdownTimer);
    }, 1000);
  }

  // ============== 240Hz 阻尼弹簧 ==============
  function SpringValue(initial, response, bounce) {
    this.x = initial || 0; this.to = initial || 0; this.v = 0;
    this.configure(response || 0.5, bounce || 0);
  }
  SpringValue.prototype.configure = function (response, bounce) {
    var b = bounce || 0;
    var omega = (2 * Math.PI) / response;
    this.k = omega * omega;
    this.c = (4 * Math.PI * (1 - b)) / response;
    return this;
  };
  SpringValue.prototype.step = function (dt) {
    this.v += (this.k * (this.to - this.x) - this.c * this.v) * dt;
    this.x += this.v * dt;
  };
  function createSpringGroup(initObj, response, bounce) {
    var out = {};
    Object.keys(initObj).forEach(function (k) { out[k] = new SpringValue(initObj[k], response, bounce); });
    return out;
  }

  // ============== 离屏颗粒贴图（金箔纸屑用） ==============
  function bakeNoiseTextures() {
    try {
      var c2 = document.createElement('canvas');
      c2.width = 64; c2.height = 64;
      var g2 = c2.getContext('2d');
      var img = g2.createImageData(64, 64);
      var d = img.data;
      for (var p = 0; p < d.length; p += 4) {
        var v = Math.floor(Math.random() * 255);
        d[p] = v; d[p + 1] = v; d[p + 2] = v; d[p + 3] = 90;
      }
      g2.putImageData(img, 0, 0);
      document.documentElement.style.setProperty('--grain-tex', 'url("' + c2.toDataURL('image/png') + '")');
    } catch (e) {}
  }

  function showTearGuide() {
    if (!tearGuide || guideUsed) return;
    tearGuide.hidden = false;
  }
  function hideTearGuide(consume) {
    if (consume) guideUsed = true;
    if (tearGuide) tearGuide.hidden = true;
  }

  function syncDockVisibility() {
    var btns = [shakeBtn, tearBtn, flipAllBtn, posterBtn, againBtn, quizAgainBtn, recalibrateBtn];
    var anyVisible = btns.some(function (b) { return b && !b.hidden; });
    consoleDock.hidden = !anyVisible;
    var hintHidden = gestureHint.classList.contains('hidden') || !gestureHint.textContent;
    if (!anyVisible && hintHidden) bottomChrome.hidden = true;
  }

  // 袋身侧边厚度切片
  var gussetSlices = [];
  [-1, 1].forEach(function (sideSign) {
    [45, -25].forEach(function (angleDeg) {
      var rad = (angleDeg * Math.PI) / 180;
      var depthRatio = (1 - Math.sin(rad)) / 2;
      var el = document.createElement('i');
      var shade = sideSign > 0 ? 'rgba(26,27,30,' + (0.12 + depthRatio * 0.3).toFixed(2) + ')' : 'rgba(255,255,255,' + (0.34 * (1 - depthRatio)).toFixed(2) + ')';
      var topInset = 11.5 + depthRatio * 6;
      el.className = 'gusset-slice';
      el.style.cssText =
        (sideSign > 0 ? 'left' : 'right') + ':calc(50% + var(--pack-w)*0.48 - 4px);' +
        'width:8px;top:' + topInset.toFixed(1) + '%;bottom:' + topInset.toFixed(1) + '%;' +
        'transform:translateZ(calc(var(--pack-depth)*' + (Math.sin(rad) / 2).toFixed(3) + '));' +
        'background:linear-gradient(' + shade + ',' + shade + '), #D5D8DC;';
      pack.insertBefore(el, tearFlap);
      gussetSlices.push({ el: el, sideSign: sideSign, defaultTop: topInset });
    });
  });

  // ============== 96 段锯齿断茬 + 6 段级联卷曲铝箔 ==============
  var TEAR_BASE_Y = 10.2;
  var TEAR_SEGMENTS = isCoarsePointer ? 64 : 96;
  var STRIP_SLICES = isCoarsePointer ? 5 : 6;
  var TEAR_MIN_Y = 8.0;
  var TEAR_MAX_Y = isCoarsePointer ? 15.0 : 19.5;

  var stripSegments = [];
  for (var si = 0; si < STRIP_SLICES; si++) {
    var segEl = document.createElement('div');
    segEl.className = 'strip-segment';
    segEl.hidden = true;
    segEl.innerHTML =
      '<div class="pouch-face front"><span class="tear-guide"></span><span class="tear-label">沿此向右撕开 →</span><i class="foil-lip"></i><i class="curl-shade"></i></div>' +
      '<div class="pouch-face foil-lining"><i class="curl-shade"></i></div>';
    tearFlap.appendChild(segEl);
    stripSegments.push({
      el: segEl, frontEl: segEl.children[0], liningEl: segEl.children[1],
      lipEl: segEl.children[0].querySelector('.foil-lip'),
      frontShade: segEl.children[0].querySelector('.curl-shade'),
      backShade: segEl.children[1].querySelector('.curl-shade'),
      locked: false
    });
  }

  var tearVertices = [];
  var curlTightness = 1;

  function applyVertexBend(vert, bendOffset) {
    vert[5] = bendOffset;
    vert[1] = clamp(vert[2] + bendOffset, TEAR_MIN_Y, TEAR_MAX_Y) + vert[3];
  }

  function generateTearLine() {
    curlTightness = rand(0.76, 1.38);
    var slope = rand(-4.6, 4.6);
    var arch = rand(-1.8, 1.8);
    var waveFreq = rand(1.6, 3.4);
    var wavePhase = rand(0, Math.PI * 2);
    var waveAmp = rand(0.2, 0.7);
    var startY = rand(10.4, isCoarsePointer ? 11.6 : 12.4);
    var drift = 0;
    tearVertices = [];
    for (var i = 0; i <= TEAR_SEGMENTS; i++) {
      var x = (i / TEAR_SEGMENTS) * 100;
      var normX = x / 50 - 1;
      drift = clamp(drift + rand(-0.2, 0.2) + (Math.random() < 0.05 ? rand(-0.9, 0.9) : 0), -1.4, 1.4);
      var px = i > 0 && i < TEAR_SEGMENTS ? x + rand(-0.28, 0.28) : x;
      var baseY = startY + slope * normX + arch * (1 - normX * normX) + waveAmp * Math.sin(normX * waveFreq * Math.PI + wavePhase) + drift;
      var microTooth = rand(-0.34, 0.34) + (Math.random() < 0.14 ? rand(-0.9, 0.9) : 0);
      var lipWidth = Math.random() < 0.12 ? rand(1.0, 1.7) : rand(0.34, 0.94);
      var v = [px, 0, baseY, microTooth, lipWidth, 0];
      applyVertexBend(v, 0);
      tearVertices.push(v);
    }
  }

  function tearYAt(xPercent) {
    var f = (clamp(xPercent, 0, 100) / 100) * TEAR_SEGMENTS;
    var idx = Math.min(TEAR_SEGMENTS - 1, Math.floor(f));
    return tearVertices[idx][1] + (tearVertices[idx + 1][1] - tearVertices[idx][1]) * (f - idx);
  }

  function steerRemainingTear(steerSlope, progress, dir) {
    var pivotIdx = clamp(Math.round((dir > 0 ? progress : 1 - progress) * TEAR_SEGMENTS), 0, TEAR_SEGMENTS);
    for (var i = pivotIdx + dir; i >= 0 && i <= TEAR_SEGMENTS; i += dir) {
      var dist = (Math.abs(i - pivotIdx) * 100) / TEAR_SEGMENTS;
      applyVertexBend(tearVertices[i], tearVertices[pivotIdx][5] + steerSlope * dist);
    }
  }

  function buildLipBand(pts, dirSign) {
    return pts.concat(pts.slice().reverse().map(function (q) { return [q[0], q[1] + dirSign * q[4]]; }));
  }

  // ============== 舞台物理状态 ==============
  var packPose = createSpringGroup({ x: 0, y: 0, rx: 0, ry: 0, rz: 0 }, 0.7, 0.28);
  var tearState = { p: new SpringValue(0, 0.1), zAngle: new SpringValue(0, 0.26, 0.38), xAngle: new SpringValue(0, 0.28, 0.26), dir: 1, prevP: 0 };
  var squeezeSpring = new SpringValue(0, 0.3, 0.45);
  var tearGlowSpring = new SpringValue(0, 0.5);

  var pointer = { x: global.innerWidth / 2, y: global.innerHeight / 2, prevX: global.innerWidth / 2, inside: false, down: false, isTouch: false, tapped: false };

  var appMode = 'landing'; // landing | quiz | pack
  var stageState = 'enter'; // enter | idle | open | spread
  var qIndex = 0;
  var answers = {};
  var currentPackRoll = null;
  var enterTimer = null, peekAuraTimer = null, autoBurstTimer = null, orbitFallbackTimer = null, spreadFallbackTimer = null;
  var dragSession = null, didDragMove = false, packFall = null, stripFlight = null;
  var lastGlintX = 999, lastGlintOp = 999;
  var cards = [];
  var zoomedCard = null, showcaseCard = null;
  var inspectSwipe = null;
  var suppressClickUntil = 0;
  var confettiBits = [], sparkParticles = [], shockRings = [], glintBursts = [];
  var confettiDirty = false;
  var clockSec = 0, lastFrameMs = performance.now(), openedAtSec = 0, orbitStartedAt = 0, nextIdleNudgeSec = 4.6, lastShakeAtSec = -2;
  var pointerShakeEnergy = 0, sparkCarry = 0;
  var packWidth = 240, packHeight = 360;
  var posterDataUrl = '';
  var recoilCount = 0;

  function measureStage() {
    packWidth = pack.offsetWidth || 240;
    packHeight = pack.offsetHeight || 360;
    var dpr = Math.min(isCoarsePointer ? 1.5 : 1.25, global.devicePixelRatio || 1);
    confettiCanvas.width = Math.floor(global.innerWidth * dpr);
    confettiCanvas.height = Math.floor(global.innerHeight * dpr);
  }

  function updateTearClips(p) {
    var d = tearState.dir;
    var tipX = d > 0 ? p * 100 : 100 - p * 100;
    var tipY = tearYAt(tipX);
    var tipVert = [tipX, tipY, 0, 0, 0];

    var tornPart = tearVertices.filter(function (v) { return d > 0 ? v[0] < tipX : v[0] > tipX; });
    var bodyPoly = d > 0
      ? [[tipX, 0], [100, 0], [100, 100], [0, 100]].concat(tornPart, [[tipX, tipY]])
      : [[0, 0], [tipX, 0], [tipX, tipY]].concat(tornPart, [[100, 100], [0, 100]]);

    setClipPath(pouchFaces[0], polyFromPoints(bodyPoly));
    setClipPath(pouchFaces[1], polyFromPoints(mirrorPointsX(bodyPoly)));
    setClipPath($('#bodyLip'), polyFromPoints(buildLipBand(d > 0 ? tornPart.concat([tipVert]) : [tipVert].concat(tornPart), 1)));

    for (var gi = 0; gi < gussetSlices.length; gi++) {
      var g = gussetSlices[gi];
      var edgeX = g.sideSign > 0 ? 100 : 0;
      if (d > 0 ? edgeX <= tipX : edgeX >= tipX) g.el.style.top = Math.max(g.defaultTop, tearYAt(edgeX) + 1.4).toFixed(2) + '%';
    }

    tearFlap.style.transformOrigin = tipX + '% ' + tipY + '%';
    var sliceW = 100 / STRIP_SLICES;
    var seamOverlap = 0.25;

    stripSegments.forEach(function (seg, idx) {
      var lo = d > 0 ? idx * sliceW : Math.max(idx * sliceW, tipX);
      var hi = d > 0 ? Math.min((idx + 1) * sliceW, tipX) : (idx + 1) * sliceW;
      if (hi <= lo) { seg.el.hidden = true; return; }
      seg.el.hidden = false;
      if (!seg.locked) {
        var leftEdge = d < 0 && lo === tipX ? lo : Math.max(0, lo - seamOverlap);
        var rightEdge = d > 0 && hi === tipX ? hi : Math.min(100, hi + seamOverlap);
        var midPts = tearVertices.filter(function (q) { return q[0] > leftEdge && q[0] < rightEdge; });
        var span = [[leftEdge, tearYAt(leftEdge), 0, 0, 0.8]].concat(midPts, [[rightEdge, tearYAt(rightEdge), 0, 0, 0.8]]);
        var flapPoly = [[leftEdge, 0], [rightEdge, 0]].concat(span.slice().reverse());
        setClipPath(seg.frontEl, polyFromPoints(flapPoly));
        setClipPath(seg.liningEl, polyFromPoints(mirrorPointsX(flapPoly)));
        setClipPath(seg.lipEl, polyFromPoints(buildLipBand(span, -1)));
        seg.locked = d > 0 ? hi < tipX || tipX >= 100 : lo > tipX || tipX <= 0;
      }
    });

    var activeSlice = clamp(Math.floor((d > 0 ? tipX - 1e-6 : tipX) / sliceW), 0, STRIP_SLICES - 1);
    var curlBase = (2.8 + 2.8 * p) * curlTightness;
    var flutter = Math.min(1, Math.abs(tearState.p.v) * 0.4) * 1.6;
    var matrixChain = '';
    var totalAngle = 0;

    for (var n = 0, k = activeSlice; k >= 0 && k < STRIP_SLICES; n++, k -= d) {
      var hingePx = (((n ? (d > 0 ? k + 1 : k) * sliceW : tipX) / 100) * packWidth).toFixed(2);
      var degY = d * (curlBase * (0.42 + 0.32 * n) + Math.sin(clockSec * 16 + n * 0.9) * flutter);
      var degZ = (d * 0.95 * n) / 4;
      totalAngle += degY;
      matrixChain += 'translateX(' + hingePx + 'px) rotateY(' + degY.toFixed(2) + 'deg) rotateZ(' + degZ.toFixed(2) + 'deg) translateX(-' + hingePx + 'px) ';
      var seg = stripSegments[k];
      seg.el.style.transform = matrixChain;
      seg.frontShade.style.opacity = Math.min(0.42, Math.abs(totalAngle) / 195).toFixed(2);
      seg.backShade.style.opacity = Math.max(0, 0.3 - Math.abs(totalAngle) / 410).toFixed(2);
    }
  }

  // ============== 稀有度爆发 + 碎金银箔纸屑（无粗彩虹条） ==============
  var CONFETTI_SHAPES = [new Path2D(), makeRoundRectPath(-3.2, -5.6, 6.4, 11.2, 1.4), new Path2D('M0-6 1.3-1.3 6 0 1.3 1.3 0 6-1.3 1.3-6 0-1.3-1.3Z')];
  CONFETTI_SHAPES[0].arc(0, 0, 4.2, 0, Math.PI * 2);
  var STAR_SPARK_PATH = new Path2D('M0-8 1.6-1.6 8 0 1.6 1.6 0 8-1.6 1.6-8 0-1.6-1.6Z');

  function stageToScreen(x, y, z) {
    var persp = 1400 / Math.max(200, 1400 - (z || 0));
    return [global.innerWidth / 2 + x * persp, global.innerHeight * 0.42 + (global.innerHeight * 0.08 + y) * persp, persp];
  }

  function screenToStage(cx, cy, z) {
    var persp = 1400 / (1400 - (z || 0));
    return { x: (cx - global.innerWidth / 2) / persp, y: (cy - global.innerHeight * 0.42) / persp - global.innerHeight * 0.08 };
  }

  function packLocalToStage(lx, ly, lz, noFall) {
    var deg = Math.PI / 180;
    var cx = Math.cos(packPose.rx.x * deg), sx = Math.sin(packPose.rx.x * deg);
    var cy = Math.cos(packPose.ry.x * deg), sy = Math.sin(packPose.ry.x * deg);
    var cz = Math.cos(packPose.rz.x * deg), sz = Math.sin(packPose.rz.x * deg);
    var x0 = ((lx - 50) / 100) * packWidth;
    var y0 = ((ly - 50) / 100) * packHeight;
    var x1 = x0 * cz - y0 * sz;
    var y1 = x0 * sz + y0 * cz;
    var x2 = x1 * cy + lz * sy;
    var z2 = -x1 * sy + lz * cy;
    return [x2 + packPose.x.x, y1 * cx - z2 * sx + packPose.y.x + (noFall || !packFall ? 0 : packFall.y), y1 * sx + z2 * cx];
  }

  function burstPalette(rarity) {
    if (rarity === 'UR') return { foil: ['#E84393', '#56F0FF', '#FFE08A', '#FFF6DC', '#C084FC'], flash: '#FFFBF0', rays: ['#E84393', '#56F0FF', '#FFE08A'] };
    if (rarity === 'SSR') return { foil: ['#D99B26', '#FFD97A', '#FFF2B8', '#E6A93A', '#FFF9EC'], flash: '#FFF3D0', rays: ['#D99B26', '#FFE08A'] };
    if (rarity === 'SR') return { foil: ['#6B46C1', '#B794F6', '#D5D8DC', '#E0C3FC'], flash: '#E0D6FF', rays: ['#6B46C1', '#B794F6'] };
    return { foil: ['#1E60A8', '#7FB6E8', '#D5D8DC', '#DBEAFE'], flash: '#D6E8FF', rays: ['#1E60A8'] };
  }

  function preloadConfettiPool(rarity) {
    confettiBits = [];
    var pal = burstPalette(rarity).foil;
    var count = rarity === 'UR' ? (isCoarsePointer ? 54 : 72) : rarity === 'SSR' ? (isCoarsePointer ? 44 : 60) : (isCoarsePointer ? 26 : 38);
    for (var i = 0; i < count; i++) confettiBits.push({ shapeIdx: i % 3, color: pal[i % pal.length] });
  }

  function launchConfetti() {
    confettiBits.forEach(function (bit, i) {
      if (bit.age !== undefined) return;
      var lx = rand(6, 94);
      var termVel = 260 + 420 * Math.pow(Math.random(), 1.5);
      bit.insidePouch = true;
      bit.lx = lx; bit.ly = tearYAt(lx) + rand(1, 14); bit.lz = rand(4.5, 7.0);
      bit.upSpeed = rand(820, 2200);
      bit.spreadAngle = ((lx - 50) / 50 + rand(-0.5, 0.5)) * clamp(global.innerWidth / 1000, 0.5, 1);
      bit.burstSpeed = rand(420, 2100);
      bit.rot = rand(0, 360); bit.spin = rand(-620, 620);
      bit.dragCoeff = 2600 / (termVel * termVel);
      bit.flutterAmp = rand(700, 1900);
      bit.driftX = (lx < 50 ? -1 : 1) * rand(-160, 760);
      bit.scale = rand(0.8, 1.55);
      bit.phase = rand(0, Math.PI * 2);
      bit.age = i < Math.floor(confettiBits.length * 0.72) ? 0 : -rand(0, 0.2);
      bit.x = 0; bit.y = 0; bit.z = 0;
    });
  }

  function emitScreenSparks(sx, sy, opts) {
    if (prefersReducedMotion) return;
    var o = opts || {};
    var count = o.count || 12;
    var colors = o.colors || ['#ffffff'];
    for (var i = 0; i < count; i++) {
      var ang = rand(0, Math.PI * 2);
      var spd = rand(o.speedMin || 120, o.speedMax || 420);
      sparkParticles.push({
        x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - rand(20, 90),
        gravity: o.gravity || 640, age: 0, life: rand(o.lifeMin || 0.28, o.lifeMax || 0.62),
        scale: rand(o.scaleMin || 0.55, o.scaleMax || 1.25), rot: rand(0, Math.PI * 2), spin: rand(-8, 8),
        color: colors[Math.floor(Math.random() * colors.length)], stroke: !!o.stroke
      });
    }
  }

  function spawnStarburst(sx, sy, radius, colors) {
    colors.forEach(function (col, i) {
      glintBursts.push({ x: sx, y: sy, r: radius * (0.9 + i * 0.32), age: -i * 0.05, life: 0.52, color: col, rot: i * 0.5 });
    });
  }

  function spawnFlipBurst(cardObj) {
    if (prefersReducedMotion) return;
    var card = cardObj.item;
    var rarity = (card && card.kind === 'main') ? card.card.rarity : 'SR';
    var pt = stageToScreen(cardObj.pose.x.x, cardObj.pose.y.x, cardObj.pose.z.x + 24);
    var sx = pt[0], sy = pt[1], persp = pt[2];
    var baseR = packWidth * 0.36 * persp;
    var pal = burstPalette(rarity);

    if (rarity === 'UR') {
      spawnStarburst(sx, sy, baseR * 1.8, pal.rays);
      shockRings.push({ x: sx, y: sy, r0: baseR * 0.3, r1: baseR * 2.4, age: 0, life: 0.56, color: '#FFFFFF', width: 4 });
      emitScreenSparks(sx, sy, { count: isCoarsePointer ? 30 : 50, colors: pal.foil, speedMin: 180, speedMax: 640, gravity: 520, lifeMin: 0.42, lifeMax: 0.86, scaleMin: 0.8, scaleMax: 1.6 });
    } else if (rarity === 'SSR') {
      spawnStarburst(sx, sy, baseR * 1.5, pal.rays);
      shockRings.push({ x: sx, y: sy, r0: baseR * 0.3, r1: baseR * 2.0, age: 0, life: 0.5, color: '#FFE7A8', width: 3.6 });
      emitScreenSparks(sx, sy, { count: isCoarsePointer ? 22 : 36, colors: pal.foil, speedMin: 150, speedMax: 520, gravity: 560, lifeMin: 0.36, lifeMax: 0.74, scaleMin: 0.7, scaleMax: 1.4 });
    } else if (rarity === 'SR') {
      shockRings.push({ x: sx, y: sy, r0: baseR * 0.3, r1: baseR * 1.7, age: 0, life: 0.42, color: '#B794F6', width: 3 });
      emitScreenSparks(sx, sy, { count: 18, colors: pal.foil, speedMin: 120, speedMax: 380, gravity: 620, lifeMin: 0.3, lifeMax: 0.56 });
    } else {
      shockRings.push({ x: sx, y: sy, r0: baseR * 0.3, r1: baseR * 1.5, age: 0, life: 0.4, color: '#1E60A8', width: 2.6 });
      emitScreenSparks(sx, sy, { count: 12, colors: pal.foil, speedMin: 110, speedMax: 340, gravity: 620, lifeMin: 0.28, lifeMax: 0.52 });
    }
  }

  function triggerStageImpact(rk) {
    if (prefersReducedMotion) return;
    var cls = rk === 'secret' ? 'impact-secret' : rk === 'ultra' ? 'impact-ultra' : rk === 'holo' ? 'impact-holo' : 'impact-rare';
    stageEl.classList.remove('impact-ultra', 'impact-secret', 'impact-holo', 'impact-rare');
    void stageEl.offsetWidth;
    stageEl.classList.add(cls);
  }

  // ============== 8 道答题引擎（700ms 吐槽气泡） ==============
  var quizAdvanceTimer = null;
  function clearQuizTimer() { clearTimeout(quizAdvanceTimer); quizAdvanceTimer = null; }

  function renderQuiz() {
    clearQuizTimer();
    var q = DATA.QUESTIONS[qIndex];
    var total = DATA.QUESTIONS.length;
    var pct = Math.round(((qIndex + 1) / total) * 100);
    var cd = refreshCountdown();
    $('#quizProgressText').textContent = '第 ' + (qIndex + 1) + ' / ' + total + ' 题';
    $('#quizProgressPct').textContent = pct + '%';
    $('#quizProgressFill').style.width = pct + '%';
    $('#quizTag').textContent = q.tag;
    $('#quizTitle').textContent = qIndex === total - 1 ? cd.q8 : q.title;
    $('#quizSub').textContent = q.sub;
    var reactionEl = $('#quizReaction');
    reactionEl.hidden = true;
    reactionEl.textContent = '';
    $('#btnPrev').style.visibility = qIndex === 0 ? 'hidden' : 'visible';

    var box = $('#quizOptions');
    box.innerHTML = '';
    q.options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn' + (answers[q.id] === opt.key ? ' is-picked' : '');
      btn.innerHTML =
        '<span class="opt-icon" aria-hidden="true">' + EMBLEMS.getSvg(opt.icon) + '</span>' +
        '<span><div class="opt-label">' + opt.label + '</div><div class="opt-desc">' + opt.desc + '</div></span>';
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        clearQuizTimer();
        Array.prototype.forEach.call(box.querySelectorAll('.opt-btn'), function (b) { b.disabled = true; });
        btn.classList.add('is-picked');
        answers[q.id] = opt.key;
        sound.call('select', qIndex);
        reactionEl.textContent = opt.reaction;
        reactionEl.hidden = false;
        liveStatus.textContent = opt.reaction;
        quizAdvanceTimer = setTimeout(function () {
          quizAdvanceTimer = null;
          advanceFromQuiz(total);
        }, 700);
      });
      box.appendChild(btn);
    });
  }

  function advanceFromQuiz(total) {
    if (qIndex < total - 1) {
      qIndex += 1;
      renderQuiz();
    } else {
      quizOverlay.hidden = true;
      appMode = 'pack';
      currentPackRoll = rollPackFromAnswers();
      enterFreshPack(currentPackRoll);
    }
  }

  function mapCardRarityKey(r) {
    if (r === 'UR') return 'secret';
    if (r === 'SSR') return 'ultra';
    if (r === 'SR') return 'holo';
    return 'rare';
  }

  function pickCardForRarity(targetRarity, cardScore, forcePity) {
    var pool = DATA.CARDS.filter(function (c) { return c.rarity === targetRarity; });
    var totalW = 0;
    var weights = pool.map(function (c) {
      var w = (cardScore && cardScore[c.id]) || 1;
      if (!binderState.owned[c.id]) w *= 1.35;
      if (forcePity && !binderState.owned[c.id]) w *= 3;
      totalW += w;
      return w;
    });
    var pick = Math.random() * totalW;
    var acc = 0;
    for (var j = 0; j < pool.length; j++) {
      acc += weights[j];
      if (pick <= acc) return pool[j];
    }
    return pool[0];
  }

  function rollPackFromAnswers() {
    var axes = { luck: 0, chill: 0, ai: 0, grind: 0, vitality: 0 };
    var cardScore = {};
    DATA.CARDS.forEach(function (c) { cardScore[c.id] = 1; });

    DATA.QUESTIONS.forEach(function (q) {
      var key = answers[q.id];
      var found = null;
      for (var i = 0; i < q.options.length; i++) { if (q.options[i].key === key) { found = q.options[i]; break; } }
      if (!found) return;
      Object.keys(found.axes || {}).forEach(function (a) { axes[a] = (axes[a] || 0) + found.axes[a]; });
      Object.keys(found.cards || {}).forEach(function (cid) { cardScore[cid] = (cardScore[cid] || 1) + found.cards[cid]; });
    });

    var urBonus = Math.max(0, (axes.ai + axes.vitality + axes.chill + axes.luck) * 0.008);
    var ssrBonus = Math.max(0, (axes.luck + axes.ai + axes.vitality) * 0.012);
    var pUR = Math.min(0.18, 0.07 + urBonus);
    var pSSR = Math.min(0.38, 0.22 + ssrBonus);
    var pSR = 0.42;

    var isPityPack = binderState.pityMissCount >= 2;
    var targetRarity = 'R';
    var r = Math.random();
    if (isPityPack) {
      targetRarity = r < 0.18 ? 'UR' : 'SSR';
    } else {
      if (r < pUR) targetRarity = 'UR';
      else if (r < pUR + pSSR) targetRarity = 'SSR';
      else if (r < pUR + pSSR + pSR) targetRarity = 'SR';
    }
    var mainCard = pickCardForRarity(targetRarity, cardScore, isPityPack);

    var slices = ['fuel', 'ai', 'win'].map(function (qid) {
      var tpl = DATA.SLICE_TEMPLATES[qid];
      var chosen = answers[qid];
      var item = tpl[chosen] || tpl.water;
      return { badge: tpl.badge, title: item.title, text: item.text, icon: item.icon, qid: qid };
    });

    var wishKey = answers.wish;
    var fortune = DATA.FORTUNES[0];
    if (wishKey === 'peace') fortune = DATA.FORTUNES[1];
    else if (wishKey === 'free') fortune = DATA.FORTUNES[2];
    else if (wishKey === 'rich') fortune = DATA.FORTUNES[3];
    else if (wishKey === 'fit') fortune = DATA.FORTUNES[4];

    var deck = [
      { kind: 'slice', icon: slices[0].icon, badge: slices[0].badge, title: slices[0].title, text: slices[0].text, pill: '切片 01', rarityKey: 'common', serial: 'SL-01', accentIdx: 0 },
      { kind: 'slice', icon: slices[1].icon, badge: slices[1].badge, title: slices[1].title, text: slices[1].text, pill: '切片 02', rarityKey: 'rare', serial: 'SL-02', accentIdx: 1 },
      { kind: 'main', card: mainCard, rarityKey: mapCardRarityKey(mainCard.rarity), serial: mainCard.code.split(' ')[0] },
      { kind: 'slice', icon: slices[2].icon, badge: slices[2].badge, title: slices[2].title, text: slices[2].text, pill: '切片 03', rarityKey: 'holo', serial: 'SL-03', accentIdx: 2 },
      { kind: 'fortune', icon: fortune.icon || 'wish_rich', badge: '2027 转运签 · 非主卡', title: fortune.title, text: fortune.body, sign: fortune.sign, keyword: fortune.keyword, pill: fortune.keyword, rarityKey: 'fortune', serial: 'FT-27' }
    ];

    var topRarityKey = mapCardRarityKey(mainCard.rarity);
    return {
      mainCard: mainCard, slices: slices, fortune: fortune, deck: deck,
      topRarity: topRarityKey, maxRank: RARITY_META[topRarityKey].rank,
      isGodPack: mainCard.rarity === 'UR', isPityPack: isPityPack, mode: 'quiz'
    };
  }

  // 盲撕体验包（P0-1）：随机权重，仍点亮图鉴
  var BLIND_POOL = [
    { qid: 'fuel', keys: ['water', 'sleep', 'coffee', 'game'] },
    { qid: 'ai', keys: ['opc', 'token', 'report', 'watch'] },
    { qid: 'win', keys: ['build', 'body', 'survive', 'explore'] }
  ];
  function rollBlindPack() {
    var slices = BLIND_POOL.map(function (b) {
      var key = b.keys[Math.floor(Math.random() * b.keys.length)];
      var tpl = DATA.SLICE_TEMPLATES[b.qid];
      var item = tpl[key];
      return { badge: tpl.badge, title: item.title, text: item.text, icon: item.icon, qid: b.qid };
    });
    var isPityPack = binderState.pityMissCount >= 2;
    var r = Math.random();
    var targetRarity = 'R';
    if (isPityPack) targetRarity = r < 0.18 ? 'UR' : 'SSR';
    else if (r < 0.06) targetRarity = 'UR';
    else if (r < 0.24) targetRarity = 'SSR';
    else if (r < 0.62) targetRarity = 'SR';
    var mainCard = pickCardForRarity(targetRarity, null, isPityPack);
    var fortune = DATA.FORTUNES[Math.floor(Math.random() * DATA.FORTUNES.length)];
    var deck = [
      { kind: 'slice', icon: slices[0].icon, badge: slices[0].badge, title: slices[0].title, text: slices[0].text, pill: '切片 01', rarityKey: 'common', serial: 'SL-01', accentIdx: 0 },
      { kind: 'slice', icon: slices[1].icon, badge: slices[1].badge, title: slices[1].title, text: slices[1].text, pill: '切片 02', rarityKey: 'rare', serial: 'SL-02', accentIdx: 1 },
      { kind: 'main', card: mainCard, rarityKey: mapCardRarityKey(mainCard.rarity), serial: mainCard.code.split(' ')[0] },
      { kind: 'slice', icon: slices[2].icon, badge: slices[2].badge, title: slices[2].title, text: slices[2].text, pill: '切片 03', rarityKey: 'holo', serial: 'SL-03', accentIdx: 2 },
      { kind: 'fortune', icon: fortune.icon || 'wish_rich', badge: '2027 转运签 · 非主卡', title: fortune.title, text: fortune.body, sign: fortune.sign, keyword: fortune.keyword, pill: fortune.keyword, rarityKey: 'fortune', serial: 'FT-27' }
    ];
    var topRarityKey = mapCardRarityKey(mainCard.rarity);
    return {
      mainCard: mainCard, slices: slices, fortune: fortune, deck: deck,
      topRarity: topRarityKey, maxRank: RARITY_META[topRarityKey].rank,
      isGodPack: mainCard.rarity === 'UR', isPityPack: isPityPack, mode: 'blind'
    };
  }

  // ============== 摇包验货透光 ==============
  function shakePackPeek() {
    if (appMode !== 'pack' || (stageState !== 'idle' && stageState !== 'enter') || tearState.p.to > 0.05 || !currentPackRoll) return;
    if (clockSec - lastShakeAtSec < 0.32) return;
    lastShakeAtSec = clockSec;

    if (stageState === 'enter') { clearTimeout(enterTimer); stageState = 'idle'; }
    var maxRank = currentPackRoll.maxRank;
    var topRarity = currentPackRoll.topRarity;
    var auraColor = currentPackRoll.isGodPack ? 'rgba(232, 67, 147, 0.62)' : RARITY_META[topRarity].aura;

    packPose.rz.v += (Math.random() < 0.5 ? -1 : 1) * (210 + maxRank * 34);
    packPose.x.v += (Math.random() < 0.5 ? -1 : 1) * 300;
    packPose.y.v -= 170;
    squeezeSpring.v += 11;
    sound.call('shake', maxRank);

    packAura.style.setProperty('--peek-aura', auraColor);
    packAura.classList.add('active');
    clearTimeout(peekAuraTimer);
    peekAuraTimer = setTimeout(function () { packAura.classList.remove('active'); }, 1400);

    var sparkCol = RARITY_META[topRarity].shockColor;
    for (var i = 0; i < 4; i++) {
      var wpt = packLocalToStage(rand(18, 82), 8, 8);
      var spt = stageToScreen(wpt[0], wpt[1], wpt[2]);
      emitScreenSparks(spt[0], spt[1], {
        count: 4 + maxRank,
        colors: currentPackRolPalette(sparkCol),
        speedMin: 80, speedMax: 260 + maxRank * 34, gravity: 420, lifeMin: 0.3, lifeMax: 0.66
      });
    }
    hideTearGuide(true);
  }
  function currentPackRolPalette(sparkCol) {
    return currentPackRoll && currentPackRoll.isGodPack ? ['#FFD97A', '#E84393', '#56F0FF', '#FFFFFF'] : [sparkCol, '#FFFFFF'];
  }

  // ============== 卡片构建 ==============
  function buildCardBackMarkup() {
    return '<div class="card-back" aria-hidden="true"></div>';
  }

  function cardImagePath(cardId) {
    return './assets/v5/cards/' + String(cardId).toLowerCase() + '.webp';
  }

  function buildCardMarkup(item) {
    var back = buildCardBackMarkup();
    if (item.kind === 'main') {
      var c = item.card;
      var rar = c.rarity;
      var shortName = c.name.indexOf(' · ') >= 0 ? c.name.split(' · ')[1] : c.name;
      var holo = (rar === 'UR' || rar === 'SSR' || rar === 'SR') ? '<i class="card-holo"></i><i class="card-sheen"></i>' : '';
      return (
        back +
        '<div class="card-face v5-card kind-main">' +
        '<span class="new-badge" hidden>NEW</span>' +
        '<div class="card-art">' +
        '<img class="card-art-img" src="' + cardImagePath(c.id) + '" alt="' + c.name + '" draggable="false" />' +
        holo +
        '</div>' +
        '<div class="card-ticket">' +
        '<div class="ticket-rar"><b>' + rar + '</b><span>' + (rar === 'UR' ? 'HIDDEN' : '2026') + '</span></div>' +
        '<div class="ticket-body">' +
        '<div class="ticket-barcode"><span class="ticket-code">' + c.code + '</span></div>' +
        '<div class="ticket-name">' + shortName + '</div>' +
        '<div class="ticket-sub">' + c.subtitle + '</div>' +
        '</div></div>' +
        '</div>'
      );
    }
    if (item.kind === 'slice') {
      return (
        back +
        '<div class="card-face v5-card kind-slice slice-accent-' + (item.accentIdx || 0) + '">' +
        '<div class="slice-head"><span>' + item.badge + '</span><b>' + item.serial + '</b></div>' +
        '<div class="slice-art">' + EMBLEMS.getSliceSvg(item.icon) + '</div>' +
        '<div class="slice-title">' + item.title + '</div>' +
        '<p class="slice-text">' + item.text + '</p>' +
        '<div class="slice-foot"><span>' + item.pill + '</span><i class="slice-foot-barcode"></i></div>' +
        '</div>'
      );
    }
    // 2027 转运签：独立朱红御守 × 街机抽奖票根
    return (
      back +
      '<div class="card-face v5-card kind-fortune">' +
      '<div class="fortune-inner">' +
      '<span class="fortune-kicker">' + item.badge + '</span>' +
      '<span class="fortune-sign">' + item.sign + '</span>' +
      '<div class="fortune-art">' + EMBLEMS.getSliceSvg(item.icon || 'wish_rich') + '</div>' +
      '<div class="fortune-title">' + item.title + '</div>' +
      '<p class="fortune-body">' + item.text + '</p>' +
      '<span class="fortune-keyword">' + item.keyword + '</span>' +
      '</div></div>'
    );
  }

  function computeFanSlot(cardObj) {
    var total = cards.length || 5;
    var offsetIdx = cardObj.slot - (total - 1) / 2;
    var vw = global.innerWidth;
    var vh = global.innerHeight;
    var isPortrait = vh > vw * 1.15;
    var baseW = cardObj.el.offsetWidth || 240;
    var baseH = cardObj.el.offsetHeight || 360;

    if (isPortrait) {
      // 竖屏 1+2×2 无遮挡分层：主卡居中上区（slot 2），4 张辅助卡 2×2 网格
      var pad = 12;
      var gap = 9;
      var topInset = 98;
      var bottomReserve = 112;
      try {
        var ct = parseFloat((global.getComputedStyle ? global.getComputedStyle(document.documentElement).getPropertyValue('--content-top') : '') || '0');
        if (!isNaN(ct) && ct > 0) topInset = Math.max(topInset, ct + 6);
      } catch (e) {}
      var availH = vh - topInset - bottomReserve;
      // 设辅助卡宽为 w，则主卡宽 ≤ 0.62vw 且 ≤ 1.06 * auxW，整体高度适配
      var auxW = Math.min((vw - pad * 2 - gap) / 2, 150, (availH - 26 - gap) / (3 * 1.5 + 0.62));
      var auxH = auxW * 1.5;
      var mainW = Math.min(vw * 0.6, 232, auxW * 1.16);
      var mainH = mainW * 1.5;
      var totalH = mainH + 26 + auxH * 2 + gap;
      if (totalH > availH) {
        var shrink = availH / totalH;
        mainW *= shrink; mainH *= shrink; auxW *= shrink; auxH *= shrink;
      }
      var centerX = vw / 2;
      var mainCenterY = topInset + mainH / 2;
      var gridTop = topInset + mainH + 26;
      var colX = auxW / 2 + gap / 2;
      var row1Y = gridTop + auxH / 2;
      var row2Y = gridTop + auxH + gap + auxH / 2;
      var slots = [
        { cx: centerX - colX, cy: row1Y, w: auxW, rz: -2, z: 0 },
        { cx: centerX + colX, cy: row1Y, w: auxW, rz: 2, z: 0 },
        { cx: centerX, cy: mainCenterY, w: mainW, rz: 0, z: 70 },
        { cx: centerX - colX, cy: row2Y, w: auxW, rz: 1.5, z: 0 },
        { cx: centerX + colX, cy: row2Y, w: auxW, rz: -1.5, z: 0 }
      ];
      var s = slots[cardObj.slot];
      var sp = screenToStage(s.cx, s.cy, s.z);
      return { x: sp.x, y: sp.y, z: s.z, rz: s.rz, s: s.w / baseW, portraitSlot: true };
    }

    // 宽屏：5 卡一字微弧舒展，主卡居中略放大 1.08×
    var gapW = 16;
    var isMain = cardObj.slot === 2;
    var scale = clamp((vw - 72) / (baseW * (total + 0.9)), 0.72, 1.0);
    var slotScale = scale * (isMain ? 1.08 : 1);
    var step = baseW * scale + gapW;
    var mainLift = isMain ? 14 : 0;
    var zW = isMain ? 60 : 0;
    var spW = screenToStage(vw / 2 + offsetIdx * step, vh * 0.5 - mainLift + Math.abs(offsetIdx) * 8, zW);
    return { x: spW.x, y: spW.y, z: zW, rz: offsetIdx * 1.6, s: slotScale };
  }

  function updateDockButtons() {
    if (stageState !== 'spread') return;
    var unrevealed = cards.filter(function (c) { return !c.revealed; });
    if (unrevealed.length > 0) {
      flipAllBtn.hidden = false;
      flipAllBtn.textContent = '一键翻开 (' + unrevealed.length + ')';
      shakeBtn.hidden = true; tearBtn.hidden = true; posterBtn.hidden = true;
      againBtn.hidden = true; quizAgainBtn.hidden = true; recalibrateBtn.hidden = true;
      syncDockVisibility();
    } else {
      var isBlind = currentPackRoll && currentPackRoll.mode === 'blind';
      flipAllBtn.hidden = true; shakeBtn.hidden = true; tearBtn.hidden = true;
      posterBtn.hidden = false;
      againBtn.hidden = isBlind;
      quizAgainBtn.hidden = isBlind;
      recalibrateBtn.hidden = !isBlind;
      gestureHint.classList.add('hidden');
      syncDockVisibility();
    }
  }

  function applyPityAfterReveal(mainCard) {
    if (!currentPackRoll || currentPackRoll.counted) return;
    currentPackRoll.counted = true;
    var rar = mainCard.rarity;
    var wasPity = currentPackRoll.isPityPack;
    if (rar === 'R' || rar === 'SR') {
      binderState.pityMissCount = Math.min(2, binderState.pityMissCount + 1);
    } else {
      binderState.pityMissCount = 0;
      if (wasPity) binderState.pityTriggered += 1;
    }
    saveState();
    if (wasPity) showPityToast();
  }

  function flipCard(cardObj, silentBanner) {
    if (!cardObj || cardObj.revealed) return;
    cardObj.revealed = true;
    cardObj.flippedAt = clockSec;
    cardObj.el.classList.remove('unrevealed');
    cardObj.el.classList.add('revealed');

    var rk = cardObj.rarityKey;
    var rank = RARITY_META[rk].rank;
    if (cardObj.item.kind === 'main' && currentPackRoll && !currentPackRoll.counted) {
      var isNew = recordMainCardUnlock(cardObj.item.card);
      if (isNew && cardObj.newBadgeEl) cardObj.newBadgeEl.hidden = false;
      applyPityAfterReveal(cardObj.item.card);
    }

    cardObj.flip.configure(rank >= 4 ? 0.58 : 0.44, 0.26);
    cardObj.flip.to = 0;
    if (!prefersReducedMotion) {
      cardObj.pose.z.v += rank >= 4 ? 460 : 240;
      cardObj.pose.y.v -= rank >= 4 ? 190 : 100;
    } else {
      cardObj.flip.x = 0;
      cardObj.el.classList.add('front-visible');
    }

    sound.call('cardFlip', rk, cardObj.slot);
    spawnFlipBurst(cardObj);
    triggerStageImpact(rk);

    if (!silentBanner && cardObj.item.kind === 'main') {
      showPullBanner(cardObj.item.card.rarity + ' · 2026 年度主卡揭晓', cardObj.item.card.name, 3200);
    }
    updateDockButtons();
  }

  var INSPECT_VISIBLE = 4; // 逐张翻卡阶段：大尺寸单卡展示，支持左右横扫切换

  function spawnPackCards() {
    closeInspect();
    dismissShowcaseCard();
    var deck = currentPackRoll.deck;
    var maxTearY = Math.max.apply(null, tearVertices.map(function (q) { return q[1]; }));

    cards = deck.map(function (item, idx) {
      var meta = RARITY_META[item.rarityKey] || RARITY_META.common;
      var el = document.createElement('div');
      el.className = 'card rarity-' + item.rarityKey + ' unrevealed';
      el.style.setProperty('--aura-color', meta.aura);
      el.innerHTML = buildCardMarkup(item);
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.style.zIndex = String(deck.length - idx);

      var cardObj = {
        el: el, item: item, rarityKey: item.rarityKey, idx: idx, slot: idx,
        holoEl: el.querySelector('.card-holo'),
        sheenEl: el.querySelector('.card-sheen'),
        newBadgeEl: el.querySelector('.new-badge'),
        phase: 'inside', revealed: false, frontShown: false, flippedAt: -10,
        hovered: false, wasHovered: false, hx: 0.5, hy: 0.5, touchHoldUntil: 0,
        flip: new SpringValue(180, 0.46, 0.24),
        pose: createSpringGroup({ x: (idx - 2) * 34, y: packPose.y.x + packHeight * ((maxTearY + 39) / 100 - 0.5), z: 3.5 - idx * 1.75, rx: 0, ry: 0, rz: 0, s: 0.94 }, 0.55, 0.22)
      };
      el.setAttribute('data-phase', 'inside');

      el.addEventListener('click', function (e) {
        if (Date.now() < suppressClickUntil) return;
        if (cardObj.phase !== 'fanned') return;
        e.stopPropagation();
        if (!cardObj.revealed) { flipCard(cardObj); return; }
        if (clockSec - cardObj.flippedAt < 0.22) return;
        sound.call('click');
        openInspect(cardObj);
      });
      return cardObj;
    });

    cards.slice().reverse().forEach(function (c) { scene.appendChild(c.el); });

    inspectSequence = reorderForInspect(cards);
  }

  // 逐张翻卡顺序：主卡放最后或第一？按规范：大尺寸单卡居中展示，支持左右横扫；先翻主卡更有悬念看点
  function reorderForInspect(list) {
    var main = list.filter(function (c) { return c.item.kind === 'main'; })[0];
    var rest = list.filter(function (c) { return c.item.kind !== 'main'; });
    return [main].concat(rest).filter(Boolean);
  }

  var inspectIndex = 0;
  var inspectSequence = [];
  var inspectMode = 'reveal'; // reveal | overview

  function applyFoilTransform(obj, cnx, cny) {
    if (!obj) return;
    if (obj.holoEl) {
      var hx = (cnx * 16).toFixed(1), hy = (cny * 16).toFixed(1);
      obj.holoEl.style.transform = 'translate3d(' + hx + '%,' + hy + '%,0)';
    }
    if (obj.sheenEl) {
      var gx = (cnx * 20).toFixed(1), gy = (-cny * 20).toFixed(1);
      var hyp = Math.min(1, Math.sqrt(cnx * cnx + cny * cny));
      obj.sheenEl.style.transform = 'translate3d(' + gx + '%,' + gy + '%,0)';
      obj.sheenEl.style.opacity = (0.12 + hyp * 0.44).toFixed(2);
    }
  }

  function forceSpreadCards() {
    clearTimeout(orbitFallbackTimer); orbitFallbackTimer = null;
    clearTimeout(spreadFallbackTimer); spreadFallbackTimer = null;
    if (!cards.length) return;
    scene.classList.add('flat');
    pack.style.visibility = 'hidden';
    confettiCanvas.classList.remove('is-bursting');
    inspectMode = 'overview';
    inspectIndex = -1;
    closeInspectPanelOnly();
    cards.forEach(function (c, i) {
      var f = (c.fan = computeFanSlot(c));
      var p = c.pose;
      c.phase = 'fanned';
      c.el.classList.add('settled');
      c.el.setAttribute('data-phase', 'fanned');
      c.el.style.opacity = ''; c.el.style.pointerEvents = '';
      if (!c.revealed) {
        c.el.classList.remove('unrevealed');
        c.el.classList.add('revealed');
        c.revealed = true;
        c.frontShown = true;
        c.el.classList.add('front-visible');
        c.flip.x = c.flip.to = 0; c.flip.v = 0;
        if (c.item.kind === 'main' && currentPackRoll && !currentPackRoll.counted) {
          var isNew = recordMainCardUnlock(c.item.card);
          if (isNew && c.newBadgeEl) c.newBadgeEl.hidden = false;
          applyPityAfterReveal(c.item.card);
        }
      }
      p.x.x = p.x.to = f.x; p.x.v = 0;
      p.y.x = p.y.to = f.y; p.y.v = 0;
      p.z.x = p.z.to = f.z; p.z.v = 0;
      p.rz.x = p.rz.to = f.rz; p.rz.v = 0;
      p.rx.x = p.rx.to = 0; p.rx.v = 0;
      p.ry.x = p.ry.to = 0; p.ry.v = 0;
      p.s.x = p.s.to = f.s; p.s.v = 0;
      c.flip.x = c.flip.to = 0; c.flip.v = 0;
      Object.keys(p).forEach(function (k) { p[k].configure(0.5, 0.22); });
      c.el.style.transform = 'translate3d(' + f.x + 'px,' + f.y + 'px,' + f.z + 'px) rotateZ(' + f.rz + 'deg) scale(' + f.s + ')';
      c.el.style.zIndex = String(f.portraitSlot ? (c.slot === 2 ? 9 : 5) : (c.slot === 2 ? 9 : 5));
    });
    blindBadge.hidden = true;
    if (revealDotsEl) revealDotsEl.hidden = true;
    if (overviewBtn) overviewBtn.hidden = true;
    if (stageState !== 'spread') {
      stageState = 'spread';
      stageEl.setAttribute('data-stage', 'spread');
      bottomChrome.hidden = false;
      updateDockButtons();
      gestureHint.classList.add('hidden');
    }
  }

  // ============== 淘汰轨道 → 逐张单卡大图展示（竖屏 72% 宽） ==============
  var ORBIT_DURATION = 1.05;
  var singleCardPose = null;

  function computeSinglePose(cardObj) {
    var vw = global.innerWidth;
    var vh = global.innerHeight;
    var isPortrait = vh > vw * 1.15;
    var targetW = isPortrait ? Math.min(vw * 0.72, (vh - 230) / 1.5) : Math.min(360, vw * 0.3);
    var baseW = cardObj.el.offsetWidth || 240;
    var s = targetW / baseW;
    return { x: 0, y: -vh * 0.045, z: 90, rz: 0, rx: 0, ry: 0, s: s };
  }

  function beginFinalSequence() {
    if (orbitStartedAt) return;
    clearTimeout(orbitFallbackTimer); orbitFallbackTimer = null;
    orbitStartedAt = clockSec;
    scene.classList.add('flat');
    sound.call('swirl', ORBIT_DURATION);
    stageState = 'open';
    stageEl.setAttribute('data-stage', 'open');
    cards.forEach(function (c) {
      c.phase = 'orbit';
      c.el.setAttribute('data-phase', 'orbit');
      c.orbitStart = clockSec + c.slot * 0.02;
      c.fan = computeFanSlot(c);
      var p = c.pose;
      p.x.to = c.fan.x; p.y.to = c.fan.y; p.z.to = c.fan.z; p.rz.to = c.fan.rz; p.s.to = c.fan.s;
      p.rx.to = 0; p.ry.to = 0;
      Object.keys(p).forEach(function (k) { p[k].configure(0.55, 0.2); });
    });
    clearTimeout(spreadFallbackTimer);
    spreadFallbackTimer = setTimeout(function () {
      spreadFallbackTimer = null;
      if (appMode === 'pack' && stageState === 'open') enterRevealStage();
    }, 1250);
  }

  function enterRevealStage() {
    if (!cards.length) return;
    blindBadge.hidden = true;
    clearTimeout(orbitFallbackTimer); clearTimeout(spreadFallbackTimer);
    scene.classList.add('flat');
    pack.style.visibility = 'hidden';
    confettiCanvas.classList.remove('is-bursting');
    inspectMode = 'reveal';
    inspectSequence = reorderForInspect(cards);
    inspectIndex = 0;
    cards.forEach(function (c) {
      c.phase = 'fanned';
      c.el.classList.add('settled');
      c.el.setAttribute('data-phase', 'fanned');
      c.fan = computeSinglePose(c);
      c.pose.x.x = c.pose.x.to = 0; c.pose.x.v = 0;
      c.pose.y.x = c.pose.y.to = c.fan.y; c.pose.y.v = 0;
      c.pose.z.x = c.pose.z.to = c.fan.z; c.pose.z.v = 0;
      c.pose.rz.x = c.pose.rz.to = 0; c.pose.rz.v = 0;
      c.pose.rx.x = c.pose.rx.to = 0; c.pose.rx.v = 0;
      c.pose.ry.x = c.pose.ry.to = 0; c.pose.ry.v = 0;
      c.pose.s.x = c.pose.s.to = c.fan.s; c.pose.s.v = 0;
      c.el.classList.remove('unrevealed');
      c.el.classList.add('revealed');
      c.el.classList.add('front-visible');
      c.el.style.opacity = '';
      c.frontShown = true;
      c.revealed = true;
      c.flip.x = c.flip.to = 0; c.flip.v = 0;
      if (c.item.kind === 'main' && currentPackRoll && !currentPackRoll.counted) {
        var isNew = recordMainCardUnlock(c.item.card);
        if (isNew && c.newBadgeEl) c.newBadgeEl.hidden = false;
        applyPityAfterReveal(c.item.card);
      }
    });
    if (currentPackRoll && currentPackRoll.mainCard) currentPackRoll.counted = true;
    if (stageState !== 'reveal') {
      stageState = 'reveal';
      stageEl.setAttribute('data-stage', 'reveal');
      bottomChrome.hidden = false;
      bottomChrome.hidden = true;
      gestureHint.classList.add('hidden');
      syncDockVisibility();
    }
    layoutRevealStage();
  }

  function layoutRevealStage() {
    if (inspectMode !== 'reveal') return;
    var current = inspectSequence[inspectIndex];
    cards.forEach(function (c) {
      var isCurrent = c === current;
      var p = c.pose;
      if (isCurrent) {
        var pose = computeSinglePose(c);
        c.fan = pose;
        p.x.to = pose.x; p.y.to = pose.y; p.z.to = pose.z; p.rz.to = 0; p.s.to = pose.s;
        c.el.style.pointerEvents = 'auto';
        c.el.style.opacity = '1';
        c.el.classList.add('is-current');
        c.el.style.zIndex = '12';
      } else {
        var offX = (inspectSequence.indexOf(c) > inspectIndex ? 1 : -1) * global.innerWidth * 0.9;
        p.x.to = offX; p.y.to = -global.innerHeight * 0.045; p.z.to = 0; p.rz.to = offX > 0 ? 8 : -8; p.s.to = 0.8;
        c.el.style.pointerEvents = 'none';
        c.el.style.opacity = '0';
        c.el.classList.remove('is-current');
        c.el.style.zIndex = '2';
      }
    });
    // 显示提示与 dock
    bottomChrome.hidden = false;
    bottomChrome.classList.add('reveal-mode');
    gestureHint.classList.add('hidden');
    hideTearGuide(true);
    consoleDock.hidden = true;
    shakeBtn.hidden = true; tearBtn.hidden = true;
    flipAllBtn.hidden = true;
    posterBtn.hidden = true; againBtn.hidden = true; quizAgainBtn.hidden = true; recalibrateBtn.hidden = true;
    updateRevealDots();
  }

  var revealDotsEl = null;
  var overviewBtn = null;
  function updateRevealDots() {
    if (!revealDotsEl) {
      revealDotsEl = document.createElement('div');
      revealDotsEl.className = 'reveal-dots';
      revealDotsEl.id = 'revealDots';
      bottomChrome.appendChild(revealDotsEl);
      overviewBtn = document.createElement('button');
      overviewBtn.type = 'button';
      overviewBtn.className = 'reveal-all-btn';
      overviewBtn.textContent = '看全部 5 张';
      overviewBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        sound.call('click');
        exitInspectTo('overview');
      });
      bottomChrome.appendChild(overviewBtn);
    }
    if (overviewBtn) overviewBtn.hidden = inspectMode !== 'reveal';
    if (inspectMode !== 'reveal') { revealDotsEl.hidden = true; return; }
    revealDotsEl.hidden = false;
    var html = '';
    for (var i = 0; i < inspectSequence.length; i++) {
      html += '<i class="' + (i === inspectIndex ? 'on' : '') + '"></i>';
    }
    revealDotsEl.innerHTML = html;
  }

  function stepReveal(nextIndex) {
    if (inspectMode !== 'reveal' || !inspectSequence.length) return;
    inspectIndex = clamp(nextIndex, 0, inspectSequence.length - 1);
    layoutRevealStage();
    sound.call('click');
  }

  function openInspect(cardObj) {
    if (inspectMode === 'overview' && cardObj) {
      inspectIndex = inspectSequence.indexOf(cardObj);
      if (inspectIndex < 0) inspectIndex = 0;
    }
    zoomedCard = cardObj;
    inspectMode = 'inspect';
    // 把被检视的卡放到中央
    cards.forEach(function (c) {
      c.el.style.opacity = c === cardObj ? '1' : '0';
      c.el.style.pointerEvents = c === cardObj ? 'auto' : 'none';
      c.pose.x.to = c === cardObj ? 0 : c.pose.x.to;
      c.el.style.zIndex = c === cardObj ? 30 : 2;
      if (c !== cardObj) c.el.classList.remove('is-current');
    });
    bottomChrome.hidden = true;
    if (revealDotsEl) revealDotsEl.hidden = true;
    if (overviewBtn) overviewBtn.hidden = true;
    inspectSwipe = { active: true, startY: 0, card: cardObj };
    renderInspectPanel(cardObj);
    inspectPanel.hidden = false;
  }

  function renderInspectPanel(cardObj) {
    var item = cardObj.item;
    if (item.kind === 'main') {
      var c = item.card;
      inspectKicker.textContent = c.rarity + ' · ' + c.code;
      inspectName.textContent = c.name;
      inspectSub.textContent = c.subtitle;
      inspectQuote.textContent = '“' + c.quote + '”';
      var statsHtml = '';
      for (var i = 0; i < c.stats.length; i++) {
        var st = c.stats[i];
        statsHtml += '<div class="inspect-stat"><div class="inspect-stat-row"><span>' + st.k + '</span><b>' + st.v + '</b></div><div class="inspect-bar' + (i % 2 ? ' b2' : '') + '"><i style="width:' + st.v + '%"></i></div></div>';
      }
      inspectStats.innerHTML = statsHtml;
      inspectCp.innerHTML = '<span>天选搭子：' + c.cpGood + '</span><span>冤种克星：' + c.cpBad + '</span>';
    } else if (item.kind === 'fortune') {
      inspectKicker.textContent = '2027 转运签 · 非主卡 · ' + item.serial;
      inspectName.textContent = item.title;
      inspectSub.textContent = item.sign;
      inspectQuote.textContent = '“' + item.text + '”';
      inspectStats.innerHTML = '';
      inspectCp.innerHTML = '<span>关键词：' + item.keyword + '</span><span>图鉴只统计年度主卡</span>';
    } else {
      inspectKicker.textContent = item.badge + ' · ' + item.serial;
      inspectName.textContent = item.title;
      inspectSub.textContent = item.pill;
      inspectQuote.textContent = '“' + item.text + '”';
      inspectStats.innerHTML = '';
      inspectCp.innerHTML = '<span>根据你的作答生成</span><span>集齐 20 张年度主卡</span>';
    }
    closeInspectPanelOnly();
  }

  function closeInspectPanelOnly() {
    inspectPanel.hidden = true;
  }

  function closeInspect() {
    inspectPanel.hidden = true;
    inspectSwipe = null;
    zoomedCard = null;
  }

  function exitInspectTo(where) {
    closeInspect();
    if (where === 'overview') {
      inspectMode = 'overview';
      cards.forEach(function (c) {
        c.el.style.opacity = ''; c.el.style.pointerEvents = '';
        c.el.classList.remove('is-current');
      });
      forceSpreadCards();
      bottomChrome.hidden = false;
      updateDockButtons();
    }
  }

  function spawnShowcaseCard(cardDef) {
    dismissShowcaseCard();
    var rk = mapCardRarityKey(cardDef.rarity);
    var meta = RARITY_META[rk];
    var item = { kind: 'main', card: cardDef, rarityKey: rk, serial: cardDef.code.split(' ')[0] };
    var el = document.createElement('div');
    el.className = 'card rarity-' + rk + ' settled revealed front-visible';
    el.style.setProperty('--aura-color', meta.aura);
    el.innerHTML = buildCardMarkup(item);
    el.style.zIndex = '48';
    scene.appendChild(el);
    showcaseCard = { el: el, holoEl: el.querySelector('.card-holo'), sheenEl: el.querySelector('.card-sheen'), hx: 0.5, hy: 0.5, pose: createSpringGroup({ x: 0, y: 24, z: 60, rx: 0, ry: -24, rz: 0, s: 0.85 }, 0.48, 0.24) };
    showcaseCard.pose.y.to = -global.innerHeight * 0.03;
    showcaseCard.pose.z.to = 260;
    showcaseCard.pose.ry.to = 0;
    showcaseCard.pose.s.to = Math.min(1.15, (global.innerWidth * 0.72) / 240);
    applyFoilTransform(showcaseCard, 0.35, -0.25);
    renderInspectPanel({ item: item });
    inspectPanel.hidden = false;
    el.addEventListener('click', function (e) { e.stopPropagation(); sound.call('click'); dismissShowcaseCard(); });
  }
  function dismissShowcaseCard() {
    if (!showcaseCard) return;
    showcaseCard.el.remove();
    showcaseCard = null;
    closeInspectPanelOnly();
  }

  function renderBinderGrid() {
    var ownedKeys = Object.keys(binderState.owned);
    binderStatsText.textContent = '已拆 ' + binderState.packsOpened + ' 包 · 图鉴 ' + ownedKeys.length + ' / ' + DATA.CARDS.length + ' · 连非 ' + binderState.pityMissCount + '/2';
    binderGrid.innerHTML = DATA.CARDS.map(function (def) {
      var rec = binderState.owned[def.id];
      var unlocked = !!rec;
      return (
        '<button type="button" class="binder-slot ' + (unlocked ? 'unlocked' : 'locked') + '" data-id="' + def.id + '"' + (unlocked ? '' : ' disabled') + '>' +
        '<div class="binder-art">' + (unlocked ? '<span class="binder-count-pill">x' + rec.count + '</span><img src="' + cardImagePath(def.id) + '" alt="' + def.name + '" loading="lazy" />' : '<span style="font-family:var(--font-mono);font-size:22px;color:#5A554E;">?</span>') + '</div>' +
        '<div class="binder-meta-name">' + (unlocked ? def.name.split(' · ')[1] || def.name : '未解锁') + '</div>' +
        '<div class="binder-meta-sub"><span class="rar-' + def.rarity + '">' + def.rarity + '</span><span>' + def.code.split(' ')[0] + '</span></div></button>'
      );
    }).join('');
  }

  // ============== 卡包入场与撕裂 ==============
  function enterFreshPack(rollObj) {
    stageState = 'enter';
    closeInspect();
    dismissShowcaseCard();
    pullBanner.hidden = true;
    pityToast.hidden = true;
    if (revealDotsEl) revealDotsEl.hidden = true;
    bottomChrome.classList.remove('reveal-mode');
    cards.forEach(function (c) { c.el.remove(); });
    cards = [];

    var themeKey = rollObj ? rollObj.mainCard.rarity : 'R';
    var theme = PACK_THEMES[themeKey] || PACK_THEMES.R;
    pack.style.setProperty('--pack-color', theme.color);
    pack.style.setProperty('--pack-highlight', theme.highlight);
    pack.style.setProperty('--pack-shadow', theme.shadow);
    pack.classList.toggle('god-pack', !!(rollObj && rollObj.isGodPack));
    pack.classList.toggle('pity-pack', !!(rollObj && rollObj.isPityPack));
    packPityTag.hidden = !(rollObj && rollObj.isPityPack);
    blindBadge.hidden = true;
    generateTearLine();

    clearTimeout(autoBurstTimer); autoBurstTimer = null;
    clearTimeout(orbitFallbackTimer); orbitFallbackTimer = null;
    clearTimeout(spreadFallbackTimer); spreadFallbackTimer = null;
    stageEl.setAttribute('data-stage', 'enter');
    confettiCanvas.classList.remove('is-bursting');
    if (confettiDirty) { ctx2d.setTransform(1, 0, 0, 1, 0, 0); ctx2d.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); confettiDirty = false; }
    confettiBits = []; sparkParticles = []; shockRings = []; glintBursts = [];
    pouchFaces.forEach(function (f) { setClipPath(f, ''); });
    setClipPath($('#bodyLip'), 'polygon(0 0)');
    stripSegments.forEach(function (seg) { seg.el.hidden = true; seg.locked = false; seg.el.style.transform = ''; });
    gussetSlices.forEach(function (g) { g.el.style.top = g.defaultTop + '%'; });

    tearFlap.className = 'tear-flap';
    tearFlap.style.transform = '';
    pack.style.visibility = '';
    pack.classList.remove('tearing', 'wincing', 'tugging');
    packAura.classList.toggle('god-mode', !!(rollObj && (rollObj.isGodPack || rollObj.isPityPack)));
    scene.classList.remove('flat');

    if (rollObj && !prefersReducedMotion) {
      preloadConfettiPool(rollObj.mainCard.rarity);
      sound.call('packArrive');
    }

    grabZone.disabled = !rollObj;
    packFall = null; stripFlight = null; dragSession = null; orbitStartedAt = 0;
    tearState.prevP = 0; tearState.dir = 1; lastGlintX = 999; lastGlintOp = 999;
    [tearState.p, tearState.zAngle, tearState.xAngle, squeezeSpring, tearGlowSpring].concat(Object.keys(packPose).map(function (k) { return packPose[k]; })).forEach(function (s) { s.x = s.to = s.v = 0; });
    Object.keys(packPose).forEach(function (k) { packPose[k].configure(0.7, 0.28); });

    if (rollObj) {
      blindBadge.hidden = true;
      bottomChrome.hidden = false;
      gestureHint.classList.add('hidden');
      showTearGuide();
      shakeBtn.hidden = false; tearBtn.hidden = false; flipAllBtn.hidden = true;
      posterBtn.hidden = true; againBtn.hidden = true; quizAgainBtn.hidden = true; recalibrateBtn.hidden = true;
      syncDockVisibility();
      if (!prefersReducedMotion) {
        packPose.x.x = global.innerWidth * 0.52;
        packPose.y.x = -46;
        packPose.ry.x = -180;
        packPose.rz.x = 14;
      }
    }

    clearTimeout(enterTimer);
    enterTimer = setTimeout(function () { stageState = 'idle'; }, rollObj && !prefersReducedMotion ? 760 : 0);
  }

  function activateTearingFeedback() {
    hideTearGuide(true);
    gestureHint.classList.add('hidden');
    shakeBtn.hidden = true; tearBtn.hidden = true;
    syncDockVisibility();
    packAura.classList.remove('active', 'god-mode');
    if (!pack.classList.contains('wincing')) sound.call('ouch');
    tearFlap.classList.add('visible');
    pack.classList.remove('tugging');
    pack.classList.add('tearing', 'wincing');
  }

  function autoCompleteTear(responseSec) {
    tearState.p.configure(responseSec);
    tearState.p.to = 1;
    tearState.zAngle.to = rand(14, 30);
    tearState.xAngle.to = -rand(20, 44);
    clearTimeout(autoBurstTimer);
    autoBurstTimer = setTimeout(function () {
      autoBurstTimer = null;
      if (appMode === 'pack' && stageState === 'idle' && tearState.p.to >= 1) triggerPackBurst();
    }, 650);
  }

  function triggerPackBurst() {
    if (stageState !== 'idle' && stageState !== 'enter') return;
    clearTimeout(autoBurstTimer); autoBurstTimer = null;
    if (dragSession && grabZone.releasePointerCapture && grabZone.hasPointerCapture && grabZone.hasPointerCapture(dragSession.id)) {
      try { grabZone.releasePointerCapture(dragSession.id); } catch (e) {}
    }
    stageState = 'open';
    stageEl.setAttribute('data-stage', 'open');
    openedAtSec = clockSec;
    dragSession = null;
    hideTearGuide(true);
    shakeBtn.hidden = true; tearBtn.hidden = true;
    bottomChrome.hidden = true;
    syncDockVisibility();
    packAura.classList.remove('active', 'god-mode');

    binderState.packsOpened += 1;
    saveState();
    tearState.p.x = tearState.p.to = 1;
    updateTearClips(1);
    grabZone.disabled = true;

    var rar = currentPackRoll.mainCard.rarity;
    if (currentPackRoll.isPityPack) {
      showPullBanner('真·大保底触发', '连非两包反杀 · 本包必出金！', 3000);
    } else if (rar === 'UR') {
      showPullBanner('UR 隐藏彩卡降临', '今年欧气彻底爆表 · 揭开 5 张套卡！', 3200);
    }
    liveStatus.textContent = '卡包已撕开，正在弹出 5 张年度卡牌。';
    packPose.rx.configure(0.3); packPose.ry.configure(0.3);
    packPose.rx.to = 0; packPose.ry.to = 0;

    spawnPackCards();
    sound.call('setRip', 0);
    sound.call('burst', currentPackRoll.isGodPack);

    if (!prefersReducedMotion) {
      confettiCanvas.classList.add('is-bursting');
      stripFlight = { x: 0, y: 0, vx: tearState.dir * 245, vy: -1820, rz: tearState.zAngle.x, vrz: 520, rx: tearState.xAngle.x, vrx: -320 };
      packPose.y.v += 300;
      packPose.rz.v -= tearState.dir * 40;
      launchConfetti();
      var pt = stageToScreen(packPose.x.x, packPose.y.x - packHeight * 0.34, 20);
      var pal = burstPalette(rar);
      spawnStarburst(pt[0], pt[1], packWidth * (rar === 'UR' ? 2.5 : rar === 'SSR' ? 2.2 : 1.7), pal.rays);
      shockRings.push({ x: pt[0], y: pt[1], r0: packWidth * 0.22, r1: packWidth * 1.5, age: 0, life: 0.52, color: pal.rays[0], width: 3.6 });
      emitScreenSparks(pt[0], pt[1], { count: isCoarsePointer ? 18 : 26, colors: pal.foil, speedMin: 160, speedMax: 540, gravity: 560, lifeMin: 0.34, lifeMax: 0.72, scaleMin: 0.7, scaleMax: 1.35 });
      triggerStageImpact(currentPackRoll.topRarity);
      clearTimeout(orbitFallbackTimer);
      orbitFallbackTimer = setTimeout(function () {
        orbitFallbackTimer = null;
        if (appMode === 'pack' && stageState === 'open' && !orbitStartedAt) beginFinalSequence();
      }, 620);
    } else {
      pack.style.visibility = 'hidden';
      tearFlap.className = 'tear-flap';
      enterRevealStage();
    }
  }

  // ============== 交互绑定 ==============
  $('#btnStart').addEventListener('click', function () {
    sound.call('click');
    landingOverlay.hidden = true;
    quizOverlay.hidden = false;
    appMode = 'quiz';
    qIndex = 0;
    answers = {};
    renderQuiz();
  });

  $('#btnBlind').addEventListener('click', function () {
    sound.call('click');
    landingOverlay.hidden = true;
    appMode = 'pack';
    currentPackRoll = rollBlindPack();
    enterFreshPack(currentPackRoll);
  });

  $('#btnPrev').addEventListener('click', function () {
    clearQuizTimer();
    if (qIndex > 0) { sound.call('click'); qIndex -= 1; renderQuiz(); }
  });
  $('#btnHome').addEventListener('click', function () {
    clearQuizTimer();
    sound.call('click');
    quizOverlay.hidden = true;
    landingOverlay.hidden = false;
    appMode = 'landing';
  });

  // 点气泡立即切下一题（700ms 内可加速）
  $('#quizReaction').addEventListener('click', function () {
    if ($('#quizReaction').hidden) return;
    clearQuizTimer();
    advanceFromQuiz(DATA.QUESTIONS.length);
  });

  muteBtn.addEventListener('click', function () {
    var m = sound.toggleMute();
    saveMuted(m);
    muteBtn.setAttribute('aria-pressed', String(m));
    muteBtn.textContent = m ? '已静音' : '音效开';
  });

  binderBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    dismissShowcaseCard();
    sound.call('click');
    renderBinderGrid();
    binderModal.hidden = false;
  });
  $('#closeBinderBtn').addEventListener('click', function () { sound.call('click'); binderModal.hidden = true; });
  $('#binderBackdrop').addEventListener('click', function () { binderModal.hidden = true; });
  $('#resetBinderBtn').addEventListener('click', function () {
    sound.call('click');
    binderState = { packsOpened: 0, owned: {}, pityMissCount: 0, pityTriggered: 0 };
    saveState();
    updateBinderHud();
    renderBinderGrid();
    showToast('已清空本地图鉴');
  });
  binderGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('.binder-slot.unlocked');
    if (!btn) return;
    var def = DATA.CARDS.filter(function (c) { return c.id === btn.getAttribute('data-id'); })[0];
    if (!def) return;
    sound.call('click');
    binderModal.hidden = true;
    spawnShowcaseCard(def);
  });

  shakeBtn.addEventListener('click', function (e) { e.stopPropagation(); shakePackPeek(); });
  tearBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (appMode !== 'pack') return;
    if (stageState === 'enter') { clearTimeout(enterTimer); stageState = 'idle'; }
    if (stageState !== 'idle') return;
    if (!tearState.p.to) tearState.dir = 1;
    activateTearingFeedback();
    autoCompleteTear(0.32);
  });
  flipAllBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    sound.call('click');
    if (inspectMode === 'reveal') {
      // 逐张翻卡阶段：点击「看全部 5 张」进入总览
      exitInspectTo('overview');
      return;
    }
    var pending = cards.filter(function (c) { return !c.revealed; }).sort(function (a, b) { return RARITY_META[a.rarityKey].rank - RARITY_META[b.rarityKey].rank; });
    pending.forEach(function (c, i) { setTimeout(function () { if (cards.indexOf(c) !== -1 && !c.revealed) flipCard(c); }, i * 160); });
  });

  posterBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    sound.call('click');
    var roll = currentPackRoll;
    var payload = {
      mainCard: roll.mainCard, slices: roll.slices, fortune: roll.fortune,
      unlockedCount: Object.keys(binderState.owned).length, totalCards: DATA.CARDS.length, mode: roll.mode
    };
    var canvas = $('#posterCanvas');
    var draw = function () {
      posterDataUrl = POSTER.render(canvas, payload);
      posterPreviewImg.src = posterDataUrl;
      posterModal.hidden = false;
    };
    if (POSTER.whenReady) {
      POSTER.whenReady(roll.mainCard.id).then(draw, draw);
    } else {
      draw();
    }
  });
  $('#closePosterBtn').addEventListener('click', function () { posterModal.hidden = true; });
  $('#posterBackdrop').addEventListener('click', function () { posterModal.hidden = true; });
  $('#downloadPosterBtn').addEventListener('click', function () {
    if (!posterDataUrl) return;
    var isMobileWebView = /Android|iPhone|iPad|iPod|Mobile|BiliApp|MicroMessenger/i.test(navigator.userAgent || '');
    var a = document.createElement('a');
    a.href = posterDataUrl;
    a.download = '2026-annual-gacha-' + currentPackRoll.mainCard.id + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(isMobileWebView ? '已尝试保存 · 如未弹出请直接长按上方海报' : '已下载 PNG 结案单海报');
  });

  againBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    sound.call('click');
    currentPackRoll = rollPackFromAnswers();
    enterFreshPack(currentPackRoll);
  });
  quizAgainBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    sound.call('click');
    cards.forEach(function (c) { c.el.remove(); });
    cards = [];
    closeInspect();
    bottomChrome.hidden = true;
    quizOverlay.hidden = false;
    appMode = 'quiz';
    qIndex = 0;
    answers = {};
    renderQuiz();
  });
  recalibrateBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    sound.call('click');
    cards.forEach(function (c) { c.el.remove(); });
    cards = [];
    closeInspect();
    bottomChrome.hidden = true;
    landingOverlay.hidden = true;
    quizOverlay.hidden = false;
    appMode = 'quiz';
    qIndex = 0;
    answers = {};
    renderQuiz();
  });

  // 检查面板按钮
  $('#closeInspectBtn').addEventListener('click', function () {
    sound.call('click');
    if (showcaseCard) { dismissShowcaseCard(); return; }
    if (inspectMode === 'inspect') exitInspectTo('overview');
    else closeInspect();
  });
  $('#prevCardBtn').addEventListener('click', function () {
    if (inspectMode === 'reveal') { stepReveal(inspectIndex - 1); return; }
    if (inspectSequence.length && zoomedCard) {
      var i2 = inspectSequence.indexOf(zoomedCard);
      if (i2 > 0) openInspect(inspectSequence[i2 - 1]);
    }
  });
  $('#nextCardBtn').addEventListener('click', function () {
    if (inspectMode === 'reveal') { stepReveal(inspectIndex + 1); return; }
    if (inspectSequence.length && zoomedCard) {
      var i2 = inspectSequence.indexOf(zoomedCard);
      if (i2 >= 0 && i2 < inspectSequence.length - 1) openInspect(inspectSequence[i2 + 1]);
    }
  });

  // 撕包拖拽与弹性回弹
  grabZone.addEventListener('pointerdown', function (e) {
    if (appMode !== 'pack' || (e.button !== undefined && e.button !== 0) || dragSession) return;
    hideTearGuide(true);
    if (stageState === 'enter') {
      clearTimeout(enterTimer); stageState = 'idle';
      squeezeSpring.v -= 6;
      Object.keys(packPose).forEach(function (k) { packPose[k].configure(0.28, 0.25); });
    }
    if (stageState !== 'idle') return;
    if (grabZone.setPointerCapture) try { grabZone.setPointerCapture(e.pointerId); } catch (err) {}
    sound.call('grab');
    dragSession = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: tearState.p.to, moved: false, dy: 0, steer: 0 };
  });
  grabZone.addEventListener('pointermove', function (e) {
    if (!dragSession || e.pointerId !== dragSession.id || stageState !== 'idle') return;
    if (e.pointerType === 'mouse' && !e.buttons) { endDrag(e); return; }
    var dx = e.clientX - dragSession.x0;
    var dy = e.clientY - dragSession.y0;
    if (!dragSession.moved) {
      if (Math.sqrt(dx * dx + dy * dy) < 12) return;
      dragSession.moved = true;
      tearState.p.configure(0.1);
      pack.classList.add('tugging');
    }
    if (tearState.p.to === 0) {
      dragSession.dy = dy;
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 0.45) return;
      tearState.dir = dx < 0 ? -1 : 1;
      dragSession.y0 = e.clientY;
      dy = 0;
    }
    activateTearingFeedback();
    var deltaP = (dragSession.p0 ? Math.abs(dx) : dx * tearState.dir) / (packWidth * 0.52);
    tearState.p.to = clamp(dragSession.p0 + deltaP, tearState.p.to, 1);
    tearState.zAngle.to = 6 + tearState.p.to * 14 + clamp(-dy * 0.16, -6, 22);
    tearState.xAngle.to = -(6 + tearState.p.to * 14) - clamp(-dy * 0.16, 0, 16);
    var targetSteer = clamp(dy / Math.max(60, Math.abs(dx)), -0.7, 0.7) * (packWidth / packHeight);
    dragSession.steer += (targetSteer - dragSession.steer) * 0.3;
    steerRemainingTear(dragSession.steer, tearState.p.x, tearState.dir);
  });
  function endDrag(e) {
    if (!dragSession || (e && e.pointerId !== undefined && e.pointerId !== dragSession.id)) return;
    didDragMove = dragSession.moved;
    dragSession = null;
    if (!didDragMove || stageState !== 'idle') return;
    if (tearState.p.to >= 0.35) { autoCompleteTear(0.18); return; }
    recoilCount += 1;
    sound.call(pack.classList.contains('wincing') ? 'relief' : 'boing');
    pack.classList.remove('tearing', 'wincing', 'tugging');
    tearState.zAngle.to = 2 + tearState.p.to * 8;
    tearState.xAngle.to = -tearState.p.to * 11;
    tearState.zAngle.v -= 220;
    tearState.xAngle.v += 160;
    tearBtn.hidden = false;
    bottomChrome.hidden = false;
    gestureHint.classList.add('hidden');
    syncDockVisibility();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (evt) { grabZone.addEventListener(evt, endDrag); });
  grabZone.addEventListener('click', function (e) {
    if (didDragMove && e.detail) { didDragMove = false; return; }
    if (appMode !== 'pack') return;
    if (stageState === 'enter') { clearTimeout(enterTimer); stageState = 'idle'; }
    if (stageState !== 'idle') return;
    if (!tearState.p.to) tearState.dir = 1;
    activateTearingFeedback();
    autoCompleteTear(tearState.p.to ? 0.18 : 0.36);
  });

  // 逐张翻卡 / 3D 检视的横扫手势
  function bindSwipe() {
    var area = scene;
    var sw = null;
    area.addEventListener('pointerdown', function (e) {
      if (inspectMode === 'reveal' || inspectMode === 'inspect') {
        sw = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      }
    });
    area.addEventListener('pointerup', function (e) {
      if (!sw || e.pointerId !== sw.id) return;
      var dx = e.clientX - sw.x;
      var dy = e.clientY - sw.y;
      sw = null;
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 0.6) return;
      suppressClickUntil = Date.now() + 420;
      if (inspectMode === 'reveal') {
        stepReveal(inspectIndex + (dx < 0 ? 1 : -1));
      } else if (inspectMode === 'inspect' && zoomedCard) {
        var i2 = inspectSequence.indexOf(zoomedCard);
        var ni = i2 + (dx < 0 ? 1 : -1);
        if (ni >= 0 && ni < inspectSequence.length) openInspect(inspectSequence[ni]);
      }
    });
    area.addEventListener('pointercancel', function () { sw = null; });
  }

  global.addEventListener('click', function () {
    if (showcaseCard) dismissShowcaseCard();
  });
  global.addEventListener('pointermove', function (e) {
    var vx = Math.abs(e.clientX - pointer.prevX);
    pointer.prevX = e.clientX; pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; pointer.isTouch = e.pointerType !== 'mouse';
    if (appMode === 'pack' && stageState === 'idle' && !dragSession && tearState.p.to === 0 && binderModal.hidden && posterModal.hidden) {
      if (vx > 34) {
        pointerShakeEnergy += vx;
        if (pointerShakeEnergy > 280) { pointerShakeEnergy = 0; shakePackPeek(); }
      }
    }
  });
  global.addEventListener('pointerdown', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.prevX = e.clientX; pointer.inside = true; pointer.down = true; pointer.isTouch = e.pointerType !== 'mouse'; pointer.tapped = true; });
  global.addEventListener('pointerup', function () { pointer.down = false; });
  global.addEventListener('pointercancel', function () { pointer.down = false; });
  global.addEventListener('resize', function () {
    if (!global.innerWidth || !global.innerHeight) return;
    measureStage();
    if (stageState === 'idle' && tearState.p.x > 0) updateTearClips(Math.min(1, tearState.p.x));
    if (inspectMode === 'reveal') {
      inspectSequence.forEach(function (c) { if (!c.zoomed) c.fan = computeSinglePose(c); });
      layoutRevealStage();
    } else if (inspectMode === 'overview') {
      cards.forEach(function (c) { c.fan = computeFanSlot(c); });
    }
  });

  // ============== 主渲染循环 ==============
  function tick(nowMs) {
    var dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
    lastFrameMs = nowMs;
    if (appMode === 'quiz' || (!binderModal.hidden || !posterModal.hidden) && !showcaseCard) {
      requestAnimationFrame(tick);
      return;
    }
    clockSec += dt;
    pointerShakeEnergy *= Math.exp(-dt * 4.5);

    var motionScale = prefersReducedMotion ? 0 : 1;
    var isBeingTorn = pack.classList.contains('tearing');
    var verticalTug = motionScale && dragSession && dragSession.moved && !tearState.p.to
      ? (dragSession.dy >= 0 ? 1 : -1) * 160 * (1 - 1 / (1 + Math.abs(dragSession.dy) / 160)) : 0;

    squeezeSpring.to = verticalTug ? -Math.abs(verticalTug) / 90 : isBeingTorn && stageState === 'idle' ? motionScale : 0;

    if (stageState === 'enter' || stageState === 'idle') {
      var dragDamp = dragSession && dragSession.moved ? 0.25 : 1;
      var tiltFactor = dragDamp * (prefersReducedMotion ? 0.5 : 1);
      var nx = pointer.inside ? clamp((pointer.x / global.innerWidth) * 2 - 1, -1, 1) : 0;
      var ny = pointer.inside ? clamp((pointer.y / global.innerHeight) * 2 - 1, -1, 1) : 0;
      packPose.y.to = Math.sin(clockSec * 1.4) * 7 * motionScale + verticalTug;
      packPose.ry.to = nx * 20 * tiltFactor;
      packPose.rx.to = -ny * 14 * tiltFactor - squeezeSpring.x * 6;
      packPose.rz.to = Math.sin(clockSec * 0.9) * 1.5 * motionScale - (isBeingTorn && tearState.p.x > 0 ? tearState.dir * tearState.p.x * 3 : 0);

      if (appMode === 'pack' && stageState === 'idle' && !dragSession && tearState.p.to < 1 && motionScale && clockSec > nextIdleNudgeSec) {
        packPose.rz.v += (Math.random() < 0.5 ? -1 : 1) * 60;
        if (tearState.p.to > 0) tearState.zAngle.v += 100;
        nextIdleNudgeSec = clockSec + rand(4.2, 7.0);
      }
    }

    var allSprings = [packPose.x, packPose.y, packPose.rx, packPose.ry, packPose.rz, tearState.p, tearState.zAngle, tearState.xAngle, squeezeSpring, tearGlowSpring];
    for (var ci = 0; ci < cards.length; ci++) {
      var cp = cards[ci].pose;
      allSprings.push(cp.x, cp.y, cp.z, cp.rx, cp.ry, cp.rz, cp.s, cards[ci].flip);
    }
    if (showcaseCard) Object.keys(showcaseCard.pose).forEach(function (k) { allSprings.push(showcaseCard.pose[k]); });

    var substeps = Math.min(4, Math.max(1, Math.ceil(dt * 120)));
    var subDt = dt / substeps;
    for (var s = 0; s < substeps; s++) for (var sp = 0; sp < allSprings.length; sp++) allSprings[sp].step(subDt);

    // 撕裂推进与火花
    if (stageState === 'idle' && tearState.p.x > 0) {
      var p = Math.min(1, tearState.p.x);
      var dp = p - tearState.prevP;
      tearState.prevP = p;
      sound.call('setRip', dp > 0 ? Math.pow(dp / Math.max(dt, 0.004) / 4, 0.6) : 0);
      if (dp > 0 && motionScale) {
        packPose.rz.v += rand(-1, 1) * Math.min(dp, 0.02) * 800;
        packPose.y.v += dp * 360;
        tearState.zAngle.v += dp * 260;
        squeezeSpring.v += dp * 16;
        sparkCarry += dp * 26;
        var emitCount = Math.min(4, Math.floor(sparkCarry));
        if (emitCount > 0) {
          sparkCarry -= emitCount;
          var tipX = tearState.dir > 0 ? p * 100 : 100 - p * 100;
          var tipY = tearYAt(tipX);
          var wpt = packLocalToStage(tipX, tipY, 8);
          var spt = stageToScreen(wpt[0], wpt[1], wpt[2]);
          emitScreenSparks(spt[0], spt[1], { count: emitCount, colors: ['#FFFFFF', '#D5D8DC', '#D99B26', '#DC4A2D'], speedMin: 70, speedMax: 240, gravity: 620, lifeMin: 0.2, lifeMax: 0.42, scaleMin: 0.5, scaleMax: 0.95 });
        }
      }
      if (Math.abs(dp) >= 0.002 || Math.abs(tearState.p.v) >= 0.004) updateTearClips(p);
      var breeze = dragSession ? 0 : motionScale * (Math.sin(clockSec * 5.3) + Math.sin(clockSec * 8.7) * 0.5);
      tearFlap.style.transform = 'rotateZ(' + ((tearState.zAngle.x + breeze) * tearState.dir) + 'deg) rotateX(' + (tearState.xAngle.x + breeze * 1.5) + 'deg)';
      if (p > 0.96 && tearState.p.to >= 1) triggerPackBurst();
    }

    if (stripFlight) {
      stripFlight.vy += 2600 * dt; stripFlight.x += stripFlight.vx * dt; stripFlight.y += stripFlight.vy * dt;
      stripFlight.rz += stripFlight.vrz * dt; stripFlight.rx += stripFlight.vrx * dt;
      tearFlap.style.transform = 'translate3d(' + stripFlight.x + 'px,' + stripFlight.y + 'px,0) rotateZ(' + (stripFlight.rz * tearState.dir) + 'deg) rotateX(' + stripFlight.rx + 'deg)';
      if (clockSec - openedAtSec > 1.6) { stripFlight = null; tearFlap.className = 'tear-flap'; }
    }

    if (stageState === 'open' && !packFall && !prefersReducedMotion && clockSec - openedAtSec > 0.02) {
      packFall = { y: 0, v: (1500 * packHeight) / 360 };
    }
    if (packFall && packFall.y < global.innerHeight) {
      packFall.v += 2800 * dt; packFall.y += packFall.v * dt; packPose.rz.to = tearState.dir * 9;
    }

    if (pack.style.visibility !== 'hidden') {
      var fallY = packFall ? packFall.y : 0;
      pack.style.transform = 'translate3d(' + packPose.x.x.toFixed(2) + 'px,' + (packPose.y.x + fallY).toFixed(2) + 'px,0) rotateX(' + packPose.rx.x.toFixed(2) + 'deg) rotateY(' + packPose.ry.x.toFixed(2) + 'deg) rotateZ(' + packPose.rz.x.toFixed(2) + 'deg) scale3d(' + (1 + 0.03 * squeezeSpring.x).toFixed(3) + ',' + (1 - 0.06 * squeezeSpring.x).toFixed(3) + ',1)';
      if (!packFall) {
        var gx = clamp(-packPose.ry.x * 0.12, -1.5, 3);
        var go = clamp(0.62 - packPose.ry.x * 0.01, 0.3, 1);
        if (Math.abs(gx - lastGlintX) > 0.03) { lastGlintX = gx; pack.style.setProperty('--glint-x', gx.toFixed(2)); }
        if (Math.abs(go - lastGlintOp) > 0.02) { lastGlintOp = go; pack.style.setProperty('--glint-op', go.toFixed(2)); }
      }
      if (fallY > global.innerHeight) pack.style.visibility = 'hidden';
    }

    groundShadow.style.transform = 'translate3d(' + packPose.x.x + 'px,' + (packHeight / 2 + 24) + 'px,0) scale(' + (1 - packPose.y.x / 300) + ')';
    groundShadow.style.opacity = String(stageState === 'enter' || stageState === 'idle' ? clamp(1 - Math.abs(packPose.x.x) / 300, 0, 1) : packFall ? clamp(1 - packFall.y / 160, 0, 1) : 0);

    if (stageState === 'open' && !orbitStartedAt && !prefersReducedMotion && cards.length && cards.every(function (c) { return c.phase === 'ejected'; })) {
      var mouthY = packPose.y.x + (packFall ? packFall.y : 0) + packHeight * (Math.max.apply(null, tearVertices.map(function (q) { return q[1]; })) / 100 - 0.5);
      if (cards.every(function (c) { return c.pose.y.x + packWidth * 1.176 * 0.36 < mouthY; })) beginFinalSequence();
    }

    // 进卡牌动效
    cards.forEach(function (c) {
      var p = c.pose;
      if (c.phase === 'inside' && !prefersReducedMotion && clockSec - openedAtSec > c.idx * 0.022) {
        c.phase = 'ejected'; p.s.to = 0.72; p.y.to = -packHeight * 0.12 - c.idx * 10; p.x.to = (c.idx - 2) * 46; p.z.to = 12 + (4 - c.idx) * 14; p.rz.to = (c.idx - 2) * 4; p.rx.to = 0; p.ry.to = 0;
      }
      if (c.phase === 'ejected' && !prefersReducedMotion) {
        // 弹射弧线
      }
    });

    // 逐张翻卡 / 检视阶段
    var hoveredTarget = null;
    var isPortrait = global.innerHeight > global.innerWidth * 1.15;
    pointer.tapped = false;

    cards.forEach(function (c) {
      var p = c.pose;
      if (!c.frontShown && c.flip.x < 90) { c.frontShown = true; c.el.classList.add('front-visible'); }

      if (inspectMode === 'inspect' && zoomedCard === c) {
        // 检视：指针 3D 倾斜驱动方块闪膜流动
        var vw = global.innerWidth, vh = global.innerHeight;
        var isN = vw < 520;
        var targetW = isN ? vw * 0.6 : 300;
        var s = targetW / (c.el.offsetWidth || 240);
        var baseY = isN ? -vh * 0.145 : -28;
        p.x.to = 0; p.y.to = baseY; p.z.to = 130; p.rz.to = 0; p.s.to = s;
        var hx = pointer.inside ? clamp((pointer.x / vw), 0, 1) : 0.5;
        var hy = pointer.inside ? clamp((pointer.y / vh), 0, 1) : 0.5;
        c.hx = hx; c.hy = hy;
        p.rx.to = (0.5 - hy) * 26; p.ry.to = (hx - 0.5) * 32;
      } else if (inspectMode === 'reveal') {
        var cur = inspectSequence[inspectIndex];
        if (c === cur) {
          var pose = c.fan;
          p.rx.to = 0; p.ry.to = c.flip.x === 180 ? 0 : (inspectSwipe && inspectSwipe.active ? 0 : 0);
          if (!prefersReducedMotion) p.rz.to = Math.sin(clockSec * 1.1) * 0.8;
        }
      } else if (inspectMode === 'overview' && c.phase === 'fanned') {
        var f = c.fan;
        var isHov = pointer.inside && hitTestCard(c);
        c.hovered = isHov;
        if (isHov) {
          c.hx = clamp((pointer.x - (global.innerWidth / 2 + f.x)) / 100 + 0.5, 0, 1);
          c.hy = clamp((pointer.y - (global.innerHeight * 0.42 + f.y + global.innerHeight * 0.08)) / 140 + 0.5, 0, 1);
        }
        var idle = Math.sin(clockSec * 0.9 + c.idx * 1.7) * 3 * motionScale;
        p.x.to = f.x; p.y.to = f.y + idle - (isHov ? 8 : 0); p.z.to = f.z + (isHov ? 40 : 0);
        p.rz.to = f.rz; p.s.to = f.s * (isHov ? 1.04 : 1);
        p.rx.to = isHov ? (0.5 - c.hy) * 22 : 0;
        p.ry.to = isHov ? (c.hx - 0.5) * 26 : 0;
        c.el.classList.toggle('hovered', isHov);
      }

      var tiltRy = p.ry.x + (c.phase === 'fanned' ? clamp(p.x.v * 0.008, -10, 10) : 0);
      var tiltRx = p.rx.x - clamp(p.y.v * 0.006, -8, 8);
      if (c.phase !== 'inside' && c.phase !== 'orbit' && c.phase !== 'ejected') {
        c.el.style.transform = 'translate3d(' + p.x.x + 'px,' + p.y.x + 'px,' + p.z.x + 'px) rotateZ(' + p.rz.x + 'deg) rotateX(' + tiltRx + 'deg) rotateY(' + (tiltRy + c.flip.x) + 'deg) scale(' + p.s.x + ')';
      } else if (c.phase === 'ejected' || c.phase === 'orbit') {
        c.el.style.transform = 'translate3d(' + p.x.x + 'px,' + p.y.x + 'px,' + p.z.x + 'px) rotateZ(' + p.rz.x + 'deg) rotateX(' + packPose.rx.x + 'deg) rotateY(' + (packPose.ry.x + c.flip.x) + 'deg) scale(' + p.s.x + ')';
      }
      if (c.frontShown) applyFoilTransform(c, clamp(tiltRy / 22, -1, 1), clamp(tiltRx / 22, -1, 1));
    });

    if (showcaseCard) {
      var scp = showcaseCard.pose;
      var sAct = pointer.inside;
      var hx2 = pointer.inside ? clamp(pointer.x / global.innerWidth, 0, 1) : 0.5;
      var hy2 = pointer.inside ? clamp(pointer.y / global.innerHeight, 0, 1) : 0.5;
      scp.rx.to = (0.5 - hy2) * 26; scp.ry.to = (hx2 - 0.5) * 32;
      showcaseCard.el.style.transform = 'translate3d(' + scp.x.x + 'px,' + scp.y.x + 'px,' + scp.z.x + 'px) rotateX(' + scp.rx.x + 'deg) rotateY(' + scp.ry.x + 'deg) scale(' + scp.s.x + ')';
      applyFoilTransform(showcaseCard, clamp(scp.ry.x / 22, -1, 1), clamp(scp.rx.x / 22, -1, 1));
    }

    // ---- Canvas FX ----
    var hasCanvasFx = shockRings.length > 0 || sparkParticles.length > 0 || confettiBits.length > 0 || glintBursts.length > 0;
    if (!hasCanvasFx) {
      if (confettiDirty) { ctx2d.setTransform(1, 0, 0, 1, 0, 0); ctx2d.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); confettiDirty = false; }
      if (confettiCanvas.classList.contains('is-bursting') && (stageState === 'spread' || stageState === 'reveal')) confettiCanvas.classList.remove('is-bursting');
      requestAnimationFrame(tick);
      return;
    }

    if (confettiDirty) { ctx2d.setTransform(1, 0, 0, 1, 0, 0); ctx2d.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); confettiDirty = false; }
    var dpr = confettiCanvas.width / Math.max(1, global.innerWidth);
    var originX = global.innerWidth / 2, originY = global.innerHeight * 0.42;
    var deg = Math.PI / 180;

    // 棱镜星芒爆发
    if (glintBursts.length) {
      glintBursts = glintBursts.filter(function (g) {
        g.age += dt;
        if (g.age < 0) return true;
        var u = g.age / g.life;
        if (u >= 1) return false;
        var ease = 1 - Math.pow(1 - u, 3);
        ctx2d.save();
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.translate(g.x, g.y);
        ctx2d.rotate(g.rot + u * 0.22);
        ctx2d.globalAlpha = Math.pow(1 - u, 1.5) * 0.9;
        ctx2d.fillStyle = g.color;
        var R = g.r * (0.5 + ease * 0.6), rIn = R * 0.22;
        ctx2d.beginPath();
        for (var k = 0; k < 16; k++) {
          var a = (k * Math.PI) / 8;
          var rad = k % 2 === 0 ? R : rIn;
          var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
          if (k === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
        }
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.restore();
        confettiDirty = true;
        return true;
      });
    }

    if (shockRings.length) {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      shockRings = shockRings.filter(function (ring) {
        ring.age += dt;
        if (ring.age < 0) return true;
        var u = ring.age / ring.life;
        if (u >= 1) return false;
        var ease = 1 - Math.pow(1 - u, 3);
        ctx2d.save();
        ctx2d.globalAlpha = Math.pow(1 - u, 1.6) * 0.85;
        ctx2d.strokeStyle = ring.color;
        ctx2d.lineWidth = Math.max(0.5, ring.width * (1 - u * 0.7));
        ctx2d.beginPath();
        ctx2d.arc(ring.x, ring.y, ring.r0 + (ring.r1 - ring.r0) * ease, 0, Math.PI * 2);
        ctx2d.stroke();
        ctx2d.restore();
        confettiDirty = true;
        return true;
      });
    }

    if (sparkParticles.length) {
      sparkParticles = sparkParticles.filter(function (spx) {
        spx.age += dt;
        if (spx.age >= spx.life) return false;
        spx.vy += spx.gravity * dt;
        spx.vx *= 1 - Math.min(0.9, 2.4 * dt);
        spx.x += spx.vx * dt; spx.y += spx.vy * dt; spx.rot += spx.spin * dt;
        var u = spx.age / spx.life;
        var k = dpr * spx.scale * (1 - u * 0.65);
        var cr = Math.cos(spx.rot), sr = Math.sin(spx.rot);
        ctx2d.setTransform(k * cr, k * sr, -k * sr, k * cr, spx.x * dpr, spx.y * dpr);
        ctx2d.globalAlpha = Math.pow(1 - u, 1.25);
        ctx2d.fillStyle = spx.color;
        ctx2d.fill(STAR_SPARK_PATH);
        ctx2d.globalAlpha = 1;
        confettiDirty = true;
        return true;
      });
    }

    if (confettiBits.length) {
      confettiBits = confettiBits.filter(function (b) {
        if (b.age === undefined || (b.age += dt) < 0) return true;
        if (b.insidePouch) {
          b.ly -= ((b.upSpeed * dt) / packHeight) * 100;
          b.rot += b.spin * dt;
          if (b.ly > tearYAt(b.lx)) return true;
          var wp = packLocalToStage(b.lx, b.ly, b.lz, true);
          b.x = wp[0]; b.y = wp[1]; b.z = wp[2];
          b.insidePouch = false; b.age = 0; b.rot0 = b.rot;
          b.vx = Math.sin(b.spreadAngle) * b.burstSpeed;
          b.vy = -Math.cos(b.spreadAngle) * b.burstSpeed;
          b.vz = rand(0, 150);
        }
        b.z += b.vz * dt; b.vy += 2400 * dt; b.vx += (Math.sin(b.phase) * b.flutterAmp + b.driftX) * dt;
        var spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        var drag = 1 / (1 + b.dragCoeff * Math.min(1, 0.06 + b.age / 0.45) * spd * dt);
        var tr = 0.35 + spd / 800;
        b.vx *= drag; b.vy *= drag; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.spin * tr * dt; b.phase += 7 * tr * dt;
        if (b.y >= global.innerHeight / 2 + 40) return false;
        var persp = 1400 / (1400 - b.z);
        var k = dpr * persp * b.scale;
        var cr = Math.cos(b.rot * deg), sr = Math.sin(b.rot * deg);
        var fs = Math.cos((b.rot - b.rot0) * 0.7 * deg);
        ctx2d.setTransform(k * cr, k * sr, -k * sr * fs, k * cr * fs, (originX + b.x * persp) * dpr, (originY + (global.innerHeight * 0.08 + b.y) * persp) * dpr);
        ctx2d.fillStyle = b.color;
        ctx2d.fill(CONFETTI_SHAPES[b.shapeIdx]);
        confettiDirty = true;
        return true;
      });
    }

    requestAnimationFrame(tick);
  }

  function hitTestCard(c) {
    var f = c.fan;
    if (!f) return false;
    var cx = global.innerWidth / 2 + f.x;
    var cy = global.innerHeight * 0.42 + f.y + global.innerHeight * 0.08;
    var w = 240 * f.s, h = 360 * f.s;
    return pointer.x >= cx - w / 2 && pointer.x <= cx + w / 2 && pointer.y >= cy - h / 2 && pointer.y <= cy + h / 2;
  }

  // ============== 只读状态探针（自动化验收） ==============
  global.__gachaV5 = {
    getState: function () {
      return {
        appMode: appMode, stageState: stageState, inspectMode: inspectMode,
        tearTarget: tearState.p.to, tearPos: tearState.p.x, recoilCount: recoilCount,
        cardsCount: cards.length, revealedCount: cards.filter(function (c) { return c.revealed; }).length,
        zoomed: !!zoomedCard, inspectIndex: inspectIndex,
        mainCard: currentPackRoll ? currentPackRoll.mainCard.name : null,
        mainRarity: currentPackRoll ? currentPackRoll.mainCard.rarity : null,
        mode: currentPackRoll ? currentPackRoll.mode : null,
        isPityPack: currentPackRoll ? currentPackRoll.isPityPack : false,
        pityMissCount: binderState.pityMissCount, pityTriggered: binderState.pityTriggered,
        packsOpened: binderState.packsOpened, ownedCount: Object.keys(binderState.owned).length
      };
    },
    computeCountdown: computeCountdown
  };

  bakeNoiseTextures();
  if (global.GachaPoster && global.GachaPoster.preload) global.GachaPoster.preload(DATA.CARDS);
  bindSwipe();
  measureStage();
  updateBinderHud();
  startCountdownTicker();
  enterFreshPack(null);
  requestAnimationFrame(tick);
})(window);
