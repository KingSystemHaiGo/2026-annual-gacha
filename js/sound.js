/**
 * 实时 Web Audio 声效合成器（改编自 prism-holo-pack src/sound.js，MIT License）
 * 零外部音频文件：铝箔揉捏、随手速变调撕纸音、摇包微响、悬念风铃与五阶稀有度翻牌和弦。
 * 已转为经典 IIFE 脚本 + ES2017，无 localStorage 硬依赖。
 */
(function (global) {
  'use strict';

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function pentatonicFreq(step) {
    var scale = [0, 2, 4, 7, 9];
    var octave = Math.floor(step / 5);
    var midi = 72 + octave * 12 + scale[((step % 5) + 5) % 5];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function createSoundController(initialMuted) {
    var ctx = null;
    var api = null;
    var muted = !!initialMuted;

    function makePanner(c) {
      if (typeof c.createStereoPanner === 'function') {
        return c.createStereoPanner();
      }
      var pass = c.createGain();
      pass.pan = {
        value: 0,
        setValueAtTime: function () {},
        linearRampToValueAtTime: function () {}
      };
      return pass;
    }

    function initAudio() {
      if (api) {
        if (ctx && ctx.state === 'suspended' && ctx.resume) {
          ctx.resume().catch(function () {});
        }
        return;
      }
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        try {
          ctx = new AudioCtx({ latencyHint: 'interactive' });
        } catch (e0) {
          ctx = new AudioCtx();
        }
        var sr = ctx.sampleRate;
        var now = function () { return ctx.currentTime; };

        var master = ctx.createGain();
        var compressor = typeof ctx.createDynamicsCompressor === 'function' ? ctx.createDynamicsCompressor() : ctx.createGain();
        if (compressor.threshold) {
          compressor.threshold.value = -10;
          compressor.knee.value = 6;
          compressor.ratio.value = 8;
          compressor.attack.value = 0.002;
          compressor.release.value = 0.1;
        }

        var reverb = typeof ctx.createConvolver === 'function' ? ctx.createConvolver() : null;
        var wet = ctx.createGain();
        wet.gain.value = 0.28;
        master.gain.value = muted ? 0 : 0.78;

        master.connect(compressor);
        compressor.connect(ctx.destination);
        if (reverb) {
          reverb.connect(wet);
          wet.connect(master);
        }

        var buildBuffer = function (channels, seconds, filler) {
          var buf = ctx.createBuffer(channels, Math.floor(seconds * sr), sr);
          for (var ch = 0; ch < channels; ch++) filler(buf.getChannelData(ch));
          return buf;
        };

        var whiteNoise = buildBuffer(1, 2.0, function (data) {
          for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        });

        var foilCrackle = buildBuffer(1, 2.0, function (data) {
          for (var n = 0; n < 880; n++) {
            var offset = Math.floor(Math.random() * (data.length - 380));
            var amp = Math.pow(Math.random(), 2.9) * (Math.random() < 0.5 ? -1 : 1);
            var span = 28 + Math.floor(Math.random() * 240);
            for (var i = 0; i < span; i++) {
              data[offset + i] += amp * (Math.random() * 2 - 1) * Math.exp((-i / span) * 4.8);
            }
          }
        });

        if (reverb) {
          reverb.buffer = buildBuffer(2, 0.85, function (data) {
            var lp = 0;
            for (var i = 0; i < data.length; i++) {
              var u = i / data.length;
              lp += (Math.random() * 2 - 1 - lp) * (0.48 - 0.4 * u);
              data[i] = lp * Math.pow(1 - u, 3);
            }
          });
        }

        var route = function (node, sendLevel) {
          node.connect(master);
          if (reverb && sendLevel > 0) {
            var send = ctx.createGain();
            send.gain.value = sendLevel;
            node.connect(send);
            send.connect(reverb);
          }
        };

        var envelope = function (param, start, peak, attack, duration) {
          param.setValueAtTime(0.0001, start);
          param.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
          param.exponentialRampToValueAtTime(0.0001, start + duration);
        };

        var playFilteredNoise = function (opts) {
          var o = opts || {};
          var at = o.at !== undefined ? o.at : now();
          var dur = o.dur !== undefined ? o.dur : 0.15;
          var gainVal = o.gain !== undefined ? o.gain : 0.1;
          var attack = o.attack !== undefined ? o.attack : 0.004;
          var panStart = o.panStart || 0;
          var panEnd = o.panEnd || 0;

          var src = ctx.createBufferSource();
          var filter = ctx.createBiquadFilter();
          var g = ctx.createGain();
          var panner = makePanner(ctx);

          src.buffer = o.buffer || whiteNoise;
          src.loop = true;
          filter.type = o.filterType || 'bandpass';
          filter.Q.value = o.q !== undefined ? o.q : 0.9;
          filter.frequency.setValueAtTime(o.freqStart || 1200, at);
          filter.frequency.exponentialRampToValueAtTime(Math.max(40, o.freqEnd || 2400), at + dur);

          if (o.smoothBell && typeof Float32Array !== 'undefined') {
            var curve = new Float32Array(40);
            for (var i = 0; i < 40; i++) {
              curve[i] = gainVal * Math.pow(Math.sin((Math.PI * i) / 39), 2);
            }
            g.gain.setValueCurveAtTime(curve, at, dur);
          } else {
            envelope(g.gain, at, gainVal, attack, dur);
          }

          panner.pan.setValueAtTime(clamp(panStart, -1, 1), at);
          panner.pan.linearRampToValueAtTime(clamp(panEnd, -1, 1), at + dur);

          src.connect(filter);
          filter.connect(g);
          g.connect(panner);
          route(panner, o.send || 0);
          src.start(at, Math.random() * 1.5);
          src.stop(at + dur + 0.02);
        };

        var playToneContour = function (baseFreq, points, opts) {
          var o = opts || {};
          var at = o.at !== undefined ? o.at : now();
          var gainVal = o.gain !== undefined ? o.gain : 0.06;
          var attack = o.attack !== undefined ? o.attack : 0.008;
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          var panner = makePanner(ctx);
          var dur = points[points.length - 1][0] + 0.05;

          osc.type = o.wave || 'triangle';
          panner.pan.value = clamp(o.pan || 0, -1, 1);
          for (var i = 0; i < points.length; i++) {
            var sec = points[i][0];
            var mult = points[i][1];
            if (sec === 0) osc.frequency.setValueAtTime(baseFreq * mult, at);
            else osc.frequency.exponentialRampToValueAtTime(baseFreq * mult, at + sec);
          }
          envelope(g.gain, at, gainVal, attack, dur);

          if (o.vibrato && o.vibrato > 0) {
            var lfo = ctx.createOscillator();
            var lfoGain = ctx.createGain();
            lfo.frequency.value = 23;
            lfoGain.gain.value = baseFreq * o.vibrato;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start(at);
            lfo.stop(at + dur + 0.02);
          }

          osc.connect(g);
          g.connect(panner);
          route(panner, o.send !== undefined ? o.send : 0.25);
          osc.start(at);
          osc.stop(at + dur + 0.02);
        };

        var playBell = function (freq, opts) {
          var o = opts || {};
          var at = o.at !== undefined ? o.at : now();
          var gainVal = o.gain !== undefined ? o.gain : 0.09;
          var dur = o.dur !== undefined ? o.dur : 0.45;
          var g = ctx.createGain();
          var panner = makePanner(ctx);
          g.gain.value = gainVal;
          panner.pan.value = clamp(o.pan || 0, -1, 1);
          g.connect(panner);
          route(panner, o.send !== undefined ? o.send : 0.55);

          var harmonics = [[1, 1, 1], [3.95, 0.17, 0.22], [9.1, 0.05, 0.08]];
          for (var i = 0; i < harmonics.length; i++) {
            var osc = ctx.createOscillator();
            var og = ctx.createGain();
            var life = Math.max(0.03, dur * harmonics[i][2]);
            osc.frequency.value = freq * harmonics[i][0];
            envelope(og.gain, at, harmonics[i][1], 0.002, life);
            osc.connect(og);
            og.connect(g);
            osc.start(at);
            osc.stop(at + life + 0.02);
          }
        };

        var ripSource = ctx.createBufferSource();
        var ripBand = ctx.createBiquadFilter();
        var ripLowpass = ctx.createBiquadFilter();
        var ripGain = ctx.createGain();

        ripSource.buffer = foilCrackle;
        ripSource.loop = true;
        ripBand.type = 'bandpass';
        ripBand.Q.value = 0.65;
        ripLowpass.type = 'lowpass';
        ripLowpass.frequency.value = 6200;
        ripGain.gain.value = 0;

        ripSource.connect(ripBand);
        ripBand.connect(ripLowpass);
        ripLowpass.connect(ripGain);
        route(ripGain, 0.12);
        ripSource.start();

        var currentRip = 0;

        api = {
          setMuted: function (flag) {
            master.gain.setTargetAtTime(flag ? 0 : 0.78, now(), 0.015);
          },
          setRip: function (intensity) {
            var v = clamp(intensity, 0, 1);
            if (Math.abs(v - currentRip) < 0.01 && (v > 0 || currentRip === 0)) return;
            var t = now();
            var rising = v > currentRip;
            currentRip = v;
            ripGain.gain.setTargetAtTime(Math.pow(v, 0.8) * 0.16, t, rising ? 0.008 : 0.048);
            ripBand.frequency.setTargetAtTime(1750 + 2100 * v, t, 0.02);
            ripSource.playbackRate.setTargetAtTime(0.72 + 0.82 * v, t, 0.02);
          },
          grab: function () {
            playFilteredNoise({ buffer: foilCrackle, freqStart: 3100, freqEnd: 2100, q: 0.7, gain: 0.28, attack: 0.003, dur: 0.09 });
          },
          shake: function (maxRank) {
            var rk = maxRank || 2;
            var t = now();
            playFilteredNoise({ at: t, buffer: foilCrackle, freqStart: 2400, freqEnd: 3600, q: 0.8, gain: 0.22, attack: 0.005, dur: 0.11, panStart: -0.35, panEnd: 0.35 });
            playFilteredNoise({ at: t + 0.08, buffer: foilCrackle, freqStart: 3200, freqEnd: 2000, q: 0.8, gain: 0.18, attack: 0.005, dur: 0.1, panStart: 0.35, panEnd: -0.2 });
            if (rk >= 4) {
              playBell(pentatonicFreq(rk === 5 ? 12 : 9), { at: t + 0.06, gain: 0.048, dur: 0.45, send: 0.8 });
            }
          },
          ouch: function () {
            playToneContour(1220, [[0, 0.84], [0.05, 1.26], [0.13, 1.02]], { gain: 0.05, vibrato: 0.04 });
          },
          relief: function () {
            var t = now();
            playToneContour(880, [[0, 1.1], [0.24, 0.62]], { at: t, gain: 0.055, send: 0.42 });
            playFilteredNoise({ at: t, freqStart: 1500, freqEnd: 680, q: 0.6, gain: 0.032, attack: 0.02, dur: 0.25 });
          },
          boing: function () {
            playToneContour(330, [[0, 0.82], [0.05, 1.58], [0.12, 0.86], [0.21, 1.24], [0.3, 1]], { gain: 0.11, send: 0.2 });
          },
          burst: function (isGodPack) {
            var t = now();
            playFilteredNoise({ at: t, freqStart: 4800, freqEnd: 1750, q: 0.9, gain: 0.16, attack: 0.002, dur: 0.1 });
            playToneContour(310, [[0, 0.8], [0.05, 3.3]], { at: t, gain: 0.28, send: 0.15 });
            playFilteredNoise({ at: t + 0.01, freqStart: 520, freqEnd: 3300, q: 0.8, gain: 0.09, attack: 0.2, dur: 0.68, send: 0.6 });
            var bellCount = isGodPack ? 9 : 5;
            for (var i = 0; i < bellCount; i++) {
              var step = (isGodPack ? 9 : 7) + Math.floor(Math.random() * 6);
              playBell(pentatonicFreq(step), {
                at: t + 0.08 + i * 0.055,
                gain: 0.034,
                dur: 0.42,
                send: 0.85,
                pan: Math.random() * 1.4 - 0.7
              });
            }
          },
          swirl: function (duration) {
            playFilteredNoise({ freqStart: 720, freqEnd: 1850, q: 0.9, gain: 0.11, attack: duration * 0.38, dur: duration, send: 0.4, panStart: -0.65, panEnd: 0.55 });
          },
          cardLand: function (slotIndex) {
            var pan = (slotIndex - 2) * 0.18;
            playFilteredNoise({ freqStart: 2500, freqEnd: 1250, q: 0.6, gain: 0.065, attack: 0.002, dur: 0.05, panStart: pan, panEnd: pan });
          },
          cardTease: function (rarity, slotIndex) {
            var pan = (slotIndex - 2) * 0.18;
            var stepMap = { rare: 5, holo: 7, ultra: 9, secret: 11 };
            playBell(pentatonicFreq(stepMap[rarity] || 5), { gain: 0.024, dur: 0.28, send: 0.75, pan: pan });
          },
          cardFlip: function (rarity, slotIndex) {
            var t = now();
            var pan = (slotIndex - 2) * 0.18;
            playFilteredNoise({ at: t, freqStart: 900, freqEnd: 2900, q: 0.75, gain: 0.11, attack: 0.008, dur: 0.14, panStart: pan, panEnd: pan });
            if (rarity === 'common') {
              playToneContour(520, [[0, 0.92], [0.05, 1.08]], { at: t + 0.03, gain: 0.032, pan: pan, wave: 'sine' });
            } else if (rarity === 'rare') {
              playBell(pentatonicFreq(5), { at: t + 0.04, gain: 0.05, dur: 0.4, send: 0.6, pan: pan });
              playBell(pentatonicFreq(7), { at: t + 0.10, gain: 0.045, dur: 0.45, send: 0.65, pan: pan });
            } else if (rarity === 'holo') {
              [5, 7, 9].forEach(function (st, idx) {
                playBell(pentatonicFreq(st), { at: t + 0.03 + idx * 0.055, gain: 0.055, dur: 0.52, send: 0.75, pan: pan });
              });
            } else if (rarity === 'ultra') {
              playToneContour(196, [[0, 1], [0.22, 2]], { at: t, gain: 0.09, send: 0.5, pan: pan, wave: 'triangle' });
              [5, 7, 9, 12].forEach(function (st, idx) {
                playBell(pentatonicFreq(st), { at: t + 0.02 + idx * 0.055, gain: 0.072, dur: 0.7, send: 0.85, pan: pan });
              });
            } else if (rarity === 'secret') {
              playToneContour(164.8, [[0, 1], [0.32, 2.5]], { at: t, gain: 0.11, send: 0.6, pan: pan });
              playFilteredNoise({ at: t + 0.02, freqStart: 600, freqEnd: 4200, q: 0.9, gain: 0.09, attack: 0.08, dur: 0.55, send: 0.8 });
              [5, 7, 9, 11, 12, 14].forEach(function (st, idx) {
                playBell(pentatonicFreq(st), { at: t + 0.02 + idx * 0.05, gain: 0.076, dur: 0.85, send: 0.92, pan: clamp(pan + (idx - 2.5) * 0.12, -1, 1) });
              });
            }
          },
          cardHover: function (slotIndex) {
            var pan = (slotIndex - 2) * 0.18;
            playFilteredNoise({ filterType: 'lowpass', freqStart: 760, freqEnd: 480, q: 0.32, gain: 0.04, smoothBell: true, dur: 0.2, panStart: pan, panEnd: pan });
          },
          packArrive: function () {
            var t = now();
            playFilteredNoise({ at: t, freqStart: 900, freqEnd: 2550, gain: 0.06, attack: 0.28, dur: 0.72, send: 0.4, panStart: 0.7, panEnd: 0 });
            playFilteredNoise({ at: t + 0.70, buffer: foilCrackle, freqStart: 3000, freqEnd: 2150, q: 0.7, gain: 0.15, attack: 0.003, dur: 0.09 });
            playToneContour(pentatonicFreq(3), [[0, 0.9], [0.05, 1.03]], { at: t + 0.76, gain: 0.048 });
            playToneContour(pentatonicFreq(5), [[0, 0.9], [0.06, 1.03]], { at: t + 0.85, gain: 0.048 });
          },
          select: function (step) {
            var f = pentatonicFreq(3 + ((step || 0) % 6));
            playBell(f, { gain: 0.04, dur: 0.22, send: 0.35 });
          },
          click: function () {
            playToneContour(880, [[0, 0.9], [0.045, 1.14]], { gain: 0.04, send: 0 });
          }
        };
      } catch (e) {
        api = null;
      }
    }

    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (evt) {
      global.addEventListener(evt, initAudio, { capture: true, passive: true });
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && api) api.setRip(0);
    });

    return {
      isMuted: function () { return muted; },
      toggleMute: function () {
        initAudio();
        muted = !muted;
        if (api) {
          api.setMuted(muted);
          if (!muted) api.click();
        }
        return muted;
      },
      call: function (method) {
        var args = Array.prototype.slice.call(arguments, 1);
        try {
          if (api && typeof api[method] === 'function') {
            api[method].apply(api, args);
          }
        } catch (e) {}
      }
    };
  }

  global.GachaSound = { createController: createSoundController };
})(window);
