import { standings } from './world.js';

export function applyShot(state, name) {
  const samples = state.track.samples;
  const nSamples = samples.length;
  const total = state.track.total;

  if (name === 'grid') {
    state.phase = 'countdown';
    state.countT = 2.4;
    state.message = '';
    const s0 = samples[0];
    state._cam = { x: s0.x, y: s0.y };
  } else if (name === 'race') {
    state.phase = 'race';
    state.time = 74.3;
    state.message = 'LAP 2';
    state.messageT = 2.0;

    const baseIdx = Math.floor(0.32 * nSamples) % nSamples;
    
    // Position karts with player (kart 0) at place 3 (rank 2)
    const ranks = [
      state.karts[1],
      state.karts[2],
      state.karts[0], // player is place 3
      state.karts[3],
      state.karts[4],
      state.karts[5],
      state.karts[6],
      state.karts[7]
    ];

    for (let r = 0; r < 8; r++) {
      const kart = ranks[r];
      const offsetDist = (3 - r) * 35;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? 1 : -1) * 30;

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 2;
      kart.progress = (kart.lap - 1) * total + s.s + (7 - r) * 10;
      kart.speed = 310 + (7 - r) * 5;
      kart.finished = false;
      kart.place = r + 1;
    }

    const player = state.karts[0];
    player.item = 'comet';
    player.drift = 1;
    player.driftCharge = 0.8;
    player.speed = 325;

    // Rival boost & projectile
    state.karts[1].boostT = 0.6;
    state.projectiles.push({
      x: samples[(baseIdx + 15) % nSamples].x,
      y: samples[(baseIdx + 15) % nSamples].y,
      target: player,
      speed: 480,
      fromKart: state.karts[1]
    });

    // Particles
    for (let i = 0; i < 25; i++) {
      state.particles.push({
        x: player.x + (state.rng() - 0.5) * 40,
        y: player.y + (state.rng() - 0.5) * 40,
        vx: (state.rng() - 0.5) * 50,
        vy: (state.rng() - 0.5) * 50,
        life: 0.5,
        color: '#00FFFF',
        size: 3
      });
    }

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'item') {
    state.phase = 'race';
    state.time = 141.8;
    state.message = 'FINAL LAP!';
    state.messageT = 2.5;

    const baseIdx = Math.floor(0.68 * nSamples) % nSamples;

    // Position karts with player (kart 0) at place 2 (rank 1)
    const ranks = [
      state.karts[1],
      state.karts[0], // player is place 2
      state.karts[2],
      state.karts[3],
      state.karts[4],
      state.karts[5],
      state.karts[6],
      state.karts[7]
    ];

    for (let r = 0; r < 8; r++) {
      const kart = ranks[r];
      const offsetDist = (1 - r) * 32;
      const idx = (baseIdx + Math.round(offsetDist / 5) + nSamples) % nSamples;
      const s = samples[idx];
      const lateral = (r % 2 === 0 ? -1 : 1) * 28;

      kart.sampleIdx = idx;
      kart._prevSampleIdx = idx;
      kart.x = s.x + s.nx * lateral;
      kart.y = s.y + s.ny * lateral;
      kart.angle = Math.atan2(s.ty, s.tx);
      kart.lap = 3;
      kart.progress = (kart.lap - 1) * total + s.s + (7 - r) * 10;
      kart.speed = 320;
      kart.finished = false;
      kart.place = r + 1;
    }

    const player = state.karts[0];
    player.starT = 3.0;
    player.boostT = 1.0;
    player.item = null;
    player.itemT = 0.4;

    // Rival ahead (place 1) spinning
    const rivalAhead = ranks[0];
    rivalAhead.spinT = 1.0;

    // Another rival with shield (place 3)
    const rivalShield = ranks[2];
    rivalShield.shieldT = 4.0;

    // Slick behind player
    state.slicks.push({
      x: player.x - Math.cos(player.angle) * 45,
      y: player.y - Math.sin(player.angle) * 45
    });

    standings(state);
    state._cam = { x: player.x, y: player.y };
  } else if (name === 'finish') {
    state.phase = 'results';
    state.time = 186.4;
    state.message = 'FINISH!';
    state.messageT = 6.0;

    const player = state.karts[0];
    player.finished = true;
    player.finishTime = 180.2;
    player.lap = 3;
    player.place = 1;
    const sFinish = samples[10];
    player.x = sFinish.x;
    player.y = sFinish.y;
    player.angle = Math.atan2(sFinish.ty, sFinish.tx);

    for (let i = 1; i < 8; i++) {
      const k = state.karts[i];
      k.finished = true;
      k.finishTime = 180.2 + i * 1.4 + state.rng() * 0.5;
      k.lap = 3;
      k.place = i + 1;
      const sOff = samples[(10 + i * 8) % nSamples];
      k.x = sOff.x + sOff.nx * ((i % 2 === 0 ? 1 : -1) * 25);
      k.y = sOff.y + sOff.ny * ((i % 2 === 0 ? 1 : -1) * 25);
      k.angle = Math.atan2(sOff.ty, sOff.tx);
    }

    const finalStandings = standings(state);
    state.results = finalStandings;
    const cupP = [25, 21, 18, 14, 11, 8, 5, 3];
    for (let i = 0; i < 8; i++) {
      const k = finalStandings[i];
      state.cupPoints[k.i] = cupP[i] || 0;
    }

    state._cam = { x: player.x, y: player.y };
  }

  return state;
}
