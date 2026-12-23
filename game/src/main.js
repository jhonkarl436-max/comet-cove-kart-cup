import { createInput } from './input.js';
import { createRace, stepRace, standings } from './world.js';
import { draw } from './render.js';
import { applyShot } from './shots.js';
import { TRACKS, CUP_POINTS } from './config.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const statusEl = document.getElementById('status');

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = parseInt(params.get('seed') || '1', 10);

  let W = window.innerWidth;
  let H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.scale(dpr, dpr);

  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);
  });

  const input = createInput();

  let trackIdx = 0;
  let cupPoints = [0, 0, 0, 0, 0, 0, 0, 0];
  let screen = 'menu'; // menu, race, results
  let state = createRace(trackIdx, seed, cupPoints);

  const ui = {
    screen: 'menu',
    menuTrack: 0,
    cupPoints,
    time: 0,
    footer: ''
  };

  // Shot mode setup
  let isShotMode = false;
  if (shot) {
    isShotMode = true;
    let shotTrackIdx = 0;
    if (shot === 'race') shotTrackIdx = 3;   // aurora_ridge (NEW track)
    if (shot === 'item') shotTrackIdx = 4;   // sunbaked_dunes (NEW track)
    if (shot === 'finish') shotTrackIdx = 5; // neon_skyline (NEW track)
    trackIdx = shotTrackIdx;
    ui.menuTrack = trackIdx;

    if (shot === 'finish') {
      cupPoints = [...CUP_POINTS];
      ui.cupPoints = cupPoints;
    }

    state = createRace(trackIdx, seed, cupPoints);
    applyShot(state, shot);

    if (shot === 'grid') {
      screen = 'menu';
      ui.screen = 'menu';
    } else if (shot === 'finish') {
      screen = 'results';
      ui.screen = 'results';
      ui.footer = 'PRESS ENTER TO CONTINUE';
    } else {
      screen = 'race';
      ui.screen = 'race';
    }
  }

  // Web Audio Synth
  let audioCtx = null;
  let engineOsc = null;
  let engineGain = null;

  function initAudio() {
    if (audioCtx) return;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = audioCtx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(60, audioCtx.currentTime);

      engineGain = audioCtx.createGain();
      engineGain.gain.setValueAtTime(0.03, audioCtx.currentTime);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, audioCtx.currentTime);

      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      engineOsc.start();
    } catch (e) {
      console.warn("WebAudio init error:", e);
    }
  }

  function playBeep(freq = 440, duration = 0.15, type = 'sine') {
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  function playFanfare() {
    if (!audioCtx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((n, idx) => {
        setTimeout(() => playBeep(n, 0.3, 'triangle'), idx * 200);
      });
    } catch (e) {}
  }

  window.addEventListener('keydown', () => {
    initAudio();
  }, { once: true });

  let lastTime = performance.now();
  let accumulator = 0;
  const fixedDt = 1 / 60;
  let prevMsg = '';

  function gameLoop(timestamp) {
    const frameDt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    ui.time += frameDt;

    // Handle inputs for menu / results / global shortcuts
    if (screen === 'menu') {
      if (input.consume('ArrowLeft') || input.consume('KeyA')) {
        ui.menuTrack = (ui.menuTrack - 1 + TRACKS.length) % TRACKS.length;
        trackIdx = ui.menuTrack;
        state = createRace(trackIdx, seed, cupPoints);
        playBeep(300, 0.1);
      }
      if (input.consume('ArrowRight') || input.consume('KeyD')) {
        ui.menuTrack = (ui.menuTrack + 1) % TRACKS.length;
        trackIdx = ui.menuTrack;
        state = createRace(trackIdx, seed, cupPoints);
        playBeep(400, 0.1);
      }
      if (input.consume('Digit1') || input.consume('Numpad1')) {
        ui.menuTrack = 0; trackIdx = 0; state = createRace(0, seed, cupPoints); playBeep(350, 0.1);
      }
      if (input.consume('Digit2') || input.consume('Numpad2')) {
        ui.menuTrack = 1; trackIdx = 1; state = createRace(1, seed, cupPoints); playBeep(450, 0.1);
      }
      if (input.consume('Digit3') || input.consume('Numpad3')) {
        ui.menuTrack = 2; trackIdx = 2; state = createRace(2, seed, cupPoints); playBeep(550, 0.1);
      }

      if (input.consume('Enter') || input.consume('Space')) {
        screen = 'race';
        ui.screen = 'race';
        state = createRace(trackIdx, seed, cupPoints);
        playBeep(600, 0.2, 'triangle');
      }
    } else if (screen === 'race') {
      if (input.consume('KeyR')) {
        state = createRace(trackIdx, seed, cupPoints);
        playBeep(200, 0.1);
      }
      if (input.consume('KeyM')) {
        screen = 'menu';
        ui.screen = 'menu';
        state = createRace(trackIdx, seed, cupPoints);
        playBeep(250, 0.1);
      }

      if (!isShotMode) {
        accumulator += frameDt;
        while (accumulator >= fixedDt) {
          stepRace(state, input.state, fixedDt);
          accumulator -= fixedDt;
        }
      }

      if (state.phase === 'results' && screen !== 'results') {
        screen = 'results';
        ui.screen = 'results';
        ui.footer = trackIdx < 2 ? 'ENTER: NEXT RACE' : 'ENTER: NEW CUP';
        playFanfare();
      }
    } else if (screen === 'results') {
      if (input.consume('Enter') || input.consume('Space')) {
        if (trackIdx < 2) {
          trackIdx++;
          ui.menuTrack = trackIdx;
          screen = 'menu';
          ui.screen = 'menu';
          state = createRace(trackIdx, seed, cupPoints);
        } else {
          // Reset cup
          trackIdx = 0;
          ui.menuTrack = 0;
          cupPoints = [0, 0, 0, 0, 0, 0, 0, 0];
          ui.cupPoints = cupPoints;
          screen = 'menu';
          ui.screen = 'menu';
          state = createRace(trackIdx, seed, cupPoints);
        }
        playBeep(500, 0.2);
      }
    }

    // Audio engine pitch update
    if (audioCtx && engineOsc && state && state.karts && state.karts[0]) {
      try {
        const speed = Math.abs(state.karts[0].speed);
        const freq = 50 + (speed / 350) * 220;
        engineOsc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.1);
      } catch (e) {}
    }

    // Beep on message change
    if (state && state.message && state.message !== prevMsg) {
      if (state.message === '3' || state.message === '2' || state.message === '1') {
        playBeep(440, 0.1);
      } else if (state.message === 'GO!') {
        playBeep(880, 0.3, 'triangle');
      }
      prevMsg = state.message;
    }

    // Update screen reader status line
    const player = state && state.karts && state.karts[0] ? state.karts[0] : null;
    if (player && statusEl) {
      statusEl.textContent = `Lap ${player.lap}/${TRACKS[trackIdx].laps}, Position ${player.place}/8. ${state.message || ''}`;
    }

    // Draw
    ctx.clearRect(0, 0, W, H);
    ui.screen = screen;
    draw(ctx, W, H, state, ui);

    input.clearFrame();
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
