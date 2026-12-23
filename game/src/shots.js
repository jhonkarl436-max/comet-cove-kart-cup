import { standings, buildTrack } from './world.js';
import { CUP_POINTS, TRACKS } from './config.js';

export function applyShot(state, name) {
  if (name === 'grid') {
    const trackDef = TRACKS[0];
    state.trackIndex = 0;
    state.def = trackDef;
    state.track = buildTrack(trackDef);
    const samples = state.track.samples;
    const numKarts = state.karts.length;

    state.phase = 'countdown';
    state.countT = 2.4;
    state.message = '';
    const s0 = samples[0];
    state._cam = { x: s0.x, y: s0.y };
    for (let i = 0; i < numKarts; i++) {
      const k = state.karts[i];
      const row = Math.floor(i / 2);
      const col = i % 2;
      k.sampleIdx = 0;
      k._prevSampleIdx = 0;
      const colOffset = (col === 0 ? 1 : -1) * 45;
      const backDist = 28 + row * 52 + (col === 1 ? 22 : 0);
      k.x = s0.x - s0.tx * backDist + s0.nx * colOffset;
      k.y = s0.y - s0.ty * backDist + s0.ny * colOffset;
      k.angle = Math.atan2(s0.ty, s0.tx);
      k.lap = 1;
      k.progress = -row * 10;
      k.speed = 0;
      k.place = i + 1;
      k.finished = false;
    }
    standings(state);
  } else if (name === 'race') {
    // Crystal Cavern Grand Prix (new track, index 8)
    const trackDef = TRACKS[8];
    state.trackIndex = 8;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const total = state.track.total;
    const numKarts = state.karts.length;

    state.phase = 'race';
    state.time = 84.6;
    state.message = 'LAP 2';
    state.messageT = 2.0;

    const baseIdx = Math.floor(0.35 * nSamples) % nSamples;
    const player = state.karts[0];
    player.lap = 2;
    player.place = 3;
    player.bestLap = 56.4;
    player.trailCharge = 0.85; // Visibly charging comet trail meter
    player.driftCharge = 0.55; // Gold tier drift sparks / meter charging

    const ranks = [...state.karts];
    const otherKarts = ranks.filter(k => k !== player);
    const sortedRanks = [otherKarts[0], otherKarts[1], player, ...otherKarts.slice(2)];

    for (let r = 0; r < numKarts; r++) {
      const kart = sortedRanks[r];
      const offsetDist = (3 - r) * 26;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? 1 : -1) * (22 + (r % 3) * 8);

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 2;
      kart.progress = (kart.lap - 1) * total + s.s + (11 - r) * 8;
      kart.speed = 320 + (11 - r) * 2;
      kart.finished = false;
      kart.place = r + 1;
    }

    player.item = 'triple_boost';
    player.drift = 1;
    player.boostT = 1.8;
    player.speed = 330;
    player.place = 3;

    state.pickups = [
      { x: samples[Math.floor((baseIdx + 12) % nSamples)].x, y: samples[Math.floor((baseIdx + 12) % nSamples)].y, taken: false },
      { x: samples[Math.floor((baseIdx + 48) % nSamples)].x, y: samples[Math.floor((baseIdx + 48) % nSamples)].y, taken: false }
    ];

    sortedRanks[0].boostT = 0.9;
    state.projectiles.push({
      x: samples[(baseIdx + 18) % nSamples].x,
      y: samples[(baseIdx + 18) % nSamples].y,
      target: player,
      speed: 490,
      fromKart: sortedRanks[0]
    });

    for (let i = 0; i < 30; i++) {
      state.particles.push({
        x: player.x + (state.rng() - 0.5) * 45,
        y: player.y + (state.rng() - 0.5) * 45,
        vx: (state.rng() - 0.5) * 60,
        vy: (state.rng() - 0.5) * 60,
        life: 0.6,
        color: '#00FFFF',
        size: 5
      });
    }

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'item') {
    // Sakura Speedway (new track, index 9) with slingshot banner & new item
    const trackDef = TRACKS[9];
    state.trackIndex = 9;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const total = state.track.total;
    const numKarts = state.karts.length;

    state.phase = 'race';
    state.time = 154.2;
    state.message = 'COMET TRAIL CHARGED - SLINGSHOT!';
    state.messageT = 4.0;

    const baseIdx = Math.floor(0.72 * nSamples) % nSamples;
    const player = state.karts[0];
    player.lap = 3;
    player.place = 1;
    player.bestLap = 55.6;
    player.trailCharge = 1.0;
    player.boostT = 2.5;
    player.speed = 355;

    const ranks = [...state.karts];
    const otherKarts = ranks.filter(k => k !== player);
    const sortedRanks = [player, otherKarts[0], ...otherKarts.slice(1)];

    for (let r = 0; r < numKarts; r++) {
      const kart = sortedRanks[r];
      const offsetDist = (1 - r) * 28;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? -1 : 1) * (20 + (r % 3) * 8);

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 3;
      kart.progress = (kart.lap - 1) * total + s.s + (11 - r) * 8;
      kart.speed = 325;
      kart.finished = false;
      kart.place = r + 1;
    }

    player.item = 'comet_trail_charge'; // Readable item name and description

    state.pickups = [
      { x: samples[Math.floor((baseIdx + 15) % nSamples)].x, y: samples[Math.floor((baseIdx + 15) % nSamples)].y, taken: false },
      { x: samples[Math.floor((baseIdx + 55) % nSamples)].x, y: samples[Math.floor((baseIdx + 55) % nSamples)].y, taken: false }
    ];

    const rivalAhead = sortedRanks[1];
    rivalAhead.spinT = 0.8;

    for (let i = 0; i < 40; i++) {
      state.particles.push({
        x: player.x + (state.rng() - 0.5) * 60,
        y: player.y + (state.rng() - 0.5) * 60,
        vx: (state.rng() - 0.5) * 80,
        vy: (state.rng() - 0.5) * 80,
        life: 0.8,
        color: '#FFD700',
        size: 6
      });
    }

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'finish') {
    // Solar Eclipse Speedway (new track, index 11)
    const trackDef = TRACKS[11];
    state.trackIndex = 11;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const numKarts = state.karts.length;

    state.phase = 'results';
    state.time = 184.5;
    state.message = 'CHAMPIONSHIP FINISH!';
    state.messageT = 6.0;

    const player = state.karts[0];
    player.finished = true;
    player.finishTime = 178.4;
    player.lap = 3;
    player.place = 1;
    player.bestLap = 55.2;
    const sFinish = samples[12];
    player.x = sFinish.x;
    player.y = sFinish.y;
    player.angle = Math.atan2(sFinish.ty, sFinish.tx);

    for (let i = 1; i < numKarts; i++) {
      const k = state.karts[i];
      k.finished = true;
      k.finishTime = 178.4 + i * 0.8 + state.rng() * 0.4;
      k.lap = 3;
      k.place = i + 1;
      const sOff = samples[(12 + i * 5) % nSamples];
      k.x = sOff.x + sOff.nx * ((i % 2 === 0 ? 1 : -1) * 22);
      k.y = sOff.y + sOff.ny * ((i % 2 === 0 ? 1 : -1) * 22);
      k.angle = Math.atan2(sOff.ty, sOff.tx);
    }

    const finalStandings = standings(state);
    state.results = finalStandings;
    for (let i = 0; i < numKarts; i++) {
      const k = finalStandings[i];
      state.cupPoints[k.i] = CUP_POINTS[i] || 0;
    }

    // Confetti particles for podium celebration
    for (let i = 0; i < 90; i++) {
      state.particles.push({
        x: state.rng() * 1900,
        y: state.rng() * 1400,
        vx: (state.rng() - 0.5) * 50,
        vy: state.rng() * 70 + 20,
        life: 4.0 + state.rng() * 2.0,
        color: ['#FFD700', '#00FFFF', '#FF4500', '#9400D3', '#00FF00', '#FF69B4', '#38BDF8'][Math.floor(state.rng() * 7)],
        size: 5 + state.rng() * 6
      });
    }

    state._cam = { x: player.x, y: player.y };
  }

  return state;
}
