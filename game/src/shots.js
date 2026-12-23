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
    // Coral Bay Boardwalk (new track, index 6)
    const trackDef = TRACKS[6];
    state.trackIndex = 6;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const total = state.track.total;
    const numKarts = state.karts.length;

    state.phase = 'race';
    state.time = 74.3;
    state.message = 'LAP 2';
    state.messageT = 2.0;

    const baseIdx = Math.floor(0.32 * nSamples) % nSamples;
    const player = state.karts[0];
    player.lap = 2;
    player.place = 3;
    player.bestLap = 57.4;

    const ranks = [...state.karts];
    const otherKarts = ranks.filter(k => k !== player);
    const sortedRanks = [otherKarts[0], otherKarts[1], player, ...otherKarts.slice(2)];

    for (let r = 0; r < numKarts; r++) {
      const kart = sortedRanks[r];
      const offsetDist = (3 - r) * 25;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? 1 : -1) * (20 + (r % 3) * 7);

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 2;
      kart.progress = (kart.lap - 1) * total + s.s + (11 - r) * 8;
      kart.speed = 310 + (11 - r) * 2;
      kart.finished = false;
      kart.place = r + 1;
    }

    player.item = 'triple_boost';
    player.drift = 1;
    player.driftCharge = 0.9; // Gold tier drift sparks
    player.boostT = 1.5;
    player.speed = 325;
    player.place = 3;

    state.pickups = [
      { x: samples[Math.floor((baseIdx + 10) % nSamples)].x, y: samples[Math.floor((baseIdx + 10) % nSamples)].y, taken: false },
      { x: samples[Math.floor((baseIdx + 45) % nSamples)].x, y: samples[Math.floor((baseIdx + 45) % nSamples)].y, taken: false }
    ];

    sortedRanks[0].boostT = 0.8;
    state.projectiles.push({
      x: samples[(baseIdx + 15) % nSamples].x,
      y: samples[(baseIdx + 15) % nSamples].y,
      target: player,
      speed: 480,
      fromKart: sortedRanks[0]
    });

    for (let i = 0; i < 25; i++) {
      state.particles.push({
        x: player.x + (state.rng() - 0.5) * 40,
        y: player.y + (state.rng() - 0.5) * 40,
        vx: (state.rng() - 0.5) * 50,
        vy: (state.rng() - 0.5) * 50,
        life: 0.5,
        color: '#FFD700',
        size: 4
      });
    }

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'item') {
    // Verdant Volcano Rim (new track, index 7) with meteor_shower
    const trackDef = TRACKS[7];
    state.trackIndex = 7;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const total = state.track.total;
    const numKarts = state.karts.length;

    state.phase = 'race';
    state.time = 141.8;
    state.message = 'FINAL LAP!';
    state.messageT = 2.5;

    const baseIdx = Math.floor(0.68 * nSamples) % nSamples;
    const player = state.karts[0];
    player.lap = 3;
    player.place = 1;
    player.bestLap = 56.8;

    const ranks = [...state.karts];
    const otherKarts = ranks.filter(k => k !== player);
    const sortedRanks = [player, otherKarts[0], ...otherKarts.slice(1)];

    for (let r = 0; r < numKarts; r++) {
      const kart = sortedRanks[r];
      const offsetDist = (1 - r) * 25;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? -1 : 1) * (20 + (r % 3) * 7);

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 3;
      kart.progress = (kart.lap - 1) * total + s.s + (11 - r) * 8;
      kart.speed = 320;
      kart.finished = false;
      kart.place = r + 1;
    }

    player.item = 'meteor_shower';
    player.boostT = 1.2;

    state.pickups = [
      { x: samples[Math.floor((baseIdx + 12) % nSamples)].x, y: samples[Math.floor((baseIdx + 12) % nSamples)].y, taken: false },
      { x: samples[Math.floor((baseIdx + 50) % nSamples)].x, y: samples[Math.floor((baseIdx + 50) % nSamples)].y, taken: false }
    ];

    const rivalAhead = sortedRanks[1];
    rivalAhead.spinT = 1.0;

    const rivalShield = sortedRanks[2];
    rivalShield.shieldT = 4.0;

    state.frostPatches.push({
      x: player.x - Math.cos(player.angle) * 45,
      y: player.y - Math.sin(player.angle) * 45
    });

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'finish') {
    // Neon Skyline (index 5)
    const trackDef = TRACKS[5];
    state.trackIndex = 5;
    state.def = trackDef;
    state.track = buildTrack(trackDef);

    const samples = state.track.samples;
    const nSamples = samples.length;
    const numKarts = state.karts.length;

    state.phase = 'results';
    state.time = 186.4;
    state.message = 'FINISH!';
    state.messageT = 6.0;

    const player = state.karts[0];
    player.finished = true;
    player.finishTime = 180.2;
    player.lap = 3;
    player.place = 1;
    player.bestLap = 56.2;
    const sFinish = samples[10];
    player.x = sFinish.x;
    player.y = sFinish.y;
    player.angle = Math.atan2(sFinish.ty, sFinish.tx);

    for (let i = 1; i < numKarts; i++) {
      const k = state.karts[i];
      k.finished = true;
      k.finishTime = 180.2 + i * 0.9 + state.rng() * 0.3;
      k.lap = 3;
      k.place = i + 1;
      const sOff = samples[(10 + i * 5) % nSamples];
      k.x = sOff.x + sOff.nx * ((i % 2 === 0 ? 1 : -1) * 20);
      k.y = sOff.y + sOff.ny * ((i % 2 === 0 ? 1 : -1) * 20);
      k.angle = Math.atan2(sOff.ty, sOff.tx);
    }

    const finalStandings = standings(state);
    state.results = finalStandings;
    for (let i = 0; i < numKarts; i++) {
      const k = finalStandings[i];
      state.cupPoints[k.i] = CUP_POINTS[i] || 0;
    }

    state._cam = { x: player.x, y: player.y };
  }

  return state;
}
