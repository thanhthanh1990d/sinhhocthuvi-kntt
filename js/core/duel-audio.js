/* =====================================================================
 * APP_DUEL_AUDIO — Nhạc nền BGM & SFX 100% Offline bằng Web Audio API
 *   - 4 trạng thái BGM: 'none' | 'lobby' | 'countdown' | 'battle'
 *   - SFX độc lập (không phụ thuộc APP_CLASSROOM_TOOLS)
 *   - Lưu tùy chọn bật/tắt & âm lượng vào localStorage (sh12_duel_audio_v1)
 * ===================================================================== */
(function () {
  const STORE_KEY = 'sh12_duel_audio_v1';

  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let currentMood = 'none';
  let stepTimer = null;
  let stepIdx = 0;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          bgmOn: p.bgmOn !== false,
          sfxOn: p.sfxOn !== false,
          volume: Math.max(0, Math.min(1, Number.isFinite(Number(p.volume)) ? Number(p.volume) : 0.45))
        };
      }
    } catch (e) {}
    return { bgmOn: true, sfxOn: true, volume: 0.45 };
  }

  let prefs = loadPrefs();

  function savePrefs() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function ensureCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      masterGain.gain.value = prefs.volume;
      bgmGain.gain.value = prefs.bgmOn ? 0.42 : 0;
      sfxGain.gain.value = prefs.sfxOn ? 0.9 : 0;
      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function tone(freq, dur, type, gainVal, bus, delaySec = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c || !bus) return;
    const now = c.currentTime + delaySec;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.015, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function noiseBurst(dur, gainVal, bus, filterFreq = 4500, delaySec = 0) {
    const c = ensureCtx();
    if (!c || !bus) return;
    const now = c.currentTime + delaySec;
    const bufSize = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(bus);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function stopLoop() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
  }

  /* ---------------- BGM SEQUENCERS ---------------- */
  // Lobby: Emerald Synth Pulse (Am - F - C - G, chill anticipatory vibe, 96 BPM 8th notes)
  const LOBBY_ROOTS = [45, 45, 41, 41, 48, 48, 43, 43];
  const LOBBY_ARP = [
    [57, 60, 64, 67], [57, 60, 64, 69],
    [53, 57, 60, 64], [53, 57, 60, 65],
    [60, 64, 67, 72], [60, 64, 67, 71],
    [55, 59, 62, 67], [55, 59, 62, 69]
  ];

  // Battle: High-energy Bio Quiz Beat (Em - C - D - Bm, 128 BPM 16th/8th groove)
  const BATTLE_BASS = [40, 40, 40, 43, 48, 48, 48, 47, 50, 50, 50, 48, 47, 47, 43, 42];
  const BATTLE_LEAD = [64, 0, 67, 71, 64, 67, 72, 0, 74, 0, 71, 67, 66, 0, 64, 62];

  function playLobbyStep() {
    if (!prefs.bgmOn || !bgmGain) return;
    const bar = Math.floor(stepIdx / 4) % 8;
    const beat = stepIdx % 4;
    if (beat === 0) {
      tone(midiToFreq(LOBBY_ROOTS[bar]), 0.9, 'sine', 0.22, bgmGain);
      tone(midiToFreq(LOBBY_ROOTS[bar] + 12), 0.7, 'triangle', 0.08, bgmGain);
    }
    const arpNote = LOBBY_ARP[bar][beat];
    tone(midiToFreq(arpNote), 0.34, 'triangle', 0.09, bgmGain);
    if (beat === 2) noiseBurst(0.03, 0.03, bgmGain, 6500);
    stepIdx += 1;
  }

  function playCountdownStep() {
    if (!prefs.bgmOn || !bgmGain) return;
    const rise = [52, 55, 59, 62, 64, 67, 71, 74];
    const n = rise[stepIdx % rise.length];
    tone(midiToFreq(n), 0.14, 'sawtooth', 0.07, bgmGain);
    if (stepIdx % 2 === 0) tone(midiToFreq(36), 0.16, 'sine', 0.24, bgmGain, 0, 48);
    stepIdx += 1;
  }

  function playBattleStep() {
    if (!prefs.bgmOn || !bgmGain) return;
    const i = stepIdx % 16;
    // Punchy kick on even beats
    if (i % 2 === 0) tone(135, 0.14, 'sine', 0.28, bgmGain, 0, 42);
    // Crisp hi-hat off-beats
    if (i % 2 === 1) noiseBurst(0.04, 0.055, bgmGain, 6000);
    if (i % 4 === 2) noiseBurst(0.08, 0.08, bgmGain, 2400);
    // Driving bassline
    tone(midiToFreq(BATTLE_BASS[i]), 0.2, 'triangle', 0.16, bgmGain);
    // Plucky melody lead
    const ln = BATTLE_LEAD[i];
    if (ln > 0) tone(midiToFreq(ln), 0.15, 'square', 0.045, bgmGain);
    stepIdx += 1;
  }

  function setMood(mood) {
    const next = mood || 'none';
    if (next === currentMood && (next === 'none' || stepTimer)) return;
    stopLoop();
    currentMood = next;
    stepIdx = 0;
    if (next === 'none') return;
    ensureCtx();
    if (!prefs.bgmOn) return;
    if (next === 'lobby') {
      playLobbyStep();
      stepTimer = setInterval(playLobbyStep, 310);
    } else if (next === 'countdown') {
      playCountdownStep();
      stepTimer = setInterval(playCountdownStep, 180);
    } else if (next === 'battle') {
      playBattleStep();
      stepTimer = setInterval(playBattleStep, 235);
    }
  }

  function sfx(type, arg = 0) {
    if (!prefs.sfxOn) return;
    ensureCtx();
    if (!sfxGain) return;
    if (type === 'tick') {
      tone(660, 0.08, 'triangle', 0.24, sfxGain);
    } else if (type === 'urgent') {
      tone(980, 0.07, 'square', 0.12, sfxGain);
    } else if (type === 'go') {
      tone(523.25, 0.12, 'triangle', 0.22, sfxGain, 0);
      tone(659.25, 0.12, 'triangle', 0.22, sfxGain, 0.05);
      tone(1046.5, 0.32, 'triangle', 0.28, sfxGain, 0.1);
    } else if (type === 'correct') {
      const bonus = Math.min(5, Number(arg) || 0) * 45;
      tone(587 + bonus, 0.09, 'triangle', 0.24, sfxGain, 0);
      tone(880 + bonus, 0.2, 'triangle', 0.24, sfxGain, 0.07);
    } else if (type === 'wrong') {
      tone(290, 0.16, 'sawtooth', 0.16, sfxGain, 0, 210);
      tone(215, 0.24, 'sawtooth', 0.16, sfxGain, 0.12, 165);
    } else if (type === 'timeout') {
      tone(340, 0.18, 'square', 0.12, sfxGain, 0, 240);
      tone(220, 0.25, 'square', 0.12, sfxGain, 0.15, 160);
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, idx === 3 ? 0.55 : 0.16, 'triangle', 0.24, sfxGain, idx * 0.11);
      });
      if (window.APP_FUN_FX && window.APP_FUN_FX.burstConfetti) {
        window.APP_FUN_FX.burstConfetti(95);
      }
    } else if (type === 'lose') {
      [440, 392, 349.23, 293.66].forEach((f, idx) => {
        tone(f, 0.24, 'triangle', 0.16, sfxGain, idx * 0.12);
      });
    } else if (type === 'join') {
      tone(660, 0.08, 'sine', 0.18, sfxGain, 0);
      tone(990, 0.14, 'sine', 0.18, sfxGain, 0.07);
    } else if (type === 'invite') {
      tone(740, 0.1, 'triangle', 0.22, sfxGain, 0);
      tone(988, 0.16, 'triangle', 0.22, sfxGain, 0.12);
      tone(740, 0.1, 'triangle', 0.16, sfxGain, 0.28);
    }
  }

  function toggleBgm() {
    prefs.bgmOn = !prefs.bgmOn;
    savePrefs();
    ensureCtx();
    if (bgmGain) bgmGain.gain.value = prefs.bgmOn ? 0.42 : 0;
    if (prefs.bgmOn && currentMood !== 'none') {
      const m = currentMood;
      currentMood = 'none';
      setMood(m);
    } else if (!prefs.bgmOn) {
      stopLoop();
    }
    return prefs.bgmOn;
  }

  function setVolume(v) {
    prefs.volume = Math.max(0, Math.min(1, Number(v)));
    savePrefs();
    if (masterGain) masterGain.gain.value = prefs.volume;
    return prefs.volume;
  }

  function getPrefs() {
    return { ...prefs };
  }

  window.APP_DUEL_AUDIO = {
    unlock: ensureCtx,
    setMood,
    stop: () => setMood('none'),
    sfx,
    toggleBgm,
    setVolume,
    getPrefs
  };
})();
